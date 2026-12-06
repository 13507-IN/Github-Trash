import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';

process.env.NODE_ENV = 'test';

const { default: app } = await import('../src/server.js');
const server = app.listen(0);
const baseUrl = await new Promise<string>((resolve, reject) => {
  server.once('error', reject);
  server.once('listening', () => {
    const address = server.address() as AddressInfo;
    resolve(`http://127.0.0.1:${address.port}`);
  });
});

before(() => undefined);
after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

test('Wrapped route serves the app and links back to the stats playground', async () => {
  const response = await fetch(`${baseUrl}/wrapped/`);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /GitHub Wrapped 2026/);
  assert.match(html, /href="styles\.css"/);
  assert.match(html, /href="\/"/);
});

test('Wrapped API returns an uncached offline profile', async () => {
  const response = await fetch(`${baseUrl}/api/wrapped/demo-maya`);
  const data = await response.json() as {
    isSample: boolean;
    year: number;
    profile: { login: string };
    reportCard: { subjects: unknown[] };
  };

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(data.isSample, true);
  assert.equal(data.year, 2026);
  assert.equal(data.profile.login, 'maya-chen');
  assert.equal(data.reportCard.subjects.length, 6);
});

test('Wrapped API rejects malformed usernames', async () => {
  const response = await fetch(`${baseUrl}/api/wrapped/bad!!user`);
  const data = await response.json() as { code: string };

  assert.equal(response.status, 400);
  assert.equal(data.code, 'INVALID_USERNAME');
});

test('avatar proxy rejects hosts outside GitHub avatar CDN', async () => {
  const avatarUrl = encodeURIComponent('https://example.com/avatar.png');
  const response = await fetch(`${baseUrl}/api/avatar?url=${avatarUrl}`);

  assert.equal(response.status, 403);
});

test('main playground links to Wrapped', async () => {
  const response = await fetch(baseUrl);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /href="\/wrapped\/"/);
});
