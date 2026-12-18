// PROVADIA v65.5 Auto-Sync Registry Engine + Lamborghini launcher. Citizen Passport. "A PROVADIA Production." FVR-19 signAllowed:false

// ---- v65.5 ZERO-TOUCH LIVE SCENE HOOK (0/17 frozen files touched) ----
// index.html/my_home.html/suites share one importmap "three" singleton
// (/three/build/three.module.js).
// CORRECTION to the 6-line sketch, proven in headless test + three.module.js
// source: WebGLRenderer sets `this.render = function...` INSIDE its
// constructor (own property), so a prototype.render patch never fires,
// before or after construction. The working zero-touch door is
// Scene.prototype.onBeforeRender: renderer.render() calls
// scene.onBeforeRender(renderer, scene, camera, target) every frame, and
// Scene inherits it (no own copy), so patching it here captures the real
// walkable scene even though this module loads last.
// Pages without an importmap (e.g. surfer.html) fail the dynamic import
// quietly and keep the registry/drawer only.
const __pvScenes=new Set();let __pvFacadeMod=null,__pvAttaching=false;
window.__PROVADIA_LIVE_SCENES__=window.__PROVADIA_LIVE_SCENES__||[];
window.__PV_V652_RESULT__={scenes:0,wrappedBuildingCount:0,livingMuralCount:0,calls:0,last:null};
const __PV_EXCL=/sky|dome|ocean|water|sea|ground|terrain|road|bridgedeck|avatar|citizen|solnik|ivo|agent|portal_ring|cloud|sun|particle/i;
const __PV_TARGET=/house|bldg|building|cube|villa|palazzo|pavilion|bastion|tower|citadel|gatehouse|arcade|townhouse|block|annex|keep|wall/i;
// Mirror of Gemini's wrapper selection, so we only call it when new
// unwrapped buildings actually exist (city/interiors load lazily, long
// after Frame 1; the wrapper itself traverses once per call).
function __pvCandidates(scene){let n=0;try{scene.traverse(o=>{
 if(!o||!o.isMesh||o.userData?.provadiaV652Wrapped||o.userData?.provadiaV652MuralOverlay)return;
 const nm=`${o.name||""} ${o.parent?.name||""}`;if(__PV_EXCL.test(nm))return;
 const gt=o.geometry?.type||"";const isBox=gt.includes("Box");
 const noTex=!Array.isArray(o.material)&&o.material&&!o.material.map;
 if(!(__PV_TARGET.test(nm)||(isBox&&noTex)))return;
 if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox;
 if(bb){const sx=(bb.max.x-bb.min.x)*(o.scale?.x||1),sy=(bb.max.y-bb.min.y)*(o.scale?.y||1),sz=(bb.max.z-bb.min.z)*(o.scale?.z||1);
  if(sy<1.2||sx<1.5||sz<1.5||(sx>250&&sy<4))return;}
 n++;})}catch(e){}return n}
