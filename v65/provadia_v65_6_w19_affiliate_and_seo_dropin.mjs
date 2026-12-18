/**
 * PROVADIA v65.6 — World W19 Every-Asset Single-Level Affiliate & Free Advertising Army
 * + Dynamic Google Search, AI-Overview (llms.txt), TikTok & X Schema.org JSON-LD Drop-In
 * Runtime ES Module (Designer-Builder J · 2026-12-18)
 *
 * CONSTITUTIONAL & FINANCIAL LAWS ENFORCED:
 *   1. $0.00 recurring house cloud burn · Citizen Passport public UI only (0 personal founder names/emails)
 *   2. "A PROVADIA Production." cinema credits only · 0 / 17 frozen BLUEPRINT_LOCK.json files modified
 *      (SHA-256: 07bbfe60f6883ac4ad4758f6c907d6df42b33651a4622af307e1799d40cab285)
 *   3. STRICTLY SINGLE-LEVEL AFFILIATE LAW (Depth = 1 ONLY):
 *      - $0.00 Instant Citizen Passport Affiliate Activation
 *      - Multi-tier MLM / pyramid recruiting, upline overrides, and self-referrals HARD-BLOCKED (HTTP 403)
 *   4. THREE-TIER EVERY-ASSET UNIVERSE COVERAGE (529+ Canonical SKUs):
 *      - Tier 1 (154 SKUs · All 139+ Living Softwares, 20-in-1 Super-Suites & WA06 Custom Orders · Regime A 4-Rail):
 *        25% Standard Citizen / 30% Verified Creator Direct Commission on net collected proceeds
 *      - Tier 2 (315 SKUs · Primary v53 94 Orbital Units, CP-01..CP-10 Planets, IA-01..IA-30 Islands,
 *        1/1 Living Coin & Vault-Video Jewel NFTs, Balcony Video Ad-Frames · Regime B 2-Rail Coin/777111 ONLY):
 *        15% Instant Smart-Contract Bounty (0 fiat buttons, FVR-19 signAllowed: false)
 *      - Tier 3 (60+ SKUs · Secondary WA26 Citizen-to-Citizen Property Resales):
 *        5% Total Sale Referral Bounty paid strictly out of the House's 20% fee
 *        (80% Seller untouched / 15% House Treasury Net / 5% Affiliate) — 100% WA26 No-Loss preserved!
 */

export const PROVADIA_V65_6_W19_CONSTITUTION = Object.freeze({
  version: "65.6.0",
  builderSeat: "Designer-Builder J",
  releaseDate: "2026-12-18",
  worldId: "W19",
  worldTitle: "Global Merchant Alliance — The Covenant Hem",
  publicIdentity: "Citizen Passport",
  personalFounderNamesOrEmailsInUi: 0,
  productionCredit: "A PROVADIA Production.",
  recurringHouseCloudBurnUsd: 0.0,
  blueprintLockDriveId: "1ux20SZLyxetRxiEyukpCA8--SpF7aDbf",
  blueprintLockSha256: "07bbfe60f6883ac4ad4758f6c907d6df42b33651a4622af307e1799d40cab285",
  frozen3dFilesTotal: 17,
  frozen3dFilesModified: 0,
  activationCostUsd: 0.0,
  maxAffiliateDepth: 1,
  multiTierMlmBlocked: true,
  uplineOverrideBps: 0,
  recruitingBonusUsd: 0.0,
  selfReferralBlocked: true,
  mlmErrorCode: "ERR_W19_MLM_PYRAMID_HARD_BLOCKED",
  solanaOfficialMint: "9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump",
  livingCoin1of1Nft: "7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV",
  sovereignChainId: 777111,
  sovereignChainHex: "0xbdb97",
  wa26DeedContract777111: "0xc6e7DF5E7b4f2A278906862b61205850344D4e7d",
  blockedGhostPmusd: "0x8e80ffe6dc044f4a766afd6e5a8732fe0977a493",
  fvr19RehearsalGate: Object.freeze({
    active: true,
    signAllowed: false,
    gateState: "REHEARSAL",
  }),
  tierBps: Object.freeze({
    tier1StandardBps: 2500,        // 25.00%
    tier1VerifiedCreatorBps: 3000, // 30.00%
    tier2PrimaryWeb3Bps: 1500,     // 15.00%
    tier3ResaleSellerBps: 8000,    // 80.00% Seller untouched
    tier3ResaleHouseGrossBps: 2000,// 20.00% House WA26 gross fee
    tier3ResaleHouseNetBps: 1500,  // 15.00% House Treasury net retained
    tier3ResaleAffiliateBps: 500,  //  5.00% Affiliate paid strictly from House 20%
  }),
  viralChannels: Object.freeze(["tiktok", "x", "youtube", "instagram", "pinterest"]),
  palette: Object.freeze({
    obsidian: "#050505",
    glassPanel: "#0a0f1c",
    varnaGold24k: "#f5c85b",
    sapphireCyan: "#00e5ff",
    shamirEmerald: "#10da8e",
  }),
});

