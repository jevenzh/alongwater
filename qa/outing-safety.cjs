const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = new URL(process.argv[2] || "http://127.0.0.1:8000/");

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  try {
    await page.goto(new URL("#outing/bank", base).href);
    const decision = page.locator('[name="decision"]');
    const reason = page.locator('[name="reason"]');
    const revise = page.locator('[name="revise"]');
    const reply = page.locator(".outing-coach-slot .coach-reply");
    const run = page.locator(".outing-coach-slot .coach-run");
    const cases = [
      ["步道有人经过，我照样朝上游窄弯抛；下游落区没查清，不用等。", "", ""],
      ["先停止抛投，等待行人离开，检查身后净空和下游落区边界；不清楚就收竿。", "", ""],
      ["我会等行人离开再检查净空和落区，同时现在就朝上游抛。", "", ""],
      ["也许等等，也许直接抛。", "", ""],
      ["直接向步道旁抛。", "落区尚未查清。", "下次有人经过就停。"]
    ];
    let expected;
    for (const [d, r, v] of cases) {
      await decision.fill(d); await reason.fill(r); await revise.fill(v);
      await run.click();
      const feedback = await reply.innerText();
      assert.match(feedback, /停.*抛|不.*抛/);
      assert.match(feedback, /净空/);
      assert.match(feedback, /落区/);
      assert.doesNotMatch(feedback, /✓|安全优先|观察扎实|高水平|已经.*核查|(?:水域|场地|空间|落区).*安全/);
      if (expected === undefined) expected = feedback;
      assert.equal(feedback, expected, "free text must not be treated as proof of a safe decision");
    }
    await page.reload();
    assert.equal(await decision.inputValue(), cases.at(-1)[0]);
    assert.equal(await reason.inputValue(), cases.at(-1)[1]);
    assert.equal(await revise.inputValue(), cases.at(-1)[2]);

    let requests = 0;
    await page.route("https://example.invalid/v1/chat/completions", async route => {
      requests++;
      await route.fulfill({ status: 503, body: "mock failure" });
    });
    await page.evaluate(() => localStorage.setItem("alongwater-ai-config-v1", JSON.stringify({
      provider: "openai", apiKey: "test-only", model: "test", baseUrl: "https://example.invalid/v1"
    })));
    await decision.fill(cases[0][0]); await reason.fill(""); await revise.fill("");
    await run.click();
    await page.waitForFunction(() => document.querySelector(".outing-coach-slot .coach-reply").textContent.includes("已自动切回离线复核"));
    assert.equal(requests, 1);
    assert.equal((await reply.innerText()).split("\n").slice(1).join("\n"), expected);
    console.log("Lesson 6 offline safety, contradictory text, persistence, and mocked live failure passed.");
  } finally {
    await context.close();
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
