#!/usr/bin/env node
// PROVADIA v72.0.0 — Upgrade 7: Executable `bdo-compress` CLI Wrapper
// Supports `--raw` bypass, `--json` metrics envelope, `--max-chars <N>`, and `--file <path>` or stdin.
// Sole Credit: "A PROVADIA Production."

import fs from 'node:fs';
import { compressCliAndTestOutput } from '../index.mjs';

const args = process.argv.slice(2);
const rawFlag = args.includes('--raw');
const jsonFlag = args.includes('--json');

const fileIdx = args.indexOf('--file');
const filePath = fileIdx !== -1 && args[fileIdx + 1] ? args[fileIdx + 1] : null;

const maxIdx = args.indexOf('--max-chars');
const maxChars = maxIdx !== -1 && args[maxIdx + 1] ? Number(args[maxIdx + 1]) : 3600;

const inputText = filePath
  ? fs.readFileSync(filePath, 'utf8')
  : fs.readFileSync(0, 'utf8');

const result = compressCliAndTestOutput(inputText, {
  raw: rawFlag,
  maxChars,
});

if (jsonFlag) {
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
} else {
  process.stdout.write(`${result.compressedText}\n`);
}
