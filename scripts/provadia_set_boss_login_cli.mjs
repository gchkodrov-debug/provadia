#!/usr/bin/env node
// PROVADIA v2.9 — Private Local Terminal Boss Credential Provisioner (`provadia-set-boss-login`)
// Installed at: /usr/local/bin/provadia-set-boss-login (chmod 700)
// Prompts interactively via /dev/tty with hidden input (`stty -echo`) for Boss Alias and Secret Boss Code (confirmed twice),
// saving ONLY the salted PBKDF2-SHA256 (210,000-round, 16-byte random salt) hash into /etc/provadia/sovereign_auth_vault.json (chmod 600).
// Never echoes, prints, or logs the password. A PROVADIA Production.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import readline from 'node:readline';
import {
  DEFAULT_AUTH_VAULT_PATH,
  writeBossLoginToVaultSync,
} from '/root/provadia-forge/server/quant_v29/sovereign_pbkdf2_auth_vault.mjs';

function promptLineVisible(question) {
  return new Promise((resolve, reject) => {
    let ttyIn, ttyOut;
    try {
      ttyIn = fs.createReadStream('/dev/tty');
      ttyOut = fs.createWriteStream('/dev/tty');
    } catch {
      ttyIn = process.stdin;
      ttyOut = process.stdout;
    }
    const rl = readline.createInterface({ input: ttyIn, output: ttyOut, terminal: true });
    rl.question(question, (ans) => {
      rl.close();
      if (ttyIn !== process.stdin) ttyIn.destroy();
      if (ttyOut !== process.stdout) ttyOut.end();
      resolve(String(ans || '').trim());
    });
    rl.on('SIGINT', () => {
      rl.close();
      if (ttyIn !== process.stdin) ttyIn.destroy();
      if (ttyOut !== process.stdout) ttyOut.end();
      reject(new Error('Aborted by user.'));
    });
  });
}

function setTtyEcho(enabled) {
  try {
    execFileSync('stty', [enabled ? 'echo' : '-echo'], {
      stdio: ['inherit', 'ignore', 'ignore'],
    });
  } catch {
    try {
      execFileSync('sh', ['-c', `stty ${enabled ? 'echo' : '-echo'} < /dev/tty`], {
        stdio: 'ignore',
      });
    } catch {}
  }
}

async function promptHiddenSecret(question) {
  process.stdout.write(question);
  setTtyEcho(false);
  const restore = () => setTtyEcho(true);
  process.once('SIGINT', () => {
    restore();
    process.stdout.write('\nAborted.\n');
    process.exit(130);
  });
  process.once('SIGTERM', () => {
    restore();
    process.exit(143);
  });
  try {
    let ttyIn;
    try {
      ttyIn = fs.createReadStream('/dev/tty', { encoding: 'utf8' });
    } catch {
      ttyIn = process.stdin;
      ttyIn.setEncoding('utf8');
    }
    return await new Promise((resolve) => {
      let buf = '';
      const onData = (chunk) => {
        const s = String(chunk);
        const nl = s.search(/[\r\n]/);
        if (nl >= 0) {
          buf += s.slice(0, nl);
          ttyIn.removeListener('data', onData);
          if (ttyIn !== process.stdin) ttyIn.destroy();
          resolve(buf);
        } else {
          buf += s;
        }
      };
      ttyIn.on('data', onData);
    });
  } finally {
    restore();
    process.stdout.write('\n');
  }
}

async function main() {
  if (process.argv.includes('--help') || process.argv.includes('-h')) {
    console.log('Usage: provadia-set-boss-login');
    console.log('Interactively sets Boss Alias and salted PBKDF2-SHA256 (210,000-round) Secret Boss Code');
    console.log(`in ${DEFAULT_AUTH_VAULT_PATH} (chmod 600) without echoing or logging your secret.`);
    return;
  }

  console.log('======================================================================');
  console.log('PROVADIA Sovereign Auth Vault — Private Boss Login Provisioner');
  console.log(`Target Vault: ${DEFAULT_AUTH_VAULT_PATH} (chmod 600, PBKDF2-SHA256 210,000 rounds)`);
  console.log('======================================================================');

  const alias = await promptLineVisible('Enter Boss Alias (min 2 chars): ');
  if (alias.length < 2 || alias.length > 64) {
    console.error('ERROR: Boss Alias must be between 2 and 64 characters.');
    process.exit(1);
  }

  const code1 = (await promptHiddenSecret('Enter Secret Boss Code (hidden, min 8 chars): ')).trim();
  if (code1.length < 8) {
    console.error('ERROR: Secret Boss Code must be at least 8 characters.');
    process.exit(1);
  }

  const code2 = (await promptHiddenSecret('Confirm Secret Boss Code (hidden): ')).trim();
  if (code1 !== code2) {
    console.error('ERROR: Secret Boss Codes did not match. Vault unchanged.');
    process.exit(1);
  }

  const res = writeBossLoginToVaultSync({
    vaultPath: DEFAULT_AUTH_VAULT_PATH,
    alias,
    secret: code1,
  });

  console.log('----------------------------------------------------------------------');
  console.log('SUCCESS: Boss credential updated in private server vault (0 plaintext stored).');
  console.log(`  Vault Path       : ${res.vaultPath} (chmod 600)`);
  console.log(`  Boss Alias       : ${res.alias}`);
  console.log(`  PBKDF2 Rounds    : ${res.iterations} (SHA-256, 16-byte random salt)`);
  console.log(`  Session Epoch    : ${res.sessionEpoch} (prior sessions invalidated; live immediately)`);
  console.log(`  Updated At (UTC) : ${res.updatedAtUtc}`);
  console.log('----------------------------------------------------------------------');
}

main().catch((err) => {
  setTtyEcho(true);
  console.error('ERROR:', err?.message || err);
  process.exit(1);
});
