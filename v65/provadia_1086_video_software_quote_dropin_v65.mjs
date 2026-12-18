/**
 * PROVADIA v65.0.0 — 1,086-Video Free Vault & Custom Living Software Quote Drop-In Module
 * A PROVADIA Production. | Citizen Passport Anonymous Public UI | FVR-19 Rehearsal-Safe
 *
 * Mounts `[CREATE A SOFTWARE WITH THIS VIDEO — GET QUOTE]` on every video node across:
 *   1. /surfer.html (41 30fps Horological Video Skins & Software Suites)
 *   2. All 25 v53.0.0 Horizon Rift Golden Mandala Video Portals (VID-0001..VID-1086)
 *   3. /w15_cinema_world.html (PROVADIA House Cinema & Chronicles Theater)
 *
 * Enforces Commercial Law:
 *   - All 1,086+ videos remain 100% PROVADIA property and $0.00 FREE for all Citizens to watch.
 *   - Raw videos are NEVER sold separately (`rawVideoForSale: false`).
 *   - Customers commission Custom Living Software wrapped around their chosen video skin
 *     (Tier A $149/$134.10, Tier B $399/$359.10, Tier C $1,250/$1,125.00, Tier D $0.00 Bespoke Quote Request)
 *     routed to WA06 EVOLUTION Software Factory, 24/7 Captain Muse Concierge, and 1-Tap Executive Cockpit.
 */

export const PROVADIA_V65_VIDEO_QUOTE_CONFIG = Object.freeze({
  version: "65.0.0",
  totalVaultVideos: 1086,
  skuRange: ["VID-0001", "VID-1086"],
  watchPriceUsd: 0.00,
  rawVideoForSale: false,
  monthlyRecurringCloudFeeUsd: 0.00,
  rehearsalLock: "FVR-19_REHEARSAL_SAFE",
  publicIdentity: "CITIZEN_PASSPORT_ANONYMOUS",
  productionCredit: "A PROVADIA Production.",
  apiQuoteEndpoint: "/api/v65/wa06/video-software-quote",
  supportedSurfaces: [
    "/surfer.html",
    "/w15_cinema_world.html",
    "/mandala_portals_v53"
  ],
  tiers: Object.freeze({
    A: { code: "A", label: "Tier A — Single-Engine Living Tool (1 Blade)", usd: 149.00, coin777111: 134.10 },
    B: { code: "B", label: "Tier B — Pro Multi-Blade Workstation (3–5 Blades + Solnik)", usd: 399.00, coin777111: 359.10 },
    C: { code: "C", label: "Tier C — Sovereign Enterprise 20-in-1 Suite + 5 Native Doors", usd: 1250.00, coin777111: 1125.00 },
    D: { code: "D", label: "Tier D — Bespoke Custom Quote Request ('Quote Me')", usd: 0.00, coin777111: 0.00 }
  }),
  addOns: Object.freeze({
    notarySha256: { id: "notarySha256", label: "Offline SHA-256 Notary Export", usd: 49.00, coin777111: 44.10 },
    fiveNativeDoors: { id: "fiveNativeDoors", label: "5 Native Device Doors Packaging", usd: 199.00, coin777111: 179.10, includedInTierC: true },
    wa26Pedestal: { id: "wa26Pedestal", label: "In-World WA26 3D Showroom Pedestal", usd: 99.00, coin777111: 89.10, includedInTierC: true }
  }),
  routingDestinations: Object.freeze([
    "WA06_EVOLUTION_SOFTWARE_FACTORY",
    "CAPTAIN_MUSE_24_7_CONCIERGE",
    "SOVEREIGN_1_TAP_EXECUTIVE_COCKPIT"
  ])
});

export function calculateVideoSoftwareQuote({ tier = "B", notarySha256 = false, fiveNativeDoors = false, wa26Pedestal = false } = {}) {
  const tierDef = PROVADIA_V65_VIDEO_QUOTE_CONFIG.tiers[tier] || PROVADIA_V65_VIDEO_QUOTE_CONFIG.tiers.B;
  if (tierDef.code === "D") {
    return {
      isBespokeQuoteRequest: true,
      tier: tierDef.code,
      tierLabel: tierDef.label,
      stripeUsd: 0.00,
      paypalUsd: 0.00,
      solanaProvadiaCoinUsdEquiv: 0.00,
      chain777111UsdEquiv: 0.00,
      discountPct: 10,
      recurringMonthlyUsd: 0.00
    };
  }
  let extraUsd = 0;
  if (notarySha256) extraUsd += 49.00;
  if (tierDef.code !== "C") {
    if (fiveNativeDoors) extraUsd += 199.00;
    if (wa26Pedestal) extraUsd += 99.00;
  }
  const totalUsd = Number((tierDef.usd + extraUsd).toFixed(2));
  const totalCoin = Number((totalUsd * 0.90).toFixed(2));
  return {
    isBespokeQuoteRequest: false,
    tier: tierDef.code,
    tierLabel: tierDef.label,
    stripeUsd: totalUsd,
    paypalUsd: totalUsd,
    solanaProvadiaCoinUsdEquiv: totalCoin,
    chain777111UsdEquiv: totalCoin,
    discountPct: 10,
    recurringMonthlyUsd: 0.00
  };
}