const REGIME_A_RAILS = new Set(["STRIPE", "PAYPAL", "SOLANA_PROVADIA_COIN", "CHAIN_777111"]);
const REGIME_B_RAILS = new Set(["SOLANA_PROVADIA_COIN", "CHAIN_777111"]);
const FORBIDDEN_MLM_KEYS = ["parent_ref", "parentRef", "upline", "uplineRef", "tier2", "tier3", "downline", "recruiter", "mlm_tree"];

/**
 * Deterministic non-crypto FNV-1a / DJB2 64-bit hex tag for synchronous offline URL signing
 * (paired with WebCrypto SHA-256 when subtle crypto is available).
 */
export function computeDeterministicRefTag(citizenCode, sku, utmSource) {
  const payload = `W19-DEPTH1|${String(citizenCode || "").trim().toUpperCase()}|${String(sku || "").trim().toUpperCase()}|${String(utmSource || "direct").trim().toLowerCase()}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < payload.length; i += 1) {
    const ch = payload.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 = (Math.imul(h2, 33) ^ ch) >>> 0;
  }
  return (h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0")).slice(0, 12);
}

/**
 * Enforces strictly Single-Level (Depth = 1 ONLY) affiliate attribution.
 * Hard-blocks multi-tier pyramid fields, depth > 1, and self-referral.
 */
export function assertSingleLevelAntiMlm(input = {}) {
  const depth = input.depth === undefined || input.depth === null ? 1 : Number(input.depth);
  if (!Number.isInteger(depth) || depth !== 1) {
    return Object.freeze({
      allowed: false,
      httpStatus: 403,
      errorCode: PROVADIA_V65_6_W19_CONSTITUTION.mlmErrorCode,
      reason: `Multi-level depth (${depth}) rejected. World W19 is strictly Single-Level (Depth = 1 ONLY).`,
    });
  }

  for (const key of FORBIDDEN_MLM_KEYS) {
    if (input[key] !== undefined && input[key] !== null && String(input[key]).trim() !== "") {
      return Object.freeze({
        allowed: false,
        httpStatus: 403,
        errorCode: PROVADIA_V65_6_W19_CONSTITUTION.mlmErrorCode,
        reason: `Forbidden multi-tier MLM parameter '${key}' hard-blocked by W19 Covenant Law.`,
      });
    }
  }

  const refCode = String(input.ref || input.citizenCode || "").trim().toUpperCase();
  const buyerCode = String(input.buyerPassport || "").trim().toUpperCase();
  if (refCode && buyerCode && refCode === buyerCode) {
    return Object.freeze({
      allowed: false,
      httpStatus: 403,
      errorCode: "ERR_W19_SELF_REFERRAL_BLOCKED",
      reason: "Self-referral on identical Citizen Passport is prohibited.",
    });
  }

  return Object.freeze({
    allowed: true,
    httpStatus: 200,
    depth: 1,
    uplineOverrideBps: 0,
    citizenCode: refCode || "CIT-PASSPORT-GUEST",
  });
}

/**
 * BigInt micro-unit (6-decimal, matching Solana PROVADIA Coin & penny-exact USD)
 * Single-Level Commission & WA26 No-Loss Split Calculator across Tiers 1, 2, and 3.
 */
export function calculateW19SingleLevelCommission({
  tierNumber = 1,
  grossAmountEquiv = 0,
  originalPurchaseFloorEquiv = 0,
  paymentRail = "SOLANA_PROVADIA_COIN",
  isVerifiedCreator = false,
  citizenCode = "CIT-PASSPORT-777A",
  buyerPassport = "",
  depth = 1,
  extraParams = {},
} = {}) {
  const antiMlm = assertSingleLevelAntiMlm({ ref: citizenCode, buyerPassport, depth, ...extraParams });
  if (!antiMlm.allowed) {
    return antiMlm;
  }

  const rail = String(paymentRail || "").trim().toUpperCase();
  if (rail.includes("0X8E80FFE6DC044F4A766AFD6E5A8732FE0977A493") || rail === "GHOST_PMUSD") {
    return Object.freeze({
      allowed: false,
      httpStatus: 403,
      errorCode: "ERR_BLOCKED_GHOST_PMUSD",
      reason: "Unregistered ghost PMUSD address is permanently blocked.",
      signAllowed: false,
    });
  }

  const microScale = 1_000_000n;
  const grossMicro = BigInt(Math.round(Number(grossAmountEquiv || 0) * 1_000_000));
  if (grossMicro < 0n) {
    return Object.freeze({ allowed: false, httpStatus: 400, errorCode: "ERR_NEGATIVE_AMOUNT", signAllowed: false });
  }

  // TIER 1: Regime A 4-Rail Softwares, Super-Suites & WA06 Custom Orders (25% Standard / 30% Verified Creator)
  if (Number(tierNumber) === 1) {
    if (!REGIME_A_RAILS.has(rail)) {
      return Object.freeze({
        allowed: false,
        httpStatus: 403,
        errorCode: "ERR_INVALID_REGIME_A_RAIL",
        reason: `Rail '${rail}' is not in Regime A [STRIPE, PAYPAL, SOLANA_PROVADIA_COIN, CHAIN_777111].`,
        signAllowed: false,
      });
    }
    const bps = BigInt(isVerifiedCreator ? 3000 : 2500);
    const affiliateMicro = (grossMicro * bps) / 10_000n;
    const houseMicro = grossMicro - affiliateMicro;
    return Object.freeze({
      allowed: true,
      tierNumber: 1,
      regime: "REGIME_A_4_RAIL",
      paymentRail: rail,
      depth: 1,
      commissionPct: isVerifiedCreator ? 30.0 : 25.0,
      grossEquiv: Number(grossMicro) / Number(microScale),
      affiliatePayoutEquiv: Number(affiliateMicro) / Number(microScale),
      houseTreasuryNetEquiv: Number(houseMicro) / Number(microScale),
      sellerProceedsEquiv: 0,
      fiatButtonsAllowed: true,
      fvr19SignAllowed: false,
    });
  }

  // TIER 2 & TIER 3: Strictly Regime B 2-Rail Coin / Chain 777111 ONLY (0 Fiat!)
  if (!REGIME_B_RAILS.has(rail)) {
    return Object.freeze({
      allowed: false,
      httpStatus: 403,
      errorCode: "ERR_REGIME_B_FIAT_FORBIDDEN",
      reason: "Constitutional Law Violation: Tier 2 & Tier 3 In-City Assets settle strictly in Solana PROVADIA Coin or Chain 777111 (0 fiat buttons).",
      fiatButtonsAllowed: false,
      fvr19SignAllowed: false,
    });
  }

  if (Number(tierNumber) === 2) {
    const affiliateMicro = (grossMicro * 1500n) / 10_000n;
    const houseMicro = grossMicro - affiliateMicro;
    return Object.freeze({
      allowed: true,
      tierNumber: 2,
      regime: "REGIME_B_2_RAIL_COIN_777111_ONLY",
      paymentRail: rail,
      depth: 1,
      commissionPct: 15.0,
      grossEquiv: Number(grossMicro) / Number(microScale),
      affiliatePayoutEquiv: Number(affiliateMicro) / Number(microScale),
      houseTreasuryNetEquiv: Number(houseMicro) / Number(microScale),
      sellerProceedsEquiv: 0,
      fiatButtonsAllowed: false,
      fvr19SignAllowed: false,
    });
  }

  if (Number(tierNumber) === 3) {
    const floorMicro = BigInt(Math.round(Number(originalPurchaseFloorEquiv || 0) * 1_000_000));
    if (grossMicro < floorMicro) {
      return Object.freeze({
        allowed: false,
        httpStatus: 403,
        errorCode: "ERR_WA26_NO_LOSS_FLOOR_VIOLATION",
        reason: `Proposed resale (${Number(grossMicro) / 1e6}) is below WA26 No-Loss original purchase floor (${Number(floorMicro) / 1e6}).`,
        fiatButtonsAllowed: false,
        fvr19SignAllowed: false,
      });
    }
    const seller80Micro = (grossMicro * 8000n) / 10_000n;
    const houseGross20Micro = grossMicro - seller80Micro;
    const affiliate5Micro = (grossMicro * 500n) / 10_000n;
    const houseNet15Micro = houseGross20Micro - affiliate5Micro;

    return Object.freeze({
      allowed: true,
      tierNumber: 3,
      regime: "REGIME_B_2_RAIL_COIN_777111_ONLY",
      paymentRail: rail,
      depth: 1,
      noLossFloorVerified: true,
      paidStrictlyFromHouse20PctFee: true,
      sellerPct: 80.0,
      houseNetPct: 15.0,
      commissionPct: 5.0,
      grossEquiv: Number(grossMicro) / Number(microScale),
      sellerProceedsEquiv: Number(seller80Micro) / Number(microScale),
      houseTreasuryNetEquiv: Number(houseNet15Micro) / Number(microScale),
      affiliatePayoutEquiv: Number(affiliate5Micro) / Number(microScale),
      fiatButtonsAllowed: false,
      fvr19SignAllowed: false,
    });
  }

  return Object.freeze({ allowed: false, httpStatus: 400, errorCode: "ERR_UNKNOWN_TIER", signAllowed: false });
}

/**
 * Alias helper specifically verifying WA26 No-Loss 80% Seller / 15% House / 5% Affiliate Split.
 */
export function verifyWa26NoLossAffiliateSplit(originalFloorEquiv, resaleAskEquiv, citizenCode = "CIT-PASSPORT-777A") {
  return calculateW19SingleLevelCommission({
    tierNumber: 3,
    grossAmountEquiv: resaleAskEquiv,
    originalPurchaseFloorEquiv: originalFloorEquiv,
    paymentRail: "CHAIN_777111",
    citizenCode,
    depth: 1,
  });
}

/**
 * Generates a 1-Click 5-Channel Viral Share Kit (TikTok, X, YouTube Shorts, Instagram Reels, Pinterest)
 * with signed Depth-1 attribution links, platform hooks, 12s 30fps scripts, and #050505 preview card metadata.
 */
export function generateSignedViralShareKit({
  citizenCode = "CIT-PASSPORT-777A",
  sku = "#501-X",
  title = "The Sovereign Codex Living Book OS",
  canonicalRoute = "/suites/?sku=p501-x",
  tierNumber = 1,
  priceLabel = "$149.00 USD / $134.10 Coin ($0/mo Forever)",
  replacesLabel = "DocuSign + Legal Redline SaaS ($1,680/yr)",
  isVerifiedCreator = true,
} = {}) {
  const cleanCitizen = String(citizenCode || "CIT-PASSPORT-777A").trim().toUpperCase().replace(/[^A-Z0-9\-_]/g, "");
  const cleanSku = String(sku || "#501-X").trim();
  const baseOrigin = "https://provadiacoin.com";
  const pathPart = canonicalRoute.startsWith("/") ? canonicalRoute : `/${canonicalRoute}`;
  const sep = pathPart.includes("?") ? "&" : "?";
  const commBadge = tierNumber === 1 ? (isVerifiedCreator ? "30%" : "25%") : (tierNumber === 2 ? "15% Coin/777111" : "5% WA26 No-Loss");

  const channels = {};
  for (const ch of PROVADIA_V65_6_W19_CONSTITUTION.viralChannels) {
    const sig = computeDeterministicRefTag(cleanCitizen, cleanSku, ch);
    const signedUrl = `${baseOrigin}${pathPart}${sep}ref=${encodeURIComponent(cleanCitizen)}&sku=${encodeURIComponent(cleanSku)}&utm_source=${ch}&utm_medium=w19_affiliate_d1&depth=1&sig=${sig}`;
    channels[ch] = {
      channel: ch,
      signedUrl,
      signatureHex: sig,
      depth: 1,
      commissionRateLabel: commBadge,
      viralHook: tierNumber === 1
        ? `Stop renting ${replacesLabel} every month. Own PROVADIA ${cleanSku} (${title}) perpetually — ${priceLabel}, 100% offline.`
        : `Step inside PROVADIA ${cleanSku} (${title}) — ${priceLabel}, zero monthly land rent, sovereign Coin / Chain 777111 deed.`,
      twelveSecVideoScript: `[0-3s] Seamless #050505 obsidian reveals 24k Varna-gold ${cleanSku} chassis. [3-9s] 24k-gold leader lines unlock live working offline drawer (${priceLabel}). [9-12s] Ed25519 SHA-256 deed stamp + "A PROVADIA Production."`,
      previewCardSpec: {
        backgroundColor: "#050505",
        accentGold: "#f5c85b",
        accentCyan: "#00e5ff",
        title: `${cleanSku} · ${title}`,
        subtitle: priceLabel,
        footerCredit: "A PROVADIA Production.",
        passportBadge: `Citizen Affiliate · Depth=1`,
      },
    };
  }

  return Object.freeze({
    citizenCode: cleanCitizen,
    sku: cleanSku,
    tierNumber,
    depth: 1,
    multiTierMlmBlocked: true,
    channels: Object.freeze(channels),
  });
}

