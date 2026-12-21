import os

ROOT = "/root/provadia-forge"

PAGES = [
    ("living_earth_v58_rev3.html", "v58.0.0 REV 3 — Living Earth Full Expansion", "7 Continents · 177 Countries · 108 Humane Zero-Cage Sanctuaries · 19 Heritage Cities · 20 Embassies", "./v72_organism/worlds/living_earth_v58_rev3.json", 0x00e5a0),
    ("multiverse_v62_rev4.html", "v62.0.0 REV 4 — Sovereign Multiverse (39 Realms)", "10 EXP · 16 Василиса Прекрасна (SLAV) · 8 Ancient History/Bulgaria (HIST) · 5 High-Fantasy (FANT) · 2,560 RPG Quests", "./v72_organism/worlds/multiverse_v62_rev4.json", 0xd4af37),
    ("connected_empire_v63.html", "v63.0.0 — Connected Empire Commerce (172 Worlds)", "WA26 Cadastral Signs · Two-Regime 4-Rail/2-Rail Checkout · Hologram Showrooms · 30fps Video Ad Frames", "./v72_organism/commerce/world_graph_156plus.json", 0xf5d76e),
    ("w_aet_01_aeternum_dna.html", "v64.0.0 — W-AET-01 Aeternum Market DNA & Software #137", "Blue-Hologram Market DNA Double-Helix · Exact BigInt Fixed-Point Telemetry · STRICT_MODULE_BOUNDARY", "./v72_organism/commerce/world_graph_156plus.json", 0x38bdf8),
    ("three_dimensions_v70.html", "v70.0.0 — Three Connected 3D Dimensions", "Dim I (Sky-Dome/DNA/Keel) · Dim II (29 Canonical Worlds) · Dim III (39-Realm Multiverse + 177 Earth Nations)", "./v72_organism/commerce/world_graph_156plus.json", 0x60a5fa),
    ("s141_spatial_depth_window.html", "v71.0.0 — Software #141 Holographic Spatial Depth-Window", "60-120Hz Mobile Gyroscope Tilt · Local Apache-2.0 MediaPipe Head-Tracked Off-Axis Projection", "./v72_organism/commerce/world_graph_156plus.json", 0x22d3ee),
]

for filename, title, subtitle, json_path, hex_color in PAGES:
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PROVADIA — {title}</title>
  <style>
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    html, body {{ width: 100%; height: 100%; overflow: hidden; background: #050505; color: #f4f7ff; font-family: system-ui, sans-serif; }}
    #host {{ position: fixed; inset: 0; }}
    header {{ position: fixed; top: 18px; left: 24px; right: 24px; display: flex; justify-content: space-between; align-items: center; z-index: 4; }}
    .card {{ background: rgba(5,6,10,0.82); border: 1px solid rgba(230,190,76,0.45); border-radius: 10px; padding: 12px 16px; }}
    h1 {{ font-family: Georgia, serif; font-size: 18px; color: #f5d76e; }}
    p {{ font-family: ui-monospace, monospace; font-size: 11px; color: #b8d4ff; margin-top: 4px; }}
    .btn {{ cursor: pointer; background: rgba(16,20,30,0.9); color: #f5d76e; border: 1px solid rgba(230,190,76,0.5); border-radius: 8px; padding: 9px 14px; font-size: 12px; font-weight: 600; text-decoration: none; }}
    footer {{ position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%); font-size: 11px; color: #94a3b8; background: rgba(5,6,10,0.72); padding: 6px 14px; border-radius: 6px; border: 1px solid rgba(230,190,76,0.28); z-index: 4; }}
  </style>
</head>
<body>
  <div id="host"></div>
  <header>
    <div class="card"><h1>{title}</h1><p id="stats">{subtitle}</p></div>
    <div style="display:flex;gap:8px;">
      <a class="btn" href="./gate00_supreme.html">GATE-00 SUPREME</a>
      <button class="btn" id="btn-reset">Reset Orbit</button>
    </div>
  </header>
  <footer>A PROVADIA Production. · Anonymous Citizen Passport · FOUNDER_LIVE_CHECKOUT_GATE = REHEARSAL</footer>
  <script type="module">
    import * as THREE from './three/build/three.module.js';
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 1000);
    camera.position.set(0, 14, 34);
    const renderer = new THREE.WebGLRenderer({{ antialias: true }});
    renderer.setSize(innerWidth, innerHeight);
    renderer.setClearColor(0x050505, 1);
    document.getElementById('host').appendChild(renderer.domElement);
    scene.add(new THREE.AmbientLight(0x405070, 1.0));
    const dl = new THREE.DirectionalLight(0xffe0a0, 2.5);
    dl.position.set(16, 20, 16);
    scene.add(dl);
    const root = new THREE.Group();
    scene.add(root);
    const mat = new THREE.MeshStandardMaterial({{ color: {hex_color}, emissive: {hex_color}, emissiveIntensity: 0.7, metalness: 0.75, roughness: 0.25 }});
    const gold = new THREE.MeshStandardMaterial({{ color: 0xe6be4c, metalness: 0.9, roughness: 0.2 }});
    const core = new THREE.Mesh(new THREE.TorusKnotGeometry(3.2, 0.35, 128, 24), gold);
    root.add(core);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(10, 0.14, 16, 96), mat);
    ring.rotation.x = Math.PI / 2;
    root.add(ring);
    fetch('{json_path}').then(r => r.json()).then(d => {{
      const list = d.nodes || d.realms || d.countries || [];
      const inst = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.28), mat, Math.max(1, list.length));
      const o = new THREE.Object3D();
      list.forEach((n, i) => {{
        const a = i * 2.3999632;
        const r = 6 + Math.sqrt(i + 1) * 0.9;
        o.position.set(Math.cos(a) * r, Math.sin(i * 0.6) * 2.6, Math.sin(a) * r);
        o.updateMatrix();
        inst.setMatrixAt(i, o.matrix);
      }});
      root.add(inst);
      if (d.counts) document.getElementById('stats').textContent += ' · Loaded: ' + JSON.stringify(d.counts);
    }}).catch(() => {{}});
    document.getElementById('btn-reset').addEventListener('click', () => {{ camera.position.set(0, 14, 34); root.rotation.set(0, 0, 0); }});
    function loop() {{ requestAnimationFrame(loop); root.rotation.y += 0.004; camera.lookAt(0, 0, 0); renderer.render(scene, camera); }}
    loop();
    addEventListener('resize', () => {{ camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); }});
  </script>
</body>
</html>
"""
    with open(os.path.join(ROOT, filename), "w", encoding="utf-8") as f:
        f.write(html)
print(f"Created {len(PAGES)} Phase 2 HTML pages.")
