/**
 * PROVADIA EVOLUTION — Reusable Visual Command Registry (Department 20)
 *
 * Shared declarative registry of genuine spatial visualization & mechanical inspection
 * commands executable across EVOLUTION's CLI, Solnik Genie (MCR-0150), Cinematic
 * Instruments, and Living Architecture modules.
 *
 * Strict Provenance Rule:
 *   Every command explicitly tags outputs as `VERIFIED_MODELED_GEOMETRY` vs
 *   `REFERENCE_CONCEPT_ONLY` — never inventing unmodeled internal parts as fact.
 */

export const VISUAL_COMMANDS = Object.freeze([
  {
    command: '/views',
    category: 'reference_generation',
    title: 'Nine-View Multi-Angle & Orthographic Sheet',
    description: 'Generates 9 consistent camera views (Front, Back, Left, Right, Top, Bottom, Iso NE, Iso SW, Exploded Hero) and compiles a 3x3 technical reference sheet from genuine 3D geometry.',
    provenanceClass: 'VERIFIED_MODELED_GEOMETRY',
  },
  {
    command: '/orbit',
    category: 'camera_navigation',
    title: 'Interactive 360° Orbital Inspection',
    description: 'Activates smooth 360-degree interactive OrbitControls rotation & turntable inspection around the live 3D artifact.',
    provenanceClass: 'VERIFIED_MODELED_GEOMETRY',
  },
  {
    command: '/explode',
    category: 'mechanical_motion',
    title: 'Mechanical Exploded Disassembly',
    description: 'Separates every named 3D component node along its deterministic mechanical vector with animated spatial annotations.',
    provenanceClass: 'VERIFIED_MODELED_GEOMETRY',
  },
  {
    command: '/assemble',
    category: 'mechanical_motion',
    title: 'Precise Mechanical Reassembly',
    description: 'Reverses separation cleanly back to exact rest coordinates (verified <= 1e-6 m error).',
    provenanceClass: 'VERIFIED_MODELED_GEOMETRY',
  },
  {
    command: '/xray',
    category: 'internal_visualization',
    title: 'Selective Shell X-Ray Transparency',
    description: 'Makes outer casing/gimbal shells selectively translucent (opacity 0.22) to reveal only genuinely modeled internal components.',
    provenanceClass: 'VERIFIED_MODELED_GEOMETRY',
  },
  {
    command: '/cutaway',
    category: 'internal_visualization',
    title: 'Interactive WebGL2 Cross-Section Cutaway',
    description: 'Activates a real Three.js hardware clipping plane slicing cleanly through modeled geometry along the selected axis.',
    provenanceClass: 'VERIFIED_MODELED_GEOMETRY',
  },
  {
    command: '/layers',
    category: 'hierarchy_inspection',
    title: 'Component Hierarchy & Layer Isolation',
    description: 'Cycles or isolates individual named glTF 2.0 component nodes while dimming or hiding non-selected layers.',
    provenanceClass: 'VERIFIED_MODELED_GEOMETRY',
  },
  {
    command: '/blueprint',
    category: 'technical_projection',
    title: 'Orthographic Technical Blueprint Mode',
    description: 'Switches to a true THREE.OrthographicCamera with technical cyan edge wireframe overlay and metric calibration grid.',
    provenanceClass: 'VERIFIED_MODELED_GEOMETRY',
  },
  {
    command: '/construct',
    category: 'architecture_bridge',
    title: 'Reversible Construction Sequence',
    description: 'Runs reversible progressive assembly (empty plot -> built residence or closed -> open instrument sequence).',
    provenanceClass: 'VERIFIED_MODELED_GEOMETRY',
  },
  {
    command: '/interior',
    category: 'architecture_bridge',
    title: 'Interior Chamber / Floor Isolation',
    description: 'Isolates internal core mechanisms (for instruments) or strips exterior roof/upper floor slabs (for architectural rooms).',
    provenanceClass: 'VERIFIED_MODELED_GEOMETRY',
  },
  {
    command: '/explain',
    category: 'spatial_annotation',
    title: 'Verified Component Explanations & Spatial Annotations',
    description: 'Projects animated leader-line annotations bound to verified component metadata (explicitly separating modeled facts from reference concepts).',
    provenanceClass: 'VERIFIED_MODELED_GEOMETRY',
  },
  {
    command: '/export',
    category: 'asset_export',
    title: 'Export Verified GLB, Views & Inspection Data',
    description: 'Packages browser-ready glTF 2.0 .glb, 9-view technical sheet, cinematic start/end frames, and SHA-256 inspection manifest.',
    provenanceClass: 'VERIFIED_MODELED_GEOMETRY',
  },
]);

export function parseVisualCommand(rawInput) {
  const txt = String(rawInput || '').trim();
  const parts = txt.split(/\s+/);
  const cmd = (parts[0] || '').toLowerCase();
  const arg = parts.slice(1).join(' ').trim();
  const def = VISUAL_COMMANDS.find((c) => c.command === cmd);
  if (!def) {
    return { valid: false, command: cmd, error: `Unknown visual command "${cmd}". Available: ${VISUAL_COMMANDS.map((c) => c.command).join(', ')}` };
  }
  return { valid: true, ...def, arg };
}
