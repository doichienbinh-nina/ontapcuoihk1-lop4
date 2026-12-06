import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createAdminAuthManager, hashPasscode, verifyPasscodeHash } from './adminAuth';

function makeTempAuthFile(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skylab-admin-auth-'));
  return path.join(dir, 'admin-auth.json');
}

test('scrypt hash and verification work with random salt and reject wrong passcodes', () => {
  const h1 = hashPasscode('MySecretPass#2026');
  const h2 = hashPasscode('MySecretPass#2026');
  assert.notEqual(h1.salt, h2.salt);
  assert.notEqual(h1.hash, h2.hash);
  assert.equal(verifyPasscodeHash('MySecretPass#2026', h1), true);
  assert.equal(verifyPasscodeHash('WrongPass#2026', h1), false);
});

test('first-run claim locks permanently after one successful claim', () => {
  const authFile = makeTempAuthFile();
  const manager = createAdminAuthManager({
    authFilePath: authFile,
    getEnvPasscode: () => '',
  });

  assert.equal(manager.isConfigured(), false);

  const tooShort = manager.claimInitialPasscode('short');
  assert.equal(tooShort.ok, false);
  assert.equal(manager.isConfigured(), false);

  const claimed = manager.claimInitialPasscode('OwnerPass#4321');
  assert.equal(claimed.ok, true);
  assert.equal(manager.isConfigured(), true);
  assert.equal(manager.verifyPasscode('OwnerPass#4321'), true);
  assert.equal(manager.verifyPasscode('WrongPass#4321'), false);

  // Stored file must contain scrypt hash, never plaintext
  const storedRaw = fs.readFileSync(authFile, 'utf8');
  assert.equal(storedRaw.includes('OwnerPass#4321'), false);
  assert.equal(storedRaw.includes('"scrypt"'), true);

  // Second claim attempt must be rejected
  const secondClaim = manager.claimInitialPasscode('AttackerPass#9999');
  assert.equal(secondClaim.ok, false);
  if (!secondClaim.ok) {
    assert.equal(secondClaim.status, 403);
  }
});

test('configured environment ADMIN_PASSCODE overrides any claimed hash and blocks setup', () => {
  const authFile = makeTempAuthFile();
  let envSecret = '';
  const manager = createAdminAuthManager({
    authFilePath: authFile,
    getEnvPasscode: () => envSecret,
  });

  assert.equal(manager.claimInitialPasscode('ClaimedPass#1111').ok, true);
  assert.equal(manager.verifyPasscode('ClaimedPass#1111'), true);

  // Once env secret is configured, it strictly overrides the claimed fallback
  envSecret = 'EnvSecretPass#9999';
  assert.equal(manager.isConfigured(), true);
  assert.equal(manager.verifyPasscode('ClaimedPass#1111'), false);
  assert.equal(manager.verifyPasscode('EnvSecretPass#9999'), true);
});

test('session tokens verify, reject tampering, and respect logout revocation', () => {
  const authFile = makeTempAuthFile();
  const manager = createAdminAuthManager({
    authFilePath: authFile,
    getEnvPasscode: () => 'TestSecret#2026',
  });

  const token = manager.createSessionToken();
  assert.equal(manager.verifySessionToken(token), true);
  assert.equal(manager.verifySessionToken(`${token}tampered`), false);
  assert.equal(manager.verifySessionToken(undefined), false);

  manager.revokeSessionToken(token);
  assert.equal(manager.verifySessionToken(token), false);
});

test('rate limiting blocks brute force attempts after threshold and clears on success', () => {
  const authFile = makeTempAuthFile();
  const manager = createAdminAuthManager({
    authFilePath: authFile,
    getEnvPasscode: () => 'TestSecret#2026',
  });

  const baseNow = 1_700_000_000_000;
  for (let i = 0; i < 8; i++) {
    assert.equal(manager.checkRateLimit('10.0.0.1', baseNow + i * 1000).allowed, true);
    manager.recordFailedAttempt('10.0.0.1', baseNow + i * 1000);
  }

  const blocked = manager.checkRateLimit('10.0.0.1', baseNow + 9000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec > 0);

  // Separate client IP is unaffected
  assert.equal(manager.checkRateLimit('10.0.0.2', baseNow + 9000).allowed, true);

  // Clearing attempts restores access
  manager.clearFailedAttempts('10.0.0.1');
  assert.equal(manager.checkRateLimit('10.0.0.1', baseNow + 10000).allowed, true);
});
