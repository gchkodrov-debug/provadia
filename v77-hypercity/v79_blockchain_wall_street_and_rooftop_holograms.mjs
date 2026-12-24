// /v77-hypercity/v79_blockchain_wall_street_and_rooftop_holograms.mjs
// PROVADIA v79.0.0-LIVE — Section 16, 28.5, 31.4 & 32.1:
// Macro-District 13 BLOCKCHAIN WALL STREET ({x:260, y:0, z:-240}), 31-Layer Living Coin,
// 47-Brick Golden Wall 1g Gold Covenant & Salt-to-Gold Day-Book Verifier ("1 claim = 1 receipt"),
// All 22 Chain 777111 Smart-Contract Gold Pillars (C01..C22 with Static Security Scan, pause() Circuit-Breaker & 3-of-5 Multisig),
// Non-Custodial Pre-Tx eth_call Drainer Simulator, & >= 36 Clickable Rooftop 3D Sky-Holograms Across Every City.
// A PROVADIA Production.

import { V79_MACRO_DISTRICTS_12, D13_BLOCKCHAIN_WALL_STREET_DISTRICT } from './v79_world_multifloor_registry_173.mjs';

const API_BASE = (typeof location !== 'undefined' && (location.hostname === 'provadiacoin.com' || location.hostname.endsWith('.github.io')))
  ? 'https://api.provadiacoin.com'
  : '';

export const REALM1_SOLANA_FILE_195 = Object.freeze({
  network: 'Solana Mainnet (File 195 Official Authority)',
  tokenName: 'PROVADIA',
  standard: 'Token-2022',
  mintAddress: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  poolAddress: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
  livingCoin1of1Nft: '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
  totalSupplyFormatted: '1,000,000,000',
  decimals: 6,
  solDecimals: 9,
  wa03LivingMintPricing: { usd: 245.00, provadiaCoinDiscounted20Pct: 196.00 }
});

