/* ============================================================================
   PROVADIA CINEMATIC ENGINE — the Continuous Living Cinematic World
   Founder + Guardian construction order PCN-20261129-0018 (2026-11-29).

   One reusable engine for every room of the civilization:
   - Scenes play automatically when they come into view; no Play buttons,
     no ordinary video players standing between the visitor and the world.
   - One meaningful entrance interaction (the room's own gate) unlocks sound;
     after that, scenes attempt sound and fall back to muted playback rather
     than ever standing frozen.
   - A single discreet control bar (pause · sound · skip scene) governs the
     scene currently playing — present everywhere, never in the way.
   - Failed playback recovers: the scene yields to its poster and the
     journey continues; nothing dead-ends.
   - Reduced motion is respected: no autoplay; the bar offers the scene.
   - The visitor's sound preference is remembered for the session.

   Usage:  ProvadiaCinema.attach(videoEl, { sound:true|false, loop:bool,
           manual:true })  — manual scenes never autoplay on view; start
           them with ProvadiaCinema.playScene(videoEl) from the room's own
           interaction (an untie, a panel opening, a stage change).
   ============================================================================ */
(function(){
  "use strict";
  if (window.ProvadiaCinema) return;

  var scenes = [];
  var current = null;
  var bar = null, btnPause = null, btnSound = null, btnSkip = null;

  function mutedPref(){
    try { return sessionStorage.getItem("provadia.cinema.muted") === "1"; } catch(e){ return false; }
  }
  function setMutedPref(m){
    try { sessionStorage.setItem("provadia.cinema.muted", m ? "1" : "0"); } catch(e){}
  }
  function reduced(){
    if (document.body && document.body.classList.contains("reduced")) return true;
    try { return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); } catch(e){ return false; }
  }

  function injectStyle(){
    if (document.getElementById("provadia-cinema-style")) return;
    var st = document.createElement("style");
    st.id = "provadia-cinema-style";
    st.textContent =
      "#provadia-cinema-bar{position:fixed;left:14px;bottom:14px;z-index:60;display:flex;gap:8px;" +
      "opacity:.38;transition:opacity .3s ease}" +
      "#provadia-cinema-bar:hover,#provadia-cinema-bar:focus-within{opacity:1}" +
      "#provadia-cinema-bar button{background:rgba(16,12,6,.82);color:#f6d47c;border:1px solid rgba(246,212,124,.55);" +
      "border-radius:999px;padding:.42rem .8rem;font-size:.8rem;cursor:pointer;backdrop-filter:blur(3px)}" +
      "#provadia-cinema-bar button:focus-visible{outline:2px solid #f6d47c;outline-offset:2px}" +
      "@media (max-width:480px){#provadia-cinema-bar{bottom:64px}}";
    document.head.appendChild(st);
  }

  function ensureBar(){
    if (bar) return;
    injectStyle();
    bar = document.createElement("div");
    bar.id = "provadia-cinema-bar";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Cinematic controls");
    btnPause = document.createElement("button");
    btnPause.type = "button"; btnPause.textContent = "⏸ Pause";
    btnPause.setAttribute("aria-label", "Pause or resume the current scene");
    btnSound = document.createElement("button");
    btnSound.type = "button"; btnSound.textContent = mutedPref() ? "🔇 Sound" : "🔊 Sound";
    btnSound.setAttribute("aria-label", "Turn the cinema sound on or off");
    btnSkip = document.createElement("button");
    btnSkip.type = "button"; btnSkip.textContent = "⏭ Skip scene";
    btnSkip.setAttribute("aria-label", "Skip to the end of the current scene");
    btnPause.addEventListener("click", function(){
      if (!current) return;
      /* The bar's Play is the visitor's own deliberate act: it is the one
         path allowed to start a scene under reduced motion (PCN-0020). */
      if (current.paused) { tryPlay(current, true, true); }
      else { try { current.pause(); } catch(e){} }
      syncBar();
    });
    btnSound.addEventListener("click", function(){
      var m = !mutedPref();
      setMutedPref(m);
      scenes.forEach(function(s){ s.video.muted = m || s.opts.sound === false; });
      syncBar();
    });
    btnSkip.addEventListener("click", function(){
      if (!current) return;
      try {
        if (isFinite(current.duration) && current.duration > 0) current.currentTime = Math.max(0, current.duration - 0.05);
        else { current.pause(); }
      } catch(e){}
    });
    bar.appendChild(btnPause); bar.appendChild(btnSound); bar.appendChild(btnSkip);
    document.body.appendChild(bar);
    syncBar();
  }

  function syncBar(){
    if (!bar) return;
    if (btnPause) btnPause.textContent = (current && !current.paused) ? "⏸ Pause" : "▶ Play";
    if (btnSound) btnSound.textContent = mutedPref() ? "🔇 Sound" : "🔊 Sound";
  }

  function tryPlay(v, allowSound, force){
    var scene = null;
    scenes.forEach(function(s){ if (s.video === v) scene = s; });
    /* Reduced motion (PCN-2020 correction): no scene starts automatically —
       not even a manually opened one. The scene waits; the bar's Play,
       the visitor's own deliberate act (force), is the only starter. */
    if (reduced() && !force) { current = v; ensureBar(); syncBar(); return; }
    var wantSound = allowSound && scene && scene.opts.sound !== false && !mutedPref();
    v.muted = !wantSound;
    var p = v.play();
    if (p && p.catch) p.catch(function(){
      /* Sound refused by the browser: fall back to muted playback rather
         than a frozen scene. The bar's Sound button restores it. */
      if (!v.muted) { v.muted = true; var p2 = v.play(); if (p2 && p2.catch) p2.catch(function(){}); }
    });
  }

  function attach(video, opts){
    if (!video) return null;
    opts = opts || {};
    video.removeAttribute("controls");
    video.setAttribute("playsinline", "");
    video.preload = "auto";
    if (opts.loop) video.loop = true;
    var scene = { video: video, opts: opts };
    scenes.push(scene);
    video._pvScene = scene;
    video.addEventListener("play", function(){
      /* Foreground rule (PCN-0020 correction): a background scene (an
         ambience loop playing beside a main scene) never steals the
         control bar from the foreground scene that is playing. */
      if (scene.opts.background && current && current !== video && !current.paused) { syncBar(); return; }
      current = video; ensureBar(); syncBar();
    });
    video.addEventListener("pause", syncBar);
    video.addEventListener("ended", syncBar);
    video.addEventListener("error", function(){
      /* Recovery: yield to the poster and let the room's own flow continue. */
      if (opts.onError) { try { opts.onError(); } catch(e){} }
    });
    if (!opts.manual && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if (en.isIntersecting) { if (!reduced()) tryPlay(video, true); }
          else { try { video.pause(); } catch(e){} }
        });
      }, { threshold: 0.35 });
      io.observe(video);
    }
    ensureBar();
    return scene;
  }

  function playScene(video){ if (video) tryPlay(video, true); }
  function pauseAll(except){
    scenes.forEach(function(s){ if (s.video !== except) { try { s.video.pause(); } catch(e){} } });
  }

  window.ProvadiaCinema = {
    attach: attach,
    playScene: playScene,
    pauseAll: pauseAll,
    scenes: scenes,
    version: "1.1 — PCN-20261129-0018 + PCN-20261129-0020 corrections"
  };
})();
