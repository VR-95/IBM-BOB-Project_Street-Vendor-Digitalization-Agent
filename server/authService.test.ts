import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyBearerAuthHeader, verifyFirebaseIdToken } from './authService';

test('verifyBearerAuthHeader treats missing header as anonymous', async () => {
  const res = await verifyBearerAuthHeader(undefined);
  assert.deepEqual(res, { status: 'anonymous' });
});

test('verifyBearerAuthHeader rejects malformed Authorization headers with invalid status', async () => {
  const res = await verifyBearerAuthHeader('Basic dXNlcjpwYXNz');
  assert.equal(res.status, 'invalid');
});

test('verifyFirebaseIdToken rejects unsigned or tampered tokens', async () => {
  const fakeHeader = Buffer.from(JSON.stringify({ alg: 'none', kid: 'abc' })).toString('base64url');
  const fakePayload = Buffer.from(
    JSON.stringify({
      aud: 'commanding-academy-1drm3',
      iss: 'https://securetoken.google.com/commanding-academy-1drm3',
      sub: 'user123',
      exp: Math.floor(Date.now() / 1000) + 3600,
      iat: Math.floor(Date.now() / 1000),
    })
  ).toString('base64url');

  await assert.rejects(() =>
    verifyFirebaseIdToken(`${fakeHeader}.${fakePayload}.fakesig`, 'commanding-academy-1drm3')
  );
});
