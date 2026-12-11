// Upgrade the pinned pre-guard worker, then reopen the lesson offline.
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

(async () => {
  const root = path.resolve(__dirname, "..");
  const oldFiles = Object.fromEntries(["sw.js", "index.html", "ai-coach.js"].map(file =>
    [file, execFileSync("git", ["show", "06170309d8a80183b75f8cee78d7493dbcea693d:" + file], { cwd: root })]));
  let upgraded = false;
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, "http://localhost").pathname;
    const file = pathname === "/" ? "index.html" : pathname.slice(1);
    const full = path.resolve(root, file);
    if (!full.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    const body = !upgraded && oldFiles[file] || (fs.existsSync(full) && fs.statSync(full).isFile() ? fs.readFileSync(full) : null);
    if (!body) { res.writeHead(404).end(); return; }
    const type = file.endsWith(".js") ? "text/javascript" : file.endsWith(".html") ? "text/html" : file.endsWith(".css") ? "text/css" : "application/octet-stream";
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" }).end(body);
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  let browser;
  try {
    browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
    const context = await browser.newContext();
    let page = await context.newPage();
    const base = `http://127.0.0.1:${server.address().port}/`;
    await page.goto(base + "#outing/bank");
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    const decision = "步道有人经过，我照样朝上游窄弯抛；下游落区没查清，不用等。";
    await page.locator('[name="decision"]').fill(decision);
    await page.locator('[name="reason"]').fill("落区边界未查清。");
    await page.locator('[name="revise"]').fill("行人离开后重新检查。");
    await page.locator(".coach-run").click();
    const expected = await page.locator(".coach-reply").innerText();
    assert.match(expected, /先停止抛投/, "baseline offline rule is already safe");
    assert.equal(await page.locator("[data-ai-cfg]").count(), 1, "baseline still exposes AI settings");
    assert.ok(await page.evaluate(async () => !!(await caches.match("./ai-coach.js?v=2"))));
    await page.evaluate(async () => (await caches.open("unrelated-test-cache")).put("./other-test", new Response("preserved")));

    upgraded = true;
    await page.evaluate(async () => {
      const changed = new Promise((resolve, reject) => {
        navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true });
        setTimeout(() => reject(Error("worker upgrade timed out")), 15000);
      });
      await (await navigator.serviceWorker.ready).update();
      await changed;
    });
    assert.ok(await page.evaluate(async () => !!(await caches.match("./ai-coach.js?v=2"))), "old cache remains but cannot be served");
    assert.ok(await page.evaluate(async () => !!(await caches.match("./ai-coach.js?v=3"))), "upgrade cached fixed coach");
    assert.equal(await page.evaluate(async () => (await (await caches.open("unrelated-test-cache")).match("./other-test")).text()), "preserved");
    await context.setOffline(true);
    const coach = await page.evaluate(async () => {
      const fixed = await (await fetch("./ai-coach.js?v=3")).text();
      const oldRejected = await fetch("./ai-coach.js?v=2").then(() => false, () => true);
      return { fixed, oldRejected };
    });
    assert.match(coach.fixed, /先停止抛投/);
    assert.match(coach.fixed, /safetyReview \|\| !isLiveEnabled/);
    assert.doesNotMatch(coach.fixed, /你已经把步道人流或下游落区核查纳入决定/);
    assert.equal(coach.oldRejected, true);
    await page.close();
    page = await context.newPage();
    await page.goto(base + "#outing/bank");
    assert.equal(await page.locator('[name="decision"]').inputValue(), decision);
    await page.evaluate(() => localStorage.setItem("alongwater-ai-config-v1", JSON.stringify({
      provider: "openai", apiKey: "test-only", model: "test", baseUrl: "https://example.invalid/v1"
    })));
    await page.evaluate(() => {
      const fetch = window.fetch;
      window.providerAttempts = 0;
      window.fetch = (...args) => {
        if (new URL(args[0], location.href).origin !== location.origin) {
          window.providerAttempts++;
          return Promise.reject(Error("Provider request blocked by test"));
        }
        return fetch(...args);
      };
    });
    assert.equal(await page.locator(".coach-mode-pill").innerText(), "安全规则复核");
    assert.equal(await page.locator("[data-ai-cfg]").count(), 0);
    await page.locator(".coach-run").click();
    const feedback = await page.locator(".coach-reply").innerText();
    assert.equal(feedback, expected);
    assert.doesNotMatch(feedback, /✓|安全优先|观察扎实/);
    await page.locator('[name="decision"]').fill("先停抛等待行人离开，检查净空和落区，不清楚就收竿。");
    await page.locator(".coach-run").click();
    assert.equal(await page.locator(".coach-reply").innerText(), feedback);
    assert.equal(await page.evaluate(() => window.providerAttempts), 0, "configured lesson six must not attempt a provider after offline upgrade");
    console.log("Real browser pinned worker upgrade, offline reopen, configured safety review, cached versions and local notes passed.");
    await context.close();
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
