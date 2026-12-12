import { DatabaseSync } from 'node:sqlite';
import { randomBytes, createHash } from 'node:crypto';

// Local fictional identities only. Not an account provider or production credential issuer.
export function openFixtureCredentials(filename) {
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS review_credentials (digest TEXT PRIMARY KEY, actor_id TEXT NOT NULL, issued_at TEXT NOT NULL, expires_at TEXT NOT NULL, revoked INTEGER NOT NULL DEFAULT 0 CHECK(revoked IN (0,1))) STRICT;');
  const add=db.prepare('INSERT INTO review_credentials(digest,actor_id,issued_at,expires_at) VALUES(?,?,?,?)');
  const get=db.prepare('SELECT actor_id,issued_at,expires_at,revoked FROM review_credentials WHERE digest=?');
  const revokeStmt=db.prepare('UPDATE review_credentials SET revoked=1 WHERE digest=?');
  const digest=t=>createHash('sha256').update(t,'utf8').digest('hex');
  const tokenOk=t=>typeof t==='string'&&/^[A-Za-z0-9_-]{43}$/.test(t);
  const actorOk=x=>typeof x==='string'&&/^fixture:[A-Za-z0-9_.:-]{1,240}$/.test(x);
  const instant=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
  function issue({actorId,now,expiresAt}) {
    if(!actorOk(actorId)||!instant(now)||!instant(expiresAt)||expiresAt<=now||Date.parse(expiresAt)-Date.parse(now)>3600000)throw TypeError('INVALID_FIXTURE_CREDENTIAL');
    const token=randomBytes(32).toString('base64url');
    add.run(digest(token),actorId,now,expiresAt);
    return token;
  }
  function authenticate(token,now) {
    if(!tokenOk(token)||!instant(now))return null;
    const row=get.get(digest(token));
    if(!row||row.revoked||!actorOk(row.actor_id)||now<row.issued_at||now>=row.expires_at)return null;
    return Object.freeze({actorId:row.actor_id,status:'VERIFIED_REVIEW_ACTOR'});
  }
  function revoke(token){if(!tokenOk(token))return false;return revokeStmt.run(digest(token)).changes===1;}
  function close(){db.close();}
  return Object.freeze({issue,authenticate,revoke,close});
}
