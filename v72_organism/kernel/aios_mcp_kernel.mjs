// Pillar 1 — AIOS / MCP Live Tool-Calling Kernel (Deep 8-Lane Whole-Organism Upgrade)
// Routes all 221 Softwares, 7,276 Deterministic Modules & 51 Core Engines to real deep solvers!
// A PROVADIA Production.

import { ProvadiaWholeOrganismMcpBus } from './provadia-whole-organism-mcp-bus.mjs';

export class AiosMcpKernel {
  constructor() {
    this.bus = new ProvadiaWholeOrganismMcpBus();
    this.softwaresReg = this.bus.softwaresReg;
    this.modulesReg = this.bus.modulesReg;
    this.moduleMap = this.bus.moduleMap;
    this.softwareMap = this.bus.softwareMap;
  }

  getSummary() {
    return this.bus.getOrganismSummary();
  }

  executeModule(moduleId, input = {}, callerSuiteId = undefined) {
    return this.bus.executeModule(moduleId, input, callerSuiteId);
  }

  executeSoftware(softwareId, payload = {}) {
    return this.bus.executeSoftware(softwareId, payload);
  }

  executeCoreEngine51(engineNumber, payload = {}) {
    return this.bus.executeCoreEngine51(engineNumber, payload);
  }

  getSoftwareTool(softwareId) {
    const sw = this.softwareMap.get(Number(softwareId));
    if (!sw) throw new Error(`UNKNOWN_SOFTWARE: ${softwareId}`);
    return sw;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const k = new AiosMcpKernel();
  console.log(JSON.stringify({ summary: k.getSummary(), sample7276: k.executeModule('MOD-7276').ok }, null, 2));
}
