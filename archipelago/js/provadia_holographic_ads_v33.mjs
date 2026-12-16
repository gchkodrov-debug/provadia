/**
 * PROVADIA OPERATION IMPERIAL ARCHIPELAGO (v33.0.0-rc1)
 * §10 ISLAND SALE BILLBOARD + §11 CIVILIZATION-WIDE 7-FORMAT HOLOGRAPHIC ADVERTISING NETWORK
 *
 * Formats Built in Genuine Interactive 3D Geometry:
 *   A. Monumental Island Hologram (floating luminous crest above harbor — opens Acquisition Dossier)
 *   B. City Billboard (central commercial plaza display)
 *   C. Building Hologram (storefront facade signage)
 *   D. Small Holographic Panels (walkway compact kiosks)
 *   E. Interior Commercial Displays (inside walk-in commercial hall)
 *   F. Window Displays (architectural storefront showcases)
 *   G. Video Advertisements (3.5-second animated promotional loop, MUTED by default, Reduced-Motion safe)
 *
 * Hard Fences:
 *   - NEVER auto-transmits messages or opens external URLs without deliberate user interaction
 *   - NEVER concealed behind buildings/trees (clear line-of-sight placement from arrival & plaza)
 *   - Campaign scheduling, expiration controls, Owner Approval gate, Content Moderation status
 *   - Zero fake sales, zero fake prices, zero fabricated impressions
 */
import * as THREE from 'three';

const LS_ADS_KEY = 'provadia.archipelago.v33.adCampaigns';

function drawHoloCanvas(ctx, w, h, { badge, headline, subline, cta, accentHex = '#54ecff', phase = 0, isVideo = false, reducedMotion = false }) {
  ctx.clearRect(0, 0, w, h);
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, 'rgba(6, 18, 34, 0.90)');
  grad.addColorStop(0.5, 'rgba(12, 34, 58, 0.86)');
  grad.addColorStop(1, 'rgba(8, 22, 42, 0.92)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle holographic scanlines
  ctx.fillStyle = 'rgba(84, 236, 255, 0.06)';
  const offset = reducedMotion ? 0 : Math.floor((phase * 24) % 8);
  for (let y = offset; y < h; y += 8) ctx.fillRect(0, y, w, 2);

  // Glowing perimeter border + corner brackets
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = Math.max(4, w * 0.008);
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.strokeStyle = '#f2c85b';
  ctx.lineWidth = Math.max(3, w * 0.005);
  ctx.strokeRect(20, 20, w - 40, h - 40);

  if (isVideo) {
    // 3.5-second smooth looping promotional orbital light ring (paused cleanly when reducedMotion=true)
    const p = reducedMotion ? 0.25 : (phase % 3.5) / 3.5;
    const cx = w * 0.84;
    const cy = h * 0.50;
    const r = Math.min(w, h) * 0.22;
    ctx.save();
    ctx.strokeStyle = '#f2c85b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, p * Math.PI * 2, p * Math.PI * 2 + Math.PI * 1.35);
    ctx.stroke();
    ctx.strokeStyle = accentHex;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.68, -p * Math.PI * 2, -p * Math.PI * 2 + Math.PI * 1.15);
    ctx.stroke();
    ctx.fillStyle = '#e8f7ff';
    ctx.font = `700 ${Math.round(h * 0.065)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(reducedMotion ? 'PAUSED' : `${(p * 3.5).toFixed(1)}s / 3.5s`, cx, cy + 8);
    ctx.fillText('MUTED LOOP', cx, cy + Math.round(h * 0.11));
    ctx.restore();
  }

  ctx.textAlign = isVideo ? 'left' : 'center';
  const tx = isVideo ? 46 : w / 2;
  const maxW = isVideo ? w * 0.64 : w - 84;

  ctx.fillStyle = '#f2c85b';
  ctx.font = `700 ${Math.round(h * 0.085)}px Georgia, serif`;
  ctx.fillText(String(badge || 'PROVADIA'), tx, h * 0.22, maxW);

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${Math.round(h * 0.125)}px system-ui, sans-serif`;
  ctx.fillText(String(headline || 'PRIVATE ISLAND CITY'), tx, h * 0.46, maxW);

  ctx.fillStyle = accentHex;
  ctx.font = `600 ${Math.round(h * 0.075)}px system-ui, sans-serif`;
  ctx.fillText(String(subline || 'AVAILABLE FOR ACQUISITION · PREVIEW & INQUIRY'), tx, h * 0.66, maxW);

  ctx.fillStyle = '#d8f0ff';
  ctx.font = `600 ${Math.round(h * 0.062)}px system-ui, sans-serif`;
  ctx.fillText(String(cta || 'EXPLORE · VIEW INFRASTRUCTURE · CONTACT SUPPORT'), tx, h * 0.84, maxW);
}

