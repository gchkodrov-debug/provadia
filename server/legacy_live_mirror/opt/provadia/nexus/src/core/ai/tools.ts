/**
 * NEXUS — Tool Declarations
 *
 * The model's control surface over the environment. Every declaration here maps
 * 1:1 onto an action the existing Phase 1 stores already support — the command
 * router never reaches past the public store API, so the AI layer cannot
 * corrupt interaction state in ways a gesture couldn't.
 *
 * Descriptions are written for the model, not for us. They are prompt surface:
 * a vague description produces a vague dispatch.
 */

import { CONTROL_ACTIONS } from '@/config/desktop';
import { ENVIRONMENT_LIST } from '@/config/environments';
import { MODULES } from '@/config/modules';

const MODULE_IDS = MODULES.map((m) => m.id);

/** Helps the model resolve "open Instagram" → the `instagram` module id. */
const MODULE_HINTS = MODULES.map((m) => `${m.id} (${m.label})`).join(', ');

export const FUNCTION_DECLARATIONS = [
  {
    name: 'open_module',
    description:
      'Bring a module to the front of the carousel AND expand it so its full content is presented to the user. Use for "open X", "show me X", "pull up X". This is the primary way to put something in front of the user. While NEXUS is in human form this presents the module as a panel beside the figure instead.',
    parameters: {
      type: 'OBJECT',
      properties: {
        module: {
          type: 'STRING',
          enum: MODULE_IDS,
          description: `Module to open. Available: ${MODULE_HINTS}`,
        },
      },
      required: ['module'],
    },
  },
  {
    name: 'focus_module',
    description:
      'Rotate a module to the front of the carousel WITHOUT expanding it. Use when the user wants to look at something but not open it, e.g. "turn to weather".',
    parameters: {
      type: 'OBJECT',
      properties: {
        module: { type: 'STRING', enum: MODULE_IDS, description: `One of: ${MODULE_HINTS}` },
      },
      required: ['module'],
    },
  },
  {
    name: 'collapse_module',
    description:
      'Close whatever module is currently expanded and return it to the ring — or, in human form, dismiss the panels beside the figure. Use for "close that", "go back", "collapse".',
    parameters: { type: 'OBJECT', properties: {} },
  },
  {
    name: 'rotate_carousel',
    description:
      'Rotate the ring of modules by a number of slots. Use for "rotate left", "next", "go back one", "spin right twice".',
    parameters: {
      type: 'OBJECT',
      properties: {
        direction: { type: 'STRING', enum: ['left', 'right'], description: 'Direction to rotate' },
        steps: {
          type: 'INTEGER',
          description: 'How many module slots to move. Defaults to 1.',
        },
      },
      required: ['direction'],
    },
  },
  {
    name: 'read_module',
    description:
      "Read the live telemetry of a module currently in the environment. Call this BEFORE answering any question about what the user is looking at, what a module shows, or when they say 'this' / 'that' / 'explain this'. Returns the module's real on-screen values. In human form this also presents the module as a panel beside the figure.",
    parameters: {
      type: 'OBJECT',
      properties: {
        module: {
          type: 'STRING',
          enum: MODULE_IDS,
          description:
            'Module to read. If the user said "this" or "that", pass the currently focused or expanded module.',
        },
      },
      required: ['module'],
    },
  },
  {
    name: 'freeze_motion',
    description:
      'Freeze or resume all motion in the environment. Equivalent to the held-palm gesture. Use for "freeze", "hold still", "resume", "unfreeze".',
    parameters: {
      type: 'OBJECT',
      properties: {
        enabled: { type: 'BOOLEAN', description: 'true to freeze, false to resume' },
      },
      required: ['enabled'],
    },
  },
  {
    name: 'open_module_index',
    description:
      'Open the module directory panel listing every module. Use for "show me everything", "what can you do", "list modules", "open the index".',
    parameters: {
      type: 'OBJECT',
      properties: { open: { type: 'BOOLEAN', description: 'true to open, false to close' } },
      required: ['open'],
    },
  },
  {
    name: 'transform_form',
    description:
      'Transform the entire NEXUS interface into a digital human embodiment, or return it to the spatial ring of modules. Use "human" for "transform into a human shape", "take a human form", "become human", "show yourself". Use "spatial" for "return to spatial mode", "go back to the cards", "disperse". While in human form, open_module and read_module present the module as a panel beside the figure; only rotate_carousel is unavailable.',
    parameters: {
      type: 'OBJECT',
      properties: {
        form: {
          type: 'STRING',
          enum: ['human', 'spatial'],
          description: '"human" to embody, "spatial" to return to the ring of modules.',
        },
      },
      required: ['form'],
    },
  },
  {
    name: 'open_website',
    description:
      'Open a website in the user\'s real browser on their computer. Use for "open YouTube", "go to GitHub", "search the web for X", "pull up my Gmail". Accepts a known site name, a bare domain, or a full URL; anything else becomes a web search. Never use this for questions you can answer directly.',
    parameters: {
      type: 'OBJECT',
      properties: {
        target: {
          type: 'STRING',
          description:
            'Site name ("youtube", "github", "hacker news"), a domain ("vercel.com"), a full https URL, or search terms. Personal destinations are also understood and resolve to the user\'s own accounts: "my instagram", "my profile", "my reels", "my tagged", "my saved", "my insights", "my github", "my repos". Pass these through verbatim — do not try to construct the profile URL yourself, the handle is resolved from the live feed.',
        },
        screen: {
          type: 'STRING',
          description:
            'Which display to put the window on. Pass the user\'s own words — "the big screen", "my ultrawide", "the laptop", "this screen". Omit unless they said where they want it; the default already prefers a second display.',
        },
      },
      required: ['target'],
    },
  },
  {
    name: 'launch_application',
    description:
      'Launch a native application on the user\'s computer (macOS or Windows). Use for "open Spotify", "launch VS Code", "start Xcode", "bring up Terminal". Pass the app name as the user said it — fuzzy matching against installed apps happens automatically. This opens a real app on their desktop, so only call it when they clearly asked to.',
    parameters: {
      type: 'OBJECT',
      properties: {
        application: {
          type: 'STRING',
          description: 'Application name as spoken, e.g. "spotify", "vs code", "chrome", "xcode".',
        },
      },
      required: ['application'],
    },
  },
  {
    name: 'control_system',
    description:
      'Control the user\'s computer: media playback, system volume, window focus, screen capture, clipboard, notes and reminders. Pick the single action that matches the request. Destructive actions (shutdown, restart) do not exist and must not be attempted.',
    parameters: {
      type: 'OBJECT',
      properties: {
        action: {
          type: 'STRING',
          enum: [...CONTROL_ACTIONS],
          description:
            'media.playpause/next/previous control the running player. volume.set needs `level` 0-100; volume.up/down step by 10. screen.capture takes a screenshot. clipboard.read returns the clipboard; clipboard.write needs `text`. focus.hideOthers hides background apps; focus.quitApp needs `app`; focus.lockScreen locks; focus.sleepDisplay sleeps the display; focus.doNotDisturb needs `enabled`. note.create needs `text` and optionally `title`. reminder.create needs `title` and optionally `due` as an ISO 8601 datetime.',
        },
        level: { type: 'INTEGER', description: 'Volume 0-100, for volume.set.' },
        app: { type: 'STRING', description: 'Application name, for focus.quitApp.' },
        text: { type: 'STRING', description: 'Body text, for clipboard.write and note.create.' },
        title: { type: 'STRING', description: 'Title, for note.create and reminder.create.' },
        due: { type: 'STRING', description: 'ISO 8601 datetime, for reminder.create.' },
        enabled: { type: 'BOOLEAN', description: 'Toggle target, for focus.doNotDisturb.' },
      },
      required: ['action'],
    },
  },
  {
    name: 'set_quality',
    description:
      'Override the renderer quality tier. Use for "make it faster", "maximum quality", "reduce quality".',
    parameters: {
      type: 'OBJECT',
      properties: {
        tier: {
          type: 'STRING',
          enum: ['ultra', 'high', 'balanced', 'efficient', 'auto'],
          description: 'Quality tier, or "auto" to restore adaptive behaviour',
        },
      },
      required: ['tier'],
    },
  },
  {
    name: 'set_environment',
    description:
      'Change the physical environment the user is standing in. The whole room morphs — fog, floor, lighting and atmosphere all transform. Use for "change the world", "take me to the observatory", "make it foggy", "minimal please", "darker".',
    parameters: {
      type: 'OBJECT',
      properties: {
        environment: {
          type: 'STRING',
          enum: ENVIRONMENT_LIST.map((e) => e.id),
          description: ENVIRONMENT_LIST.map((e) => `${e.id} (${e.label}: ${e.descriptor})`).join(
            '; ',
          ),
        },
      },
      required: ['environment'],
    },
  },
  /* ---------------- Personal assistant ---------------- */
  {
    name: 'remember',
    description:
      'Save a lasting personal fact the user has shared, for future conversations: preferences, people, places, routines, important dates ("I prefer lo-fi when I work", "my sister Priya lives in Pune", "my anniversary is 12 March"). One short third-person sentence. Never small talk, one-off requests, or anything secret (passwords, codes, card numbers).',
    parameters: {
      type: 'OBJECT',
      properties: {
        fact: { type: 'STRING', description: 'The fact, as one short sentence about the user.' },
        pinned: { type: 'BOOLEAN', description: 'True only for core identity facts that should always be in mind.' },
      },
      required: ['fact'],
    },
  },
  {
    name: 'forget',
    description: 'Delete remembered facts matching a phrase. Use for "forget that", "forget my address".',
    parameters: {
      type: 'OBJECT',
      properties: { query: { type: 'STRING', description: 'Words that appear in the fact to delete.' } },
      required: ['query'],
    },
  },
  {
    name: 'save_contact',
    description:
      'Save or update a person in the contact book used for messaging: "Priya\'s number is +91 98765 43210", "save mom as +1 415 555 0100". Numbers need a country code. You will never see numbers back — refer to people by name.',
    parameters: {
      type: 'OBJECT',
      properties: {
        name: { type: 'STRING' },
        phone: { type: 'STRING', description: 'With country code, e.g. +919876543210.' },
        email: { type: 'STRING' },
        aliases: { type: 'ARRAY', items: { type: 'STRING' }, description: 'Other names: "mom", "sis".' },
      },
      required: ['name'],
    },
  },
  {
    name: 'set_reminder',
    description:
      'Set a reminder that NEXUS itself fires — spoken aloud, on screen, and as a notification — on any platform. Use for "remind me to X at/in …". Compute `due` from the local time and UTC offset in the environment state.',
    parameters: {
      type: 'OBJECT',
      properties: {
        text: { type: 'STRING', description: 'What to remind them of, phrased as they would want to hear it.' },
        in_minutes: { type: 'NUMBER', description: 'For a relative time ("in 10 minutes", "in 2 hours"): minutes from now. Use this instead of `due` for relative times.' },
        due: { type: 'STRING', description: 'For a clock time ("at 4", "tomorrow at 9"): ISO 8601 date-time including the UTC offset, e.g. 2026-10-23T16:00:00+05:30.' },
        repeat: { type: 'STRING', enum: ['daily', 'weekdays', 'weekly'], description: 'Only if they asked for a repeating reminder.' },
      },
      required: ['text'],
    },
  },
  {
    name: 'list_reminders',
    description: 'List upcoming reminders. Use for "what are my reminders", "what do I have to do".',
    parameters: { type: 'OBJECT', properties: {} },
  },
  {
    name: 'cancel_reminder',
    description: 'Cancel reminders matching a phrase: "cancel the bank reminder".',
    parameters: {
      type: 'OBJECT',
      properties: { query: { type: 'STRING' } },
      required: ['query'],
    },
  },
  {
    name: 'daily_briefing',
    description:
      'Collect today\'s calendar, reminders, weather, markets and headlines for a spoken briefing. Use for "good morning", "brief me", "what\'s my day like", "daily briefing". Then speak the briefing following the returned instruction.',
    parameters: { type: 'OBJECT', properties: {} },
  },
  {
    name: 'send_message',
    description:
      'Send a message to a person on WhatsApp (macOS or Windows) or iMessage (Mac). The FIRST call never sends: it finds the person and shows the exact message on screen for approval. Read it back in one sentence and ask "Send it?". Only after the user says yes, call again with confirmed: true and identical app, to and text.',
    parameters: {
      type: 'OBJECT',
      properties: {
        app: { type: 'STRING', enum: ['whatsapp', 'imessage'], description: 'whatsapp unless they say iMessage or text.' },
        to: { type: 'STRING', description: 'The person\'s name as the user said it, or a phone number.' },
        text: { type: 'STRING', description: 'The message, in the user\'s voice — first person, as they would type it.' },
        confirmed: { type: 'BOOLEAN', description: 'Only true after the user said yes to this exact message.' },
      },
      required: ['to', 'text'],
    },
  },
  {
    name: 'play_music',
    description:
      'Play something specific: a song, an artist, an album, a playlist, or a mood ("play Blinding Lights", "play some lo-fi", "play Arijit Singh", "play my focus playlist"). Spotify unless they name Apple Music or YouTube. For simple play/pause/skip use control_system instead.',
    parameters: {
      type: 'OBJECT',
      properties: {
        query: { type: 'STRING', description: 'What to play, as specific as they said it — include the artist when given.' },
        kind: { type: 'STRING', enum: ['track', 'artist', 'album', 'playlist', 'any'] },
        app: { type: 'STRING', enum: ['spotify', 'apple_music', 'youtube'] },
      },
      required: ['query'],
    },
  },
  {
    name: 'save_routine',
    description:
      'Save a named routine — a list of steps NEXUS carries out together, like "focus": open VS Code, play lo-fi on Spotify, volume 30. Each step is one plain instruction.',
    parameters: {
      type: 'OBJECT',
      properties: {
        name: { type: 'STRING' },
        steps: { type: 'ARRAY', items: { type: 'STRING' } },
      },
      required: ['name', 'steps'],
    },
  },
  {
    name: 'run_routine',
    description: 'Run a saved routine: "start my focus routine", "run morning". Returns the steps; then carry them out.',
    parameters: {
      type: 'OBJECT',
      properties: { name: { type: 'STRING' } },
      required: ['name'],
    },
  },
  {
    name: 'delete_routine',
    description: 'Delete a saved routine.',
    parameters: {
      type: 'OBJECT',
      properties: { name: { type: 'STRING' } },
      required: ['name'],
    },
  },
  {
    name: 'set_app_mode',
    description:
      'Switch how NEXUS runs. "assistant" is the light, 2-D personal-assistant view with no 3-D scene ("go light", "assistant mode", "save battery"). "immersive" is the full spatial environment.',
    parameters: {
      type: 'OBJECT',
      properties: { mode: { type: 'STRING', enum: ['assistant', 'immersive'] } },
      required: ['mode'],
    },
  },
] as const;

/**
 * Tools sent to Gemini.
 *
 * `googleSearch` is included alongside the function declarations so questions
 * like "how is Nvidia today" or "latest AI news" resolve against live results
 * instead of the model's training cutoff. The environment-control functions and
 * grounding coexist in one turn — the model picks whichever the request needs,
 * and occasionally both.
 */
export const buildTools = (enableSearch: boolean) => {
  const tools: Record<string, unknown>[] = [{ functionDeclarations: FUNCTION_DECLARATIONS }];
  if (enableSearch) tools.push({ googleSearch: {} });
  return tools;
};