export async function createSignedWa06CommissionTicket(videoMeta, customerSpec, quoteOptions) {
  const pricing = calculateVideoSoftwareQuote(quoteOptions);
  const payload = {
    schemaVersion: "65.0.0",
    createdAtUtc: new Date().toISOString(),
    publicSession: "CITIZEN_PASSPORT_ANONYMOUS",
    productionCredit: "A PROVADIA Production.",
    rehearsalSafety: "FVR-19_REHEARSAL_SAFE",
    videoSkin: {
      sku: videoMeta?.sku || "VID-0001",
      title: videoMeta?.title || "PROVADIA Vault Video Skin",
      sha256: videoMeta?.sha256 || "",
      ownedByProvadia: true,
      rawVideoForSale: false
    },
    softwareSpecification: {
      softwareName: customerSpec?.softwareName || "Custom Living Software",
      industry: customerSpec?.industry || "General Enterprise",
      bladesCount: Math.min(20, Math.max(1, Number(customerSpec?.bladesCount || 1))),
      inputsOutputs: customerSpec?.inputsOutputs || "SQLite + CSV + PDF + SHA-256",
      description: customerSpec?.description || ""
    },
    quote: pricing,
    routing: PROVADIA_V65_VIDEO_QUOTE_CONFIG.routingDestinations
  };

  const rawBytes = new TextEncoder().encode(JSON.stringify(payload));
  const hashBuffer = await globalThis.crypto.subtle.digest("SHA-256", rawBytes);
  const sha256 = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
  const dateStamp = payload.createdAtUtc.slice(0, 10).replace(/-/g, "");
  const ticketId = `WA06-QUOTE-${dateStamp}-${sha256.slice(0, 6).toUpperCase()}`;

  return { ticketId, specSha256: sha256, order: { ...payload, ticketId, specSha256: sha256 } };
}

export async function dispatchCommissionToWa06AndMuse(signedTicket, { studioUrl = "/PROVADIA_1086_VIDEOS_FREE_VAULT_AND_CUSTOM_SOFTWARE_QUOTE_STUDIO_v65.html" } = {}) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(`provadia_wa06_ticket_${signedTicket.ticketId}`, JSON.stringify(signedTicket.order));
    }
  } catch (_) {}

  if (typeof fetch === "function" && typeof location !== "undefined" && location.protocol.startsWith("http")) {
    try {
      const res = await fetch(PROVADIA_V65_VIDEO_QUOTE_CONFIG.apiQuoteEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Provadia-Rehearsal": "FVR-19" },
        body: JSON.stringify(signedTicket.order)
      });
      if (res.ok) {
        return { deliveredLive: true, ticketId: signedTicket.ticketId, studioUrl };
      }
    } catch (_) {}
  }
  return { deliveredLive: false, queuedOfflineLocally: true, ticketId: signedTicket.ticketId, studioUrl };
}

export function mountProvadiaVideoQuoteButtons({
  selector = "[data-provadia-video-sku], .surfer-pack-card, .mandala-video-portal-card, .w15-cinema-stage",
  studioBaseUrl = "/PROVADIA_1086_VIDEOS_FREE_VAULT_AND_CUSTOM_SOFTWARE_QUOTE_STUDIO_v65.html"
} = {}) {
  if (typeof document === "undefined") return 0;
  const nodes = document.querySelectorAll(selector);
  let mounted = 0;
  nodes.forEach((node, idx) => {
    if (node.querySelector(".provadia-v65-quote-cta")) return;
    const sku = node.getAttribute("data-provadia-video-sku") || `VID-${String((idx % 1086) + 1).padStart(4, "0")}`;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "provadia-v65-quote-cta";
    btn.textContent = "[CREATE A SOFTWARE WITH THIS VIDEO — GET QUOTE]";
    btn.style.cssText = [
      "margin-top:8px",
      "width:100%",
      "padding:8px 12px",
      "border-radius:8px",
      "border:1px solid #ffe59e",
      "background:linear-gradient(135deg,#f5c85b 0%,#d49b27 100%)",
      "color:#050505",
      "font-weight:900",
      "font-size:11px",
      "letter-spacing:0.04em",
      "cursor:pointer"
    ].join(";");
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const targetUrl = `${studioBaseUrl}?sku=${encodeURIComponent(sku)}#proof02`;
      window.location.assign(targetUrl);
    });
    node.appendChild(btn);
    mounted += 1;
  });
  return mounted;
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  window.PROVADIA_V65_VIDEO_QUOTE = {
    config: PROVADIA_V65_VIDEO_QUOTE_CONFIG,
    calculateVideoSoftwareQuote,
    createSignedWa06CommissionTicket,
    dispatchCommissionToWa06AndMuse,
    mountProvadiaVideoQuoteButtons
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => mountProvadiaVideoQuoteButtons());
  } else {
    mountProvadiaVideoQuoteButtons();
  }
}
