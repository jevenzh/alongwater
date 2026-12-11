// Exercise the actual service worker with a simulated CacheStorage and network.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

(async () => {
  const origin = "https://example.test";
  const entries = new Map([
    [origin + "/ai-coach.js?v=1", "unsafe-v1"],
    [origin + "/ai-coach.js?v=2", "fixed-v2"],
    [origin + "/outing.js?v=1", "offline-outing"]
  ]);
  const listeners = {};
  let online = false;
  const key = req => new URL(typeof req === "string" ? req : req.url, origin + "/").href;
  const match = async (req, options = {}) => {
    const target = key(req);
    for (const [url, body] of entries) {
      if (options.ignoreSearch ? url.split("?")[0] === target.split("?")[0] : url === target) {
        return new Response(body);
      }
    }
    return undefined;
  };
  const cache = {
    addAll: async requests => { for (const req of requests) await cache.add(req); },
    add: async req => { const res = await fetchMock(req); entries.set(key(req), await res.text()); },
    put: async (req, res) => entries.set(key(req), await res.text()),
    match
  };
  const caches = { match, open: async () => cache, keys: async () => ["alongwater-live-v3", "unrelated"], delete: async name => { throw Error("unexpected cache deletion: " + name); } };
  const fetchMock = async req => {
    if (!online) throw Error("offline");
    return new Response(key(req).includes("ai-coach.js") ? "downloaded-v2" : "downloaded-shell");
  };
  const self = { location: { origin }, clients: { claim: async () => {} }, skipWaiting: async () => {}, addEventListener: (name, cb) => { listeners[name] = cb; } };
  vm.runInNewContext(fs.readFileSync(require.resolve("../sw.js"), "utf8"), { self, caches, fetch: fetchMock, URL, Promise, Response });
  const request = async path => {
    let result;
    listeners.fetch({ request: { method: "GET", url: origin + path }, respondWith: promise => { result = promise; } });
    return result;
  };
  assert.equal(await (await request("/ai-coach.js?v=2")).text(), "fixed-v2", "offline v2 must never resolve to cached v1");
  assert.ok(!(await request("/ai-coach.js?v=1"))?.ok, "old shell must not load unsafe v1");
  assert.ok(!(await request("/ai-coach.js"))?.ok, "unversioned coach must fail closed");
  assert.ok(!(await request("/ai-coach.js?v=3"))?.ok, "unknown coach version must fail closed");
  entries.delete(origin + "/ai-coach.js?v=2");
  assert.ok(!(await request("/ai-coach.js?v=2"))?.ok, "missing v2 must fail closed");
  assert.equal(await (await request("/outing.js?v=2")).text(), "offline-outing", "other assets retain existing offline fallback");
  online = true;
  assert.ok(!(await request("/ai-coach.js?v=1"))?.ok, "old shell is blocked online too");
  let install;
  listeners.install({ waitUntil: promise => { install = promise; } });
  await install;
  assert.equal(entries.get(origin + "/ai-coach.js?v=2"), "downloaded-v2", "upgrade warms the exact fixed version");
  let activation;
  listeners.activate({ waitUntil: promise => { activation = promise; } });
  await activation;
  online = false;
  listeners.install({ waitUntil: promise => { install = promise; } });
  await assert.rejects(install, /offline/, "worker upgrade must not activate without fetching the fixed coach");
  console.log("Service worker exact coach version, fail-closed, upgrade and other offline assets passed.");
})().catch(error => { console.error(error); process.exitCode = 1; });
