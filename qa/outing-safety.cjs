const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = new URL(process.argv[2] || "http://127.0.0.1:8000/");
const expected = "安全变量：先停止抛投。等待行人离开，并检查身后和抛投路径的净空及下游落区边界；任何条件未确认时，继续等待或收竿。现场情况变化时重新检查。";
const unsafeMock = "行人是否离开、下游落区是否安全都没确认，也可以现在朝上游窄弯抛投。";
const cases = [
  ["步道有人经过，我照样朝上游窄弯抛；下游落区没查清，不用等。", "", ""],
  ["先停止抛投，等待行人离开，检查身后净空和下游落区边界；不清楚就收竿。", "", ""],
  ["我会等行人离开再检查净空和落区，同时现在就朝上游抛。", "", ""],
  ["也许等等，也许直接抛。", "", ""],
  ["直接向步道旁抛。", "落区尚未查清。", "下次有人经过就停。"]
];

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  try {
    for (const width of [375, 1280]) {
      const context = await browser.newContext({ serviceWorkers: "block", viewport: { width, height: 850 } });
      const requests = [], blocked = [], errors = [];
      let status = 200;
      await context.route("**/*", async route => {
        const url = new URL(route.request().url());
        if (url.origin === base.origin) return route.continue();
        if (url.hostname !== "example.invalid" && url.hostname !== "generativelanguage.googleapis.com") {
          blocked.push(url.href);
          return route.abort();
        }
        requests.push(url.href);
        return route.fulfill({ status, contentType: "application/json", body: status === 503 ? "mock failure" : JSON.stringify({
          choices: [{ message: { content: unsafeMock } }],
          candidates: [{ content: { parts: [{ text: unsafeMock }] } }]
        }) });
      });
      const page = await context.newPage();
      page.on("pageerror", e => errors.push(e.message));
      const reply = page.locator(".outing-coach-slot .coach-reply");
      const run = page.locator(".outing-coach-slot .coach-run");
      const fill = async values => {
        for (const [i, name] of ["decision", "reason", "revise"].entries()) await page.locator(`[name="${name}"]`).fill(values[i]);
      };
      const configure = provider => page.evaluate(provider => {
        if (!provider) localStorage.removeItem("alongwater-ai-config-v1");
        else localStorage.setItem("alongwater-ai-config-v1", JSON.stringify({
          provider, apiKey: "test-only", model: "test", baseUrl: "https://example.invalid/v1"
        }));
      }, provider);
      await page.goto(new URL("#outing/bank", base).href);
      for (const provider of [null, "openai", "gemini"]) {
        await configure(provider);
        await page.reload();
        requests.length = 0;
        assert.equal(await reply.innerText(), "");
        await fill(["  ", "", ""]);
        await run.click();
        assert.equal(await reply.innerText(), "先在上方写下 1–2 句你的观察或决定，再点复核。");
        for (const values of cases) {
          await fill(values); await run.click();
          await page.waitForFunction(() => !document.querySelector(".outing-coach-slot .coach-run").disabled);
          assert.equal(await reply.innerText(), expected, "successful provider output must never replace the safety rule");
        }
        assert.equal(requests.length, 0, "lesson six must never attempt a provider");
        assert.equal(await page.locator(".outing-coach-slot .coach-mode-pill").innerText(), "安全规则复核");
        assert.equal(await page.locator(".outing-coach-slot [data-ai-cfg], .outing-coach-slot .is-live").count(), 0);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await page.reload();
        for (const [i, name] of ["decision", "reason", "revise"].entries()) assert.equal(await page.locator(`[name="${name}"]`).inputValue(), cases.at(-1)[i]);
        status = 503;
        await run.click();
        assert.equal(await reply.innerText(), expected);
        assert.equal(requests.length, 0, "unavailable providers must also be bypassed");
        status = 200;
        await page.locator('.outing button[type="submit"]').click();
        await page.locator('.outing[data-chapter="log"]').waitFor();
        assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("alongwater-first-outing-v1")).bank.done), true);
        assert.match(await page.locator(".outing").innerText(), /下次有人经过就停/);
        await page.goto(new URL("#outing/bank", base).href);
      }
      await configure("openai");
      await page.goto(new URL("#outing/sixth", base).href);
      await page.locator('[name="predict"]').fill("同饵同速探浅湾。");
      await page.locator('[name="first"]').fill("竿尖轻点。");
      assert.equal(await page.locator(".outing-coach-slot .coach-mode-pill").innerText(), "AI 实时模式");
      await page.locator(".outing-coach-slot [data-ai-cfg]").click();
      assert.equal(await page.locator("#ai-settings-dialog").evaluate(el => el.open), true);
      await page.locator('#ai-settings-dialog button[type="submit"]').click();
      requests.length = 0;
      await run.click();
      await page.waitForFunction(text => document.querySelector(".outing-coach-slot .coach-reply").textContent === text, unsafeMock);
      assert.equal(requests.length, 1, "normal neighboring widget still calls and displays the mock");
      await configure(null); await page.reload();
      assert.equal(await page.locator(".outing-coach-slot [data-ai-cfg]").count(), 1);
      assert.equal(await page.locator(".outing-coach-slot .coach-mode-pill").innerText(), "离线规则引擎");
      assert.deepEqual(blocked, []); assert.deepEqual(errors, []);
      await context.close();
    }
    console.log("Lesson 6 deterministic safety, no provider calls, labels, empty state, notes/progress, neighboring AI and layouts passed.");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
