// Exact current production navigation owner; no liturgical runtime is asserted.
export const PRODUCTION_SHELL_PIN=Object.freeze({
 commit:'df809f2357999dfa1a2e19ede15067472a779a82',
 files:Object.freeze({
  'index.html':'e4fdba7b108396b975490519880aad019c49b1af',
  'app.js':'2a6b53957ca12b473f308dad0d42c39117f75364',
  'styles.css':'6c344fef088b174bd30ae91ab00093acfd2afd65',
  'assets/brand/typography.css':'22b2345d291bc44579b52d121409f8cb1a931ba5',
  'gallery/gallery.js':'342529b89cebaf7c6888f9f65c53539c2f6af3ea',
  'gallery/gallery.css':'af6ca76adf5dbe65e832103e7212508865d7caea'
 })
});
const routes=Object.freeze({atlas:'atlas',calendar:'calendar',mass:'mass',prayer:'pray'});
export function productionEntrance(section,ownerVerified){
 if(ownerVerified!==true||!Object.hasOwn(routes,section))return Object.freeze({ok:false,code:'ENTRANCE_HELD',readerLaunchAllowed:false,publishable:false});
 const route=routes[section];
 return Object.freeze({ok:true,route,href:'/owner-shell/#'+route,status:'ENTRANCE_ONLY',readerLaunchAllowed:false,publishable:false});
}
