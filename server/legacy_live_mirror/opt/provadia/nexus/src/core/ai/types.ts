/**
 * NEXUS — Assistant Types (Phase 2)
 *
 * The contract between the Gemini transport, the command router and the
 * presentation layer. Nothing downstream of `GeminiStream` should ever see a
 * raw Gemini payload.
 */

import type { ModuleId } from '@/config/modules';
import type { EmbodimentForm, EmbodimentPhase } from '@/core/embodiment/types';

/* ------------------------------------------------------------------ */
/* Conversation                                                        */
/* ------------------------------------------------------------------ */

export type Role = 'user' | 'model';

/**
 * A Gemini content part, kept in its wire shape.
 *
 * Gemini 3 attaches a `thoughtSignature` to function calls which MUST be
 * echoed back verbatim on the following turn, or the model loses its reasoning
 * context. Storing parts in their original form is the only reliable way to
 * round-trip them — normalising to a friendlier shape would silently drop it.
 */
export interface GeminiPart {
  text?: string;
  thoughtSignature?: string;
  functionCall?: { name: string; args: Record<string, unknown>; id?: string };
  functionResponse?: { name: string; response: Record<string, unknown>; id?: string };
}

export interface GeminiContent {
  role: Role;
  parts: GeminiPart[];
}

/** A turn as the UI understands it. */
export interface Turn {
  id: string;
  role: Role;
  text: string;
  /** Tool calls issued during this turn, for the log */
  actions?: string[];
  /** Web sources when the answer was grounded */
  sources?: GroundingSource[];
  timestamp: number;
  /** Still being streamed */
  streaming?: boolean;
  interrupted?: boolean;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

/* ------------------------------------------------------------------ */
/* Streaming protocol (server → client)                                */
/* ------------------------------------------------------------------ */

/**
 * NDJSON rather than SSE.
 *
 * We control both ends, and NDJSON needs no field parsing, no `data:` prefix
 * stripping and no double-newline framing — a single `split('\n')` on the
 * decoded chunk is the whole parser.
 */
export type StreamEvent =
  | { type: 'text'; delta: string }
  | { type: 'tool'; name: string; args: Record<string, unknown>; id?: string }
  | { type: 'sources'; sources: GroundingSource[] }
  | { type: 'turn'; content: GeminiContent }
  | { type: 'done'; finishReason?: string }
  /** Non-fatal degradation, e.g. search grounding unavailable on this key. */
  | { type: 'notice'; kind: 'grounding-unavailable' | 'local-unavailable'; message: string }
  | { type: 'error'; message: string; code?: number; retryAfter?: number };

/* ------------------------------------------------------------------ */
/* Assistant status                                                    */
/* ------------------------------------------------------------------ */

export type AssistantStatus =
  | 'offline' // no wake, or transport unavailable
  | 'idle' // awake, waiting for you to speak
  | 'listening' // capturing speech
  | 'thinking' // request in flight, no tokens yet
  | 'streaming' // tokens arriving
  | 'speaking' // audio playing
  | 'interrupted'; // you spoke over it

/* ------------------------------------------------------------------ */
/* Commands                                                            */
/* ------------------------------------------------------------------ */

export type CommandName =
  | 'open_module'
  | 'focus_module'
  | 'collapse_module'
  | 'rotate_carousel'
  | 'read_module'
  | 'freeze_motion'
  | 'open_module_index'
  | 'open_external'
  | 'set_quality'
  | 'transform_form';

export interface CommandResult {
  /** Human-readable summary for the system log */
  summary: string;
  /** Structured payload returned to Gemini as a functionResponse */
  data: Record<string, unknown>;
  ok: boolean;
}

/* ------------------------------------------------------------------ */
/* Live UI context handed to the model each turn                       */
/* ------------------------------------------------------------------ */

export interface AssistantContext {
  focusedModule: ModuleId;
  focusedLabel: string;
  expandedModule: ModuleId | null;
  selectedModule: ModuleId | null;
  frozen: boolean;
  inputMode: 'gesture' | 'pointer';
  qualityTier: string;
  fps: number;
  /** Telemetry of whatever is currently in front of the user */
  focusedStats: { label: string; value: string; warn?: boolean }[];
  /** One-line live summary of the focused module's real feed */
  focusedHeadline?: string;
  /** Where the focused module's numbers came from, and how stale they are */
  focusedSource?: string;
  focusedAgeSeconds?: number | null;
  /** Modules whose integrations are not connected — never invent data for these */
  unconfiguredModules?: string[];
  localTime: string;
  localDate: string;
  /** Applications actually installed on this machine, when the bridge is live */
  installedApps?: string[];
  /** How many of the user's apps were left off `installedApps` to save space */
  installedAppsMore?: number;
  /** Why desktop control is unavailable, when it is */
  desktopUnavailable?: string;
  /** Whether NEXUS is currently the ring of modules or a human figure */
  form: EmbodimentForm;
  /** Where in the transformation it is, when one is running */
  formPhase: EmbodimentPhase;
  /** Operator-supplied reference material raised by this conversation, if any */
  knowledge?: string;
  /** What the user asked to be called, from setup */
  userName?: string;
  /** Which OS the desktop bridge is driving, when it is live */
  desktopPlatform?: string;
  /** Local time as ISO 8601 with offset, and the IANA zone — so reminders land when meant */
  localIso?: string;
  timeZone?: string;
  appMode?: 'immersive' | 'assistant';
  /** Memories, contact names, reminders, routines, staged actions — see AssistantCommands */
  personal?: {
    facts: string[];
    contacts: string[];
    reminders: string[];
    routines: string[];
    pending?: string;
  };
}
