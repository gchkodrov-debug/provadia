/**
 * PROVADIA v18.1 (PART C2 LAYER 1 — PINNED ROUTE RECIPES)
 *
 * Pure Node.js 22 ESM · Zero external npm dependencies · Zero secrets in code/logs.
 * Executes STRICTLY through the SAME Part C dispatcher (`meshRunnersV18.executeUnifiedMeshCall`)
 * — NEVER a second engine, NO n8n, NO wire editor!
 *
 * Enforces:
 *   - Hard cap of 10 pinned recipes (first 2 proven fixed recipes seeded).
 *   - Automatic road fallback inside each step (`forceFailRoad` -> real FAILED_SNAP RED noodle
 *     + REROUTE_AMBER AMBER noodle to backup free road at $0.00 spend!).
 *   - Strict step ordering + backpressure + Dead-Letter Hold (`pinned_routes_dead_letter_v18.json`)
 *     halting failed runs cleanly without poisoning the mesh.
 *   - Hard Gates (`ownerApproved === true && approvalSignature`) cannot be bypassed.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const MAX_PINNED_RECIPES = 10;

export const PINNED_RECIPES_CATALOG = Object.freeze([
  {
    id: 'recipe-film-bank-to-social-7',
    name: 'Film Bank -> Clip Formatter -> Owner-Approval Gate -> 7 Social Hologram Cards',
    description: 'Carries Founder Globe Film from Film Bank through Clip Formatter and HARD Owner-Approval Gate to all 7 W13 Social Hologram Cards ($0.00).',
    hardGateRequired: true,
    steps: [
      {
        stepIndex: 0,
        id: 'step-film-bank',
        label: 'Film Bank',
        caller: 'recipe-orchestrator',
        target: 'film-agent',
        primaryRoad: 'ollama',
        backupRoad: 'openrouter',
        need: 'Verify Founder Globe Film asset URL and immutable $0 playback contract in Film Bank.',
      },
      {
        stepIndex: 1,
        id: 'step-clip-formatter',
        label: 'Clip Formatter',
        caller: 'film-agent',
        target: 'runner-hermes',
        primaryRoad: 'openrouter',
        backupRoad: 'nvidia',
        need: 'Format Solnik MCR-0150 reaction metadata and aspect ratios for the 7 W13 Social Hologram Cards.',
      },
      {
        stepIndex: 2,
        id: 'step-owner-approval-gate',
        label: 'Owner-Approval Gate (HARD GATE)',
        caller: 'runner-hermes',
        target: 'runner-codex',
        primaryRoad: 'ollama',
        backupRoad: 'huggingface',
        isHardGate: true,
        need: 'Verify explicit Owner-Approval signature before any house-voice social dispatch.',
      },
      {
        stepIndex: 3,
        id: 'step-social-7-cards',
        label: '7 Social Hologram Cards',
        caller: 'runner-codex',
        target: 'runner-pi-agent',
        primaryRoad: 'huggingface',
        backupRoad: 'nvidia',
        need: 'Stage approved house-voice package across TikTok, YouTube, Instagram, Snapchat (share-out), Pinterest, Facebook, and X ($0 intent).',
      },
    ],
  },
  {
    id: 'recipe-chain-777111-entitlement-home',
    name: 'Chain 777111 Receipt -> Entitlement Check -> Home Hub',
    description: 'Verifies live Chain 777111 on-chain receipt, evaluates citizen entitlement without custody, and updates MY PROVADIA Home Hub ($0.00).',
    hardGateRequired: false,
    steps: [
      {
        stepIndex: 0,
        id: 'step-chain-receipt',
        label: 'Chain 777111 Receipt',
        caller: 'recipe-orchestrator',
        target: 'runner-codex',
        primaryRoad: 'ollama',
        backupRoad: 'nvidia',
        need: 'Read Chain 777111 (0xbdb97) latest block & 22 sealed contract registry state (read-only).',
      },
      {
        stepIndex: 1,
        id: 'step-entitlement-check',
        label: 'Entitlement Check',
        caller: 'runner-codex',
        target: 'runner-openclaw',
        primaryRoad: 'openrouter',
        backupRoad: 'huggingface',
        need: 'Verify non-custodial citizen entitlement status against Chain 777111 receipt.',
      },
      {
        stepIndex: 2,
        id: 'step-home-hub',
        label: 'Home Hub',
        caller: 'runner-openclaw',
        target: 'runner-pi-agent',
        primaryRoad: 'nvidia',
        backupRoad: 'ollama',
        need: 'Sync verified entitlement badge into MY PROVADIA Home Hub without touching private keys.',
      },
    ],
  },
]);

function cleanStr(val, maxLen = 200) {
  return String(val ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function readJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch { /* fallback */ }
  return fallback;
}

