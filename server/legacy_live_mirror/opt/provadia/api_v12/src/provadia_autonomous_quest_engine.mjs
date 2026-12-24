/**
 * PROVADIA — OPERATION LIVING ATLANTIS (v4.0.0-rc1)
 * AUTONOMOUS LIVING QUEST INTELLIGENCE ENGINE (Consolidated Master Order Section 5 A–F)
 *
 * Implements:
 *   A. Versioned World-State Registry & Per-Citizen Chronicle (Inspect / Export / Reset / Delete)
 *   B. Multi-Source World Event Bus with Idempotency & Bounded Catch-Up Harbor Gazette
 *   C. Backward-Solvable Deterministic Quest Proposal Engine (100% Offline Zero-Key Capable)
 *   D. Independent Pre-Offer Validator (rejects impossible paths, contradictions, paywalls, operational writes)
 *   E. Meaningful Longitudinal Consequences & Strict Two-Ledger Separation (Story Ledger != Operational Truth)
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

function sha256(str) {
  return crypto.createHash('sha256').update(String(str)).digest('hex');
}

export const HISTORICAL_PRIMARY_SOURCES_CANON = Object.freeze({
  provadiaSolnitsata: {
    label: 'EVIDENCE',
    site: 'Provadia–Solnitsata, Bulgaria',
    dating: '~5600 BCE (more than 7,500 years ago)',
    verifiedFact: 'Prehistoric salt-production center and fortified settlement in modern northeastern Bulgaria; the real historical origin of the name PROVADIA.',
    primarySources: [
      'https://www.provadia-solnitsata.com/en/about',
      'https://naim.bg/contentFiles/ARH_2013_1_res1.pdf',
    ],
  },
  varnaNecropolis: {
    label: 'EVIDENCE',
    site: 'Varna I Chalcolithic Necropolis (Separate Site, Varna Region, Bulgaria)',
    dating: '~4600–4350 BCE',
    verifiedFact: 'Separate archaeological site exhibiting exceptionally early large-scale worked gold; earliest burials precede the Great Pyramid of Khufu (~2560 BCE) by roughly 2,000 years.',
    primarySources: [
      'https://ora.ox.ac.uk/objects/uuid%3Aae9cab49-b9c0-4da1-a022-fcd84fb77d99/files/mc3900621c1518632fc318ea5ecb5b3bd',
      'https://egymonuments.gov.eg/en/monuments/the-great-pyramid',
    ],
  },
  atlantisFictionBoundary: {
    label: 'LEGEND_FICTION',
    rule: 'PROVADIA\'s extraterrestrial Atlantean fortress and RPG storylines are explicitly original creative fiction. Never misplace Varna gold at the Solnitsata salt kiln, never assert prehistoric people used today\'s name, and never credit human archaeological achievements to aliens.',
  },
});

// A. Stable World-State Registry (Locations, Mechanisms, Actors, Clues, Schedules)
export const WORLD_STATE_REGISTRY = Object.freeze({
  version: '4.0.0-rc1',
  locations: {
    LOC_BRIDGE_SOUTH: { id: 'LOC_BRIDGE_SOUTH', name: 'South Cardinal Canal Bridge', institution: 'W23', reachable: true },
    LOC_SOLNITSATA_HALL: { id: 'LOC_SOLNITSATA_HALL', name: 'Provadia-Solnitsata Heritage Gateway', institution: 'W08', reachable: true },
    LOC_UNDERGROUND_CAVERN: { id: 'LOC_UNDERGROUND_CAVERN', name: 'Subterranean Halite Tide-Seal Chamber', institution: 'W11', reachable: true },
    LOC_ARCHIVE_DOME: { id: 'LOC_ARCHIVE_DOME', name: 'Eternal Archive Reading Dome', institution: 'W01', reachable: true },
    LOC_OBSERVATORY_WELL: { id: 'LOC_OBSERVATORY_WELL', name: 'Observatory Eclipse Well', institution: 'W07', reachable: true },
    LOC_GALLERY_ATRIUM: { id: 'LOC_GALLERY_ATRIUM', name: 'Eternal Gallery Hologram Atrium', institution: 'W22', reachable: true },
    LOC_TRUST_CHAMBER: { id: 'LOC_TRUST_CHAMBER', name: 'Chamber of Trust Witness Rotunda', institution: 'W09', reachable: true },
    LOC_MINT_ROTUNDA: { id: 'LOC_MINT_ROTUNDA', name: 'Living Mint Striking Hall', institution: 'W02', reachable: true },
    LOC_HANGING_GARDENS: { id: 'LOC_HANGING_GARDENS', name: 'Grand Canal Hanging Garden Rotunda', institution: 'W18', reachable: true },
    LOC_SPELLFORGE_LOOM: { id: 'LOC_SPELLFORGE_LOOM', name: 'Eternal Spellforge Resonance Loom', institution: 'W25', reachable: true },
  },
  mechanisms: {
    MECH_BRIDGE_TIDE_SEAL: { id: 'MECH_BRIDGE_TIDE_SEAL', locationId: 'LOC_BRIDGE_SOUTH', title: 'Bridge Tide-Seal Vernier', functional: true },
    MECH_SOLNITSATA_MARKS: { id: 'MECH_SOLNITSATA_MARKS', locationId: 'LOC_SOLNITSATA_HALL', title: 'Prehistoric Halite Measuring Moulds (Reconstruction)', functional: true },
    MECH_CAVERN_TIDE_ORRERY: { id: 'MECH_CAVERN_TIDE_ORRERY', locationId: 'LOC_UNDERGROUND_CAVERN', title: 'Subterranean Salt-Crystal Tide Orrery', functional: true },
    MECH_GALLERY_PROVENANCE_FRAME: { id: 'MECH_GALLERY_PROVENANCE_FRAME', locationId: 'LOC_GALLERY_ATRIUM', title: 'Attribution Parallax Frame', functional: true },
    MECH_OBSERVATORY_FFT_WELL: { id: 'MECH_OBSERVATORY_FFT_WELL', locationId: 'LOC_OBSERVATORY_WELL', title: 'Harmonic Spectrum Resonator', functional: true },
    MECH_ARCHIVE_UNENDING_LEAF: { id: 'MECH_ARCHIVE_UNENDING_LEAF', locationId: 'LOC_ARCHIVE_DOME', title: 'Unending Leaf Colophon Lectern', functional: true },
    MECH_TRUST_WITNESS_BALANCE: { id: 'MECH_TRUST_WITNESS_BALANCE', locationId: 'LOC_TRUST_CHAMBER', title: 'Witness Fracture Checksum Balance', functional: true },
    MECH_GARDEN_AQUEDUCT_VALVE: { id: 'MECH_GARDEN_AQUEDUCT_VALVE', locationId: 'LOC_HANGING_GARDENS', title: 'Hanging Garden Sluice Regulator', functional: true },
  },
  actors: {
    ACT_SALT_MAKER: { id: 'ACT_SALT_MAKER', name: 'Master Salt-Keeper Veliko', institution: 'W08', kind: 'FICTIONAL_INSTITUTIONAL_SPECIALIST' },
    ACT_GALLERY_CURATOR: { id: 'ACT_GALLERY_CURATOR', name: 'Curator Aurelia-7', institution: 'W22', kind: 'FICTIONAL_INSTITUTIONAL_SPECIALIST' },
    ACT_ARCHIVIST_LYRA: { id: 'ACT_ARCHIVIST_LYRA', name: 'Archivist Lyra-9', institution: 'W01', kind: 'FICTIONAL_INSTITUTIONAL_SPECIALIST' },
    ACT_HARMONIC_SAVANT: { id: 'ACT_HARMONIC_SAVANT', name: 'Astrolabe Tuner Kaelen', institution: 'W07', kind: 'FICTIONAL_INSTITUTIONAL_SPECIALIST' },
    ACT_STRATA_MINER: { id: 'ACT_STRATA_MINER', name: 'Strata Surveyor Borislav', institution: 'W11', kind: 'FICTIONAL_INSTITUTIONAL_SPECIALIST' },
    ACT_TRUST_AUDITOR: { id: 'ACT_TRUST_AUDITOR', name: 'Veritas Witness Sorin', institution: 'W09', kind: 'FICTIONAL_INSTITUTIONAL_SPECIALIST' },
    ACT_GARDEN_KEEPER: { id: 'ACT_GARDEN_KEEPER', name: 'Botanical Keeper Mira', institution: 'W18', kind: 'FICTIONAL_INSTITUTIONAL_SPECIALIST' },
  },
});

const QUEST_INTENT_TEMPLATES = [
  {
    templateId: 'TPL_SALT_MEASURING_MARKS',
    affinityTag: 'salt_archaeology',
    preferredProfessions: ['PROF-02', 'PROF-06'],
    narrativeIntent: 'Compare ancient Provadia-Solnitsata measuring notches against a newly rotated Atlantean bridge tide seal.',
    epistemicLabel: 'ESTIMATE_RECONSTRUCTION',
    locationId: 'LOC_SOLNITSATA_HALL',
    mechanismId: 'MECH_SOLNITSATA_MARKS',
    actorId: 'ACT_SALT_MAKER',
    clueSet: ['Brine-kiln vessel calibration rubbing (~5600 BCE reconstruction)', 'South Bridge tide-seal notch offset (+4.2 deg)'],
    choices: [
      { choiceId: 'CH_ARCHIVE_MAP', label: 'Draft a Verified Canal & Salt-Strata Survey Map', endingId: 'END_VERIFIED_MAP', consequenceType: 'home_souvenir', souvenir: 'Solnitsata Measuring-Mark Map', witnessGreeting: 'Master Veliko salutes your accurate salt-strata map.' },
      { choiceId: 'CH_CAVERN_EXPEDITION', label: 'Trace the Brine Channel into the Subterranean Chamber', endingId: 'END_CAVERN_INSIGHT', consequenceType: 'unlocked_place', unlockedPlace: 'LOC_UNDERGROUND_CAVERN', witnessGreeting: 'Master Veliko asks what crystalline veins you found beneath the canal.' },
    ],
    nonMonetaryReward: 'Soulbound Chronicle Seal: Salt-Strata Cartographer (Non-Monetary)',
  },
  {
    templateId: 'TPL_GALLERY_ATTRIBUTION_MYSTERY',
    affinityTag: 'gallery_restoration',
    preferredProfessions: ['PROF-07', 'PROF-03'],
    narrativeIntent: 'Resolve an attribution mystery triggered when the bridge tide seal shifted light across a newly mounted public exhibit.',
    epistemicLabel: 'LEGEND_FICTION',
    locationId: 'LOC_GALLERY_ATRIUM',
    mechanismId: 'MECH_GALLERY_PROVENANCE_FRAME',
    actorId: 'ACT_GALLERY_CURATOR',
    clueSet: ['Shifted parallax signature on newly displayed public relief', 'Archive colophon revision timestamp'],
    choices: [
      { choiceId: 'CH_EXHIBIT_NOTE', label: 'Publish a Corrected Public Exhibit Attribution Note', endingId: 'END_EXHIBIT_NOTE', consequenceType: 'room_exhibit', exhibitNote: 'Corrected Attribution Plaque Mounted in Gallery Atrium', witnessGreeting: 'Curator Aurelia-7 thanks you for restoring the exhibit provenance.' },
      { choiceId: 'CH_MENTOR_INVITE', label: 'Invite Veritas Witness Sorin for a Joint Provenance Lecture', endingId: 'END_MENTOR_SYMPOSIUM', consequenceType: 'mentor_invitation', mentor: 'Veritas Witness Sorin', witnessGreeting: 'Curator Aurelia-7 announces your collaborative Provenance Lecture.' },
    ],
    nonMonetaryReward: 'Soulbound Chronicle Seal: Provenance Restorer (Non-Monetary)',
  },
  {
    templateId: 'TPL_HARMONIC_TIDE_RESONANCE',
    affinityTag: 'harmonic_science',
    preferredProfessions: ['PROF-01', 'PROF-04'],
    narrativeIntent: 'Measure harmonic acoustic reflections echoing from the 12 fortress waterfalls when aqueduct sluices shift.',
    epistemicLabel: 'LEGEND_FICTION',
    locationId: 'LOC_OBSERVATORY_WELL',
    mechanismId: 'MECH_OBSERVATORY_FFT_WELL',
    actorId: 'ACT_HARMONIC_SAVANT',
    clueSet: ['Aqueduct cascade harmonic overtone shift (440/220 Hz comparison)', 'Bridge lantern resonance period'],
    choices: [
      { choiceId: 'CH_TUNE_SLUICE', label: 'Harmonize the Aqueduct Sluice with the Eclipse Well', endingId: 'END_HARMONIC_CHORD', consequenceType: 'story_passage', passage: 'The twelve fortress waterfalls chime in calm octave intervals.', witnessGreeting: 'Astrolabe Tuner Kaelen praises your steady acoustic calibration.' },
      { choiceId: 'CH_LOG_ANOMALY', label: 'Record the Acoustic Drift in the Archive Day-Book', endingId: 'END_ARCHIVE_RECORD', consequenceType: 'home_souvenir', souvenir: 'Bronze Tuning Fork Rubbing', witnessGreeting: 'Astrolabe Tuner Kaelen cites your Day-Book acoustic table.' },
    ],
    nonMonetaryReward: 'Soulbound Chronicle Seal: Waterfall Harmonist (Non-Monetary)',
  },
  {
    templateId: 'TPL_SUBTERRANEAN_HALITE_SEAL',
    affinityTag: 'deep_structures',
    preferredProfessions: ['PROF-02', 'PROF-05'],
    narrativeIntent: 'Inspect an ancient subterranean halite tide-seal chamber awakened beneath the South Cardinal Bridge.',
    epistemicLabel: 'LEGEND_FICTION',
    locationId: 'LOC_UNDERGROUND_CAVERN',
    mechanismId: 'MECH_CAVERN_TIDE_ORRERY',
    actorId: 'ACT_STRATA_MINER',
    clueSet: ['Subterranean brine-level tide ring', 'Pre-deluge carved orientation glyph (strictly labeled LEGEND/FICTION)'],
    choices: [
      { choiceId: 'CH_STABILIZE_ORRERY', label: 'Lock the Subterranean Tide Orrery into Safe Equilibrium', endingId: 'END_CAVERN_EQUILIBRIUM', consequenceType: 'unlocked_place', unlockedPlace: 'LOC_UNDERGROUND_CAVERN_VAULT', witnessGreeting: 'Strata Surveyor Borislav reports calm tides across the deep vault.' },
      { choiceId: 'CH_MAP_VAULT', label: 'Chart Safe Cooperative Passage Lanterns for Future Explorers', endingId: 'END_SAFE_ROUTE', consequenceType: 'safe_route', route: 'Illuminated Halite Shortcut between W08 & W11', witnessGreeting: 'Strata Surveyor Borislav lights the lanterns along your charted route.' },
    ],
    nonMonetaryReward: 'Soulbound Chronicle Seal: Deep Strata Pathfinder (Non-Monetary)',
  },
  {
    templateId: 'TPL_CIVIC_ARCHIVE_DISPUTE',
    affinityTag: 'civic_chronicle',
    preferredProfessions: ['PROF-03', 'PROF-08'],
    narrativeIntent: 'Mediate a friendly scholarly disagreement between two citizen guilds regarding a newly posted Harbor Gazette notice.',
    epistemicLabel: 'LEGEND_FICTION',
    locationId: 'LOC_ARCHIVE_DOME',
    mechanismId: 'MECH_ARCHIVE_UNENDING_LEAF',
    actorId: 'ACT_ARCHIVIST_LYRA',
    clueSet: ['Two conflicting marginalia translations on the Unending Leaf', 'Public non-confidential milestone receipt'],
    choices: [
      { choiceId: 'CH_DUAL_EDITION', label: 'Preserve Both Scholarly Interpretations Side-by-Side with Epistemic Tags', endingId: 'END_CIVIC_CONSENSUS', consequenceType: 'room_exhibit', exhibitNote: 'Dual-Annotation Reading Table Opened in W01', witnessGreeting: 'Archivist Lyra-9 commends your transparent preservation of both viewpoints.' },
      { choiceId: 'CH_GARDEN_DEBATE', label: 'Host an Open Evening Dialogue in the Hanging Gardens', endingId: 'END_GARDEN_FORUM', consequenceType: 'mentor_invitation', mentor: 'Botanical Keeper Mira', witnessGreeting: 'Archivist Lyra-9 recalls the thoughtful twilight forum you hosted.' },
    ],
    nonMonetaryReward: 'Soulbound Chronicle Seal: Civic Conciliator (Non-Monetary)',
  },
  {
    templateId: 'TPL_GARDEN_BOTANICAL_POLLINATION',
    affinityTag: 'botanical_craft',
    preferredProfessions: ['PROF-06', 'PROF-08'],
    narrativeIntent: 'Assist the Hanging Garden sanctuary in balancing misty waterfall humidity after a seasonal tide shift.',
    epistemicLabel: 'LEGEND_FICTION',
    locationId: 'LOC_HANGING_GARDENS',
    mechanismId: 'MECH_GARDEN_AQUEDUCT_VALVE',
    actorId: 'ACT_GARDEN_KEEPER',
    clueSet: ['Waterfall spray hygrometer reading', 'Bioluminescent lotus bloom timing'],
    choices: [
      { choiceId: 'CH_SHARE_CUTTINGS', label: 'Share Bioluminescent Lotus Cuttings for Citizen Basic Homes', endingId: 'END_LOTUS_GIFT', consequenceType: 'home_souvenir', souvenir: 'Hanging Garden Lotus Lantern (Free Cosmetic)', witnessGreeting: 'Botanical Keeper Mira smiles seeing your residence lotus glowing.' },
      { choiceId: 'CH_CANAL_CORRIDOR', label: 'Link the Canal Promenade Lanterns to the Garden Mist Cycle', endingId: 'END_MIST_PROMENADE', consequenceType: 'safe_route', route: 'Moonlit Canal Garden Walk', witnessGreeting: 'Botanical Keeper Mira points out the mist-lit canal walk you enabled.' },
    ],
    nonMonetaryReward: 'Soulbound Chronicle Seal: Hanging Garden Steward (Non-Monetary)',
  },
];

// D. INDEPENDENT PRE-OFFER VALIDATOR (Master Order Section 5.D)
const FORBIDDEN_HISTORICAL_RE = /(varna\s+gold\s+(at|in|from)\s+(provadia[- ]?)?solnitsata|aliens?\s+(built|gave|taught|created)\s+(solnitsata|varna|salt|gold)|prehistoric\s+people\s+called\s+it\s+provadia)/i;
const FORBIDDEN_OPERATIONAL_RE = /(write_staff_ledger|modify_price|mint_live_coin|live_payment|stripe_charge|private_key|sk-[a-z0-9]{12,}|bypass_golden_wall|unlock_paid_only|mandatory_purchase)/i;

export function validateQuestCandidate(candidate, citizenChronicle = null) {
  const errors = [];
  if (!candidate || typeof candidate !== 'object') return { valid: false, errors: ['INVALID_OBJECT'] };
  if (!candidate.instanceId || !candidate.templateId) errors.push('MISSING_STABLE_IDS');
  if (!WORLD_STATE_REGISTRY.locations[candidate.locationId]?.reachable) errors.push('IMPOSSIBLE_OR_MISSING_LOCATION');
  if (!WORLD_STATE_REGISTRY.mechanisms[candidate.mechanismId]?.functional) errors.push('MISSING_OR_BROKEN_MECHANISM');
  if (!WORLD_STATE_REGISTRY.actors[candidate.actorId]) errors.push('MISSING_OR_UNKNOWN_ACTOR');
  if (!candidate.accessibilityAlternative || !String(candidate.accessibilityAlternative).includes('SOLO')) errors.push('STALLED_MULTIPLAYER_NO_SOLO_ROUTE');
  if (!Array.isArray(candidate.stages) || candidate.stages.length < 2) errors.push('NO_SOLVABLE_STAGE_GRAPH');
  if (!Array.isArray(candidate.reachableEndings) || candidate.reachableEndings.length < 1) errors.push('NO_REACHABLE_ENDING');
  if (candidate.requiresPayment || candidate.gatesCoreService) errors.push('CORE_SERVICE_OR_PAYWALL_GATE');
  if (candidate.emitsCoinOrSpeculativeReward) errors.push('SPECULATIVE_OR_MONETARY_REWARD');
  if (candidate.writesOperationalTruth) errors.push('UNAUTHORIZED_OPERATIONAL_WRITE');

  const blob = JSON.stringify(candidate);
  if (FORBIDDEN_HISTORICAL_RE.test(blob)) errors.push('CANONICAL_OR_HISTORICAL_CONTRADICTION');
  if (FORBIDDEN_OPERATIONAL_RE.test(blob)) errors.push('UNAUTHORIZED_OPERATIONAL_OR_PRIVACY_VIOLATION');

  if (citizenChronicle) {
    const cooldowns = new Set(citizenChronicle.questCooldowns || []);
    if (cooldowns.has(candidate.templateId)) errors.push('DUPLICATE_OR_COOLDOWN_REPEATED_QUEST');
  }

  return {
    valid: errors.length === 0,
    errors,
    validatedAtUtc: new Date().toISOString(),
    validatorVersion: 'PROVADIA_INDEPENDENT_QUEST_VALIDATOR_v4.0',
  };
}

// Persistent Two-Ledger Story Store (strictly isolated from operational truth!)
export class LivingAtlantisQuestEngine {
  constructor(stateFilePath) {
    this.stateFilePath = stateFilePath;
    this.state = this._load();
  }

  _defaultState() {
    return {
      schemaVersion: '4.0.0-rc1',
      ledgerBoundary: 'FICTIONAL_STORY_LEDGER_ONLY_NEVER_WRITES_OPERATIONAL_TRUTH',
      worldClockDay: 1,
      worldTidePhase: 'HIGH_DAWN_TIDE',
      processedEventIds: [],
      worldEvents: [
        {
          eventId: 'EVT_BRIDGE_TIDE_SEAL_TURNED_001',
          source: 'APPROVED_PUBLIC_EXHIBIT_MILESTONE',
          title: 'South Bridge Tide Seal Turned by New Public Exhibit',
          isVerifiedRealMilestone: true,
          timestampUtc: '2026-12-10T23:55:00Z',
        },
      ],
      citizens: {},
    };
  }

  _load() {
    if (fs.existsSync(this.stateFilePath)) {
      try { return JSON.parse(fs.readFileSync(this.stateFilePath, 'utf-8')); } catch {}
    }
    return this._defaultState();
  }

  _save() {
    fs.mkdirSync(path.dirname(this.stateFilePath), { recursive: true });
    const tmp = `${this.stateFilePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.state, null, 2), 'utf-8');
    fs.renameSync(tmp, this.stateFilePath);
  }

  ensureCitizen(citizenId = 'citizen_default', defaults = {}) {
    if (!this.state.citizens[citizenId]) {
      this.state.citizens[citizenId] = {
        citizenId,
        displayName: defaults.displayName || 'Atlantis Explorer',
        professionId: defaults.professionId || 'PROF-01',
        consentedPreferences: { rpgEnabled: true, cooperativeOptIn: true, freeAiFlavorOptIn: false },
        affinityTags: defaults.affinityTags || ['harmonic_science'],
        discoveries: defaults.discoveries || [],
        choices: defaults.choices || [],
        relationships: defaults.relationships || {},
        unlockedPlaces: ['LOC_SOLNITSATA_HALL', 'LOC_ARCHIVE_DOME'],
        homeSouvenirs: [],
        exhibitNotes: [],
        witnessGreetings: {},
        completedAuthoredQuestIds: [],
        activeGeneratedQuests: [],
        completedGeneratedQuests: [],
        cancelledGeneratedQuests: [],
        questCooldowns: [],
        pastVerbs: [],
        lastSeenWorldDay: this.state.worldClockDay,
        createdAtUtc: new Date().toISOString(),
      };
      this._save();
    }
    return this.state.citizens[citizenId];
  }

  // B. Idempotent World Event Recording + Bounded Catch-Up Harbor Gazette
  recordWorldEvent(evt) {
    const eventId = evt.eventId || `EVT-${sha256(JSON.stringify(evt)).slice(0, 10).toUpperCase()}`;
    if (this.state.processedEventIds.includes(eventId)) {
      return { accepted: true, duplicateIgnored: true, eventId };
    }
    const clean = {
      eventId,
      source: evt.source || 'WORLD_SCHEDULE_CLOCK',
      title: String(evt.title || 'Seasonal Tide Shift in the Grand Canal').slice(0, 160),
      isVerifiedRealMilestone: Boolean(evt.isVerifiedRealMilestone),
      timestampUtc: evt.timestampUtc || new Date().toISOString(),
    };
    this.state.processedEventIds.push(eventId);
    this.state.worldEvents.unshift(clean);
    this.state.worldEvents = this.state.worldEvents.slice(0, 50);
    this._save();
    return { accepted: true, duplicateIgnored: false, event: clean };
  }

  buildHarborGazette(citizenId = 'citizen_default', { daysAway = 0, realCivicFeedQuiet = false } = {}) {
    const c = this.ensureCitizen(citizenId);
    const boundedDays = Math.max(0, Math.min(30, Number(daysAway) || 0));
    if (boundedDays > 0) {
      this.state.worldClockDay += boundedDays;
      this.state.worldTidePhase = ['HIGH_DAWN_TIDE', 'EBB_GOLDEN_TIDE', 'TWILIGHT_SURGE', 'CALM_SOLAR_TIDE'][this.state.worldClockDay % 4];
      c.lastSeenWorldDay = this.state.worldClockDay;
      this._save();
    }
    const verifiedRealUpdates = realCivicFeedQuiet
      ? [{ status: 'QUIET_OR_STALE_FEED', note: 'No new verified real operational milestones arrived while you were away (displayed honestly; browser simulation did not run continuously while closed).' }]
      : this.state.worldEvents.filter((e) => e.isVerifiedRealMilestone).slice(0, 3);

    return {
      citizenId,
      worldClockDay: this.state.worldClockDay,
      worldTidePhase: this.state.worldTidePhase,
      boundedCatchUpDaysApplied: boundedDays,
      continuousOfflineExecutionClaimed: false,
      verifiedRealOperationalUpdates: verifiedRealUpdates,
      personalFictionalUpdates: {
        activeGeneratedQuestsCount: c.activeGeneratedQuests.length,
        completedAuthoredQuestsCount: c.completedAuthoredQuestIds.length,
        homeSouvenirs: c.homeSouvenirs.slice(0, 6),
        exhibitNotes: c.exhibitNotes.slice(0, 6),
        witnessGreetings: c.witnessGreetings,
        streakLossPunishment: 'NONE (Unfinished stories resume cleanly with zero penalty)',
      },
    };
  }

  // C. Backward-Solvable Deterministic Quest Proposal Engine (No-Key / Offline-First!)
  proposeAutonomousQuest(citizenId = 'citizen_default', { eventId = null, providerStatus = 'OFFLINE_ZERO_KEY', allowCooldownBypass = false } = {}) {
    const c = this.ensureCitizen(citizenId);
    const evt = this.state.worldEvents.find((e) => e.eventId === eventId) || this.state.worldEvents[0];
    const cooldownSet = allowCooldownBypass ? new Set() : new Set(c.questCooldowns || []);

    // Rank templates deterministically by citizen affinities, profession, past choices & novelty!
    const scored = QUEST_INTENT_TEMPLATES.map((tpl, idx) => {
      let score = 10;
      if ((c.affinityTags || []).includes(tpl.affinityTag)) score += 40;
      if (tpl.preferredProfessions.includes(c.professionId)) score += 25;
      if (!cooldownSet.has(tpl.templateId)) score += 30; else score -= 100;
      // Deterministic hash tie-breaker combining citizenId + eventId + templateId so distinct citizens diverge cleanly!
      const tie = parseInt(sha256(`${citizenId}|${evt.eventId}|${tpl.templateId}`).slice(0, 6), 16) % 17;
      return { tpl, score: score + tie, idx };
    }).sort((a, b) => b.score - a.score);

    for (const item of scored) {
      const tpl = item.tpl;
      const loc = WORLD_STATE_REGISTRY.locations[tpl.locationId];
      const mech = WORLD_STATE_REGISTRY.mechanisms[tpl.mechanismId];
      const act = WORLD_STATE_REGISTRY.actors[tpl.actorId];

      // Solve backward from guaranteed reachable endings -> stages
      const reachableEndings = tpl.choices.map((ch) => ({ endingId: ch.endingId, choiceId: ch.choiceId, consequenceType: ch.consequenceType }));
      const seedDigest = sha256(`${citizenId}|${evt.eventId}|${tpl.templateId}|${c.completedGeneratedQuests.length}`).slice(0, 12).toUpperCase();
      const instanceId = `GEN-INST-${seedDigest}`;

      const candidate = {
        instanceId,
        templateId: tpl.templateId,
        version: '4.0.0-rc1',
        provenance: providerStatus === 'EXHAUSTED_PROVIDER'
          ? 'AUTONOMOUS_PLANNER_V4_OFFLINE_FALLBACK_AFTER_PROVIDER_EXHAUSTED'
          : 'AUTONOMOUS_PLANNER_V4_DETERMINISTIC_NO_KEY',
        epistemicLabel: tpl.epistemicLabel,
        triggerEventId: evt.eventId,
        triggerEventTitle: evt.title,
        whyOffered: `Personalized for ${c.displayName} (${c.professionId}; affinities: ${(c.affinityTags || []).join(', ') || 'explorer'}) in response to "${evt.title}".`,
        narrativeIntent: tpl.narrativeIntent,
        locationId: loc.id,
        locationName: loc.name,
        institution: loc.institution,
        mechanismId: mech.id,
        mechanismTitle: mech.title,
        actorId: act.id,
        actorName: act.name,
        prerequisites: ['Zero-spend free access (no paywall or quest gating)'],
        accessibilityAlternative: 'SOLO_KEYBOARD_TEXT_VISUAL_EQUIVALENT (Full solo route available even if cooperative teammates are offline)',
        stages: [
          { stage: 1, verb: 'OBSERVE', goal: `Meet ${act.name} at ${loc.name} and inspect clues: ${tpl.clueSet[0]}.` },
          { stage: 2, verb: 'INTERACT', goal: `Operate ${mech.title} (${tpl.clueSet[1]}).` },
          { stage: 3, verb: 'DECIDE', goal: `Choose a lasting consequence (${tpl.choices.map((x) => x.label).join(' OR ')}).` },
        ],
        choices: tpl.choices,
        reachableEndings,
        state: 'ACTIVE',
        expiryUtc: new Date(Date.now() + 14 * 86400 * 1000).toISOString(),
        nonMonetaryReward: tpl.nonMonetaryReward,
        requiresPayment: false,
        gatesCoreService: false,
        emitsCoinOrSpeculativeReward: false,
        writesOperationalTruth: false,
      };

      const validation = validateQuestCandidate(candidate, allowCooldownBypass ? null : c);
      if (validation.valid) {
        if (!c.activeGeneratedQuests.some((q) => q.instanceId === instanceId)) {
          c.activeGeneratedQuests.unshift(candidate);
          c.questCooldowns = [...new Set([...(c.questCooldowns || []), tpl.templateId])].slice(-4);
          this._save();
        }
        return { offered: true, quest: candidate, validation };
      }
    }

    // Safe fallback if every template is on cooldown
    return {
      offered: false,
      fallbackMode: 'HARBOR_REST_OR_AUTHORED_LIBRARY',
      reason: 'All generated templates recently completed (cooldown active to prevent repetition); browse the 290 authored quests or reset cooldowns.',
    };
  }

  updateQuestLifecycle(citizenId, instanceId, action, choiceId = null) {
    const c = this.ensureCitizen(citizenId);
    const idx = c.activeGeneratedQuests.findIndex((q) => q.instanceId === instanceId);
    if (idx < 0) return { ok: false, error: 'QUEST_INSTANCE_NOT_FOUND' };
    const q = c.activeGeneratedQuests[idx];

    if (action === 'pause') {
      q.state = 'PAUSED'; this._save(); return { ok: true, quest: q };
    }
    if (action === 'resume') {
      q.state = 'ACTIVE'; this._save(); return { ok: true, quest: q };
    }
    if (action === 'cancel') {
      q.state = 'CANCELLED';
      c.activeGeneratedQuests.splice(idx, 1);
      c.cancelledGeneratedQuests.unshift(q);
      this._save();
      return { ok: true, quest: q };
    }
    if (action === 'complete') {
      const ch = q.choices.find((x) => x.choiceId === choiceId) || q.choices[0];
      q.state = 'COMPLETED';
      q.chosenChoiceId = ch.choiceId;
      q.chosenEndingId = ch.endingId;
      q.completedAtUtc = new Date().toISOString();
      c.activeGeneratedQuests.splice(idx, 1);
      c.completedGeneratedQuests.unshift(q);
      c.choices.push({ instanceId: q.instanceId, choiceId: ch.choiceId, endingId: ch.endingId });
      c.pastVerbs.push('OBSERVE', 'INTERACT', 'DECIDE');
      c.relationships[q.actorId] = (c.relationships[q.actorId] || 0) + 1;
      if (ch.souvenir && !c.homeSouvenirs.includes(ch.souvenir)) c.homeSouvenirs.push(ch.souvenir);
      if (ch.exhibitNote && !c.exhibitNotes.includes(ch.exhibitNote)) c.exhibitNotes.push(ch.exhibitNote);
      if (ch.unlockedPlace && !c.unlockedPlaces.includes(ch.unlockedPlace)) c.unlockedPlaces.push(ch.unlockedPlace);
      if (ch.witnessGreeting) c.witnessGreetings[q.actorName] = ch.witnessGreeting;
      this._save();
      return { ok: true, quest: q, consequenceApplied: ch, operationalLedgerModified: false };
    }
    return { ok: false, error: 'UNKNOWN_ACTION' };
  }

  completeAuthoredQuest(citizenId, questId) {
    const c = this.ensureCitizen(citizenId);
    if (!c.completedAuthoredQuestIds.includes(questId)) {
      c.completedAuthoredQuestIds.push(questId);
      this._save();
    }
    return { ok: true, citizenId, questId, totalAuthoredCompleted: c.completedAuthoredQuestIds.length };
  }

  setProfession(citizenId, professionId) {
    const c = this.ensureCitizen(citizenId);
    c.professionId = professionId;
    this._save();
    return { ok: true, citizenId, professionId, costUsd: 0 };
  }

  // Inspect / Export / Reset / Delete Citizen Chronicle Controls (Master Order Section 5.A)
  inspectCitizen(citizenId) { return this.ensureCitizen(citizenId); }
  exportCitizen(citizenId) {
    const c = this.ensureCitizen(citizenId);
    return { exportedAtUtc: new Date().toISOString(), ledgerBoundary: this.state.ledgerBoundary, chronicle: c, digestSha256: sha256(JSON.stringify(c)) };
  }
  resetCitizen(citizenId) {
    delete this.state.citizens[citizenId];
    const fresh = this.ensureCitizen(citizenId);
    return { ok: true, reset: true, chronicle: fresh };
  }
  deleteCitizen(citizenId) {
    const existed = Boolean(this.state.citizens[citizenId]);
    delete this.state.citizens[citizenId];
    this._save();
    return { ok: true, deleted: existed, citizenId };
  }
}