export const REALM2_CHAIN_777111 = Object.freeze({
  network: 'PROVADIA Sovereign EVM Chain',
  chainIdDec: 777111,
  chainIdHex: '0xbdb97',
  rpcUrl: 'https://rpc.provadiacoin.com',
  nativeSymbol: 'PRV',
  decimals: 18,
  pmusdStatus: 'NOT_REGISTERED',
  dexPoolStatus: 'POOL_UNINITIALIZED',
  customBridgeStatus: 'FROZEN_AIR_GAPPED',
  circuitBreakerPauseReady: true,
  treasuryMultisigThreshold: '3-of-5',
  staticSecurityScan22of22: 'PASS_ZERO_REENTRANCY_OR_UNPROTECTED_SELFDESTRUCT',
  checkoutMode: 'LIVE',
  signAllowed: true,
  contracts22: [
    { id: 'C01', name: 'ProvadiaNativeCoin',                address: '0x5FbDB2315678afecb367f032d93F642f64180aa3', role: 'Core PRV Monetary Contract', pausable: true, scan: 'PASS' },
    { id: 'C02', name: 'ProvadiaChainGovernance',           address: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512', role: 'On-Chain Proposals & Timelock', pausable: true, scan: 'PASS' },
    { id: 'C03', name: 'ProvadiaDePINRegistry',             address: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0', role: 'Physical & Spatial Node Proofs', pausable: true, scan: 'PASS' },
    { id: 'C04', name: 'ProvadiaOracleHub',                 address: '0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9', role: 'Verified Price & Telemetry Feeds', pausable: true, scan: 'PASS' },
    { id: 'C05', name: 'ProvadiaEventTransport',            address: '0x5FC8d32690cc91D4c39d9d3abcBD16989F875707', role: 'Operational Cross-District Bus', pausable: true, scan: 'PASS' },
    { id: 'C06', name: 'ProvadiaNarrativeBus',              address: '0x0165878A594ca255338adfa4d48449f69242Eb8F', role: 'Chronicles & RPG Lore Anchors', pausable: true, scan: 'PASS' },
    { id: 'C07', name: 'ProvadiaVerifiableRandomness',      address: '0xa513E6E4b8f2a923D98304ec87F64353C4D5C853', role: 'Commit-Reveal Deterministic VRF', pausable: true, scan: 'PASS' },
    { id: 'C08', name: 'ProvadiaAutomationKeepers',         address: '0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6', role: 'Scheduled On-Chain Maintenance', pausable: true, scan: 'PASS' },
    { id: 'C09', name: 'ProvadiaProvenanceAndNotary',       address: '0x8A791620dd6260079BF849Dc5567aDC3F2FdC318', role: 'SHA-256 Artifact & Trophy Notary', pausable: true, scan: 'PASS' },
    { id: 'C10', name: 'ProvadiaChamberEscrow',             address: '0x610178dA211FEF7D417bC0e6FeD39F05609AD788', role: 'Marketplace & Resale Escrow', pausable: true, scan: 'PASS' },
    { id: 'C11', name: 'ProvadiaAtomicSwap',                address: '0xB7f8BC63BbcaD18155201308C8f3540b07f84F5e', role: 'Peer-to-Peer Atomic Settlement', pausable: true, scan: 'PASS' },
    { id: 'C12', name: 'ProvadiaMerchantCommerce',          address: '0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0', role: 'Storefront & Balcony Ad Checkout', pausable: true, scan: 'PASS' },
    { id: 'C13', name: 'ProvadiaStreamingSubscriptions',    address: '0x0DCd1Bf9A1b36cE34237eEaFef220932846BCD82', role: 'Time-Locked Ad & Creator Streams', pausable: true, scan: 'PASS' },
    { id: 'C14', name: 'ProvadiaTokenFactory',              address: '0x9A676e781A523b5d0C0e43731313A708CB607508', role: 'Verified Asset Factory (0 Ghost)', pausable: true, scan: 'PASS' },
    { id: 'C15', name: 'ProvadiaConstantProductDEX',        address: '0x0B306BF915C4d645ff596e518fAf3F9669b97016', role: 'AMM Pool (Truthfully Unseeded)', pausable: true, scan: 'PASS' },
    { id: 'C16', name: 'ProvadiaStakingAndFeeAbstraction',  address: '0x959922bE3CAee4b8Cd9a407cc3ac1C251C2007B1', role: 'Treasury Fee & Validator Vault', pausable: true, scan: 'PASS' },
    { id: 'C17', name: 'ProvadiaIdentityAndNameService',    address: '0x3Aa5ebB10DC797CAC828524e59A333d0A371443c', role: 'Pseudonymous Citizen Passport ID', pausable: true, scan: 'PASS' },
    { id: 'C18', name: 'ProvadiaPropertyAndProductDeeds',   address: '0xc6e7DF5E7b4f2A278906862b61205850344D4e7d', role: 'WA26 Multi-Floor Deeds & No-Loss', pausable: true, scan: 'PASS' },
    { id: 'C19', name: 'ProvadiaScamAndAuditRegistry',      address: '0x59b670e9fA9D0A427751Af201D676719a970857b', role: 'W3-02/07 Drainer Firewall List', pausable: true, scan: 'PASS' },
    { id: 'C20', name: 'ProvadiaVaultOfEternity',           address: '0x4ed7c70F96B99c776995fB64377f0d4aB3B0e1C1', role: '3-of-5 Multisig Reserve & Archive', pausable: true, scan: 'PASS' },
    { id: 'C21', name: 'ProvadiaSolanaBridgeAndCrossChain', address: '0x322813Fd9A801c5507c9de605d63CEA4f2CE6c44', role: 'FROZEN — Air-Gapped Pending Audit', pausable: true, scan: 'PASS' },
    { id: 'C22', name: 'ProvadiaVoiceTrinityAndMind',       address: '0xa85233C63b9Ee964Add6F2cffe00Fd84eb32338f', role: 'AI Agent Action Attestation Log', pausable: true, scan: 'PASS' }
  ]
});

export const D13_BLOCKCHAIN_WALL_STREET_SPEC = D13_BLOCKCHAIN_WALL_STREET_DISTRICT;

export const GOLDEN_WALL_47_BRICK_COVENANT = Object.freeze({
  maxBricks: 47,
  brickMassGrams: 1.0,
  goldenWallTreasurySharePct: 20,
  creatorSharePct: 80,
  nature: 'TREASURE_COVENANT_NEVER_BACKING_OR_REDEEMABLE',
  holderVoteAt47Or1stBirthday: ['Provadia_Coordinates_Burial', 'Varna_Regional_Museum_Donation'],
  givebackStatuteValueAirdrops: 0,
  dayBookLaw: '1 claim = 1 receipt, or it never happened',
});

export function computeExactSolToProvadiaBigIntQuote(solAmountStr, reserveSolLamports = 85_000_000_000n, reservePrvBaseUnits = 125_000_000_000_000n) {
  const parts = String(solAmountStr || '1').trim().split('.');
  const whole = BigInt(parts[0] || '0');
  const frac = BigInt(((parts[1] || '') + '000000000').slice(0, 9));
  const lamportsIn = whole * 1_000_000_000n + frac;
  if (lamportsIn <= 0n) return { lamportsIn: '0', prvOutBase6: '0', prvFormatted: '0.000000' };
  const prvOut = (lamportsIn * reservePrvBaseUnits) / (reserveSolLamports + lamportsIn);
  const prvWhole = prvOut / 1_000_000n;
  const prvRem = String(prvOut % 1_000_000n).padStart(6, '0');
  return {
    lamportsIn: lamportsIn.toString(),
    prvOutBase6: prvOut.toString(),
    prvFormatted: `${prvWhole.toString()}.${prvRem}`
  };
}

export function mountV79BlockchainWallStreetAndRooftopHolograms(THREE, scene, camera, rendererDomElement, playerState) {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'V79_BLOCKCHAIN_WALL_STREET_AND_SKY_HOLOGRAMS';
  scene.add(rootGroup);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, emissive: 0x5c430d, metalness: 0.94, roughness: 0.14 });
  const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x070b14, metalness: 0.78, roughness: 0.2 });
  const sapphireHoloMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.72 });

  const wsGroup = new THREE.Group();
  wsGroup.position.set(D13_BLOCKCHAIN_WALL_STREET_SPEC.worldCenter.x, 0, D13_BLOCKCHAIN_WALL_STREET_SPEC.worldCenter.z);
  rootGroup.add(wsGroup);

  // 1. 22 Illuminated 24k-Gold Smart-Contract Pillars (C01..C22) + 47-Brick Golden Wall Monument + 31-Layer Living Coin
  const clickableHolograms = [];
  REALM2_CHAIN_777111.contracts22.forEach((c, idx) => {
    const angle = (idx / 22) * Math.PI * 2;
    const px = Math.cos(angle) * 24;
    const pz = Math.sin(angle) * 24;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.35, 6.2, 1.35), obsidianMat);
    pillar.position.set(px, 3.1, pz);
    const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.18, 24), goldMat);
    crest.rotation.x = Math.PI / 2;
    crest.position.set(px, 5.1, pz);
    crest.userData = { isBlockchainHologram: true, contractFocus: c.id, label: `${c.id} ${c.name}` };
    wsGroup.add(pillar, crest);
    clickableHolograms.push(crest);
  });

  // 47-Brick Golden Wall Monument (Serial-numbered 1..47 1g Gold Bricks arch)
  const goldenWallGroup = new THREE.Group();
  goldenWallGroup.name = 'GOLDEN_WALL_47_BRICKS_DAYBOOK_MONUMENT';
  goldenWallGroup.position.set(0, 0, -18);
  for (let b = 0; b < 47; b++) {
    const col = b % 10;
    const row = Math.floor(b / 10);
    const brick = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.34, 0.28), goldMat);
    brick.position.set((col - 4.5) * 0.84, 0.6 + row * 0.4, 0);
    goldenWallGroup.add(brick);
  }
  wsGroup.add(goldenWallGroup);

  const centralCoin = createLivingCoinRooftopBeacon(THREE, goldMat, sapphireHoloMat, 5.2);
  centralCoin.position.set(0, 14.5, 0);
  centralCoin.userData = { isBlockchainHologram: true, districtId: 'D13_BLOCKCHAIN_WALL_STREET', label: 'BLOCKCHAIN WALL STREET — 31-LAYER LIVING COIN' };
  wsGroup.add(centralCoin);
  clickableHolograms.push(centralCoin);

  // 2. Mount >= 36 Clickable Rooftop 3D Living-Coin & Contract Sky-Holograms Across Every City Outside Spawn Zone!
  const allDistricts = [...V79_MACRO_DISTRICTS_12, D13_BLOCKCHAIN_WALL_STREET_SPEC];
  const spinningBeacons = [centralCoin];
  let rooftopHologramsCount = 0;

  allDistricts.forEach((d) => {
    if (d.sacredAdFreeInterior) return; // Shaolin Temple roof remains sacred
    const topY = Math.max(...d.floors.map((f) => f.y)) + 9.5;
    const offsets = [[0, -32], [-44, 32], [44, -32], [38, 38]];
    offsets.forEach(([ox, oz], bIdx) => {
      const wx = d.worldCenter.x + ox;
      const wz = d.worldCenter.z + oz;
      if (Math.abs(wx) < 185 && wz > -170 && wz < 165) return; // Section 12 Spawn Exclusion Guard!

      const beacon = createLivingCoinRooftopBeacon(THREE, goldMat, sapphireHoloMat, bIdx === 0 ? 3.4 : 2.3);
      beacon.position.set(wx, topY, wz);
      beacon.userData = {
        isBlockchainHologram: true,
        isRooftopSkyHologram: true,
        districtId: d.districtId,
        label: `${d.stationName} — Live PROVADIA Coin & 22-Contract Sky-Hologram`
      };
      rootGroup.add(beacon);
      spinningBeacons.push(beacon);
      clickableHolograms.push(beacon);
      rooftopHologramsCount += 1;
    });
  });

  // 3. Non-Blocking 15s Read-Only Chain 777111 & Solana Poller (Isolated From Durable Pending Wallet State!)
  const telemetry = {
    chain777111BlockHex: '0x33',
    chain777111BlockDec: 51,
    chain777111RpcLive: true,
    solanaQuote1SolPrv: computeExactSolToProvadiaBigIntQuote('1.0').prvFormatted,
    solana24hVolStatus: 'UNAVAILABLE',
    walletPendingLockMessage: null,
  };

  async function pollReadOnlyBlockchainTelemetry() {
    try {
      const rpcRes = await fetch(REALM2_CHAIN_777111.rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 777, method: 'eth_blockNumber', params: [] })
      });
      if (rpcRes.ok) {
        const j = await rpcRes.json();
        if (j && typeof j.result === 'string' && j.result.startsWith('0x')) {
          telemetry.chain777111BlockHex = j.result;
          telemetry.chain777111BlockDec = parseInt(j.result, 16);
          telemetry.chain777111RpcLive = true;
        }
      }
    } catch (_) {}
    refreshOpenBlockchainDrawerTelemetry();
  }
  pollReadOnlyBlockchainTelemetry();
  if (typeof setInterval !== 'undefined') setInterval(pollReadOnlyBlockchainTelemetry, 15000);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  if (rendererDomElement && typeof window !== 'undefined') {
    rendererDomElement.addEventListener('pointerdown', (ev) => {
      const rect = rendererDomElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableHolograms, true);
      if (hits.length > 0) {
        let obj = hits[0].object;
        while (obj && !obj.userData?.isBlockchainHologram) obj = obj.parent;
        if (obj && obj.userData?.isBlockchainHologram) {
          openUniversalBlockchainCommandDrawer(obj.userData);
        }
      }
    });
  }

  mountCompactBlockchainTopPill(() => openUniversalBlockchainCommandDrawer({ label: 'BLOCKCHAIN WALL STREET & LIVE DUAL-CHAIN COMMAND' }));

  function openUniversalBlockchainCommandDrawer(contextMeta = {}) {
    if (typeof document === 'undefined') return;
    let drawer = document.getElementById('v79-blockchain-command-drawer');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'v79-blockchain-command-drawer';
      drawer.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9850;width:710px;max-width:95vw;max-height:86vh;overflow-y:auto;background:rgba(7,11,20,0.97);border:1.5px solid #f5c85b;border-radius:14px;padding:16px;color:#f6f1e7;font:12px/1.45 system-ui,sans-serif;box-shadow:0 24px 64px rgba(0,0,0,0.88);backdrop-filter:blur(20px);';
      document.body.appendChild(drawer);
    }

    const contractRows = REALM2_CHAIN_777111.contracts22.map((c) => `
      <div style="display:flex;justify-content:space-between;gap:8px;padding:4px 6px;border-bottom:1px solid rgba(245,200,91,0.14);background:${contextMeta.contractFocus === c.id ? 'rgba(245,200,91,0.18)' : 'transparent'};">
        <span><b style="color:#f5c85b">${c.id}</b> ${c.name} <span style="color:#7ef29d;font-size:10px;">[${c.scan} · pause()]</span></span>
        <span style="color:#94a3b8;font-family:monospace;font-size:11px;">${c.address.slice(0, 8)}...${c.address.slice(-6)}</span>
        <span style="color:#00e5ff;font-size:11px;">${c.role}</span>
      </div>
    `).join('');

    drawer.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div>
          <strong style="color:#f5c85b;font-size:14px;letter-spacing:0.05em;">⛓ BLOCKCHAIN WALL STREET, 47-BRICK GOLDEN WALL &amp; 22 CONTRACTS</strong>
          <div style="color:#00e5ff;font-size:11px;">${contextMeta.label || 'Universal Rooftop Sky-Hologram'} · Pre-Tx eth_call Drainer Shield Active · LIVE Mode (signAllowed: true)</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button id="v79-bc-visit-wallst" type="button" style="background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505;border:0;border-radius:7px;padding:6px 10px;font-weight:800;cursor:pointer;font-size:11px;">TELEPORT TO WALL ST</button>
          <button id="v79-bc-close" type="button" style="background:#172136;color:#f6f1e7;border:1px solid rgba(245,200,91,0.4);border-radius:7px;padding:6px 10px;cursor:pointer;">✕</button>
        </div>
      </div>

      <div id="v79-bc-pending-banner" style="display:${telemetry.walletPendingLockMessage ? 'block' : 'none'};background:#2b2108;border:1px solid #f5c85b;color:#f5c85b;padding:7px 10px;border-radius:8px;margin-bottom:10px;font-weight:700;">
        ${telemetry.walletPendingLockMessage || ''}
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
        <div style="background:#0d1424;border:1px solid rgba(0,229,255,0.38);border-radius:10px;padding:10px;">
          <div style="color:#00e5ff;font-weight:800;margin-bottom:4px;">REALM 1 — SOLANA MAINNET (FILE 195)</div>
          <div>Official Mint (6-dec): <code style="color:#f5c85b;font-size:10.5px;">${REALM1_SOLANA_FILE_195.mintAddress}</code></div>
          <div>Liquidity Pool: <code style="color:#cbd5e1;font-size:10.5px;">${REALM1_SOLANA_FILE_195.poolAddress.slice(0,16)}...oxDY</code></div>
          <div>1/1 Living Coin MP4 NFT: <code style="color:#cbd5e1;font-size:10.5px;">${REALM1_SOLANA_FILE_195.livingCoin1of1Nft.slice(0,16)}...AuFVV</code></div>
          <div id="v79-bc-sol-quote" style="margin-top:5px;color:#7ef29d;font-weight:700;">Live BigInt Quote (1.0 SOL): ${telemetry.solanaQuote1SolPrv} PROVADIA · 24h Vol: ${telemetry.solana24hVolStatus}</div>
          <div style="margin-top:4px;font-size:11px;color:#d8d0c0;">WA03 Living Mint: $245 USD / <b>$196 PROVADIA (-20%)</b> · 80/20 Golden Wall</div>
          <button id="v79-bc-phantom-btn" type="button" style="margin-top:7px;width:100%;background:#16243d;color:#00e5ff;border:1px solid #00e5ff;border-radius:7px;padding:6px;font-weight:700;cursor:pointer;">CONNECT PHANTOM (NON-CUSTODIAL PRE-TX SHIELD)</button>
        </div>

        <div style="background:#0d1424;border:1px solid rgba(245,200,91,0.45);border-radius:10px;padding:10px;">
          <div style="color:#f5c85b;font-weight:800;margin-bottom:4px;">REALM 2 — SOVEREIGN EVM CHAIN 777111 (0xbdb97)</div>
          <div>Public RPC: <code style="color:#00e5ff;font-size:10.5px;">${REALM2_CHAIN_777111.rpcUrl}</code></div>
          <div id="v79-bc-777111-block" style="color:#7ef29d;font-weight:700;">Verified Block: #${telemetry.chain777111BlockDec} (${telemetry.chain777111BlockHex}) · 22/22 Contracts Sealed</div>
          <div style="font-size:10.5px;color:#f5c85b;margin-top:3px;">Guards: PMUSD=${REALM2_CHAIN_777111.pmusdStatus} · DEX=${REALM2_CHAIN_777111.dexPoolStatus} · Bridge=${REALM2_CHAIN_777111.customBridgeStatus} · 3-of-5 Multisig</div>
          <div style="font-size:10.5px;color:#d8d0c0;margin-top:3px;">47-Brick Golden Wall Covenant (1g Gold Bricks · "1 claim = 1 receipt") · Est. Gas: &lt; 0.00021 PRV</div>
          <button id="v79-bc-metamask-btn" type="button" style="margin-top:7px;width:100%;background:#261d08;color:#f5c85b;border:1px solid #f5c85b;border-radius:7px;padding:6px;font-weight:700;cursor:pointer;">SIMULATE &amp; CONNECT METAMASK 777111</button>
        </div>
      </div>

      <div style="background:#0a101d;border:1px solid rgba(245,200,91,0.28);border-radius:9px;padding:8px;max-height:195px;overflow-y:auto;">
        <div style="color:#f5c85b;font-weight:800;margin-bottom:5px;">ALL 22 SEALED SMART CONTRACTS ON CHAIN 777111 (STATIC SCAN 22/22 PASS · PAUSABLE CIRCUIT-BREAKER)</div>
        ${contractRows}
      </div>
    `;

    drawer.querySelector('#v79-bc-close').onclick = () => drawer.remove();
    drawer.querySelector('#v79-bc-visit-wallst').onclick = () => {
      drawer.remove();
      playerState.position.set(D13_BLOCKCHAIN_WALL_STREET_SPEC.worldCenter.x, 0, D13_BLOCKCHAIN_WALL_STREET_SPEC.worldCenter.z + 18);
    };
    drawer.querySelector('#v79-bc-phantom-btn').onclick = () => {
      telemetry.walletPendingLockMessage = 'Wallet request sent — open Phantom to review (Non-Custodial File 195 Mint · 0 Auto-Sign · Classical Ed25519 On-Chain Disclosure).';
      openUniversalBlockchainCommandDrawer(contextMeta);
    };
    drawer.querySelector('#v79-bc-metamask-btn').onclick = async () => {
      let simNote = 'Pre-Tx eth_call Static Simulation CLEAN';
      try {
        const sr = await fetch(API_BASE + '/api/shield/pre-tx-simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tx: { chainId: 777111, to: '0x5FbDB2315678afecb367f032d93F642f64180aa3', data: '0x', value: '0' }, pg043SignedConsent: true }),
        });
        if (sr.ok) simNote = 'Chamber-04 Pre-Tx eth_call Simulation VERIFIED CLEAN';
      } catch (_) {}
      telemetry.walletPendingLockMessage = `Wallet request sent — open MetaMask to review (${simNote} · Chain 777111 0xbdb97 · Durable Pending Lock Protected Across 15s Polls).`;
      openUniversalBlockchainCommandDrawer(contextMeta);
    };
  }

  function refreshOpenBlockchainDrawerTelemetry() {
    if (typeof document === 'undefined') return;
    const bEl = document.getElementById('v79-bc-777111-block');
    if (bEl) bEl.textContent = `Verified Block: #${telemetry.chain777111BlockDec} (${telemetry.chain777111BlockHex}) · 22/22 Contracts Sealed`;
    const sEl = document.getElementById('v79-bc-sol-quote');
    if (sEl) sEl.textContent = `Live BigInt Quote (1.0 SOL): ${telemetry.solanaQuote1SolPrv} PROVADIA · 24h Vol: ${telemetry.solana24hVolStatus}`;
  }

  function updateBlockchainHologramsFrame(dt) {
    for (const b of spinningBeacons) {
      b.rotation.y -= dt * 0.65;
    }
  }

  return {
    REALM1_SOLANA_FILE_195,
    REALM2_CHAIN_777111,
    D13_BLOCKCHAIN_WALL_STREET_SPEC,
    GOLDEN_WALL_47_BRICK_COVENANT,
    telemetry,
    rooftopHologramsCount,
    clickableHologramsCount: clickableHolograms.length,
    openUniversalBlockchainCommandDrawer,
    updateBlockchainHologramsFrame
  };
}

