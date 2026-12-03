import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

function createWorker({ fetchImpl = async request => new Response(`network:${request.url}`) } = {}) {
  const listeners = new Map();
  const stores = new Map();
  const deleted = [];
  let skipWaitingCalls = 0;
  let claimCalls = 0;

  const keyOf = request => {
    if (typeof request === 'string') return request;
    const url = new URL(request.url);
    return `${url.pathname}${url.search}`;
  };

  const caches = {
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name);
      return {
        async addAll(paths) {
          for (const path of paths) store.set(keyOf(path), new Response(`precache:${path}`));
        },
        async match(request) { return store.get(keyOf(request)); },
        async put(request, response) { store.set(keyOf(request), response); },
      };
    },
    async keys() { return [...stores.keys()]; },
    async delete(name) { deleted.push(name); return stores.delete(name); },
  };

  const self = {
    location: { origin: 'https://wordquest.example' },
    clients: { async claim() { claimCalls += 1; } },
    async skipWaiting() { skipWaitingCalls += 1; },
    addEventListener(type, callback) { listeners.set(type, callback); },
  };

  vm.runInNewContext(source, {
    self,
    caches,
    URL,
    Response,
    fetch: fetchImpl,
    Promise,
  });

  return {
    listeners, stores, deleted,
    get skipWaitingCalls() { return skipWaitingCalls; },
    get claimCalls() { return claimCalls; },
  };
}

async function dispatchLifecycle(worker, type) {
  let pending;
  worker.listeners.get(type)({ waitUntil(promise) { pending = promise; } });
  await pending;
}

test('service worker install precaches the app shell and activates', async () => {
  const worker = createWorker();
  await dispatchLifecycle(worker, 'install');
  assert.equal(worker.skipWaitingCalls, 1);
  const cache = worker.stores.get('wordquest-v2');
  assert.ok(cache.has('/index.html'));
  assert.ok(cache.has('/casco1000-vocabulary-4.pdf'));
  assert.ok(cache.has('/icon-192.png'));
  assert.ok(cache.has('/icon-512.png'));
});

test('activation deletes only old WordQuest caches and claims clients', async () => {
  const worker = createWorker();
  worker.stores.set('wordquest-v1', new Map());
  worker.stores.set('another-app-cache', new Map());
  worker.stores.set('wordquest-v2', new Map());
  await dispatchLifecycle(worker, 'activate');
  assert.deepEqual(worker.deleted, ['wordquest-v1']);
  assert.ok(worker.stores.has('another-app-cache'));
  assert.equal(worker.claimCalls, 1);
});

test('offline navigation falls back to the cached app shell', async () => {
  const worker = createWorker({ fetchImpl: async () => { throw new Error('offline'); } });
  await dispatchLifecycle(worker, 'install');
  let responsePromise;
  worker.listeners.get('fetch')({
    request: { method: 'GET', mode: 'navigate', url: 'https://wordquest.example/practice' },
    respondWith(promise) { responsePromise = promise; },
  });
  const response = await responsePromise;
  assert.match(await response.text(), /precache:\/index.html/);
});

test('cross-origin requests are left to the browser and not intercepted', () => {
  const worker = createWorker();
  let intercepted = false;
  worker.listeners.get('fetch')({
    request: { method: 'GET', mode: 'cors', url: 'https://fonts.googleapis.com/css' },
    respondWith() { intercepted = true; },
  });
  assert.equal(intercepted, false);
});

test('non-GET requests are not intercepted', () => {
  const worker = createWorker();
  let intercepted = false;
  worker.listeners.get('fetch')({
    request: { method: 'POST', mode: 'cors', url: 'https://wordquest.example/api' },
    respondWith() { intercepted = true; },
  });
  assert.equal(intercepted, false);
});