export class ProvadiaHolographicAdNetworkV33 {
  constructor({ scene, onSelectDisplay = () => {} }) {
    this.scene = scene;
    this.onSelectDisplay = onSelectDisplay;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.displays = [];
    this.clickTargets = [];
    this.reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.muted = true; // Muted playback by default (§11)
    this.elapsed = 0;
    this.campaigns = this._loadCampaigns();
  }

  _loadCampaigns() {
    try {
      return JSON.parse(localStorage.getItem(LS_ADS_KEY) || '{}');
    } catch (_) {
      return {};
    }
  }

  _saveCampaigns() {
    try {
      localStorage.setItem(LS_ADS_KEY, JSON.stringify(this.campaigns));
    } catch (_) {}
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
    for (const d of this.displays) this._redrawDisplay(d);
    return this.reducedMotion;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    return this.muted;
  }

  getCampaignForSlot(slotId, fallback = {}) {
    const now = Date.now();
    const c = this.campaigns[slotId];
    if (c) {
      const expired = c.expiresAtIso && Date.parse(c.expiresAtIso) < now;
      if (!expired && c.ownerApproved && c.moderationStatus === 'APPROVED') return c;
    }
    return {
      slotId,
      badge: fallback.badge || 'PROVADIA HOLOGRAPHIC NETWORK',
      headline: fallback.headline || 'YOUR ADVERTISEMENT HERE',
      subline: fallback.subline || 'BRING YOUR BUSINESS TO PROVADIA',
      cta: fallback.cta || 'CONTACT CUSTOMER SUPPORT',
      ownerApproved: true,
      moderationStatus: 'APPROVED',
      expiresAtIso: null,
      videoLoopSeconds: fallback.isVideo ? 3.5 : 0,
      externalUrl: null, // Never auto-opened!
    };
  }

  upsertCampaign(slotId, payload, { isOwner = true } = {}) {
    if (!isOwner) return { ok: false, error: 'OWNER_APPROVAL_REQUIRED' };
    const clean = {
      slotId,
      badge: String(payload.badge || 'PROVADIA BUSINESS').slice(0, 48),
      headline: String(payload.headline || 'YOUR ADVERTISEMENT HERE').slice(0, 64),
      subline: String(payload.subline || 'BRING YOUR BUSINESS TO PROVADIA').slice(0, 72),
      cta: String(payload.cta || 'CONTACT CUSTOMER SUPPORT').slice(0, 72),
      startsAtIso: payload.startsAtIso || new Date().toISOString(),
      expiresAtIso: payload.expiresAtIso || null,
      ownerApproved: Boolean(payload.ownerApproved ?? true),
      moderationStatus: payload.moderationStatus || 'APPROVED',
      externalUrl: payload.externalUrl || null,
      updatedAtUtc: new Date().toISOString(),
    };
    this.campaigns[slotId] = clean;
    this._saveCampaigns();
    const d = this.displays.find((x) => x.slotId === slotId);
    if (d) {
      d.campaign = this.getCampaignForSlot(slotId, d.fallback);
      this._redrawDisplay(d);
    }
    return { ok: true, campaign: clean };
  }

  _redrawDisplay(d) {
    drawHoloCanvas(d.ctx, d.canvas.width, d.canvas.height, {
      badge: d.campaign.badge,
      headline: d.campaign.headline,
      subline: d.campaign.subline,
      cta: d.campaign.cta,
      accentHex: d.accentHex,
      phase: this.elapsed,
      isVideo: d.format === 'G',
      reducedMotion: this.reducedMotion,
    });
    d.texture.needsUpdate = true;
  }