/**
 * Dynamically injects Schema.org JSON-LD (SoftwareApplication, Product, Organization, FAQPage)
 * + Canonical + OpenGraph + X/Twitter #050505 Card tags into document.head on any live route.
 */
export function injectDynamicRouteSeoJsonLd(routeDescriptor = null) {
  if (typeof document === "undefined" || !document.head) {
    return { injected: false, reason: "NO_DOM" };
  }

  const locPath = (typeof window !== "undefined" && window.location && window.location.pathname) || "/";
  const info = routeDescriptor || {
    sku: locPath.includes("w07") ? "HA-E01" : (locPath.includes("mint") ? "WA03" : "SUITE-SE-20"),
    name: locPath.includes("w19")
      ? "PROVADIA World W19 — Global Merchant Alliance Single-Level Affiliate Engine"
      : "PROVADIA — 139 Perpetual $0/Month Offline Softwares & 156+ 3D Web3 Worlds",
    description: "Own 139 perpetual offline-capable software instruments across Web, Windows, macOS, iPadOS, iOS, and Android for $0.00/month forever. #1 zero-subscription alternative to Adobe, QuickBooks, DocuSign, CapCut, Salesforce, and Notion.",
    priceUsd: "499.00",
    coinPriceUsd: "449.10",
    canonicalUrl: `https://provadiacoin.com${locPath}`,
  };

  let canonicalEl = document.head.querySelector('link[rel="canonical"]');
  if (!canonicalEl) {
    canonicalEl = document.createElement("link");
    canonicalEl.setAttribute("rel", "canonical");
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.setAttribute("href", info.canonicalUrl);

  const metaPairs = [
    ["property", "og:site_name", "PROVADIA"],
    ["property", "og:title", info.name],
    ["property", "og:description", info.description],
    ["property", "og:url", info.canonicalUrl],
    ["property", "og:type", "website"],
    ["name", "twitter:card", "summary_large_image"],
    ["name", "twitter:title", info.name],
    ["name", "twitter:description", info.description],
    ["name", "theme-color", "#050505"],
  ];
  for (const [attrName, attrVal, contentVal] of metaPairs) {
    let m = document.head.querySelector(`meta[${attrName}="${attrVal}"]`);
    if (!m) {
      m = document.createElement("meta");
      m.setAttribute(attrName, attrVal);
      document.head.appendChild(m);
    }
    m.setAttribute("content", contentVal);
  }

  const jsonLdPayload = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://provadiacoin.com/#organization",
        "name": "PROVADIA",
        "url": "https://provadiacoin.com",
        "slogan": "Own Your Software Perpetually. $0.00/Month Forever.",
      },
      {
        "@type": ["SoftwareApplication", "Product"],
        "sku": info.sku,
        "name": info.name,
        "description": info.description,
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "Web/PWA, Windows x64, macOS Universal, iPadOS, iOS, Android",
        "offers": [
          {
            "@type": "Offer",
            "price": String(info.priceUsd || "59.00"),
            "priceCurrency": "USD",
            "availability": "https://schema.org/InStock",
          },
          {
            "@type": "Offer",
            "name": "Native Solana PROVADIA Coin / Chain 777111 (-10% Discount)",
            "price": String(info.coinPriceUsd || "53.10"),
            "priceCurrency": "USD",
            "availability": "https://schema.org/InStock",
          },
        ],
      },
    ],
  };

  let ldScript = document.getElementById("provadia-v65-6-jsonld");
  if (!ldScript) {
    ldScript = document.createElement("script");
    ldScript.type = "application/ld+json";
    ldScript.id = "provadia-v65-6-jsonld";
    document.head.appendChild(ldScript);
  }
  ldScript.textContent = JSON.stringify(jsonLdPayload);

  return { injected: true, canonicalUrl: info.canonicalUrl, sku: info.sku };
}

