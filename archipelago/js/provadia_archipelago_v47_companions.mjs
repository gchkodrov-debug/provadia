/**
 * PROVADIA v47.1.0-LIVE — Imperial Archipelago Companion & Exclusive Host Bridge
 * - Spawns the player's Layer-1 Free 3D Physical-Body Agent ($0.00 forever) beside the player on ALL 30 islands (IA-01..IA-30).
 * - Hosts Ivo v44 EXCLUSIVELY inside IA-30 Ocean Citadel (strictly absent on IA-01..IA-29).
 * - Zero paid API calls (openrouterSyncCalls === 0), zero external secrets, UTF-8 no-BOM.
 */

export const ARCHIPELAGO_V47_VERSION = '47.1.0-live';
export const LAYER1_PERSONAL_AGENT_FEE_USD = 0;
export const IVO_V44_EXCLUSIVE_ISLAND_ID = 'IA-30';

export class ProvadiaArchipelagoCompanionsV47 {
  constructor({ THREE, scene }) {
    this.THREE = THREE;
    this.scene = scene;
    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'PROVADIA_V47_COMPANIONS_ROOT';
    this.scene.add(this.rootGroup);

    this.personalAgentGroup = null;
    this.personalAgentPos = new THREE.Vector3(1.65, 0.15, 16.0);
    this.personalAgentArchetype = 'Aurelian Wayfarer (1.92m · $0 Free Citizen Core)';
    this.personalAgentModuleLoaded = false;

    this.ivoV44Group = null;
    this.ivoV44Active = false;
    this.activeIslandId = null;
    this.simTime = 0;
    this.openrouterSyncCalls = 0;

    this._buildPersonalBodyAgentMesh();
    this._tryBindPersonalBodyModule();
  }

  async _tryBindPersonalBodyModule() {
    try {
      const mod = await import('/world/provadia_personal_body_agent_v47.mjs');
      if (mod && typeof mod.AGENT_FEE_USD === 'number') {
        this.personalAgentModuleLoaded = true;
        if (typeof mod.createPersonalBodyAgentV47 === 'function') {
          this.personalBodyController = mod.createPersonalBodyAgentV47({ archetypeId: 'AURELIAN_WAYFARER' });
          if (typeof window !== 'undefined' && !window.PROVADIA_PERSONAL_AGENT_V47) {
            window.PROVADIA_PERSONAL_AGENT_V47 = this.personalBodyController;
          }
        }
      }
    } catch (_) {
      // Standalone/staged fallback remains fully operational with articulated 3D body at $0.00
      this.personalAgentModuleLoaded = false;
    }
  }

