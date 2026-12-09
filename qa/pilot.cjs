// Run against a served copy: node qa/pilot.cjs http://localhost:8000/
// Install Playwright locally or expose it via NODE_PATH. Set BROWSER_CHANNEL=chrome to use installed Chrome.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const base = new URL(process.argv[2] || "http://localhost:8000/");
function url(fragment) {
  const target = new URL(base);
  target.hash = fragment;
  return target.href;
}

async function run() {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  try {
    const p = await browser.newPage({ viewport: { width: 375, height: 812 } });
    const errors = [];
    p.on("pageerror", e => errors.push(e.message));
    p.on("response", res => {
      if (res.status() >= 400 && new URL(res.url()).origin === base.origin) errors.push(res.url());
    });
    const storageKey = "alongwater-v1";
    const old = { done: [0, 1, 3], chapter: 1 };
    await p.goto(url("outline"));
    await p.evaluate(([key, value]) => localStorage.setItem(key, JSON.stringify(value)), [storageKey, old]);
    await p.reload();
    await p.locator('#outline a[href="#academy"]').click();
    await p.locator(".directory-group summary").filter({hasText:"配套练习"}).click();
    await p.locator('#outline a[href="#pilot/shore"]').click();

    const scenes = [
      ["shore", ["还要观察它怎样下沉和回收", "同一段明水搜了几次，草边还值得观察", "保留原来的饵，让它经过草带外缘"]],
      ["bench", ["摇轮能把放出的线持续收回", null, "先核对钩和软虫的装配"]],
      ["rod", ["每一个导环的环内", "5 g", "这套 12 g 已超过 10 g 上限", "2 g 在这支竿的 1–8 g 内"]]
    ];
    for (const [slug, choices] of scenes) {
      await p.locator(`#pilot [aria-current="page"][href="#pilot/${slug}"]`).waitFor();
      const count = await p.locator(".pilot-steps button").count();
      assert.equal(count, choices.length);
      for (const [step, answer] of choices.entries()) {
        const board = p.locator(".pilot-board");
        const title = await board.locator("h2").textContent();
        const drawings = p.locator(".pilot-views button");
        const principles = new Set();
        for (const drawing of await drawings.all()) {
          await drawing.click();
          await board.locator("svg").first().waitFor();
          assert.ok((await board.locator("figcaption").innerText()).trim());
          const text = await board.locator(".figure-theory p").innerText();
          assert.ok(text.trim());
          principles.add(text);
        }
        assert.equal(principles.size, await drawings.count());
        const chosenView = await p.locator('.pilot-views [aria-pressed="true"]').innerText();
        const answers = p.locator(".pilot-answers");
        const feedback = p.locator(".pilot-feedback");
        if (!answer) {
          const selects = answers.locator("select");
          assert.equal(await selects.count(), 4);
          await selects.nth(0).selectOption("B");
          assert.match(await feedback.innerText(), /再|沿线/);
          for (const [i, letter] of ["A", "B", "C", "D"].entries()) await selects.nth(i).selectOption(letter);
          assert.match(await feedback.innerText(), /四件都/);
        } else {
          if (step === 0) {
            const wrong = answers.getByRole("button").first();
            const firstLabel = await wrong.innerText();
            const wrongButton = firstLabel === answer ? answers.getByRole("button").nth(1) : wrong;
            await wrongButton.click();
            assert.ok((await feedback.innerText()).length > 5);
          }
          await answers.getByRole("button", {name: answer, exact: true}).click();
        }
        if (step === 0) {
          await p.locator(".pilot-reading summary").click();
          const cardButton = p.locator(".pilot-cards button").first();
          await cardButton.click();await p.locator("#book .atlas-card[open]").waitFor();
          assert.equal(await p.locator("#book .atlas-card[open] > summary").innerText(), await cardButton.innerText());
          await p.keyboard.press("Escape");await p.locator("#book").waitFor({state: "hidden"});
          assert.equal(await cardButton.evaluate(el=>el === document.activeElement), true);
          await p.locator("#library").click();await p.locator("#book[open]").waitFor();
          assert.equal(await p.locator("#book .atlas-lesson[open]").getAttribute("data-href"), "#pilot/"+slug);
          await p.locator("#book form button").click();
          await p.reload();
          assert.equal(await board.locator("h2").innerText(), title);
          assert.equal(await p.locator('.pilot-views [aria-pressed="true"]').innerText(), chosenView);
          assert.equal(await answers.locator('[aria-pressed="true"]').innerText(), answer);
        }
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
        await p.locator(".pilot-turn .forward").click();
      }
    }
    await p.locator("#outline:visible").waitFor();
    assert.equal(await p.evaluate(()=>pilotState.done.length),3);
    assert.deepEqual(await p.evaluate(key => JSON.parse(localStorage.getItem(key)), storageKey), old);

    for (let id=0; id<=12; id++) {
      await p.goto(url(String(id)));
      await p.locator(`#chapters a[aria-current="page"][href="#${id}"]`).waitFor();
      if (id===1) await p.locator(".knot-stage canvas").waitFor();
      if (id===6 || id===8) await p.locator("#refs a[href^='#pilot/']").waitFor();
    }
    await p.goto(url("pilot/missing"));
    await p.locator("#outline:visible").waitFor();
    assert.deepEqual(errors, []);
    console.log("Pilot passed: three scenes, ten exercises, mobile layout, atlas, recovery, completion and 13 legacy routes.");
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode=1; });