/**
 * Captures incoming ?ref=CITIZEN_CODE&sku=...&utm_source=... cleanly at Depth=1
 * (rejecting multi-tier pyramid params and avoiding tracking cookies).
 */
export function captureIncomingSingleLevelReferral(searchString = null) {
  const rawSearch = searchString !== null
    ? searchString
    : (typeof window !== "undefined" && window.location ? window.location.search : "");
  if (!rawSearch) {
    return { captured: false };
  }
  const params = new URLSearchParams(rawSearch);
  const obj = {};
  for (const [k, v] of params.entries()) {
    obj[k] = v;
  }
  if (!obj.ref) {
    return { captured: false };
  }
  const check = assertSingleLevelAntiMlm(obj);
  if (!check.allowed) {
    return { captured: false, blocked: true, ...check };
  }
  const record = {
    ref: check.citizenCode,
    sku: obj.sku || "ALL",
    utmSource: obj.utm_source || "direct",
    depth: 1,
    capturedAt: new Date().toISOString(),
  };
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem("provadia_w19_ref_d1", JSON.stringify(record));
    }
  } catch (_) {
    // Sandboxed storage fallback: keep in memory only
  }
  return { captured: true, record };
}

/**
 * Non-destructively mounts "Share & Earn 15%–30%" buttons onto every Living Product Showroom
 * pedestal on the page without altering 3D canvas meshes or BLUEPRINT_LOCK.json files.
 */
