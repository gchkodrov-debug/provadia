// PROVADIA v65.4 Auto-Sync Registry Engine + Lamborghini launcher. Citizen Passport. "A PROVADIA Production." FVR-19 signAllowed:false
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
 d.innerHTML=`<h3>PROVADIA v65.4 · CITIZEN PASSPORT</h3><div style="color:#cbb;font-size:12px">${c.softwares} softwares · ${c.worldsAndCities} worlds · ${c.walkInInteriors} interiors · ${c.embodiedAgents} agents · ${c.vaultVideos} videos</div>`+(REG.routes||[]).map(r=>`<a href="${r.href}">${r.label}</a>`).join('')+`<button id="pv-v654-xr">ENTER EYEWEAR (APPLE VISION · GOOGLE XR)</button>`;
 b.onclick=()=>d.style.display=d.style.display==='block'?'none':'block';
 document.body.append(b,d);
 d.querySelector('#pv-v654-xr').onclick=async()=>{try{const m=await import('/v65/provadia_v65_4_webxr_eyewear_immersion.mjs');m.enterEyewear()}catch(e){}};
}
function apply(){const c=counts();window.PROVADIA_LIVE_COUNTS=c;fixText(c);drawer(c)}
async function boot(){
 try{REG=await(await fetch('/config/provadia_live_universe_registry.json',{cache:'no-cache'})).json()}catch(e){return}
 window.PROVADIA_REGISTRY=REG;window.PROVADIA_REGISTER_NEW_ASSET=registerNewAsset;apply();
 new MutationObserver(()=>fixText(counts())).observe(document.body,{childList:true,subtree:true});
 // Additive 3D bridge: attach Gemini facade wrapper only if live scene is exposed; never edit frozen files.
 let tries=0;const iv=setInterval(async()=>{
  if(++tries>40||window.__PV_V652_ATTACHED__)return clearInterval(iv);
  const cands=[window,window.__PROVADIA_V53__,window.__PROVADIA_V12__,window.__PROVADIA_V11__].filter(Boolean);
  for(const o of cands){const scene=o.scene||o.__scene||o.THREE_SCENE;const THREE=o.THREE||window.THREE;
   if(scene&&THREE&&scene.isScene){clearInterval(iv);window.__PV_V652_ATTACHED__=true;
    try{const m=await import('/v65/provadia_v65_2_square_building_video_facade_wrapper.mjs');window.__PV_V652_RESULT__=m.default({THREE,scene,camera:o.camera||null,renderer:o.renderer||null,mediaBaseUrl:'/facades-v65'})}catch(e){window.__PV_V652_ERROR__=String(e)}
    return}}
 },1500);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
export default boot;