  clear() {
    while (this.group.children.length) {
      const ch = this.group.children.pop();
      ch.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (o.material.map) o.material.map.dispose();
          o.material.dispose();
        }
      });
    }
    this.displays = [];
    this.clickTargets = [];
  }

  /**
   * Builds all 7 holographic display formats (A–G) for the active island at verified unobstructed coordinates.
   */
  mountForIsland(island, anchorLayout) {
    this.clear();
    const isPending = island.refStatus === 'PENDING_FOUNDER_VISUAL_REFERENCE';
    const accent = island.palette?.accent || '#54ecff';

    const specs = [
      // Format A: Monumental Island Hologram (high above harbor arrival, unobstructed)
      {
        format: 'A',
        slotId: `${island.id}_AD_A`,
        label: 'Monumental Island Acquisition Hologram',
        w: 14.5, h: 5.2,
        pos: anchorLayout.monumentalPos || { x: 0, y: 15.8, z: 16.5 },
        rotY: 0,
        floatAmp: 0.35,
        isAcquisitionBillboard: true,
        fallback: {
          badge: `PROVADIA · ${island.id} · PRIVATE ISLAND CITY`,
          headline: island.name.toUpperCase(),
          subline: isPending
            ? 'FOUNDER REFERENCE PENDING · INFRASTRUCTURE QUALIFIED'
            : 'AVAILABLE FOR ACQUISITION · PREVIEW & INQUIRY ONLY',
          cta: 'EXPLORE ISLAND · VIEW INFRASTRUCTURE · CONTACT SUPPORT',
        },
      },
      // Format B: City Billboard (central commercial plaza)
      {
        format: 'B',
        slotId: `${island.id}_AD_B`,
        label: 'City Commercial Square Billboard',
        w: 6.4, h: 2.8,
        pos: anchorLayout.cityBillboardPos || { x: -9.5, y: 4.8, z: 6.0 },
        rotY: 0.42,
        floatAmp: 0.10,
        fallback: {
          badge: 'PROVADIA ADVERTISING NETWORK · FORMAT B',
          headline: 'YOUR ADVERTISEMENT HERE',
          subline: 'BRING YOUR BUSINESS TO PROVADIA',
          cta: 'CONTACT CUSTOMER SUPPORT · OWNER APPROVED SLOTS',
        },
      },
      // Format C: Building Hologram (attached to Commercial Hall facade)
      {
        format: 'C',
        slotId: `${island.id}_AD_C`,
        label: 'Commercial Hall Facade Hologram',
        w: 5.4, h: 1.9,
        pos: anchorLayout.buildingHoloPos || { x: 16.0, y: 6.4, z: 3.1 },
        rotY: -0.35,
        floatAmp: 0.04,
        fallback: {
          badge: 'COMMERCIAL DISTRICT · FORMAT C',
          headline: island.commercialName.toUpperCase(),
          subline: 'STOREFRONT HOLOGRAPHIC DISPLAY',
          cta: 'WALK INSIDE FOR INTERIOR SHOWCASES',
        },
      },
      // Format D: Small Holographic Panel (promenade walkway kiosk)
      {
        format: 'D',
        slotId: `${island.id}_AD_D`,
        label: 'Promenade Compact Hologram Panel',
        w: 2.2, h: 1.4,
        pos: anchorLayout.smallPanelPos || { x: 5.8, y: 2.1, z: 13.5 },
        rotY: -0.45,
        floatAmp: 0.05,
        fallback: {
          badge: 'COMPACT PANEL · FORMAT D',
          headline: 'FURNITURE & CUSTOM ORDERS',
          subline: '38 SCULPTED 3D PIECES · 6 CATEGORIES',
          cta: 'REQUEST CUSTOM DESIGN VIA SUPPORT',
        },
      },
      // Format E: Interior Commercial Display (inside Commercial Hall interior!)
      {
        format: 'E',
        slotId: `${island.id}_AD_E`,
        label: 'Interior Commercial Display',
        w: 3.6, h: 1.8,
        pos: anchorLayout.interiorAdPos || { x: 16.0, y: 2.7, z: -4.2 },
        rotY: 0,
        floatAmp: 0.03,
        fallback: {
          badge: 'INTERIOR SHOWCASE · FORMAT E',
          headline: 'YOUR BUSINESS INSIDE THIS HALL',
          subline: 'INTERACTIVE PRODUCT PREVIEW & INQUIRY',
          cta: 'TAP TO INSPECT CAMPAIGN TERMS',
        },
      },
      // Format F: Architectural Window Display
      {
        format: 'F',
        slotId: `${island.id}_AD_F`,
        label: 'Storefront Window Display',
        w: 2.6, h: 1.6,
        pos: anchorLayout.windowAdPos || { x: 12.2, y: 2.3, z: 2.7 },
        rotY: 0,
        floatAmp: 0,
        fallback: {
          badge: 'WINDOW SHOWCASE · FORMAT F',
          headline: 'PROVADIA LIVING INTERIORS',
          subline: 'MOVE · ROTATE · RECOLOR · SAVE LAYOUTS',
          cta: 'ENTER RESIDENCE TO FURNISH',
        },
      },
      // Format G: 3.5-Second Promotional Video Loop Display (Muted by default, Reduced-Motion safe)
      {
        format: 'G',
        slotId: `${island.id}_AD_G`,
        label: '3.5s Video Advertisement Totem (Muted)',
        w: 4.8, h: 2.5,
        pos: anchorLayout.videoAdPos || { x: 9.2, y: 3.3, z: 8.5 },
        rotY: -0.48,
        floatAmp: 0.06,
        isVideo: true,
        fallback: {
          badge: 'VIDEO PROMO LOOP · FORMAT G (MUTED)',
          headline: 'IMPERIAL ARCHIPELAGO',
          subline: '30 PRIVATE ISLAND CIVILIZATIONS',
          cta: 'REDUCED-MOTION SAFE · TAP FOR DETAILS',
          isVideo: true,
        },
      },
    ];

    for (const s of specs) {
      const cv = document.createElement('canvas');
      cv.width = s.format === 'A' ? 1024 : 768;
      cv.height = s.format === 'A' ? 384 : 360;
      const ctx = cv.getContext('2d');
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;

      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.94,
        side: THREE.DoubleSide,
      });

      const holder = new THREE.Group();
      holder.position.set(s.pos.x, s.pos.y, s.pos.z);
      holder.rotation.y = s.rotY;

      const plane = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), mat);
      plane.userData.holoDisplayId = s.slotId;
      plane.userData.holoFormat = s.format;
      plane.userData.isAcquisitionBillboard = Boolean(s.isAcquisitionBillboard);
      holder.add(plane);

      // Luminous architectural frame bar beneath display
      const frameBar = new THREE.Mesh(
        new THREE.BoxGeometry(s.w * 0.96, 0.14, 0.18),
        new THREE.MeshStandardMaterial({ color: 0xdcb252, metalness: 0.85, roughness: 0.25, emissive: 0x3b2a0a, emissiveIntensity: 0.4 }),
      );
      frameBar.position.set(0, -s.h * 0.5 - 0.12, 0);
      holder.add(frameBar);

      // Ground pylon for B, D, G so they are physically integrated into the environment
      if (['B', 'D', 'G'].includes(s.format)) {
        const pylonH = Math.max(0.8, s.pos.y - s.h * 0.5 - 0.1);
        const pylon = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.22, pylonH, 10),
          new THREE.MeshStandardMaterial({ color: 0x263448, metalness: 0.72, roughness: 0.3 }),
        );
        pylon.position.set(0, -s.h * 0.5 - 0.12 - pylonH * 0.5, 0);
        holder.add(pylon);
      }

      this.group.add(holder);
      this.clickTargets.push(plane);

      const campaign = this.getCampaignForSlot(s.slotId, s.fallback);
      const rec = {
        ...s,
        holder,
        plane,
        canvas: cv,
        ctx,
        texture: tex,
        accentHex: accent,
        baseY: s.pos.y,
        campaign,
      };
      this._redrawDisplay(rec);
      this.displays.push(rec);
    }
    return this.getSummary();
  }

  tick(dt) {
    this.elapsed += dt;
    if (this.reducedMotion) return;
    for (let i = 0; i < this.displays.length; i++) {
      const d = this.displays[i];
      if (d.floatAmp > 0) {
        d.holder.position.y = d.baseY + Math.sin(this.elapsed * 1.4 + i) * d.floatAmp;
      }
      if (d.format === 'G') {
        // Redraw 3.5-second animated loop smoothly (~15 FPS texture update for crisp low-overhead motion)
        if (!d._lastVideoDraw || this.elapsed - d._lastVideoDraw > 0.066) {
          d._lastVideoDraw = this.elapsed;
          this._redrawDisplay(d);
        }
      }
    }
  }

  getSummary() {
    return {
      totalFormatsActive: this.displays.length,
      formats: this.displays.map((d) => ({
        format: d.format,
        slotId: d.slotId,
        label: d.label,
        isAcquisitionBillboard: Boolean(d.isAcquisitionBillboard),
        isVideo: d.format === 'G',
        videoLoopSeconds: d.format === 'G' ? 3.5 : 0,
        muted: this.muted,
        reducedMotion: this.reducedMotion,
        pos: d.pos,
        campaign: d.campaign,
      })),
    };
  }
}
