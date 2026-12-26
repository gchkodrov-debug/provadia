// PROVADIA Order 05 - Atlantis Waterfront District v8
// Living society: 48 articulated citizens + 6 animated harbor vessels (incl. Atlantis Harbor Ferry).
// Owner: living-world.  Pure ES module, no DOM requirement (halo sprite texture is optional).
//
// Coordinate system (shared): water y=0; quays y=2.4 (W x-54..-11, E x+11..+54, z-42..+15);
// bridges at z=+4 / z=-24 with deck y = 2.4 + 3*cos(x/11*PI/2); upper terrace y=7.4 (z-66..-49);
// ferry pier x+14..+26, z+18..+42, y=2.0; Atlantis Ferry berth x=+28, z=+34, y=0.15.

export function createWaterfrontCitizensAndTransit(THREE, mats) {
  mats = mats || {};
  const TAU = Math.PI * 2;
  const TODS = ['SUNRISE', 'DAYLIGHT', 'SUNSET', 'NIGHT'];
  const normTod = (t) => {
    const s = String(t == null ? 'DAYLIGHT' : t).toUpperCase();
    return TODS.includes(s) ? s : 'DAYLIGHT';
  };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const lerpAngle = (a, b, t) => {
    const d = ((((b - a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
    return a + d * t;
  };
  const M = (key, fallback) => (mats && mats[key]) ? mats[key] : fallback;
  const std = (color, o) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75, metalness: 0.05 }, o || {}));

  const rootGroup = new THREE.Group();
  rootGroup.name = 'WaterfrontCitizensAndTransit';

  // ---------------------------------------------------------------- terrain height
  const BRIDGE_Z = [4, -24];
  function groundY(x, z) {
    if (z <= -49) return 7.4;
    if (z < -42) return 7.4 - 5.0 * smooth((z + 49) / 7); // stone stairway to terrace
    if (Math.abs(x) <= 11) {
      for (let i = 0; i < BRIDGE_Z.length; i++) {
        if (Math.abs(z - BRIDGE_Z[i]) <= 2.2) return 2.4 + 3.0 * Math.cos((x / 11) * Math.PI * 0.5);
      }
    }
    if (x >= 14 && x <= 26 && z > 15 && z < 18) return 2.4 - 0.4 * smooth((z - 15) / 3);
    if (x >= 14 && x <= 26 && z >= 18 && z <= 42.5) return 2.0;
    return 2.4;
  }

  // ---------------------------------------------------------------- global glow state
  const GLOW_TARGET = { SUNRISE: 0.35, DAYLIGHT: 0.05, SUNSET: 1.5, NIGHT: 2.5 };
  let glow = GLOW_TARGET.DAYLIGHT;
  const lanternGlassMat = new THREE.MeshStandardMaterial({
    color: 0xffd28a, emissive: 0xff9a2e, emissiveIntensity: glow, roughness: 0.35, metalness: 0.0,
  });
  const lanternMetalMat = M('darkBronze', std(0x3d2c1c, { metalness: 0.7, roughness: 0.4 }));

  let haloTexture = null;
  if (typeof document !== 'undefined') {
    try {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 64;
      const cx = cv.getContext('2d');
      const gr = cx.createRadialGradient(32, 32, 1, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,214,140,1)');
      gr.addColorStop(0.35, 'rgba(255,160,60,0.45)');
      gr.addColorStop(1, 'rgba(255,120,30,0)');
      cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
      haloTexture = new THREE.CanvasTexture(cv);
    } catch (e) { haloTexture = null; }
  }
  const haloMat = new THREE.SpriteMaterial({
    map: haloTexture, color: 0xffb14a, transparent: true, opacity: 0, depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  function addLantern(parent, x, y, z, s) {
    s = s || 1;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.16 * s, 0.22 * s, 0.16 * s), lanternGlassMat);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.13 * s, 0.1 * s, 4), lanternMetalMat);
    cap.position.y = 0.16 * s; cap.rotation.y = Math.PI / 4;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.19 * s, 0.04 * s, 0.19 * s), lanternMetalMat);
    base.position.y = -0.13 * s;
    g.add(glass, cap, base);
    if (haloTexture) {
      const halo = new THREE.Sprite(haloMat);
      halo.scale.set(1.5 * s, 1.5 * s, 1);
      g.add(halo);
    }
    parent.add(g);
    return g;
  }

  // ================================================================= CITIZENS
  const CITIZEN_COUNT = 48;

  // ---- routes
  function makePath(pts, loop) {
    const p = pts.map((q) => ({ x: q[0], z: q[1] }));
    const n = p.length;
    const segs = loop ? n : n - 1;
    const cum = [0];
    for (let i = 0; i < segs; i++) {
      const a = p[i], b = p[(i + 1) % n];
      cum.push(cum[i] + Math.hypot(b.x - a.x, b.z - a.z));
    }
    return { pts: p, cum, len: cum[segs], loop, segs };
  }
  const _samp = { x: 0, z: 0, dx: 0, dz: 1 };
  function samplePath(path, s, out) {
    const len = path.len;
    let d, sign = 1;
    if (path.loop) {
      d = ((s % len) + len) % len;
    } else {
      const m = ((s % (2 * len)) + 2 * len) % (2 * len);
      if (m <= len) d = m; else { d = 2 * len - m; sign = -1; }
    }
    let i = 0;
    while (i < path.segs - 1 && path.cum[i + 1] < d) i++;
    const a = path.pts[i], b = path.pts[(i + 1) % path.pts.length];
    const sl = (path.cum[i + 1] - path.cum[i]) || 1;
    const f = (d - path.cum[i]) / sl;
    out.x = a.x + (b.x - a.x) * f;
    out.z = a.z + (b.z - a.z) * f;
    out.dx = ((b.x - a.x) / sl) * sign;
    out.dz = ((b.z - a.z) / sl) * sign;
    return out;
  }
  const ROUTES = {
    WQ_EDGE: makePath([[-13.5, -38], [-13.5, 12]], false),
    EQ_EDGE: makePath([[13.5, -38], [13.5, 12]], false),
    WQ_INNER: makePath([[-22, 12], [-22, -38]], false),
    EQ_INNER: makePath([[22, 12], [22, -38]], false),
    WQ_LOOP: makePath([[-14.8, -34], [-14.8, 8], [-21, 8], [-21, -34]], true),
    EQ_LOOP: makePath([[14.8, -34], [14.8, 8], [21, 8], [21, -34]], true),
    BR_N: makePath([[-13, 4], [13, 4]], false),
    BR_S: makePath([[-13, -24], [13, -24]], false),
    PIER_LOOP: makePath([[15.5, 19.5], [15.5, 40], [24.5, 40], [24.5, 19.5]], true),
    PIER_SPINE: makePath([[20, 16], [20, 40]], false),
    TERR_W: makePath([[-46, -52.5], [-12, -52.5], [-12, -62], [-46, -62]], true),
    TERR_E: makePath([[46, -52.5], [12, -52.5], [12, -62], [46, -62]], true),
    TERR_MID: makePath([[-10, -52.5], [10, -52.5], [10, -62], [-10, -62]], true),
    PROM_W: makePath([[-52, 13.2], [-14, 13.2]], false),
    PROM_E: makePath([[12.5, 13.2], [52, 13.2]], false),
  };

  // ---- standing spots: [x, z, faceDx, faceDz]
  const STALL_Z = [-2, -7, -12, -17, -22, -27, -32, -37];
  const WEST_STALLS = STALL_Z.map((z) => [-19, z, 1, 0]);
  const EAST_STALLS = STALL_Z.map((z) => [19, z, -1, 0]);
  const PIER_FISH = [[16, 40.6, 0, 1], [19.5, 40.6, 0, 1], [22.5, 40.6, 0, 1], [25, 40.6, 0, 1]];
  const PIER_WORK = [[17, 24, 1, 0], [22.5, 28, 1, 0], [17.5, 31, -1, 0]];
  const TAVERN_SPOTS = [[18.5, 8.5], [20.5, 10], [22.2, 8], [19.8, 6], [21.5, 5.2], [23.5, 9.5], [17.5, 6.5], [24, 6.5], [16.5, 9.5], [22.5, 11.5], [20, 12.2], [24.5, 12]]
    .map((s) => [s[0], s[1], 0.4, -0.9]);
  const GUILD_SPOTS = [[-18.5, 8.5], [-20.5, 10], [-22.2, 8], [-19.8, 6], [-21.5, 5.2], [-23.5, 9.5], [-17.5, 6.5], [-24, 6.5], [-16.5, 9.5], [-22.5, 11.5], [-20, 12.2], [-24.5, 12]]
    .map((s) => [s[0], s[1], -0.4, -0.9]);
  const TERR_SPOTS_E = [[-30, -58, 1, 0.1], [30, -58, 1, 0.1], [0, -56, 1, 0.1]];
  const TERR_SPOTS_W = [[-30, -58, -0.8, 0.5], [30, -58, -0.8, 0.5], [0, -56, -0.8, 0.5]];
  const SUNSET_PROM = [[-40, 13.2, -0.55, 0.8], [-33, 13.2, -0.55, 0.8], [-26, 13.2, -0.55, 0.8], [-19, 13.2, -0.55, 0.8],
    [19, 13.2, -0.55, 0.8], [27, 13.2, -0.55, 0.8], [35, 13.2, -0.55, 0.8], [43, 13.2, -0.55, 0.8]];
  const LAMP_SPOTS = [[-13.5, -10, 1, 0], [13.5, -10, -1, 0], [-13.5, -30, 1, 0], [13.5, -30, -1, 0]];
  const BRIDGE_HEADS = [[-13, 4, 1, 0], [13, -24, -1, 0], [13, 4, -1, 0]];
  const TAVERN_DOOR = [[22.8, 4.6, 0, -1], [18.2, 4.6, 0, -1]];

  const SUNSET_FACE_DEFAULT = [-0.55, 0.8];

  // ---- schedule entry builders
  const walk = (act, route, speed, o) => Object.assign({ act, kind: 'walk', route, speed: speed || 1.1 }, o || {});
  const carry = (act, route, speed, o) => Object.assign({ act, kind: 'walk', route, speed: speed || 1.0, carry: true }, o || {});
  const stand = (act, spot, o) => Object.assign({ act, kind: 'stand', spot }, o || {});
  const indoors = (act) => ({ act: act || 'Indoors (home / shop upstairs)', kind: 'indoors' });

  // ---- archetypes: 48 citizens total. ctx.tav / ctx.guild hand out distinct gathering spots per time-of-day.
  const ARCH = [
    { key: 'fisher', profession: 'Harbor Fisher', count: 4, zones: ['EAST_PIER'], sched: (k) => ({
      SUNRISE: stand('Fishing off the East Pier', PIER_FISH[k % 4], { kind: 'fish' }),
      DAYLIGHT: stand('Selling the morning catch at East Quay stall', EAST_STALLS[k % 5], { kind: 'work' }),
      SUNSET: walk('Evening stroll along East Quay', 'EQ_EDGE', 0.95),
      NIGHT: indoors('Asleep at home (fisher cottage)'),
    }) },
    { key: 'dockhand', profession: 'Dockhand', count: 3, zones: ['HARBOR_PIER'], sched: (k) => ({
      SUNRISE: carry('Hauling crates along the East Pier', 'PIER_LOOP', 1.0),
      DAYLIGHT: k === 1 ? carry('Ferrying cargo along the pier', 'PIER_SPINE', 1.0)
        : stand('Loading cargo at the pier', PIER_WORK[k % 3], { kind: 'work' }),
      SUNSET: walk('Heading home along East Quay', 'EQ_INNER', 1.1),
      NIGHT: indoors('Resting in dockside lodging'),
    }) },
    { key: 'baker', profession: 'Baker', count: 2, zones: ['WEST_QUAY'], sched: (k) => ({
      SUNRISE: stand("Opening the Baker's Hearth stall", WEST_STALLS[k], { kind: 'work' }),
      DAYLIGHT: stand('Selling fresh bread at the market', WEST_STALLS[k], { kind: 'work' }),
      SUNSET: walk('Closing up and strolling West Quay', 'WQ_LOOP', 0.95),
      NIGHT: indoors('Asleep above the bakery'),
    }) },
    { key: 'merchant', profession: 'Quay Merchant', count: 5, zones: ['WEST_QUAY', 'EAST_QUAY'], sched: (k, ctx) => {
      const west = k % 2 === 0;
      const stall = (west ? 2 : 4) + (k >> 1);
      const stalls = west ? WEST_STALLS : EAST_STALLS;
      return {
        SUNRISE: stand('Opening the market stall', stalls[stall], { kind: 'work' }),
        DAYLIGHT: k < 3 ? stand('Hawking wares at the market stall', stalls[stall], { kind: 'work' })
          : walk('Delivering goods along the quay', west ? 'WQ_INNER' : 'EQ_INNER', 1.2),
        SUNSET: stand(west ? 'Gathering outside the Harbor Guildhall' : 'Gathering outside The Lantern & Tide',
          west ? ctx.guild('SUNSET') : ctx.tav('SUNSET')),
        NIGHT: indoors('Counting the day\'s takings at home'),
      };
    } },
    { key: 'shopper', profession: 'Shopper', count: 8, zones: ['WEST_QUAY', 'EAST_QUAY'], sched: (k, ctx) => {
      const dayRoutes = ['BR_N', 'BR_S', 'WQ_LOOP', 'WQ_INNER', 'EQ_LOOP', 'EQ_INNER', 'BR_S', 'WQ_LOOP'];
      const dayActs = ['Shopping across the arched bridge', 'Shopping across the arched bridge',
        'Browsing the West Quay market', 'Browsing the West Quay market',
        'Browsing the East Quay market', 'Browsing the East Quay market',
        'Crossing the arched bridge with a basket', 'Browsing the West Quay market'];
      return {
        SUNRISE: k < 2 ? walk('Early bridge walker', k === 0 ? 'BR_S' : 'BR_N', 1.3) : indoors('Still at home'),
        DAYLIGHT: walk(dayActs[k], dayRoutes[k], 1.05 + (k % 3) * 0.12),
        SUNSET: k < 4 ? walk('Evening promenade by the harbor', k % 2 ? 'PROM_E' : 'PROM_W', 0.9, { lantern: true })
          : (k === 7 ? stand('Evening guest at The Lantern & Tide', ctx.tav('SUNSET'), { lantern: true })
            : stand(k < 6 ? 'Evening guest at The Lantern & Tide' : 'Evening guest at the Guildhall',
              k < 6 ? ctx.tav('SUNSET') : ctx.guild('SUNSET'))),
        NIGHT: k === 7 ? stand('Late reveler on the tavern doorstep', ctx.tav('NIGHT'), { lantern: true })
          : indoors('Indoors by a warm lit window'),
      };
    } },
    { key: 'commuter', profession: 'Bridge Commuter', count: 3, zones: ['WEST_QUAY', 'EAST_QUAY'], sched: (k) => ({
      SUNRISE: walk('Early commute over the arched bridge', k % 2 ? 'BR_N' : 'BR_S', 1.4),
      DAYLIGHT: walk('Crossing the arched bridge', k === 1 ? 'BR_S' : 'BR_N', 1.25),
      SUNSET: walk('Heading home over the bridge', k === 2 ? 'BR_N' : 'BR_S', 1.3),
      NIGHT: indoors('Home for the evening'),
    }) },
    { key: 'shipwright', profession: 'Shipwright', count: 3, zones: ['HARBOR_PIER'], sched: (k) => ({
      SUNRISE: walk("Walking to the shipwright's yard", 'PIER_SPINE', 1.2),
      DAYLIGHT: stand('Shaping hull timbers by the pier', PIER_WORK[k % 3], { kind: 'work' }),
      SUNSET: walk('Walking home from the yard', 'EQ_INNER', 1.1),
      NIGHT: indoors('Resting after a day at the slipway'),
    }) },
    { key: 'scholar', profession: 'Scholar', count: 3, zones: ['UPPER_TERRACE'], sched: (k) => ({
      SUNRISE: stand('Greeting the sunrise in the hanging gardens', TERR_SPOTS_E[k % 3]),
      DAYLIGHT: walk('Strolling the Upper Terrace gardens', ['TERR_W', 'TERR_E', 'TERR_MID'][k % 3], 0.8),
      SUNSET: stand('Watching the sunset from the terrace', TERR_SPOTS_W[k % 3]),
      NIGHT: k === 0 ? stand('Stargazing on the terrace', [0, -56, 0, 1]) : indoors('Reading by candlelight'),
    }) },
    { key: 'promenader', profession: 'Harbor Promenader', count: 3, zones: ['WEST_QUAY', 'EAST_QUAY'], sched: (k) => ({
      SUNRISE: indoors('Still at home'),
      DAYLIGHT: walk('Taking the harbor air', k % 2 ? 'PROM_E' : 'PROM_W', 0.9),
      SUNSET: stand('Golden-hour promenade facing the sunset harbor', SUNSET_PROM[(k * 3) % 8], { lantern: true }),
      NIGHT: indoors('Home after the promenade'),
    }) },
    { key: 'lighter', profession: 'Lantern-Lighter', count: 2, zones: ['WEST_QUAY', 'EAST_QUAY'], sched: (k) => ({
      SUNRISE: walk('Snuffing the quay lanterns', k ? 'EQ_EDGE' : 'WQ_EDGE', 1.2),
      DAYLIGHT: stand('Trimming wicks and polishing lamp posts', LAMP_SPOTS[k * 2], { kind: 'work' }),
      SUNSET: walk('Lighting the quay lanterns', k ? 'EQ_EDGE' : 'WQ_EDGE', 1.25, { lantern: true }),
      NIGHT: walk('Tending the lantern posts', k ? 'EQ_INNER' : 'WQ_INNER', 1.0, { lantern: true }),
    }) },
    { key: 'watchman', profession: 'Night Watchman', count: 6, zones: ['WEST_QUAY', 'EAST_QUAY'], sched: (k, ctx) => {
      const nightRoutes = ['WQ_EDGE', 'EQ_EDGE', 'BR_N', 'BR_S', 'PIER_LOOP'];
      const sunsetRoutes = ['WQ_INNER', 'EQ_INNER', 'BR_N', 'BR_S', 'PIER_LOOP', null];
      return {
        SUNRISE: walk('Finishing the night watch, heading home', k % 2 ? 'EQ_EDGE' : 'WQ_EDGE', 1.3),
        DAYLIGHT: k < 3 ? indoors('Sleeping after the night watch')
          : stand('Guarding the bridge head', BRIDGE_HEADS[k - 3]),
        SUNSET: sunsetRoutes[k] ? walk('Starting the watch with a lantern', sunsetRoutes[k], 1.15, { lantern: true })
          : stand('Starting the watch at the tavern', TAVERN_DOOR[0], { lantern: true }),
        NIGHT: k < 5 ? walk('Night patrol with an amber lantern', nightRoutes[k], 1.05, { lantern: true })
          : stand('Watching the tavern doorstep with a lantern', TAVERN_DOOR[1], { lantern: true }),
      };
    } },
    { key: 'musician', profession: 'Street Musician', count: 3, zones: ['TAVERN_ROW'], sched: (k, ctx) => ({
      SUNRISE: indoors('Sleeping late'),
      DAYLIGHT: k === 0 ? stand('Busking on the Guildhall steps', GUILD_SPOTS[11], { kind: 'music' }) : indoors('Rehearsing indoors'),
      SUNSET: stand('Playing outside The Lantern & Tide', ctx.tav('SUNSET'), { kind: 'music', lantern: true }),
      NIGHT: stand('Playing on the tavern doorstep', ctx.tav('NIGHT'), { kind: 'music', lantern: true }),
    }) },
    { key: 'keeper', profession: 'Tavern Keeper', count: 1, zones: ['EAST_QUAY'], sched: () => ({
      SUNRISE: stand('Opening the Lantern & Tide shutters', TAVERN_DOOR[0]),
      DAYLIGHT: stand('Wiping patio tables', [19.5, 9.5, 0.4, -0.9], { kind: 'work' }),
      SUNSET: stand('Serving the patio tables', [20.5, 7.8, 0.4, -0.9], { kind: 'work' }),
      NIGHT: stand('Welcoming guests at the doorstep', [21.2, 4.4, 0, 1]),
    }) },
    { key: 'harbormaster', profession: 'Harbor Master', count: 1, zones: ['HARBOR_PIER'], sched: () => ({
      SUNRISE: walk('Inspecting the pier at dawn', 'PIER_SPINE', 1.1),
      DAYLIGHT: stand('Checking ferry manifests at the gangway', [25.2, 31, 1, 0], { kind: 'work' }),
      SUNSET: walk('Evening pier inspection', 'PIER_SPINE', 1.0, { lantern: true }),
      NIGHT: stand('On gangway duty beside the ferry', [25.2, 31, 1, 0]),
    }) },
    { key: 'deckhand', profession: 'Ferry Deckhand', count: 1, zones: ['HARBOR_PIER'], sched: () => ({
      SUNRISE: stand('Readying the Atlantis Harbor Ferry', [25.3, 35.5, 1, 0], { kind: 'work' }),
      DAYLIGHT: stand('Tending the ferry gangway', [25.3, 35.5, 1, 0]),
      SUNSET: stand('Lighting the ferry deck lanterns', [25.3, 35.5, 1, 0], { lantern: true }),
      NIGHT: stand('Keeping ferry watch', [25.3, 35.5, 1, 0]),
    }) },
  ];

  const NAMES = ['Aelira Venn', 'Kostas Marn', 'Thessaly Orin', 'Dorian Vael', 'Nerissa Quill', 'Caldor Fenn', 'Maris Thale', 'Ilyon Drave',
    'Selene Corwin', 'Teodor Brask', 'Oriel Nash', 'Pelagia Roth', 'Hadrian Sole', 'Lysandra Pike', 'Corvin Ashby', 'Naia Tideman',
    'Bastian Orrel', 'Ione Marsh', 'Evander Kell', 'Thalia Wren', 'Octavian Lowe', 'Mirela Dusk', 'Jasper Coil', 'Anemone Rhy',
    'Gideon Salt', 'Calista Verne', 'Rowan Keel', 'Odessa Lark', 'Perrin Gale', 'Zephyra Holt', 'Matthias Oar', 'Liora Finch',
    'Tobias Reef', 'Aurelia Cray', 'Silas Brine', 'Marisol Fenwick', 'Ptolemy Crane', 'Elowen Bright', 'Dmitri Anchor', 'Vesna Quay',
    'Cassian Drift', 'Yara Lumen', 'Fenwick Gull', 'Isolde Tarn', 'Barnaby Keel', 'Sabine Coralis', 'Lucan Mast', 'Phaedra Wick'];

  const TUNICS = [0x2f6f8f, 0x8a3b32, 0x3f7a58, 0xb98a2e, 0x5b4a8a, 0x7a5a3a, 0x2a4a6e, 0x9a5a2a];
  const CLOAKS = [0xc89b3c, 0x1f4f5f, 0x7a2a3a, 0x3d6b4a, 0xe0d2b0, 0x4a3b68, 0xa5532c, 0x234a7a];
  const SKINS = [0xf0c8a0, 0xd9a577, 0xb97d52, 0x8d5a3a, 0xe8b98f, 0xc68a5e];
  const HAIRS = [0x2a1d12, 0x4a3020, 0x8a6a3a, 0x1a1a1a, 0xc0b090, 0x6a2a1a];
  const PANTS = [0x3a3028, 0x2a2f3a, 0x4a3a2a, 0x30363a];
  const PROF_TUNIC = { watchman: 0x23384f, lighter: 0xb87a2a, musician: 0x7a2a5a, harbormaster: 0x1f3a5f, deckhand: 0x8a6a2a, keeper: 0x6b3a2a, baker: 0xe8e0c8, scholar: 0x4a3a7a };
  const PROF_CLOAK = { watchman: 0x8a1f1f, lighter: 0x3a2a1a, musician: 0xd9a52e, harbormaster: 0xc89b3c, deckhand: 0xb8872e, scholar: 0x2f6f8f };

  // ---- build citizen records
  const hash01 = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const ctxCounters = { tav: {}, guild: {} };
  const ctx = {
    tav: (tod) => { const i = ctxCounters.tav[tod] = (ctxCounters.tav[tod] || 0) + 1; return TAVERN_SPOTS[(i - 1) % TAVERN_SPOTS.length]; },
    guild: (tod) => { const i = ctxCounters.guild[tod] = (ctxCounters.guild[tod] || 0) + 1; return GUILD_SPOTS[(i - 1) % GUILD_SPOTS.length]; },
  };
  function doorFor(zone, n) {
    switch (zone) {
      case 'WEST_QUAY': return [-27, -34 + ((n * 7) % 46)];
      case 'EAST_QUAY': return [27, -34 + ((n * 7) % 46)];
      case 'HARBOR_PIER': return [18 + (n % 5), 17];
      case 'EAST_PIER': return [22 + (n % 3), 17];
      case 'UPPER_TERRACE': return [((n * 13) % 80) - 40, -64];
      case 'TAVERN_ROW': return [27, 8];
      default: return [27, 0];
    }
  }

  const citizens = [];
  const citizensMeta = [];
  (function buildRecords() {
    let idx = 0;
    ARCH.forEach((a) => {
      for (let k = 0; k < a.count; k++) {
        const i = idx++;
        const zone = a.zones[k % a.zones.length];
        const sched = a.sched(k, ctx);
        const door = doorFor(zone, i);
        const c = {
          index: i,
          id: 'WF-CIT-' + String(i + 1).padStart(2, '0'),
          name: NAMES[i] || ('Citizen ' + (i + 1)),
          profession: a.profession,
          archKey: a.key,
          homeZone: zone,
          door: { x: door[0], z: door[1] },
          sched,
          seed: hash01(i + 1),
          scale: 0.93 + hash01(i + 40) * 0.15,
          phaseOffset: hash01(i + 90),
          jx: (hash01(i + 5) - 0.5) * 0.5,
          jz: (hash01(i + 9) - 0.5) * 0.5,
          // runtime
          x: door[0], z: door[1], y: 2.4, yaw: hash01(i + 3) * TAU, gait: hash01(i + 7) * TAU,
          hidden: false, moving: false, speedNow: 0, lanternOn: false, lastEntry: null,
          tunic: PROF_TUNIC[a.key] != null ? PROF_TUNIC[a.key] : TUNICS[(i * 3 + 1) % TUNICS.length],
          cloak: PROF_CLOAK[a.key] != null ? PROF_CLOAK[a.key] : CLOAKS[(i * 5 + 2) % CLOAKS.length],
          skin: SKINS[i % SKINS.length],
          hair: HAIRS[(i * 7 + 1) % HAIRS.length],
          pants: PANTS[i % PANTS.length],
        };
        citizens.push(c);
        const act = {}; const lan = {};
        TODS.forEach((t) => { act[t] = c.sched[t].act; lan[t] = !!c.sched[t].lantern && c.sched[t].kind !== 'indoors'; });
        citizensMeta.push({
          id: c.id, name: c.name, profession: c.profession, homeZone: c.homeZone,
          activitiesByTime: act, lanternByTime: lan,
        });
      }
    });
  })();

  // ---- instanced articulated body parts
  const N = citizens.length;
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0.0 });
  const clothMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, metalness: 0.0 });
  const cloakMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0.0, side: THREE.DoubleSide });
  const crateMat = M('agedTimber', std(0x6b4a2a));

  const gTorso = new THREE.CylinderGeometry(0.2, 0.17, 0.58, 10); gTorso.scale(1, 1, 0.66); gTorso.translate(0, 1.11, 0);
  const gCloak = new THREE.CylinderGeometry(0.22, 0.33, 0.78, 12, 1, true, Math.PI * 0.5, Math.PI); gCloak.translate(0, 1.0, -0.02);
  const gHead = new THREE.SphereGeometry(0.115, 12, 10); gHead.scale(1, 1.12, 1); gHead.translate(0, 1.52, 0.01);
  const gHair = new THREE.SphereGeometry(0.128, 12, 8, 0, TAU, 0, Math.PI * 0.55); gHair.translate(0, 1.545, -0.005);
  const gArm = new THREE.CylinderGeometry(0.05, 0.042, 0.6, 7); gArm.translate(0, -0.3, 0);
  const gLeg = new THREE.CylinderGeometry(0.075, 0.062, 0.8, 7); gLeg.translate(0, -0.4, 0);
  const gGlass = new THREE.BoxGeometry(0.1, 0.14, 0.1);
  const gCap = new THREE.ConeGeometry(0.085, 0.07, 4); gCap.rotateY(Math.PI / 4);
  const gCrate = new THREE.BoxGeometry(0.36, 0.24, 0.3);

  function inst(name, geo, mat) {
    const m = new THREE.InstancedMesh(geo, mat, N);
    m.name = name;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    rootGroup.add(m);
    return m;
  }
  const pTorso = inst('Citizen_Torsos', gTorso, clothMat);
  const pCloak = inst('Citizen_Cloaks', gCloak, cloakMat);
  const pHead = inst('Citizen_Heads', gHead, skinMat);
  const pHair = inst('Citizen_Hair', gHair, clothMat);
  const pArmL = inst('Citizen_ArmsLeft', gArm, clothMat);
  const pArmR = inst('Citizen_ArmsRight', gArm, clothMat);
  const pLegL = inst('Citizen_LegsLeft', gLeg, clothMat);
  const pLegR = inst('Citizen_LegsRight', gLeg, clothMat);
  const pGlass = inst('Citizen_LanternGlass', gGlass, lanternGlassMat);
  const pCap = inst('Citizen_LanternCaps', gCap, lanternMetalMat);
  const pCrate = inst('Citizen_Crates', gCrate, crateMat);

  const _col = new THREE.Color();
  citizens.forEach((c, i) => {
    pTorso.setColorAt(i, _col.set(c.tunic));
    pCloak.setColorAt(i, _col.set(c.cloak));
    pHead.setColorAt(i, _col.set(c.skin));
    pHair.setColorAt(i, _col.set(c.hair));
    pArmL.setColorAt(i, _col.set(c.tunic));
    pArmR.setColorAt(i, _col.set(c.tunic));
    pLegL.setColorAt(i, _col.set(c.pants));
    pLegR.setColorAt(i, _col.set(c.pants));
  });
  [pTorso, pCloak, pHead, pHair, pArmL, pArmR, pLegL, pLegR].forEach((m) => { if (m.instanceColor) m.instanceColor.needsUpdate = true; });

  // pooled warm point lights that follow lantern bearers
  const LIGHT_POOL = 3;
  // three r155+ uses physical light units (candela); older builds use legacy units
  const LIGHT_UNIT = (parseInt(THREE.REVISION, 10) || 160) >= 155 ? 9 : 1;
  const lanternLights = [];
  for (let i = 0; i < LIGHT_POOL; i++) {
    const l = new THREE.PointLight(0xffa640, 0, 11, 2);
    l.name = 'CitizenLanternLight_' + i;
    rootGroup.add(l);
    lanternLights.push(l);
  }

  // scratch objects
  const AX = new THREE.Vector3(1, 0, 0);
  const AY = new THREE.Vector3(0, 1, 0);
  const V_ONE = new THREE.Vector3(1, 1, 1);
  const _p = new THREE.Vector3(), _s = new THREE.Vector3();
  const _qYaw = new THREE.Quaternion(), _qPitch = new THREE.Quaternion(), _qLimb = new THREE.Quaternion();
  const _R = new THREE.Matrix4(), _L = new THREE.Matrix4(), _MM = new THREE.Matrix4();
  const ZERO_M = new THREE.Matrix4().makeScale(0, 0, 0);

  const SHOULDER_Y = 1.34, SHOULDER_X = 0.27, HIP_Y = 0.82, HIP_X = 0.1, ARM_LEN = 0.6;

  function setLimb(mesh, i, sx, sy, sz, ang) {
    _qLimb.setFromAxisAngle(AX, ang);
    _p.set(sx, sy, sz);
    _L.compose(_p, _qLimb, V_ONE);
    _MM.multiplyMatrices(_R, _L);
    mesh.setMatrixAt(i, _MM);
  }
  function setLocalT(mesh, i, x, y, z) {
    _L.makeTranslation(x, y, z);
    _MM.multiplyMatrices(_R, _L);
    mesh.setMatrixAt(i, _MM);
  }

  // ---- movement helpers
  function snapWalkable(x, z, tx, tz) {
    if (tz < -48) {
      return [clamp(x, -55, 55), clamp(z, -65, -49.5)];
    }
    let nx = x, nz = z;
    if (nz > 15) {
      if (nx >= 14 && nx <= 26) nz = Math.min(nz, 42);
      else nz = 14.8;
    }
    nz = clamp(nz, -41, 42);
    if (Math.abs(tx) >= 11.5) {
      const sg = tx < 0 ? -1 : 1;
      nx = sg * clamp(Math.abs(nx) * (nx * sg < 0 ? 0 : 1), 12, 54);
    } else {
      nx = clamp(nx, -54, 54);
    }
    return [nx, nz];
  }

  const _tgt = { x: 0, z: 0, dx: 0, dz: 1, path: false, moving: false };
  function computeTarget(c, e, t) {
    const o = _tgt;
    o.path = false; o.moving = false;
    if (e.kind === 'indoors') {
      o.x = c.door.x; o.z = c.door.z; o.dx = 0; o.dz = 1;
      return o;
    }
    if (e.route) {
      const path = ROUTES[e.route];
      samplePath(path, c.phaseOffset * path.len + t * e.speed, _samp);
      o.x = _samp.x; o.z = _samp.z; o.dx = _samp.dx; o.dz = _samp.dz;
      o.path = true; o.moving = true;
      return o;
    }
    const s = e.spot;
    o.x = s[0] + c.jx; o.z = s[1] + c.jz;
    o.dx = s[2] != null ? s[2] : 0; o.dz = s[3] != null ? s[3] : 1;
    return o;
  }

  const _goal = { x: 0, z: 0 };
  function routeGoal(px, pz, tx, tz) {
    _goal.x = tx; _goal.z = tz;
    if (pz > 15 && tz <= 15 && px >= 14) {            // coming off the pier
      _goal.x = clamp(px, 14.6, 25.4); _goal.z = 14.5;
      if (pz < 18.5) { _goal.x = tx; _goal.z = tz; }
    }
    if (pz > -46 && tz > -46) {
      const cross = (px < -9.5 && tx > 9.5) || (px > 9.5 && tx < -9.5);
      if (cross) {
        const bz = (pz + tz) * 0.5 > -10 ? 4 : -24;
        const sx = px < 0 ? -1 : 1;
        if (Math.abs(px) >= 11.5 && Math.abs(pz - bz) > 0.5) { _goal.x = sx * 12.2; _goal.z = bz; }
        else { _goal.x = -sx * 12.2; _goal.z = bz; }
      }
    }
    return _goal;
  }

  let curTod = null;
  const CATCHUP_SPEED = 3.3;

  function applyCitizenPose(c, i, t, dt) {
    if (c.hidden) {
      [pTorso, pCloak, pHead, pHair, pArmL, pArmR, pLegL, pLegR, pGlass, pCap, pCrate].forEach((m) => m.setMatrixAt(i, ZERO_M));
      return null;
    }
    const e = c.lastEntry;
    const sc = c.scale;
    const walking = c.moving;
    const speed = c.speedNow;
    let swing = 0;
    let amp = 0;
    if (walking) {
      amp = clamp(0.22 + speed * 0.3, 0.3, 0.9);
      swing = Math.sin(c.gait) * amp;
    }
    const bob = walking ? Math.abs(Math.cos(c.gait)) * 0.035 : Math.sin(t * 1.6 + i) * 0.004;
    let yaw = c.yaw;
    let lean = walking ? 0.05 : 0;
    let angL = walking ? swing : 0.04 * Math.sin(t * 1.2 + i);
    let angR = walking ? -swing : -0.04 * Math.sin(t * 1.2 + i);
    let legL = walking ? -swing : 0;
    let legR = walking ? swing : 0;
    let crate = false;
    const kind = e ? e.kind : 'stand';
    if (!walking) {
      if (kind === 'work') {
        angR = -0.9 + 0.7 * Math.sin(t * 5.2 + i * 1.7);
        angL = -0.5 + 0.25 * Math.sin(t * 2.6 + i);
        lean = 0.12;
      } else if (kind === 'fish') {
        const tug = Math.max(0, Math.sin(t * 0.7 + i * 2.1)) * 0.25 * Math.max(0, Math.sin(t * 6 + i));
        angR = -1.05 - tug; angL = -0.95 - tug * 0.6;
        lean = 0.04;
      } else if (kind === 'music') {
        angR = -1.15 + 0.22 * Math.sin(t * 7.5 + i);
        angL = -1.0 + 0.16 * Math.sin(t * 7.5 + 1.2 + i);
        yaw += Math.sin(t * 2.2 + i) * 0.1;
        lean = 0.03 + Math.abs(Math.sin(t * 4.4 + i)) * 0.04;
      } else if (kind === 'stand' && e && e.lantern) {
        angR = -0.75; // holding lantern out
      }
    } else if (e && e.carry) {
      angL = -1.15; angR = -1.15; crate = true;
    }
    const lit = c.lanternOn && !(e && e.carry);
    if (lit && walking) { angR = -0.78 + 0.1 * Math.sin(c.gait); }
    if (lit && !walking && kind !== 'music') { angR = -0.78; }

    _p.set(c.x, c.y + bob * sc, c.z);
    _qYaw.setFromAxisAngle(AY, yaw);
    _qPitch.setFromAxisAngle(AX, lean);
    _qYaw.multiply(_qPitch);
    _s.set(sc, sc, sc);
    _R.compose(_p, _qYaw, _s);

    pTorso.setMatrixAt(i, _R);
    pCloak.setMatrixAt(i, _R);
    pHead.setMatrixAt(i, _R);
    pHair.setMatrixAt(i, _R);
    setLimb(pArmL, i, SHOULDER_X, SHOULDER_Y, 0, angL);
    setLimb(pArmR, i, -SHOULDER_X, SHOULDER_Y, 0, angR);
    setLimb(pLegL, i, HIP_X, HIP_Y, 0, legL);
    setLimb(pLegR, i, -HIP_X, HIP_Y, 0, legR);

    let lightPos = null;
    if (lit) {
      const hx = -SHOULDER_X - 0.02;
      const hy = SHOULDER_Y - ARM_LEN * Math.cos(angR) - 0.13;
      const hz = -ARM_LEN * Math.sin(angR) + 0.03;
      setLocalT(pGlass, i, hx, hy, hz);
      setLocalT(pCap, i, hx, hy + 0.105, hz);
      _p.set(hx, hy, hz).applyMatrix4(_R);
      lightPos = _p;
    } else {
      pGlass.setMatrixAt(i, ZERO_M);
      pCap.setMatrixAt(i, ZERO_M);
    }
    if (crate) setLocalT(pCrate, i, 0, 1.12, 0.36); else pCrate.setMatrixAt(i, ZERO_M);
    return lightPos;
  }

  const lit = [];
  function updateCitizens(dt, t, tod, changed) {
    lit.length = 0;
    for (let i = 0; i < citizens.length; i++) {
      const c = citizens[i];
      const e = c.sched[tod];
      const tgt = computeTarget(c, e, t);
      if (changed || curTodFirst) {
        // time has moved on: citizens re-appear near their new post and walk the last stretch
        const a = c.seed * TAU;
        let ox = Math.cos(a) * 6.5, oz = Math.sin(a) * 6.5;
        if (Math.abs(tgt.x) < 11) { ox = ox > 0 ? 6.5 : -6.5; oz = 0; }
        const sn = curTodFirst ? [tgt.x, tgt.z] : snapWalkable(tgt.x + ox, tgt.z + oz, tgt.x, tgt.z);
        if (e.kind === 'indoors' && c.hidden && !curTodFirst) { /* already inside */ }
        else { c.x = sn[0]; c.z = sn[1]; c.hidden = false; }
        if (e.kind === 'indoors' && curTodFirst) c.hidden = true;
      }
      c.lastEntry = e;
      c.lanternOn = !!e.lantern && e.kind !== 'indoors';
      let moved = 0;
      const ox0 = c.x, oz0 = c.z;
      if (c.hidden && e.kind === 'indoors') {
        c.x = c.door.x; c.z = c.door.z;
      } else {
        if (c.hidden) { c.hidden = false; c.x = c.door.x; c.z = c.door.z; }
        const gx = tgt.x - c.x, gz = tgt.z - c.z;
        const dist = Math.hypot(gx, gz);
        if (dist < (tgt.path ? 0.35 : 0.12)) {
          c.x = tgt.x; c.z = tgt.z;
        } else {
          const g = routeGoal(c.x, c.z, tgt.x, tgt.z);
          const vx = g.x - c.x, vz = g.z - c.z;
          const vd = Math.hypot(vx, vz) || 1;
          const step = Math.min(vd, CATCHUP_SPEED * dt);
          c.x += (vx / vd) * step; c.z += (vz / vd) * step;
          // reached bridge waypoint? just continue; goal recomputed next frame
        }
        moved = Math.hypot(c.x - ox0, c.z - oz0);
        if (e.kind === 'indoors' && Math.hypot(c.x - c.door.x, c.z - c.door.z) < 0.15) c.hidden = true;
      }
      c.y = groundY(c.x, c.z);
      const sp = dt > 0 ? moved / dt : 0;
      c.speedNow += (sp - c.speedNow) * Math.min(1, dt * 8);
      c.moving = c.speedNow > 0.22;
      if (moved > 1e-5) {
        c.gait += moved * 4.4;
        let want;
        if (tgt.path && moved < 0.2) want = Math.atan2(tgt.dx, tgt.dz);
        else want = Math.atan2(c.x - ox0, c.z - oz0);
        c.yaw = lerpAngle(c.yaw, want, Math.min(1, dt * 10));
      }
      if (!c.moving) {
        const want = Math.atan2(tgt.dx, tgt.dz);
        c.yaw = lerpAngle(c.yaw, want, Math.min(1, dt * 4));
      }
      const lp = applyCitizenPose(c, i, t, dt);
      if (lp) lit.push({ i, x: lp.x, y: lp.y, z: lp.z });
    }
    [pTorso, pCloak, pHead, pHair, pArmL, pArmR, pLegL, pLegR, pGlass, pCap, pCrate].forEach((m) => { m.instanceMatrix.needsUpdate = true; });
    for (let k = 0; k < LIGHT_POOL; k++) {
      const L = lanternLights[k];
      if (lit.length > 0) {
        const pick = lit[Math.floor((k * lit.length) / LIGHT_POOL)];
        L.position.set(pick.x, pick.y + 0.1, pick.z);
        L.intensity = clamp(glow * 0.55, 0, 1.4) * LIGHT_UNIT * (0.92 + 0.08 * Math.sin(t * 9 + k * 2));
      } else {
        L.intensity = 0;
      }
    }
  }
  let curTodFirst = true;

  // ================================================================= VESSELS
  function hullGeometry(L, B, D, sharp, sheer, N_) {
    const Ni = N_ || 28, Mj = 12;
    const pos = [], uv = [], idx = [];
    const pts = { port: [], star: [] };
    for (let i = 0; i <= Ni; i++) {
      const u = i / Ni;
      const z = (u - 0.5) * L;
      const s = Math.sin(Math.PI * u);
      const w = (B / 2) * Math.pow(s, sharp);
      const dep = D * Math.pow(s, 0.45);
      const sy = sheer * Math.pow(Math.abs(2 * u - 1), 2.2);
      for (let j = 0; j <= Mj; j++) {
        const ph = -Math.PI / 2 + (Math.PI * j) / Mj;
        pos.push(w * Math.sin(ph), sy - dep * Math.cos(ph), z);
        uv.push(u * L * 0.5, (j / Mj) * 2);
      }
      pts.port.push(new THREE.Vector3(-w, sy, z));
      pts.star.push(new THREE.Vector3(w, sy, z));
    }
    for (let i = 0; i < Ni; i++) {
      for (let j = 0; j < Mj; j++) {
        const a = i * (Mj + 1) + j, b = a + 1, c = a + (Mj + 1), d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return { geo: g, rims: pts };
  }
  function deckGeometry(L, B, sharp, y, N_) {
    const Ni = N_ || 20;
    const pos = [], norm = [], uv = [], idx = [];
    for (let i = 0; i <= Ni; i++) {
      const u = i / Ni, z = (u - 0.5) * L;
      const w = (B / 2) * Math.pow(Math.sin(Math.PI * u), sharp) * 0.93;
      pos.push(-w, y, z, w, y, z);
      norm.push(0, 1, 0, 0, 1, 0);
      uv.push(0, u * L * 0.5, 1, u * L * 0.5);
    }
    for (let i = 0; i < Ni; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }
  function buildHull(o) {
    const grp = new THREE.Group();
    const h = hullGeometry(o.L, o.B, o.D, o.sharp, o.sheer);
    const hullMatDS = o.hullMat.clone ? o.hullMat.clone() : o.hullMat;
    hullMatDS.side = THREE.DoubleSide;
    const hull = new THREE.Mesh(h.geo, hullMatDS);
    hull.name = 'Hull';
    grp.add(hull);
    const rr = o.rimR || 0.04;
    ['port', 'star'].forEach((k) => {
      const curve = new THREE.CatmullRomCurve3(h.rims[k]);
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, rr, 6, false), o.rimMat));
    });
    const deck = new THREE.Mesh(deckGeometry(o.L, o.B, o.sharp, o.deckY), o.deckMat || o.hullMat);
    deck.name = 'DeckSole';
    grp.add(deck);
    return grp;
  }
  const mesh = (geo, mat, x, y, z, parent) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (parent) parent.add(m);
    return m;
  };

  const timber = M('agedTimber', std(0x5a3a22, { roughness: 0.85 }));
  const bronze = M('darkBronze', std(0x6a4a22, { metalness: 0.75, roughness: 0.38 }));
  const gold = M('orichalcumGold', std(0xd8a734, { metalness: 0.85, roughness: 0.25 }));
  const lacquer = std(0x15110f, { roughness: 0.3, metalness: 0.15 });
  const clothCream = new THREE.MeshStandardMaterial({ color: 0xf0e6cc, roughness: 0.9, side: THREE.DoubleSide });
  const redCloth = std(0x9a2a2a, { roughness: 0.9 });
  const skinTone = std(0xd9a577, { roughness: 0.8 });
  const shirtWhite = std(0xeeeadd, { roughness: 0.9 });
  const darkCloth = std(0x24303f, { roughness: 0.9 });
  const sailRed = (() => {
    const m = mats && mats.awningCrimson;
    if (m && m.clone) { const c = m.clone(); c.side = THREE.DoubleSide; return c; }
    return new THREE.MeshStandardMaterial({ color: 0xb03a2e, roughness: 0.9, side: THREE.DoubleSide });
  })();
  const sailGold = new THREE.MeshStandardMaterial({ color: 0xe9cf8a, roughness: 0.6, metalness: 0.25, side: THREE.DoubleSide, emissive: 0x3a2a08, emissiveIntensity: 0.25 });

  const vessels = [];
  const vesselsMeta = [];
  const sails = [];

  function makeSail(w, h, mat, parent, x, y, z, billow) {
    const geo = new THREE.PlaneGeometry(w, h, 8, 8);
    const base = geo.attributes.position.array.slice();
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    sails.push({ mesh: m, geo, base, w, h, billow: billow || 0.35, phase: Math.random() * 6 });
    return m;
  }
  function updateSails(t) {
    sails.forEach((s) => {
      const arr = s.geo.attributes.position.array;
      for (let k = 0; k < arr.length; k += 3) {
        const bx = s.base[k], by = s.base[k + 1];
        const fx = bx / s.w + 0.5, fy = by / s.h + 0.5;
        arr[k + 2] = s.billow * Math.sin(Math.PI * fx) * (0.55 + 0.45 * Math.sin(Math.PI * fy)) * (1 + 0.12 * Math.sin(t * 1.7 + s.phase + fx * 3))
          + 0.03 * Math.sin(t * 3.1 + fy * 4 + s.phase);
      }
      s.geo.attributes.position.needsUpdate = true;
      s.geo.computeVertexNormals();
    });
  }

  function registerVessel(o) {
    vessels.push(o);
    vesselsMeta.push(o.meta);
    rootGroup.add(o.group);
  }

  // ---- gondolas
  function buildGondola(name, x0, startOffset, id) {
    const g = new THREE.Group(); g.name = name;
    g.rotation.order = 'YXZ';
    const inner = new THREE.Group(); g.add(inner);
    inner.add(buildHull({ L: 7.0, B: 0.95, D: 0.38, sharp: 0.5, sheer: 0.5, hullMat: lacquer, rimMat: gold, deckY: -0.14, rimR: 0.03 }));
    // bow ferro (iron comb) and stern ornament
    mesh(new THREE.BoxGeometry(0.05, 0.62, 0.3), bronze, 0, 0.62, 3.3, inner).rotation.x = -0.25;
    for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(0.05, 0.08, 0.14), bronze, 0, 0.38 + k * 0.12, 3.43 + 0.0, inner);
    mesh(new THREE.SphereGeometry(0.07, 8, 6), gold, 0, 0.95, 3.26, inner);
    mesh(new THREE.SphereGeometry(0.06, 8, 6), gold, 0, 0.58, -3.33, inner);
    // cushions + felze cabin
    mesh(new THREE.BoxGeometry(0.66, 0.12, 1.25), redCloth, 0, -0.06, 0.55, inner);
    const felze = mesh(new THREE.CylinderGeometry(0.48, 0.48, 1.5, 14, 1, true, Math.PI * 0.5, Math.PI), lacquer, 0, -0.1, 0.55, inner);
    felze.rotation.x = Math.PI / 2;
    felze.material = lacquer.clone(); felze.material.side = THREE.DoubleSide;
    mesh(new THREE.TorusGeometry(0.48, 0.025, 6, 14, Math.PI), gold, 0, -0.1, 1.3, inner);
    mesh(new THREE.TorusGeometry(0.48, 0.025, 6, 14, Math.PI), gold, 0, -0.1, -0.2, inner);
    // lanterns: cabin front + bow post
    mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 6), bronze, 0, 0.55, 1.34, inner);
    addLantern(inner, 0, 0.42, 1.34, 0.9);
    addLantern(inner, 0, 1.18, 3.2, 0.7);
    // gondolier
    const man = new THREE.Group(); man.position.set(0, -0.14, -2.35); inner.add(man);
    mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.8, 7), darkCloth, 0, 0.4, 0, man);
    const torso = mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.56, 9), shirtWhite, 0, 1.08, 0, man);
    mesh(new THREE.TorusGeometry(0.15, 0.03, 5, 12), redCloth, 0, 0.84, 0, man).rotation.x = Math.PI / 2;
    mesh(new THREE.SphereGeometry(0.11, 10, 8), skinTone, 0, 1.5, 0, man);
    mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 14), std(0xd8c070), 0, 1.6, 0, man);
    mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.09, 12), std(0xd8c070), 0, 1.65, 0, man);
    const armsA = mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.6, 6), shirtWhite, 0.2, 1.2, 0.12, man); armsA.rotation.x = -0.9;
    const armsB = mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.6, 6), shirtWhite, -0.2, 1.2, 0.12, man); armsB.rotation.x = -0.9;
    const oar = new THREE.Group(); oar.position.set(0.3, 0.55, -0.35); man.add(oar);
    mesh(new THREE.CylinderGeometry(0.022, 0.022, 3.0, 6), timber, 0, -0.15, 0, oar);
    mesh(new THREE.BoxGeometry(0.03, 0.5, 0.2), timber, 0, -1.6, 0, oar);
    mesh(new THREE.BoxGeometry(0.07, 0.1, 0.07), bronze, 0, 0.0, 0, oar);
    g.position.set(x0, 0.2, -44);
    const meta = { id, name, type: 'CANAL_GONDOLA', route: 'Grand Canal x=' + x0 + ', z=-44..+18 (under both arched bridges)', position: { x: x0, y: 0.2, z: -44 }, lanterns: 2 };
    registerVessel({ id, kind: 'gondola', group: g, inner, man, torso, oar, x0, offset: startOffset, meta });
  }
  buildGondola('Canal Gondola "Tidewhisper"', -3.5, 0, 'WF-VES-01');
  buildGondola('Canal Gondola "Orichalch Dawn"', 3.5, 38, 'WF-VES-02');

  // ---- moored skiffs
  function buildSkiff(name, x, z, yaw, id, ph) {
    const g = new THREE.Group(); g.name = name; g.rotation.order = 'YXZ';
    const inner = new THREE.Group(); g.add(inner);
    inner.add(buildHull({ L: 3.8, B: 1.5, D: 0.5, sharp: 0.45, sheer: 0.3, hullMat: timber, rimMat: bronze, deckY: -0.2, rimR: 0.035 }));
    [-0.8, 0.2, 1.1].forEach((zz) => mesh(new THREE.BoxGeometry(1.2, 0.05, 0.16), timber, 0, 0.0, zz, inner));
    const mast = mesh(new THREE.CylinderGeometry(0.035, 0.05, 2.2, 7), timber, 0, 0.95, 0.85, inner);
    const furled = mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 8), clothCream, 0, 1.0, 0.85, inner); furled.rotation.z = Math.PI / 2;
    mesh(new THREE.BoxGeometry(0.5, 0.25, 0.4), timber, 0.3, -0.05, -0.9, inner); // crate
    const net = mesh(new THREE.SphereGeometry(0.28, 8, 6), std(0x6a7a5a, { roughness: 1 }), -0.35, -0.08, -0.85, inner); net.scale.set(1.2, 0.5, 1);
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 5), timber, -0.5, 0.05, 0.1, inner).rotation.x = 1.3; // oar
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 5), bronze, 0, 0.5, 1.7, inner);
    addLantern(inner, 0, 1.05, 1.7, 0.8);
    g.position.set(x, 0.3, z); g.rotation.y = yaw;
    const meta = { id, name, type: 'MOORED_FISHING_SKIFF', route: 'Moored beside East Pier pilings', position: { x, y: 0.3, z }, lanterns: 1 };
    registerVessel({ id, kind: 'skiff', group: g, inner, x, z, yaw, ph, meta });
  }
  buildSkiff('Fishing Skiff "Saltgull"', 12.2, 27, 0.04, 'WF-VES-03', 0.4);
  buildSkiff('Fishing Skiff "Brinewren"', 12.0, 36.5, -0.06, 'WF-VES-04', 2.1);

  // ---- merchant barge
  (function buildBarge() {
    const id = 'WF-VES-05', name = 'Merchant Sailing Barge "Orichalch Fortune"';
    const g = new THREE.Group(); g.name = name; g.rotation.order = 'YXZ';
    const inner = new THREE.Group(); g.add(inner);
    inner.add(buildHull({ L: 10.5, B: 3.4, D: 0.95, sharp: 0.3, sheer: 0.55, hullMat: timber, rimMat: bronze, deckY: -0.25, rimR: 0.07 }));
    mesh(new THREE.BoxGeometry(3.3, 0.14, 0.2), redCloth, 0, 0.1, 0, inner).visible = false;
    const mast = mesh(new THREE.CylinderGeometry(0.09, 0.14, 9, 8), timber, 0, 4.2, 1.4, inner);
    const yard = mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.4, 6), timber, 0, 6.8, 1.4, inner); yard.rotation.z = Math.PI / 2;
    makeSail(5.0, 4.6, sailRed, inner, 0, 4.4, 1.45, 0.5);
    // small jib
    const jib = new THREE.BufferGeometry();
    jib.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.2, 4.5, 0, 5.8, 1.7, 0, 0.3, 1.7], 3));
    jib.setIndex([0, 1, 2, 0, 2, 1]); jib.computeVertexNormals();
    mesh(jib, clothCream, 0, 0.3, 0, inner);
    // stern cabin
    mesh(new THREE.BoxGeometry(2.1, 1.1, 2.0), timber, 0, 0.35, -3.2, inner);
    const roof = mesh(new THREE.CylinderGeometry(1.15, 1.15, 2.3, 3, 1), M('terracottaRoof', std(0x9a4a2a)), 0, 1.15, -3.2, inner);
    roof.rotation.z = Math.PI / 2; roof.rotation.y = 0; roof.scale.set(1, 1, 0.9); roof.rotation.x = Math.PI / 2; roof.visible = false;
    const roofBox = mesh(new THREE.BoxGeometry(2.4, 0.14, 2.4), M('terracottaRoof', std(0x9a4a2a)), 0, 1.0, -3.2, inner);
    roofBox.rotation.z = 0;
    const ridge = mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 6), bronze, 0, 1.15, -3.2, inner); ridge.rotation.x = Math.PI / 2;
    // cargo: crates + barrels
    [[-0.8, 2.4], [0.7, 2.0], [-0.5, -0.7], [0.85, -0.4]].forEach((p, k) => {
      mesh(new THREE.BoxGeometry(0.8, 0.65, 0.8), timber, p[0], 0.05 + (k % 2) * 0.0, p[1], inner);
    });
    [[0.0, 3.0], [-0.9, 0.7], [0.1, 0.5]].forEach((p) => mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.65, 10), std(0x7a5a32, { roughness: 0.8 }), p[0], 0.05, p[1], inner));
    mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), gold, 0, 0.45, 2.4, inner);
    // lanterns
    [[0, 0.9, 4.9], [-1.0, 1.55, -4.0], [1.0, 1.55, -4.0]].forEach((p) => addLantern(inner, p[0], p[1], p[2], 1.0));
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 5), bronze, 0, 0.55, 4.9, inner);
    // masthead pennant
    const penG = new THREE.PlaneGeometry(1.2, 0.35, 4, 1);
    const pen = mesh(penG, new THREE.MeshStandardMaterial({ color: 0xd8a734, side: THREE.DoubleSide, roughness: 0.7 }), 0.6, 8.6, 1.4, inner);
    g.position.set(0, 0.55, 70);
    const meta = { id, name, type: 'MERCHANT_SAILING_BARGE', route: 'Outer harbor oval z=+58..+82', position: { x: 0, y: 0.55, z: 70 }, lanterns: 3 };
    registerVessel({ id, kind: 'barge', group: g, inner, pen, meta });
  })();

  // ---- Atlantis Harbor Ferry
  const FERRY_DOCK = { x: 28, y: 0.15, z: 34 };
  const v3 = (a) => new THREE.Vector3(a[0], 0.15, a[1]);
  const FERRY_OUT = new THREE.CatmullRomCurve3(
    [[28, 34], [28, 42], [31, 50], [20, 55], [-20, 53], [-60, 53], [-98, 42], [-122, 22]].map(v3), false, 'centripetal');
  const FERRY_BACK = new THREE.CatmullRomCurve3(
    [[-122, 22], [-100, 62], [-50, 68], [0, 64], [30, 54], [32.5, 44], [29, 38.5], [28, 34]].map(v3), false, 'centripetal');
  const OUT_LEN = FERRY_OUT.getLength(), BACK_LEN = FERRY_BACK.getLength();
  const ferryState = { state: 'DOCKED', d: 0, hold: 0, atGate: false, berth: 0, voyages: 0, yaw: 0, pos: { x: FERRY_DOCK.x, y: FERRY_DOCK.y, z: FERRY_DOCK.z } };

  let ferryVessel = null;
  (function buildFerry() {
    const id = 'WF-VES-06', name = 'Atlantis Harbor Ferry';
    const g = new THREE.Group(); g.name = name; g.rotation.order = 'YXZ';
    const inner = new THREE.Group(); g.add(inner);
    [-1.0, 1.0].forEach((hx) => {
      const h = buildHull({ L: 12.4, B: 1.1, D: 1.35, sharp: 0.42, sheer: 0.5, hullMat: bronze, rimMat: gold, deckY: -0.1, rimR: 0.06 });
      h.position.set(hx, 0.9, 0);
      inner.add(h);
    });
    // main deck on crossbeams (hull gunwale at y=0.9 supports the deck)
    mesh(new THREE.BoxGeometry(3.2, 0.22, 10.4), timber, 0, 1.05, 0, inner);
    mesh(new THREE.BoxGeometry(3.4, 0.08, 10.6), gold, 0, 1.18, 0, inner);
    [-4.2, 0, 4.2].forEach((zz) => mesh(new THREE.BoxGeometry(3.6, 0.16, 0.3), bronze, 0, 0.95, zz, inner));
    // cabin pavilion
    mesh(new THREE.BoxGeometry(2.2, 0.2, 4.4), bronze, 0, 1.3, -1.4, inner);
    [[-1.0, -3.4], [1.0, -3.4], [-1.0, 0.6], [1.0, 0.6]].forEach((p) => mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.7, 8), gold, p[0], 2.2, p[1], inner));
    const glassM = new THREE.MeshStandardMaterial({ color: 0x9fd8e8, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.2, emissive: 0xffb25a, emissiveIntensity: 0.05 });
    mesh(new THREE.BoxGeometry(1.9, 1.3, 3.9), glassM, 0, 2.05, -1.4, inner);
    const arch = mesh(new THREE.CylinderGeometry(1.2, 1.2, 4.6, 16, 1, true, Math.PI * 0.5, Math.PI), bronze, 0, 2.95, -1.4, inner);
    arch.rotation.x = Math.PI / 2; arch.scale.set(1, 1, 0.5);
    arch.material = bronze.clone ? bronze.clone() : bronze; arch.material.side = THREE.DoubleSide;
    // mast + golden sail + banner
    mesh(new THREE.CylinderGeometry(0.08, 0.12, 7.4, 8), gold, 0, 4.9, 3.0, inner);
    const sail = makeSail(3.0, 4.4, sailGold, inner, 0, 4.9, 3.1, 0.45);
    const yard = mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.3, 6), gold, 0, 7.15, 3.0, inner); yard.rotation.z = Math.PI / 2;
    const ban = mesh(new THREE.PlaneGeometry(1.4, 0.45, 4, 1), new THREE.MeshStandardMaterial({ color: 0xd8a734, emissive: 0x6a4a10, emissiveIntensity: 0.4, side: THREE.DoubleSide }), 0.8, 8.4, 3.0, inner);
    // figurehead & stern fins
    const fig = mesh(new THREE.ConeGeometry(0.22, 1.2, 8), gold, 0, 1.55, 6.0, inner); fig.rotation.x = Math.PI / 2;
    mesh(new THREE.SphereGeometry(0.2, 10, 8), gold, 0, 1.55, 6.6, inner);
    [-1.0, 1.0].forEach((hx) => mesh(new THREE.BoxGeometry(0.1, 0.9, 0.9), gold, hx, 1.0, -6.3, inner));
    // rails + deck lanterns
    [-1.5, 1.5].forEach((rx) => {
      mesh(new THREE.BoxGeometry(0.06, 0.06, 10.2), gold, rx, 1.85, 0, inner);
      for (let k = 0; k < 6; k++) {
        const rz = -4.8 + k * 1.92;
        mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 5), bronze, rx, 1.5, rz, inner);
        addLantern(inner, rx, 2.05, rz, 0.8);
      }
    });
    // gangway climbing from the ferry deck (y~1.2) to the pier deck (local y~1.85, pier edge at local x=-2)
    const gang = mesh(new THREE.BoxGeometry(1.2, 0.08, 1.0), timber, -2.2, 1.52, 0.0, inner);
    gang.rotation.z = -0.55;
    g.position.set(FERRY_DOCK.x, FERRY_DOCK.y, FERRY_DOCK.z);
    const meta = { id, name, type: 'HARBOR_FERRY_CATAMARAN', route: 'East Pier berth (x=28,z=34) <-> 01 ATLANTIS Sea-Gate', position: { x: FERRY_DOCK.x, y: FERRY_DOCK.y, z: FERRY_DOCK.z }, lanterns: 12, destination: 'CITY_01_ATLANTIS', fareProvadia: 0 };
    ferryVessel = { id, kind: 'ferry', group: g, inner, gang, ban, meta };
    registerVessel(ferryVessel);
  })();

  // ---- vessel animation
  const GOND_Z0 = -44, GOND_Z1 = 18, GOND_T = 34, GOND_TURN = 4.5;
  const GOND_CYCLE = 2 * GOND_T + 2 * GOND_TURN;
  const _ft = new THREE.Vector3(), _ftan = new THREE.Vector3();
  function bob(v, t, amp, pitch, roll, ph) {
    v.group.position.y = v.group.userData.baseY + Math.sin(t * 1.3 + ph) * amp;
    v.group.rotation.x = Math.sin(t * 1.05 + ph * 1.7) * pitch;
    v.group.rotation.z = Math.sin(t * 0.9 + ph * 0.6) * roll;
  }
  vessels.forEach((v) => { v.group.userData.baseY = v.group.position.y; });

  function updateGondola(v, t) {
    const tt = (((t + v.offset) % GOND_CYCLE) + GOND_CYCLE) % GOND_CYCLE;
    let z, yaw;
    const span = GOND_Z1 - GOND_Z0;
    if (tt < GOND_T) { const f = tt / GOND_T; z = GOND_Z0 + span * (0.5 - 0.5 * Math.cos(Math.PI * f)); yaw = 0; }
    else if (tt < GOND_T + GOND_TURN) { const f = (tt - GOND_T) / GOND_TURN; z = GOND_Z1 + 0.6 * Math.sin(Math.PI * f); yaw = Math.PI * smooth(f); }
    else if (tt < 2 * GOND_T + GOND_TURN) { const f = (tt - GOND_T - GOND_TURN) / GOND_T; z = GOND_Z1 - span * (0.5 - 0.5 * Math.cos(Math.PI * f)); yaw = Math.PI; }
    else { const f = (tt - 2 * GOND_T - GOND_TURN) / GOND_TURN; z = GOND_Z0 - 0.6 * Math.sin(Math.PI * f); yaw = Math.PI + Math.PI * smooth(f); }
    v.group.position.x = v.x0 + Math.sin(t * 0.5 + v.offset) * 0.06;
    v.group.position.z = z;
    v.group.rotation.y = yaw;
    bob(v, t, 0.035, 0.012, 0.018, v.offset * 0.1);
    // gondolier rowing
    const row = Math.sin(t * 1.8 + v.offset);
    v.oar.rotation.x = 0.62 + 0.22 * row;
    v.oar.rotation.z = 0.08 * Math.cos(t * 1.8 + v.offset);
    v.man.rotation.x = 0.06 * row;
    v.meta.position.x = v.group.position.x; v.meta.position.y = v.group.position.y; v.meta.position.z = z;
  }
  function updateSkiff(v, t) {
    v.group.position.x = v.x + Math.sin(t * 0.4 + v.ph) * 0.05;
    v.group.position.z = v.z + Math.sin(t * 0.33 + v.ph * 2) * 0.06;
    v.group.rotation.y = v.yaw + Math.sin(t * 0.3 + v.ph) * 0.05;
    bob(v, t, 0.06, 0.03, 0.045, v.ph);
    v.meta.position.x = v.group.position.x; v.meta.position.y = v.group.position.y; v.meta.position.z = v.group.position.z;
  }
  const BARGE_C = { x: 0, z: 70, rx: 34, rz: 12 };
  const BARGE_SPEED = 1.8;
  function updateBarge(v, t) {
    const per = TAU * Math.sqrt((BARGE_C.rx * BARGE_C.rx + BARGE_C.rz * BARGE_C.rz) / 2);
    const a = (t * BARGE_SPEED / per) * TAU;
    const x = BARGE_C.x + BARGE_C.rx * Math.cos(a);
    const z = BARGE_C.z + BARGE_C.rz * Math.sin(a);
    const dx = -BARGE_C.rx * Math.sin(a), dz = BARGE_C.rz * Math.cos(a);
    v.group.position.x = x; v.group.position.z = z;
    v.group.rotation.y = lerpAngle(v.group.rotation.y, Math.atan2(dx, dz), 0.1);
    bob(v, t, 0.07, 0.02, 0.025, 1.1);
    v.group.rotation.z += 0.04 * Math.sin(a * 2);
    v.pen.rotation.y = 0.35 * Math.sin(t * 3.2);
    v.meta.position.x = x; v.meta.position.y = v.group.position.y; v.meta.position.z = z;
  }
  function updateFerry(v, dt, t) {
    const fs = ferryState;
    const speedAt = (d, L) => 6.4 * clamp(0.16 + Math.min(d, L - d) / 13, 0.16, 1);
    let x = fs.pos.x, z = fs.pos.z, yawT = fs.yaw, rollExtra = 0;
    if (fs.state === 'SAILING_TO_ATLANTIS') {
      if (!fs.atGate) {
        fs.d = Math.min(OUT_LEN, fs.d + speedAt(fs.d, OUT_LEN) * dt);
        const u = fs.d / OUT_LEN;
        FERRY_OUT.getPointAt(u, _ft); FERRY_OUT.getTangentAt(u, _ftan);
        x = _ft.x; z = _ft.z; yawT = Math.atan2(_ftan.x, _ftan.z);
        rollExtra = 0.03;
        if (fs.d >= OUT_LEN - 0.01) { fs.atGate = true; fs.hold = 4.0; }
      } else {
        fs.hold -= dt;
        if (fs.hold <= 0) { fs.state = 'RETURNING'; fs.d = 0; fs.atGate = false; }
      }
    } else if (fs.state === 'RETURNING') {
      if (fs.d < BACK_LEN) {
        fs.d = Math.min(BACK_LEN, fs.d + speedAt(fs.d, BACK_LEN) * dt);
        const u = fs.d / BACK_LEN;
        FERRY_BACK.getPointAt(u, _ft); FERRY_BACK.getTangentAt(u, _ftan);
        x = _ft.x; z = _ft.z; yawT = Math.atan2(_ftan.x, _ftan.z);
        rollExtra = 0.03;
      } else {
        fs.berth += dt;
        x = FERRY_DOCK.x; z = FERRY_DOCK.z; yawT = 0;
        if (fs.berth > 3.5) { fs.state = 'DOCKED'; fs.berth = 0; fs.voyages++; fs.d = 0; }
      }
    } else {
      x = FERRY_DOCK.x; z = FERRY_DOCK.z; yawT = 0;
    }
    const turnRate = fs.state === 'DOCKED' ? 1.0 : 2.4;
    fs.yaw = lerpAngle(fs.yaw, yawT, Math.min(1, dt * turnRate));
    fs.pos.x = x; fs.pos.z = z;
    v.group.position.x = x + (fs.state === 'DOCKED' ? Math.sin(t * 0.35) * 0.04 : 0);
    v.group.position.z = z;
    v.group.rotation.y = fs.yaw;
    bob(v, t, fs.state === 'DOCKED' ? 0.03 : 0.05, fs.state === 'DOCKED' ? 0.006 : 0.016, 0.012 + rollExtra, 0.7);
    v.group.position.y = FERRY_DOCK.y + Math.sin(t * 1.3 + 0.7) * (fs.state === 'DOCKED' ? 0.03 : 0.05);
    v.gang.visible = fs.state === 'DOCKED';
    v.ban.rotation.y = 0.4 * Math.sin(t * 3.0);
    v.meta.position.x = v.group.position.x; v.meta.position.y = v.group.position.y; v.meta.position.z = z;
  }
  vessels.forEach((v) => { if (v.kind === 'ferry') v.group.userData.baseY = FERRY_DOCK.y; });

  function updateVessels(dt, t) {
    for (let i = 0; i < vessels.length; i++) {
      const v = vessels[i];
      if (v.kind === 'gondola') updateGondola(v, t);
      else if (v.kind === 'skiff') updateSkiff(v, t);
      else if (v.kind === 'barge') updateBarge(v, t);
      else if (v.kind === 'ferry') updateFerry(v, dt, t);
    }
    updateSails(t);
  }

  // ================================================================= PUBLIC API
  let lastT = null;
  let clockT = 0;
  function update(dt, elapsedSec, timeOfDay) {
    dt = clamp(Number.isFinite(dt) ? dt : 0.016, 0, 0.1);
    const t = Number.isFinite(elapsedSec) ? elapsedSec : (clockT += dt);
    clockT = t;
    const tod = normTod(timeOfDay != null ? timeOfDay : curTod);
    const changed = curTod !== null && tod !== curTod;
    glow += (GLOW_TARGET[tod] - glow) * Math.min(1, dt * 2.2);
    if (curTod === null) glow = GLOW_TARGET[tod];
    lanternGlassMat.emissiveIntensity = glow;
    haloMat.opacity = clamp(glow * 0.3, 0, 0.8);
    updateCitizens(dt, t, tod, changed);
    curTodFirst = false;
    curTod = tod;
    updateVessels(dt, t);
    lastT = t;
  }

  function getCensus(timeOfDay) {
    const tod = normTod(timeOfDay != null ? timeOfDay : curTod);
    const byActivity = {}, byProfession = {}, byKind = { walking: 0, working: 0, fishing: 0, performing: 0, standing: 0, indoors: 0 };
    let lanterns = 0, indoorsN = 0;
    const lanternBearers = [];
    citizens.forEach((c) => {
      const e = c.sched[tod];
      byActivity[e.act] = (byActivity[e.act] || 0) + 1;
      const pr = byProfession[c.profession] = byProfession[c.profession] || { total: 0, outdoors: 0, indoors: 0, lanternsLit: 0 };
      pr.total++;
      if (e.kind === 'indoors') { indoorsN++; pr.indoors++; byKind.indoors++; return; }
      pr.outdoors++;
      if (e.lantern) { lanterns++; pr.lanternsLit++; lanternBearers.push(c.id); }
      if (e.kind === 'walk') byKind.walking++;
      else if (e.kind === 'work') byKind.working++;
      else if (e.kind === 'fish') byKind.fishing++;
      else if (e.kind === 'music') byKind.performing++;
      else byKind.standing++;
    });
    const top = Object.entries(byActivity).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0] + ' (' + x[1] + ')');
    return {
      timeOfDay: tod,
      total: citizens.length,
      outdoors: citizens.length - indoorsN,
      indoors: indoorsN,
      lanternsLit: lanterns,
      lanternBearers,
      byKind,
      byActivity,
      byProfession,
      headline: tod + ': ' + (citizens.length - indoorsN) + ' citizens out, ' + indoorsN + ' indoors, ' + lanterns + ' lanterns lit - ' + top.join('; '),
    };
  }

  function getFerryStatus() {
    const fs = ferryState;
    return {
      state: fs.state,
      destination: 'CITY_01_ATLANTIS',
      fareProvadia: 0,
      progress: fs.state === 'SAILING_TO_ATLANTIS' ? fs.d / OUT_LEN : (fs.state === 'RETURNING' ? fs.d / BACK_LEN : 0),
      atSeaGate: !!fs.atGate,
      voyagesCompleted: fs.voyages,
      position: { x: fs.pos.x, y: FERRY_DOCK.y, z: fs.pos.z },
    };
  }
  function triggerAtlantisFerryVoyage() {
    const fs = ferryState;
    if (fs.state === 'DOCKED') {
      fs.state = 'SAILING_TO_ATLANTIS'; fs.d = 0; fs.atGate = false; fs.hold = 0; fs.berth = 0;
    }
    return getFerryStatus();
  }

  function getCitizenSnapshot() {
    return citizens.map((c) => ({ id: c.id, name: c.name, x: c.x, y: c.y, z: c.z, hidden: c.hidden, moving: c.moving, lantern: c.lanternOn && !c.hidden }));
  }

  // initial placement so the module is meaningful before the first update()
  update(0, 0, 'DAYLIGHT');

  return {
    rootGroup,
    citizensMeta,
    vesselsMeta,
    update,
    getCensus,
    triggerAtlantisFerryVoyage,
    getFerryStatus,
    getCitizenSnapshot,
    groundY,
  };
}