async function __pvAttach(ctx){
 if(__pvAttaching)return;const cand=__pvCandidates(ctx.scene);
 if(!cand)return;__pvAttaching=true;
 try{
  __pvFacadeMod=__pvFacadeMod||await import('/v65/provadia_v65_2_square_building_video_facade_wrapper.mjs');
  const fn=__pvFacadeMod.attachSquareBuildingVideoFacadeWrapper||__pvFacadeMod.default;
  // zoneId 'ALL' -> no single-zone pool, wrapper falls back to all 120 assignments.
  // Plates live at /facades-v65/<plate>.jpg (verified 200); /assets/v65_2_facades is 404.
  const r=fn({THREE:ctx.THREE,scene:ctx.scene,camera:ctx.camera,renderer:ctx.renderer,zoneId:'ALL',mediaBaseUrl:'/facades-v65'});
  // VISUAL QA GUARD (headless city screenshot 2026-12-18): mural video files
  // are 404 at /facades-v65/videos/*, so murals render as giant black canvas
  // billboards (large slabs/walls pass the wrapper filter) and bury the city.
  // Keep Gemini's 2K facade materials; hide only the mural overlay planes
  // until the real vault videos are deployed. Re-enable: __PV_SHOW_MURALS__=true
  // Emissive wash guard: wrapper emissive (#00e5ff etc x0.35, emissiveMap
  // never upgraded to the JPG) turned Atlantis flat cyan in the QA shot.
  // v65.5 texture fix (Gemini/George 2026-12-18): RepeatWrapping both axes,
  // repeat 2x2, white material so 2K marble plates stay crisp. Applied only to
  // mapped facade materials (roof caps keep their color), and re-applied after
  // the wrapper's async JPG upgrade swaps m.map (canvas fallback first).
  const __pvTexFix=()=>ctx.scene.traverse(o=>{if(o.userData?.provadiaV652Wrapped)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m)return;if('emissiveIntensity' in m)m.emissiveIntensity=Math.min(m.emissiveIntensity,0.06);if(m.map){const t=m.map;t.wrapS=t.wrapT=ctx.THREE.RepeatWrapping;t.repeat.set(2,2);t.needsUpdate=true;if(m.color)m.color.setHex(0xffffff);m.needsUpdate=true}})});
  __pvTexFix();[800,2500,7000,15000].forEach(ms=>setTimeout(__pvTexFix,ms));
  let hidden=0;if(!window.__PV_SHOW_MURALS__)ctx.scene.traverse(o=>{if(o.userData?.provadiaV652MuralOverlay&&o.visible){o.visible=false;hidden++}});
  const R=window.__PV_V652_RESULT__;R.muralsHidden=(R.muralsHidden||0)+hidden;R.calls++;R.wrappedBuildingCount+=r.wrappedBuildingCount||0;
  R.livingMuralCount+=r.livingMuralCount||0;R.scenes=__pvScenes.size;
  R.last={candidates:cand,wrapped:r.wrappedBuildingCount,murals:r.livingMuralCount,version:r.version,frozenFilesModified:r.frozenFilesModified,at:new Date().toISOString()};
  console.info('[PROVADIA v65.5] facade wraps attached',JSON.stringify(R));
 }catch(e){window.__PV_V652_ERROR__=String(e&&e.stack||e);console.warn('[PROVADIA v65.5] facade attach failed',e)}
 finally{__pvAttaching=false}
}
function __pvWatchScene(ctx){
 // Buildings arrive lazily (enter city / switch city / interior), so scan
 // soon, then keep a light 10s watch; __pvAttach no-ops when nothing is new.
 [600,2500,7000,18000].forEach(t=>setTimeout(()=>__pvAttach(ctx),t));
 setInterval(()=>__pvAttach(ctx),10000);
}
(async()=>{try{
 const THREE=await import('three');
 if(!THREE.Scene||THREE.Scene.prototype.__pvV655Hooked)return;
 const _origOBR=THREE.Scene.prototype.onBeforeRender;
 THREE.Scene.prototype.onBeforeRender=function(renderer,scene,camera){
  scene=scene||this;
  if(scene&&scene.isScene&&camera&&camera.isCamera&&!__pvScenes.has(scene)){
   __pvScenes.add(scene);
   const ctx={THREE,scene,camera,renderer};
   window.__PROVADIA_LIVE_SCENES__.push(ctx);
   if(!window.__PROVADIA_LIVE_SCENE__)window.__PROVADIA_LIVE_SCENE__=ctx;
   window.__PROVADIA_RENDERER__=renderer; // WebXR eyewear module reads this
   console.info('[PROVADIA v65.5] live scene captured, scenes=',__pvScenes.size);
   setTimeout(()=>{window.dispatchEvent(new CustomEvent('provadia:scene-ready',{detail:ctx}));__pvWatchScene(ctx)},0);
  }
  return _origOBR&&_origOBR.apply(this,arguments);
 };
 THREE.Scene.prototype.__pvV655Hooked=true;
 console.info('[PROVADIA v65.5] zero-touch scene hook installed');
}catch(e){console.info('[PROVADIA v65.5] no importmap three on this page; registry only');}})();
// ---- end v65.5 hook ----
let REG=null;
export function counts(r=REG){const o={};if(!r)return o;for(const k of['softwares','worldsAndCities','walkInInteriors','wrapped3dBuildings','embodiedAgents','vaultVideos','livingBookStories','smartContracts777111','nativeDeviceDoors'])o[k]=(r[k]?.items||[]).length;return o}
export function registerNewAsset(type,item){if(!REG||!REG[type])return null;REG[type].items.push(item);apply();return counts()}
function fixText(c){
 const reps=[[/97\s+LIVING\s+SOFTWARES/gi,`${c.softwares} LIVING SOFTWARES`],[/97\s+Living\s+Softwares/g,`${c.softwares} Living Softwares`],[/97\s+SOFTWARES/gi,`${c.softwares} SOFTWARES`],[/29\s+LIVING\s+TOOLS/gi,`${c.softwares} LIVING TOOLS`],[/29\s+WORLDS/gi,`${c.worldsAndCities} WORLDS`]];
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){let s=n.nodeValue,o=s;for(const[a,b]of reps)s=s.replace(a,b);if(s!==o)n.nodeValue=s}
 if(document.title)for(const[a,b]of reps)document.title=document.title.replace(a,b);
 document.querySelectorAll('[data-provadia-count]').forEach(e=>{const k=e.dataset.provadiaCount;if(c[k]!=null)e.textContent=c[k]});
}
function drawer(c){
 if(document.getElementById('pv-v654-toggle'))return;
 const st=document.createElement('style');st.textContent=`#pv-v654-toggle{position:fixed;right:14px;bottom:86px;z-index:2147483000;background:#050505;color:#f5c86b;border:1px solid #c9a24a;border-radius:999px;padding:10px 16px;font:700 13px system-ui;cursor:pointer;box-shadow:0 4px 24px #0009}#pv-v654-drawer{position:fixed;right:14px;bottom:134px;z-index:2147483000;background:#050505f2;border:1px solid #c9a24a;border-radius:16px;padding:14px;display:none;max-width:320px;max-height:75vh;overflow:auto;font-family:system-ui}#pv-v654-drawer a,#pv-v654-drawer button{display:block;width:100%;box-sizing:border-box;text-align:left;color:#ffe2a8;background:#14100a;border:1px solid #6b5626;border-radius:10px;padding:9px 12px;margin:5px 0;text-decoration:none;font-size:14px;cursor:pointer}#pv-v654-drawer h3{color:#f5c86b;margin:2px 0 8px;font-size:14px;letter-spacing:.08em}`;document.head.append(st);
 const b=document.createElement('button');b.id='pv-v654-toggle';b.textContent=`✦ ${c.softwares} SOFTWARES · ${c.worldsAndCities} WORLDS`;
 const d=document.createElement('nav');d.id='pv-v654-drawer';d.setAttribute('aria-label','PROVADIA Lamborghini');
 d.innerHTML=`<h3>PROVADIA v65.5 · CITIZEN PASSPORT</h3><div style="color:#cbb;font-size:12px">${c.softwares} softwares · ${c.worldsAndCities} worlds · ${c.walkInInteriors} interiors · ${c.embodiedAgents} agents · ${c.vaultVideos} videos</div>`+(REG.routes||[]).map(r=>`<a href="${r.href}">${r.label}</a>`).join('')+`<button id="pv-v654-xr">ENTER EYEWEAR (APPLE VISION · GOOGLE XR)</button>`;
 b.onclick=()=>d.style.display=d.style.display==='block'?'none':'block';
 document.body.append(b,d);
 d.querySelector('#pv-v654-xr').onclick=async()=>{try{const m=await import('/v65/provadia_v65_4_webxr_eyewear_immersion.mjs');m.enterEyewear()}catch(e){}};
}
function apply(){const c=counts();window.PROVADIA_LIVE_COUNTS=c;fixText(c);drawer(c)}
async function boot(){
 try{REG=await(await fetch('/config/provadia_live_universe_registry.json',{cache:'no-cache'})).json()}catch(e){return}
 window.PROVADIA_REGISTRY=REG;window.PROVADIA_REGISTER_NEW_ASSET=registerNewAsset;apply();
 new MutationObserver(()=>fixText(counts())).observe(document.body,{childList:true,subtree:true});
 // 3D scene: v65.5 zero-touch hook above (provadia:scene-ready).
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
export default boot;
