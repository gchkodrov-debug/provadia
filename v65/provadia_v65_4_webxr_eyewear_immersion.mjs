// PROVADIA v65.4 WebXR Eyewear — Apple Vision Pro / Google Android XR, safe fallback. Citizen Passport.
export async function enterEyewear(){
 try{
  if(navigator.xr){
   for(const mode of['immersive-vr','immersive-ar']){
    if(await navigator.xr.isSessionSupported(mode).catch(()=>false)){
     const r=window.__PROVADIA_LIVE_SCENE__?.renderer||window.__PROVADIA_RENDERER__||window.__PROVADIA_V53__?.renderer;
     if(r?.xr){r.xr.enabled=true;if(r.xr.setReferenceSpaceType)r.xr.setReferenceSpaceType('local-floor');}
     const s=await navigator.xr.requestSession(mode,{optionalFeatures:['local-floor','hand-tracking','layers']});
     if(r?.xr?.setSession)await r.xr.setSession(s);
     window.__PV_XR_SESSION__=s;return {mode,eyeHeightM:1.65,reference:'local-floor'};
    }
   }
  }
 }catch(e){}
 // Fallback: 1st-person spatial simulator overlay, 0 errors on non-XR
 let o=document.getElementById('pv-xr-sim');
 if(!o){o=document.createElement('div');o.id='pv-xr-sim';
  o.style.cssText='position:fixed;inset:0;z-index:2147483100;background:#050505;color:#ffe2a8;font-family:system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:24px';
  o.innerHTML='<h2 style="color:#f5c86b;letter-spacing:.1em">PROVADIA EYEWEAR</h2><p>Spatial simulator — no XR headset detected on this device.<br>On Apple Vision Pro or Google Android XR this button enters immersive WebXR at 1.65m eye height.</p><a href="/cities-v65/" style="color:#f5c86b">Walk the 108 Cities & Worlds →</a><button id="pv-xr-close" style="background:#14100a;color:#ffe2a8;border:1px solid #c9a24a;border-radius:999px;padding:10px 20px;cursor:pointer">Close</button>';
  document.body.append(o);o.querySelector('#pv-xr-close').onclick=()=>o.remove();}
 return {mode:'simulator-fallback'};
}
window.PROVADIA_ENTER_EYEWEAR=enterEyewear;
export default enterEyewear;
