/**
 * PROVADIA OPERATION INFINITY (v34.0.0-rc1)
 * §8 SOLNIK PERSONAL WORKSPACE ASSISTANT
 *
 * Executes all 9 Founder-specified natural-language resident requests truthfully:
 *   1. "Stop all screens."
 *   2. "Bring YouTube closer."
 *   3. "Open my authorized social accounts."
 *   4. "Arrange my screens side by side."
 *   5. "Show me what happened in the world today."
 *   6. "Show my available notifications."
 *   7. "Open the Infinity Eye."
 *   8. "Save this arrangement."
 *   9. "Return everything to its original position."
 *
 * Strictly distinguishes available workspace controls vs unavailable external permissions,
 * never accesses private data without authorization, and never sends messages/publishes/modifies
 * accounts without explicit resident confirmation.
 */

export class InfinitySolnikAssistantV34 {
  constructor({ workspace, authManager, observatory, openEyePanelFn, solnikOfflineFn = null }) {
    this.workspace = workspace;
    this.authManager = authManager;
    this.observatory = observatory;
    this.openEyePanelFn = openEyePanelFn;
    this.solnikOfflineFn = solnikOfflineFn;
  }

  async handleCommand(rawText) {
    const q = String(rawText || '').trim();
    const ql = q.toLowerCase();
    if (!q) return { ok: false, action: 'EMPTY', reply: 'Please enter a workspace command or question.' };

    // Safety fence: refuse unconfirmed external publish/send/delete commands!
    if (/\b(post|tweet|publish|send message|dm|upload|delete account)\b/i.test(ql)) {
      return {
        ok: false,
        action: 'CONFIRMATION_REQUIRED_REFUSED',
        reply: 'SOLNIK cannot publish content, send messages, or modify external accounts automatically. Open the platform card, verify your official OAuth connection, and confirm the action explicitly yourself (§5, §8).',
      };
    }

    // 1. "Stop all screens."
    if (/stop all|pause all|freeze all|halt orbit/i.test(ql)) {
      this.workspace.pauseOrbit();
      return { ok: true, action: 'PAUSE_ALL_ORBIT', reply: 'All holographic orbital circulation is now PAUSED. Every screen holds steady for reading and manipulation.' };
    }

    // 2. "Bring <platform> closer." (e.g. "Bring YouTube closer.")
    const closerMatch = ql.match(/bring\s+([a-z0-9]+)\s+(closer|forward)|pull\s+([a-z0-9]+)/i);
    if (closerMatch) {
      const target = (closerMatch[1] || closerMatch[3] || 'youtube').toLowerCase();
      const pid = target === 'twitter' ? 'x' : target;
      const res = this.workspace.bringScreenCloser(pid);
      if (res.ok) {
        return { ok: true, action: 'BRING_CLOSER', platformId: pid, reply: `Stopped ${pid.toUpperCase()}'s orbit, pulled it closer facing you, and pinned it for clear reading.` };
      }
      return { ok: false, action: 'BRING_CLOSER_NOT_FOUND', reply: `Platform "${target}" is not currently open. Add it from the 15-Platform Deck first.` };
    }

    // 3. "Open my authorized social accounts."
    if (/open my authorized|authorized social|my connected accounts/i.test(ql)) {
      const snap = this.authManager.getSnapshot();
      if (snap.verifiedExternalCount === 0) {
        return {
          ok: true,
          action: 'AUTHORIZED_NONE_HONEST',
          verifiedCount: 0,
          reply: `Honest status: 0 of 15 external social accounts are currently CONNECTED AND VERIFIED for ${snap.residentDisplayName || 'this resident'}. YouTube (Official Embed) and Bluesky/Reddit/Mastodon (Public Content Only) are available without login, while private accounts require completing each platform's official OAuth flow.`,
        };
      }
      for (const pid of snap.verifiedExternalPlatforms) this.workspace.reopenScreen(pid);
      this.workspace.applyLayout('CURVED_PANORAMIC');
      return {
        ok: true,
        action: 'OPEN_AUTHORIZED_ACCOUNTS',
        verifiedCount: snap.verifiedExternalCount,
        reply: `Opened your ${snap.verifiedExternalCount} genuinely verified account(s): ${snap.verifiedExternalPlatforms.join(', ')} in Curved Panoramic Command Center layout.`,
      };
    }

    // 4. "Arrange my screens side by side."
    if (/side by side|two[- ]screen|compare|comparison/i.test(ql)) {
      this.workspace.applyLayout('TWO_COMPARISON');
      return { ok: true, action: 'LAYOUT_TWO_COMPARISON', reply: 'Arranged your active holographic screens into the Two-Screen Side-by-Side Comparison layout.' };
    }

    // 5. "Show me what happened in the world today."
    if (/happened in the world|world today|global events|world news/i.test(ql)) {
      this.openEyePanelFn('global_events');
      const live = await this.observatory.loadCategory('global_events');
      return {
        ok: true,
        action: 'EYE_GLOBAL_EVENTS',
        freshness: live.freshness,
        reply: `Opened the Infinity Eye Observatory on Global Events (${live.freshness} · source: ${live.source}, ${live.items.length} timestamped items loaded).`,
      };
    }

    // 6. "Show my available notifications."
    if (/notifications|my alerts/i.test(ql)) {
      this.openEyePanelFn('notifications');
      const notif = await this.observatory.loadCategory('notifications');
      return {
        ok: true,
        action: 'EYE_NOTIFICATIONS',
        freshness: notif.freshness,
        reply: notif.freshness === 'SIGN IN REQUIRED'
          ? 'Opened Authorized Notifications: currently SIGN IN REQUIRED (0 verified external accounts connected; PROVADIA never fabricates notifications).'
          : `Opened Authorized Notifications from your verified provider(s): ${notif.source}.`,
      };
    }

    // 7. "Open the Infinity Eye."
    if (/open (the )?infinity eye|open observatory|eye panel/i.test(ql)) {
      this.openEyePanelFn('seismic');
      return { ok: true, action: 'OPEN_INFINITY_EYE', reply: 'Opened the independent movable Infinity Eye Observatory panel (all 16 categories live alongside your social monitors).' };
    }

    // 8. "Save this arrangement."
    if (/save (this )?(arrangement|layout|workspace)/i.test(ql)) {
      const saved = this.workspace.savePersonalArrangement();
      if (saved.ok) {
        return {
          ok: true,
          action: 'SAVE_ARRANGEMENT',
          persistenceScope: saved.persistenceScope,
          reply: `Saved your personal holographic command center arrangement locally in this browser for resident "${saved.residentId}" (${saved.screenCount} screens · Local-only browser storage; not synced to a remote server).`,
        };
      }
      if (saved.errorCode === 'STORAGE_WRITE_FAILED') {
        return {
          ok: false,
          action: 'SAVE_ARRANGEMENT_FAILED',
          errorCode: saved.errorCode,
          unsavedEditsRetained: true,
          retryable: true,
          reply: `Save failed in local browser storage (${saved.errorName}: ${saved.errorMessage}). Your unsaved workspace edits remain safely retained in memory — use Retry Save once storage is available.`,
        };
      }
      return {
        ok: false,
        action: 'SAVE_ARRANGEMENT_SIGN_IN_REQUIRED',
        errorCode: saved.errorCode || 'SIGN_IN_REQUIRED',
        reply: `Could not save: sign into PROVADIA first to save a resident workspace locally in this browser.`,
      };
    }

    // 9. "Return everything to its original position."
    if (/return everything|original position|reset layout|return to orbit/i.test(ql)) {
      this.workspace.resetLayout();
      return { ok: true, action: 'RESET_ALL', reply: 'Returned all holographic screens to their original 7-screen Aurelia orbital ring and resumed circulation.' };
    }

    // Fallback to genuine offline Solnik Mind v26 ($0.00 deterministic + BM25)
    if (typeof this.solnikOfflineFn === 'function') {
      const res = await this.solnikOfflineFn(q);
      return {
        ok: true,
        action: 'SOLNIK_OFFLINE_MIND_V26',
        reply: `${res?.answer || res?.text || String(res)} [Solnik Offline Mind v26 · $0.00]`,
      };
    }
    return {
      ok: true,
      action: 'SOLNIK_HELP',
      reply: 'Available SOLNIK commands: "Stop all screens", "Bring YouTube closer", "Open my authorized social accounts", "Arrange my screens side by side", "Show me what happened in the world today", "Show my available notifications", "Open the Infinity Eye", "Save this arrangement", "Return everything to its original position".',
    };
  }
}
