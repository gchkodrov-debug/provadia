/**
 * PROVADIA OPERATION NERVOUS SYSTEM — Real Solidity 0.8.28 Compiler Pipeline
 * Compiles all 6 contract suites (20 Solidity smart contracts covering all 10 phases & 51 services)
 * via official solc 0.8.28 with optimizer enabled, writing ABI + EVM bytecode + SHA-256 digests.
 * 100% Portable (zero hardcoded workstation paths).
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

export function resolveEvmModule(modName) {
  const candidates = [];
  if (process.env.PROVADIA_EVM_STACK_DIR) {
    candidates.push(path.join(process.env.PROVADIA_EVM_STACK_DIR, 'node_modules', modName));
  }
  candidates.push(modName);
  let cur = ROOT_DIR;
  for (let i = 0; i < 6; i += 1) {
    candidates.push(path.join(cur, 'node_modules', modName));
    candidates.push(path.join(cur, '.toolchain', 'evm_stack', 'node_modules', modName));
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  for (const c of candidates) {
    try { return require(c); } catch { /* next */ }
  }
  throw new Error(`Cannot resolve EVM module "${modName}". Install into .toolchain/evm_stack or node_modules.`);
}

export function compileAllProvadiaContracts(rootDir = ROOT_DIR) {
  const solc = resolveEvmModule('solc');
  const contractsDir = path.join(rootDir, 'contracts');
  const artifactsDir = path.join(rootDir, 'blockchain', 'artifacts');
  fs.mkdirSync(artifactsDir, { recursive: true });

  const solFiles = fs.readdirSync(contractsDir).filter((f) => f.endsWith('.sol')).sort();
  const sources = {};
  for (const f of solFiles) {
    sources[f] = { content: fs.readFileSync(path.join(contractsDir, f), 'utf-8') };
  }

  const input = {
    language: 'Solidity',
    sources,
    settings: {
      optimizer: { enabled: true, runs: 200 },
      evmVersion: 'paris',
      outputSelection: {
        '*': {
          '*': ['abi', 'evm.bytecode.object', 'evm.deployedBytecode.object', 'evm.gasEstimates'],
        },
      },
    },
  };

  const rawOut = JSON.parse(solc.compile(JSON.stringify(input)));
  const errors = (rawOut.errors || []).filter((e) => e.severity === 'error');
  const warnings = (rawOut.errors || []).filter((e) => e.severity === 'warning');
  if (errors.length > 0) {
    throw new Error(`Solidity compilation failed:\n${errors.map((e) => e.formattedMessage).join('\n')}`);
  }

  const compiledManifest = [];
  for (const [fileName, contractMap] of Object.entries(rawOut.contracts || {})) {
    for (const [contractName, data] of Object.entries(contractMap)) {
      const bytecode = data.evm?.bytecode?.object || '';
      if (!bytecode) continue; // skip abstract contracts / interfaces
      const artifact = {
        contractName,
        sourceFile: fileName,
        solcVersion: solc.version(),
        abi: data.abi,
        bytecode: `0x${bytecode}`,
        bytecodeBytes: bytecode.length / 2,
        bytecodeSha256: crypto.createHash('sha256').update(bytecode).digest('hex'),
      };
      fs.writeFileSync(path.join(artifactsDir, `${contractName}.json`), JSON.stringify(artifact, null, 2), 'utf-8');
      compiledManifest.push({
        contractName,
        sourceFile: fileName,
        bytecodeBytes: artifact.bytecodeBytes,
        bytecodeSha256: artifact.bytecodeSha256,
        abiItems: artifact.abi.length,
      });
    }
  }

  const summary = {
    compiledAtUtc: new Date().toISOString(),
    solcVersion: solc.version(),
    sourceFilesCount: solFiles.length,
    deployableContractsCount: compiledManifest.length,
    warningsCount: warnings.length,
    warnings: warnings.map((w) => w.message),
    contracts: compiledManifest,
  };
  fs.writeFileSync(path.join(artifactsDir, 'COMPILATION_MANIFEST.json'), JSON.stringify(summary, null, 2), 'utf-8');
  return summary;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const res = compileAllProvadiaContracts(ROOT_DIR);
  console.log(`COMPILED_OK contracts=${res.deployableContractsCount} solc=${res.solcVersion} warnings=${res.warningsCount}`);
  for (const c of res.contracts) {
    console.log(`  - ${c.contractName} (${c.sourceFile}) ${c.bytecodeBytes} bytes sha256=${c.bytecodeSha256.slice(0, 12)}...`);
  }
}