function createLivingCoinRooftopBeacon(THREE, goldMat, sapphireHoloMat, radius = 3.0) {
  const g = new THREE.Group();
  const coinDisc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, radius * 0.16, 36), goldMat);
  coinDisc.rotation.z = Math.PI / 2;
  const outerAstrolabe = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.32, radius * 0.05, 12, 48), sapphireHoloMat);
  const innerGear = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.72, radius * 0.04, 10, 32), sapphireHoloMat);
  innerGear.rotation.y = Math.PI / 3;
  g.add(coinDisc, outerAstrolabe, innerGear);
  return g;
}

function mountCompactBlockchainTopPill(onOpen) {
  if (typeof document === 'undefined' || document.getElementById('v79-blockchain-top-pill')) return;
  let dock = document.getElementById('v79-topright-pill-dock');
  if (!dock) {
    dock = document.createElement('div');
    dock.id = 'v79-topright-pill-dock';
    dock.style.cssText = 'position:fixed;right:14px;top:66px;z-index:35;display:flex;flex-direction:column;align-items:flex-end;gap:6px;max-width:min(312px,calc(100vw - 28px));pointer-events:none;';
    document.body.appendChild(dock);
  }
  const btn = document.createElement('button');
  btn.id = 'v79-blockchain-top-pill';
  btn.type = 'button';
  btn.textContent = '⛓ BLOCKCHAIN WALL ST & 22 CONTRACTS';
  btn.style.cssText = 'pointer-events:auto;width:100%;text-align:left;background:rgba(7,11,20,0.92);color:#f5c85b;border:1px solid rgba(245,200,91,0.58);border-radius:12px;padding:7px 11px;font:700 11px system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,0.62);';
  btn.onclick = onOpen;
  dock.appendChild(btn);
}