  _buildPersonalBodyAgentMesh() {
    const THREE = this.THREE;
    const g = new THREE.Group();
    g.name = 'LAYER1_FREE_3D_PHYSICAL_BODY_AGENT';

    const armorMat = new THREE.MeshStandardMaterial({
      color: 0x162944, metalness: 0.72, roughness: 0.28,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x54ecff, emissive: new THREE.Color(0x22d3ee), emissiveIntensity: 0.75, metalness: 0.4, roughness: 0.2,
    });
    const crestMat = new THREE.MeshStandardMaterial({
      color: 0xf0c85c, emissive: new THREE.Color(0xd97706), emissiveIntensity: 0.35, metalness: 0.85, roughness: 0.22,
    });

    // Articulated humanoid silhouette (1.92 m Aurelian Wayfarer profile — zero Solnik/Ivo IP cloning)
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.66, 10), armorMat);
    torso.position.y = 1.18;
    const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), trimMat);
    chestCore.position.set(0, 1.24, 0.21);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), armorMat);
    head.position.y = 1.68;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.14), trimMat);
    visor.position.set(0, 1.69, 0.11);
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 6), crestMat);
    crest.position.set(0, 1.88, 0);

    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.82, 8), armorMat);
    legL.position.set(-0.11, 0.42, 0);
    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.82, 8), armorMat);
    legR.position.set(0.11, 0.42, 0);

    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.62, 8), armorMat);
    armL.position.set(-0.31, 1.16, 0);
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.62, 8), armorMat);
    armR.position.set(0.31, 1.16, 0);

    const auraRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.025, 8, 28), trimMat);
    auraRing.rotation.x = Math.PI * 0.5;
    auraRing.position.y = 0.06;

    g.add(torso, chestCore, head, visor, crest, legL, legR, armL, armR, auraRing);
    g.userData = {
      kind: 'LAYER1_PERSONAL_BODY_AGENT',
      feeUsd: LAYER1_PERSONAL_AGENT_FEE_USD,
      parts: { legL, legR, armL, armR, auraRing, chestCore },
    };
    this.personalAgentGroup = g;
    this.rootGroup.add(g);
  }

  _disposeIvoV44() {
    if (!this.ivoV44Group) {
      this.ivoV44Active = false;
      return;
    }
    this.ivoV44Group.traverse((o) => {
      if (o.isMesh) {
        o.geometry?.dispose?.();
        if (Array.isArray(o.material)) o.material.forEach((m) => m?.dispose?.());
        else o.material?.dispose?.();
      }
    });
    this.rootGroup.remove(this.ivoV44Group);
    this.ivoV44Group = null;
    this.ivoV44Active = false;
  }

  _mountIvoV44ForOceanCitadel(contract) {
    const THREE = this.THREE;
    const g = new THREE.Group();
    g.name = 'IVO_V44_EXCLUSIVE_IA30_HOST';

    const pedestalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.30 });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b, emissive: new THREE.Color(0xb45309), emissiveIntensity: 0.40, metalness: 0.85, roughness: 0.24,
    });
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x172033, metalness: 0.28, roughness: 0.58 });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a, emissive: new THREE.Color(0xfbbf24), emissiveIntensity: 1.15,
    });

    const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.65, 0.36, 16), pedestalMat);
    dais.position.y = 0.18;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.055, 8, 32), brassMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 0.38;

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.38, 12), coatMat);
    body.position.y = 1.08;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), brassMat);
    head.position.y = 1.94;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 8, 24), eyeMat);
    halo.position.set(0, 2.04, -0.06);

    g.add(dais, ring, body, head, halo);

    const anchorX = 4.6;
    const anchorZ = 12.2;
    const groundY = typeof contract?.sampleGroundY === 'function' ? contract.sampleGroundY(anchorX, anchorZ) : 0.15;
    g.position.set(anchorX, groundY, anchorZ);
    g.userData = {
      hostId: 'IVO_V44',
      exclusiveIslandId: IVO_V44_EXCLUSIVE_ISLAND_ID,
      label: 'Ivo v44 · Exclusive Ocean Citadel Host',
      halo,
      ring,
    };

    this.ivoV44Group = g;
    this.ivoV44Active = true;
    this.rootGroup.add(g);
  }

  mountForIsland(island, contract) {
    this.activeIslandId = island?.id || null;

    // 1. Place Layer-1 Free 3D Physical-Body Agent beside spawn on EVERY island (IA-01..IA-30)
    const sx = (contract?.spawnPos?.x ?? 0) + 1.65;
    const sz = (contract?.spawnPos?.z ?? 16.0) - 1.25;
    const sy = typeof contract?.sampleGroundY === 'function' ? contract.sampleGroundY(sx, sz) : (contract?.spawnPos?.y ?? 0.15);
    this.personalAgentPos.set(sx, sy, sz);
    if (this.personalAgentGroup) {
      this.personalAgentGroup.position.copy(this.personalAgentPos);
      this.personalAgentGroup.visible = true;
    }

    // 2. Host Ivo v44 EXCLUSIVELY inside IA-30 Ocean Citadel
    this._disposeIvoV44();
    if (this.activeIslandId === IVO_V44_EXCLUSIVE_ISLAND_ID) {
      this._mountIvoV44ForOceanCitadel(contract);
    }
    return this.getStatus();
  }

  tick(dt, playerPos, contract) {
    this.simTime += dt;
    if (this.personalAgentGroup && playerPos) {
      const targetX = playerPos.x + 1.65;
      const targetZ = playerPos.z - 1.25;
      const dx = targetX - this.personalAgentPos.x;
      const dz = targetZ - this.personalAgentPos.z;
      const dist = Math.hypot(dx, dz);
      const lerpFactor = Math.min(1, dt * 3.8);
      this.personalAgentPos.x += dx * lerpFactor;
      this.personalAgentPos.z += dz * lerpFactor;
      const gy = typeof contract?.sampleGroundY === 'function'
        ? contract.sampleGroundY(this.personalAgentPos.x, this.personalAgentPos.z)
        : (playerPos.y ?? 0.15);
      this.personalAgentPos.y = gy;
      this.personalAgentGroup.position.copy(this.personalAgentPos);
      if (dist > 0.08) {
        this.personalAgentGroup.rotation.y = Math.atan2(dx, dz);
      }
      const p = this.personalAgentGroup.userData.parts;
      if (p) {
        const stride = dist > 0.15 ? Math.sin(this.simTime * 7.5) * 0.35 : 0;
        p.legL.rotation.x = stride;
        p.legR.rotation.x = -stride;
        p.armL.rotation.x = -stride * 0.7;
        p.armR.rotation.x = stride * 0.7;
        p.auraRing.rotation.z = this.simTime * 0.8;
        p.chestCore.rotation.y = this.simTime * 1.4;
      }
    }
    if (this.ivoV44Group && this.ivoV44Active) {
      const ud = this.ivoV44Group.userData;
      if (ud.halo) ud.halo.rotation.y = this.simTime * 0.9;
      if (ud.ring) ud.ring.rotation.z = -this.simTime * 0.4;
    }
  }

  getStatus() {
    return {
      version: ARCHIPELAGO_V47_VERSION,
      activeIslandId: this.activeIslandId,
      personalBodyAgentActive: Boolean(this.personalAgentGroup?.visible),
      personalAgentFeeUsd: LAYER1_PERSONAL_AGENT_FEE_USD,
      personalAgentArchetype: this.personalAgentArchetype,
      personalAgentModuleBound: this.personalAgentModuleLoaded,
      ivoV44ExclusiveIslandId: IVO_V44_EXCLUSIVE_ISLAND_ID,
      ivoV44Active: this.ivoV44Active,
      openrouterSyncCalls: this.openrouterSyncCalls,
    };
  }
}
