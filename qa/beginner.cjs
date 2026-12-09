const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = new URL(process.argv[2] || "http://localhost:8000/");

async function verify(browser, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 500 });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const heading = () => page.locator("h1:focus").waitFor();
  try {
    await page.goto(new URL("#start", base).href);
    await page.waitForURL("**/#outing/shore");
    await heading();
    await page.goto(base.href);
    const start = page.locator(".outline-intro a.start");
    await start.focus();
    await start.press("Enter");
    await page.waitForURL("**/#outing/shore");
    await heading();
    await page.evaluate(() => document.fonts.ready);
    const play = page.getByRole("button", { name: "播放", exact: true });
    for (const element of [play, page.locator(".shore-map")]) {
      const r = await element.boundingBox();
      assert.ok(r && r.y >= 0 && r.y + r.height <= height, JSON.stringify(r));
    }
    await page.keyboard.press("Tab");
    assert.ok(await play.evaluate(el => el === document.activeElement));
    await play.press("Space");
    await page.getByRole("button", { name: "暂停", exact: true }).waitFor();
    await page.locator('[name="observation"]').fill("只看过明水。");
    await page.locator('[name="covered"]').selectOption("草缘");
    await page.locator('[name="untried"]').selectOption("近岸浅湾");
    await page.locator(".outing button[type=submit]").click();
    assert.match(await page.locator('.outing [role=status]').innerText(), /重叠/);
    await page.locator('[name="covered"]').selectOption("明水中央");
    assert.match(await page.locator('.outing [role=status]').innerText(), /不能断定/);
    await page.reload();
    await heading();
    assert.equal(await page.locator('[name="observation"]').inputValue(), "只看过明水。");
    await page.locator(".outing button[type=submit]").click();
    await page.waitForURL("**/#outing/bench");
    await heading();
    await page.goto(new URL("#pilot/shore", base).href);
    await page.waitForURL("**/#pilot/shore");
    await heading();
    await page.goto(new URL("#start", base).href);
    await page.waitForURL("**/#outing/bench");
    await heading();
    await page.goto(base.href);
    await start.click();
    await page.waitForURL("**/#outing/bench");
    await page.locator("#library").click();
    for (const query of ["Wacky", "Wacky钓组", "Wacky 钓组"]) {
      await page.getByRole("searchbox").fill(query);
      const results = await page.locator(".atlas-results li").allTextContents();
      assert.ok(results.slice(0,3).some(text => text.includes("Wacky")), query);
      console.log(width, query, results.length);
    }
    await page.locator(".atlas-results button").first().click();
    await page.locator('.atlas-lesson[open] > a.lesson-link').click();
    await page.waitForURL("**/#academy/rig-wacky-neko-ned");
    await heading();
    await page.goto(new URL("#6", base).href);
    await heading();
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  try {
    await verify(browser, 390, 664);
    await verify(browser, 1440, 900);
    console.log("Textbook entry, #start bookmarks, casting route, resume, observation, focus, viewport and mixed-script search passed.");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
