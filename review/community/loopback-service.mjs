import { createServer } from 'node:http';
// Explicitly loopback-only, no public origin, no browser CORS or credential issuance route.
export async function startLoopbackReview(gateway) {
  if(typeof gateway?.dispatch!=='function')throw TypeError('REVIEW_GATEWAY_REQUIRED');
  const send=(res,status,data)=>{
    if(res.writableEnded||res.destroyed)return;
    res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    res.end(JSON.stringify(data));
  };
  const failure=code=>({ok:false,code,reviewOnly:true,publishable:false});
  const server=createServer({requestTimeout:5000,headersTimeout:5000,maxHeaderSize:8192},(req,res)=>{
    const addr=server.address();
    if(req.socket.remoteAddress!=='127.0.0.1'||req.headers.host!=='127.0.0.1:'+addr.port||req.headers.origin!==undefined){
      send(res,403,failure('LOOPBACK_REVIEW_ONLY'));req.resume();return;
    }
    if(req.method!=='POST'||req.url!=='/review/command'){
      send(res,404,failure('NOT_FOUND'));req.resume();return;
    }
    if(req.headers['content-type']!=='application/json'){
      send(res,415,failure('JSON_REQUIRED'));req.resume();return;
    }
    let bytes=0,over=false;
    const chunks=[];
    req.on('data',chunk=>{
      if(over)return;
      bytes+=chunk.length;
      if(bytes>4096){over=true;chunks.length=0;send(res,413,failure('PAYLOAD_TOO_LARGE'));return;}
      chunks.push(chunk);
    });
    req.on('error',()=>send(res,400,failure('REQUEST_FAILED')));
    req.on('end',()=>{
      if(over)return;
      try {
        const body=JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(k=>!['operation','payload'].includes(k))){
          send(res,400,failure('INVALID_REQUEST'));return;
        }
        const result=gateway.dispatch({authorization:req.headers.authorization??null,operation:body.operation,payload:body.payload});
        const status=result.ok?200:result.code==='AUTHENTICATION_REQUIRED'?401:400;
        send(res,status,result);
      }catch{send(res,400,failure('INVALID_REQUEST'));}
    });
  });
  server.setTimeout(5000,socket=>socket.destroy());
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const url='http://127.0.0.1:'+server.address().port+'/review/command';
  return Object.freeze({url,close:()=>new Promise((resolve,reject)=>{server.close(err=>err?reject(err):resolve());server.closeAllConnections();})});
}