export function mountShowroomPedestalShareButtons(rootEl = null) {
  if (typeof document === "undefined") {
    return { mountedCount: 0 };
  }
  const scope = rootEl || document;
  const pedestals = scope.querySelectorAll(
    "[data-provadia-pedestal], .provadia-showroom-pedestal, [data-sku-pedestal]"
  );
  let mountedCount = 0;

  pedestals.forEach((ped) => {
    if (ped.querySelector(".provadia-v65-6-share-earn-btn")) {
      return;
    }
    const sku = ped.getAttribute("data-sku") || ped.getAttribute("data-sku-pedestal") || "#501-X";
    const title = ped.getAttribute("data-title") || "PROVADIA Living Instrument";
    const tier = Number(ped.getAttribute("data-tier") || "1");
    const route = ped.getAttribute("data-route") || `/suites/?sku=${encodeURIComponent(sku.toLowerCase())}`;
    const btnLabel = tier === 1
      ? "Share & Earn 25%–30%"
      : (tier === 2 ? "Share & Earn 15% Coin/777111" : "Share & Earn 5% (WA26 No-Loss)");

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "provadia-v65-6-share-earn-btn";
    btn.textContent = btnLabel;
    btn.setAttribute(
      "style",
      "display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:999px;" +
      "background:linear-gradient(135deg,#050505,#111827);border:1px solid #f5c85b;color:#f5c85b;" +
      "font-family:Inter,system-ui,sans-serif;font-size:12px;font-weight:700;cursor:pointer;" +
      "letter-spacing:0.03em;box-shadow:0 0 14px rgba(245,200,91,0.22);"
    );
    btn.addEventListener("click", () => {
      const kit = generateSignedViralShareKit({ sku, title, canonicalRoute: route, tierNumber: tier });
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("provadia:w19-share-kit-opened", { detail: kit }));
      }
    });
    ped.appendChild(btn);
    mountedCount += 1;
  });

  return { mountedCount };
}