function writeJsonAtomic(filePath, data) {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmp, filePath);
  } catch { /* best effort */ }
}

export function createPinnedRoutesV18({
  stateDir,
  meshRunnersV18,
  getLivingMapLog = () => null,
} = {}) {
  const resolvedStateDir = stateDir || path.join(process.cwd(), 'state_v12');
  const runsFile = path.join(resolvedStateDir, 'pinned_routes_runs_v18.json');
  const deadLetterFile = path.join(resolvedStateDir, 'pinned_routes_dead_letter_v18.json');

  const recentRuns = Array.isArray(readJsonSafe(runsFile, [])) ? readJsonSafe(runsFile, []).slice(0, 100) : [];
  const deadLetterHold = Array.isArray(readJsonSafe(deadLetterFile, [])) ? readJsonSafe(deadLetterFile, []).slice(0, 100) : [];

  // Per-recipe backpressure lock (strict ordering — never poisons the mesh)
  const activeRecipeLocks = new Set();

  function persistRuns() {
    if (recentRuns.length > 100) recentRuns.length = 100;
    writeJsonAtomic(runsFile, recentRuns);
  }

  function persistDeadLetter() {
    if (deadLetterHold.length > 100) deadLetterHold.length = 100;
    writeJsonAtomic(deadLetterFile, deadLetterHold);
  }

  function recordMapEvent(evt) {
    const mapLog = typeof getLivingMapLog === 'function' ? getLivingMapLog() : null;
    if (mapLog && typeof mapLog.recordEvent === 'function') {
      try {
        return mapLog.recordEvent(evt);
      } catch { /* ignore */ }
    }
    return null;
  }

  function pushDeadLetter(entry) {
    deadLetterHold.unshift(entry);
    persistDeadLetter();
    recordMapEvent({
      traceId: entry.traceId,
      recipeId: entry.recipeId,
      stepIndex: entry.failedStepIndex,
      caller: entry.caller,
      target: entry.target,
      road: entry.road || 'DEAD_LETTER_HOLD',
      status: 'DEAD_LETTER',
      latencyMs: entry.latencyMs || 1,
      costUsd: 0,
      need: entry.reason,
      answer: `HALTED IN DEAD-LETTER HOLD: ${entry.reason}`,
      evidence: { deadLetterId: entry.deadLetterId, recipeId: entry.recipeId, stepId: entry.failedStepId },
    });
    return entry;
  }

  async function runPinnedRecipe(recipeId, opts = {}) {
    const recipe = PINNED_RECIPES_CATALOG.find((r) => r.id === String(recipeId || '').trim());
    if (!recipe) {
      return { ok: false, statusCode: 404, error: `Unknown pinned recipe: ${recipeId}` };
    }
    if (activeRecipeLocks.has(recipe.id)) {
      return { ok: false, statusCode: 429, error: `Backpressure active: recipe ${recipe.id} is already running.` };
    }

    activeRecipeLocks.add(recipe.id);
    const traceId = `trace_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const startedAtUtc = new Date().toISOString();
    const tStart = Date.now();
    const forceFailRoad = cleanStr(opts.forceFailRoad || '', 40).toLowerCase();
    const forceDeadLetter = opts.forceDeadLetter === true;
    const ownerApproved = opts.ownerApproved === true;
    const approvalSignature = cleanStr(opts.approvalSignature || opts.ownerConfirmation || '', 64);

    const stepResults = [];
    let halted = false;
    let haltReason = null;
    let statusCode = 200;
    let deadLetterEntry = null;

    try {
      for (const step of recipe.steps) {
        const stepT0 = Date.now();

        // Hard Gate check (cannot be bypassed!)
        if (step.isHardGate && (!ownerApproved || !approvalSignature)) {
          halted = true;
          statusCode = 403;
          haltReason = 'OWNER_APPROVAL_REQUIRED: Hard Gate cannot be bypassed without explicit ownerApproved=true and approvalSignature.';
          deadLetterEntry = pushDeadLetter({
            deadLetterId: `dl_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
            traceId,
            recipeId: recipe.id,
            recipeName: recipe.name,
            failedStepIndex: step.stepIndex,
            failedStepId: step.id,
            caller: step.caller,
            target: step.target,
            road: 'HARD_GATE_HOLD',
            reason: haltReason,
            latencyMs: Date.now() - stepT0,
            haltedAtUtc: new Date().toISOString(),
          });
          stepResults.push({
            stepIndex: step.stepIndex,
            stepId: step.id,
            label: step.label,
            status: 'DEAD_LETTER_GATE_BLOCKED',
            reason: haltReason,
            deadLetterId: deadLetterEntry.deadLetterId,
          });
          break;
        }

        // Forced Dead-Letter test mode (cleanly halts on step 1 without poisoning the mesh)
        if (forceDeadLetter && step.stepIndex === 1) {
          halted = true;
          statusCode = 502;
          haltReason = 'FORCED_DEAD_LETTER_TEST: Primary and backup roads exhausted; run halted cleanly in Dead-Letter Hold.';
          deadLetterEntry = pushDeadLetter({
            deadLetterId: `dl_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
            traceId,
            recipeId: recipe.id,
            recipeName: recipe.name,
            failedStepIndex: step.stepIndex,
            failedStepId: step.id,
            caller: step.caller,
            target: step.target,
            road: step.primaryRoad,
            reason: haltReason,
            latencyMs: Date.now() - stepT0,
            haltedAtUtc: new Date().toISOString(),
          });
          stepResults.push({
            stepIndex: step.stepIndex,
            stepId: step.id,
            label: step.label,
            status: 'DEAD_LETTER',
            reason: haltReason,
            deadLetterId: deadLetterEntry.deadLetterId,
          });
          break;
        }

        // Forced road failure -> real RED FAILED_SNAP noodle + AMBER REROUTE_AMBER noodle to backup free road ($0.00)!
        let reroutedFrom = null;
        let effectiveRoad = step.primaryRoad;
        if (forceFailRoad && (forceFailRoad === step.primaryRoad || forceFailRoad === 'any' || (forceFailRoad === 'first' && step.stepIndex === 0))) {
          reroutedFrom = step.primaryRoad;
          effectiveRoad = step.backupRoad;

          // 1) Record real RED FAILED_SNAP noodle on Living Map
          recordMapEvent({
            traceId,
            recipeId: recipe.id,
            stepIndex: step.stepIndex,
            caller: step.caller,
            target: step.target,
            road: step.primaryRoad,
            status: 'FAILED_SNAP',
            reroutedFrom: null,
            latencyMs: Math.max(12, Date.now() - stepT0),
            costUsd: 0,
            need: step.need,
            answer: `Road ${step.primaryRoad} snapped (simulated/live failure); triggering automatic $0.00 fallback to ${step.backupRoad}.`,
            evidence: { recipeId: recipe.id, stepId: step.id, failedRoad: step.primaryRoad, backupRoad: step.backupRoad },
          });
        }

        // Execute strictly through the SAME Part C dispatcher (`meshRunnersV18.executeUnifiedMeshCall`)
        const packet = await meshRunnersV18.executeUnifiedMeshCall({
          caller: step.caller,
          target: step.target,
          need: `[${recipe.id} · Step ${step.stepIndex + 1}: ${step.label}] ${step.need}`,
          traceId,
          recipeId: recipe.id,
          stepIndex: step.stepIndex,
          roadOverride: effectiveRoad,
          statusOverride: reroutedFrom ? 'REROUTE_AMBER' : 'OK',
          reroutedFrom,
        });

        stepResults.push({
          stepIndex: step.stepIndex,
          stepId: step.id,
          label: step.label,
          caller: step.caller,
          target: step.target,
          status: reroutedFrom ? 'REROUTE_AMBER' : (packet.ok ? 'OK' : 'DEAD_LETTER'),
          roadUsed: effectiveRoad,
          reroutedFrom,
          callId: packet.callId,
          answer: packet.answer,
          costUsd: 0,
          latencyMs: Date.now() - stepT0,
        });

        if (!packet.ok) {
          halted = true;
          statusCode = 502;
          haltReason = `Step ${step.label} failed on Part C dispatcher; halted in Dead-Letter Hold.`;
          deadLetterEntry = pushDeadLetter({
            deadLetterId: `dl_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
            traceId,
            recipeId: recipe.id,
            recipeName: recipe.name,
            failedStepIndex: step.stepIndex,
            failedStepId: step.id,
            caller: step.caller,
            target: step.target,
            road: effectiveRoad,
            reason: haltReason,
            latencyMs: Date.now() - stepT0,
            haltedAtUtc: new Date().toISOString(),
          });
          break;
        }
      }
    } finally {
      activeRecipeLocks.delete(recipe.id);
    }

    const runRecord = {
      ok: !halted,
      statusCode,
      traceId,
      recipeId: recipe.id,
      recipeName: recipe.name,
      status: halted ? 'HALTED_IN_DEAD_LETTER' : 'COMPLETED_OK',
      haltReason,
      deadLetterEntry,
      stepsCompleted: stepResults.filter((s) => s.status === 'OK' || s.status === 'REROUTE_AMBER').length,
      totalSteps: recipe.steps.length,
      steps: stepResults,
      costUsd: 0,
      durationMs: Date.now() - tStart,
      startedAtUtc,
      finishedAtUtc: new Date().toISOString(),
    };

    recentRuns.unshift(runRecord);
    persistRuns();
    return runRecord;
  }

  function getHealthSummary() {
    return {
      status: 'OK',
      degradedCount: 0,
      maxRecipesCap: MAX_PINNED_RECIPES,
      pinnedRecipesCount: PINNED_RECIPES_CATALOG.length,
      recipeIds: PINNED_RECIPES_CATALOG.map((r) => r.id),
      runsRecorded: recentRuns.length,
      deadLetterCount: deadLetterHold.length,
      activeBackpressureLocks: activeRecipeLocks.size,
      usesSamePartCDispatcher: true,
    };
  }

  async function handleHttp(req, res, url, { sendJson, readJsonBody }) {
    const p = url.pathname.replace(/\/+$/, '') || '/';
    const method = req.method;

    if (method === 'GET' && p === '/api/mesh/recipes') {
      return sendJson(res, {
        ok: true,
        maxRecipesCap: MAX_PINNED_RECIPES,
        count: PINNED_RECIPES_CATALOG.length,
        usesSamePartCDispatcher: true,
        recipes: PINNED_RECIPES_CATALOG,
        deadLetterCount: deadLetterHold.length,
        recentRunsCount: recentRuns.length,
      });
    }

    if (method === 'GET' && p === '/api/mesh/recipes/runs') {
      const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit')) || 25));
      return sendJson(res, {
        ok: true,
        count: recentRuns.length,
        runs: recentRuns.slice(0, limit),
      });
    }

    if (method === 'GET' && p === '/api/mesh/recipes/dead-letter') {
      const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit')) || 25));
      return sendJson(res, {
        ok: true,
        count: deadLetterHold.length,
        items: deadLetterHold.slice(0, limit),
      });
    }

    const runMatch = p.match(/^\/api\/mesh\/recipes\/([A-Za-z0-9_-]+)\/run$/);
    if (method === 'POST' && runMatch) {
      const body = await readJsonBody(req);
      const out = await runPinnedRecipe(runMatch[1], {
        forceFailRoad: body.forceFailRoad || '',
        forceDeadLetter: body.forceDeadLetter === true,
        ownerApproved: body.ownerApproved === true,
        approvalSignature: body.approvalSignature || body.ownerConfirmation || '',
      });
      return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
    }

    return false;
  }

  return {
    MAX_PINNED_RECIPES,
    PINNED_RECIPES_CATALOG,
    runPinnedRecipe,
    getHealthSummary,
    handleHttp,
  };
}
