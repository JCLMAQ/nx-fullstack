import 'dotenv/config';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';

const host = '127.0.0.1';
const port = process.env.TEST_PORT ?? '33001';
const base = `http://${host}:${port}/api`;
const server = spawn(process.execPath, ['dist/apps/backend/main.mjs'], {
  env: { ...process.env, HOST: host, API_PORT: port }, stdio: 'inherit',
});
const closed = once(server, 'exit');
let id;
const email = `test-${randomUUID()}@example.com`;

async function request(path, status, method = 'GET', body) {
  const response = await fetch(base + path, {
    method,
    headers: body === undefined ? {} : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(4000),
  });
  const data = await response.text();
  assert.equal(response.status, status, `${method} ${path}: ${data}`);
  return data ? JSON.parse(data) : undefined;
}

try {
  for (let i = 0; ; i++) {
    try {
      assert.deepEqual(await request('/health', 200), { status: 'ok' });
      break;
    } catch (error) {
      if (i === 39 || server.exitCode !== null) throw error;
      await delay(250);
    }
  }

  const created = await request('/users', 201, 'POST', { name: ' Alice ', email: email.toUpperCase() });
  id = created.id;
  assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  assert.deepEqual(created, { id, name: 'Alice', email });
  assert.deepEqual(await request(`/users/${id}`, 200), created);
  assert.ok((await request('/users', 200)).some(user => user.id === id));
  await request('/users', 409, 'POST', { name: 'Bis', email });
  await request('/users', 400, 'POST', { name: 'Bob', email: 'invalide' });
  await request('/users/invalid', 400);
  await request(`/users/${id}`, 400, 'PATCH', {});
  assert.deepEqual(await request(`/users/${id}`, 200, 'PATCH', { name: 'Bob' }), { id, name: 'Bob', email });
  await request(`/users/${id}`, 204, 'DELETE');
  await request(`/users/${id}`, 404);
  await request(`/users/${id}`, 404, 'DELETE');
  id = undefined;
  console.log('Intégration réussie : health, CRUD, validation, conflit et 404.');
} finally {
  try {
    if (id !== undefined) await fetch(`${base}/users/${id}`, { method: 'DELETE', signal: AbortSignal.timeout(2000) }).catch(() => {});
  } finally {
    server.kill('SIGTERM');
    await closed;
  }
}