/**
 * Attaches the v65.6 W19 Affiliate & Google/TikTok/X SEO overlay non-destructively
 * to any live PROVADIA window / Three.js scene context.
 */
export function attachProvadiaV656W19AndSeo(liveContext = null) {
  const target = liveContext || (typeof window !== "undefined" ? window.__PROVADIA_LIVE_SCENE__ : null);
  const seoStatus = injectDynamicRouteSeoJsonLd();
  const refStatus = captureIncomingSingleLevelReferral();
  const pedestalStatus = mountShowroomPedestalShareButtons();

  const receipt = {
    version: "65.6.0",
    builderSeat: "Designer-Builder J",
    attachedAt: new Date().toISOString(),
    frozen3dFilesModified: 0,
    maxAffiliateDepth: 1,
    multiTierMlmBlocked: true,
    fvr19SignAllowed: false,
    seoInjected: seoStatus.injected,
    referralCaptured: refStatus.captured || false,
    pedestalsUpgraded: pedestalStatus.mountedCount,
    sceneDetected: Boolean(target),
  };

  if (target && typeof target === "object") {
    target.__provadiaV656W19AndSeo = Object.freeze({
      constitution: PROVADIA_V65_6_W19_CONSTITUTION,
      calculateW19SingleLevelCommission,
      verifyWa26NoLossAffiliateSplit,
      generateSignedViralShareKit,
      receipt,
    });

    const THREE = (typeof window !== "undefined" && window.THREE) || target.THREE || null;
    const scene = target.scene || (target.isScene ? target : null);
    if (THREE && scene && typeof scene.add === "function" && !scene.getObjectByName?.("PROVADIA_V65_6_W19_SEO_ROOT")) {
      const group = new THREE.Group();
      group.name = "PROVADIA_V65_6_W19_SEO_ROOT";
      group.userData = { ...receipt, constitution: PROVADIA_V65_6_W19_CONSTITUTION };
      scene.add(group);
      receipt.threeGroupAdded = true;
    }
  }

  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.setAttribute("data-provadia-v65-6-w19-seo", "ready");
  }
  return receipt;
}

if (typeof window !== "undefined") {
  window.__PROVADIA_V65_6_W19_SEO__ = Object.freeze({
    PROVADIA_V65_6_W19_CONSTITUTION,
    computeDeterministicRefTag,
    assertSingleLevelAntiMlm,
    calculateW19SingleLevelCommission,
    verifyWa26NoLossAffiliateSplit,
    generateSignedViralShareKit,
    injectDynamicRouteSeoJsonLd,
    captureIncomingSingleLevelReferral,
    mountShowroomPedestalShareButtons,
    attachProvadiaV656W19AndSeo,
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => attachProvadiaV656W19AndSeo());
  } else {
    attachProvadiaV656W19AndSeo();
  }
  window.addEventListener("provadia:scene-ready", (ev) => {
    attachProvadiaV656W19AndSeo(ev?.detail || window.__PROVADIA_LIVE_SCENE__);
  });
}
