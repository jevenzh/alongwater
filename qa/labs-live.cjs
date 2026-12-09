// Verifies interactive physics labs, Tackle Twin, Socratic coach, slang search, mirror knots, and mobile layout.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = new URL(process.argv[2] || "http://127.0.0.1:8765/");

async function verify(browser, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on("pageerror", e => errors.push("pageerror: " + e.message));
  page.on("response", r => {
    if (r.status() >= 400 && new URL(r.url()).origin === base.origin) errors.push("HTTP " + r.status() + " " + r.url());
  });
  try {
    // 1. Labs hub + all 6 labs load with zero overflow
    for (const slug of ["", "/cast", "/rod-reel", "/rigs", "/contact", "/tackle", "/vision"]) {
      await page.goto(new URL("#labs" + slug, base).href);
      await page.locator("h1").first().waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow on #labs${slug} at ${width}`);
    }

    // 2. Cast lab interaction
    await page.goto(new URL("#labs/cast", base).href);
    await page.locator('[data-lure="crank"]').click();
    await page.locator('[data-cast="rock"]').click();
    await page.locator('[data-act="twitch"]').click();
    assert.match(await page.locator("[data-note]").innerText(), /摇滚 Crank/);

    // 3. Rod & baitcaster lab interaction
    await page.goto(new URL("#labs/rod-reel", base).href);
    await page.locator("#rod-power").selectOption("UL");
    await page.locator("#rod-wt").fill("15");
    await page.locator("#rod-wt").dispatchEvent("input");
    assert.match(await page.locator("#rod-note").innerText(), /越界|超/);
    await page.locator("#bc-cast").click();
    assert.match(await page.locator("#bc-note").innerText(), /已出手/);

    // 4. Rig tank interaction (Ned buoyancy test)
    await page.goto(new URL("#labs/rigs", base).href);
    await page.locator('[data-rig="ned"]').click();
    await page.locator('[data-k="buoy"]').selectOption("sink");
    assert.match(await page.locator("[data-note]").innerText(), /横躺/);

    // 5. Contact challenge lifts curtain
    await page.goto(new URL("#labs/contact", base).href);
    assert.match(await page.locator('[data-st="curtain"]').innerText(), /已遮盖/);
    await page.locator('[data-a="wait"]').click();
    assert.match(await page.locator('[data-st="curtain"]').innerText(), /已掀开/);
    await page.locator('[data-a="next"]').click();
    assert.match(await page.locator('[data-st="idx"]').innerText(), /2 \/ 6/);

    // 6. Tackle workbench + Tackle Twin persistence
    await page.goto(new URL("#labs/tackle", base).href);
    await page.locator('[data-preset="2"]').click();
    assert.match(await page.locator("#tb-total").innerText(), /10 g/);
    await page.locator("#tb-save-twin").click();
    await page.goto(new URL("#outline", base).href);
    assert.match(await page.locator(".twin-banner").innerText(), /PE 1 号/);

    // 7. Vision lab + AI settings modal
    await page.goto(new URL("#labs/vision", base).href);
    await page.locator('[data-vmode="knot"]').click();
    assert.match(await page.locator("#vision-checklist").innerText(), /帕洛玛结/);
    await page.locator("#vision-open-cfg").click();
    await page.locator("#ai-settings-dialog[open]").waitFor();
    await page.keyboard.press("Escape");

    // 8. Socratic coach on #outing/bank catches missing safety variable
    await page.goto(new URL("#outing/bank", base).href);
    await page.locator('[name="decision"]').fill("直接抛向水面波纹，换大亮片加快速度猛收");
    await page.locator(".outing-coach-slot .coach-run").click();
    assert.match(await page.locator(".outing-coach-slot .coach-reply").innerText(), /安全变量/);

    // 9. Atlas slang & symptom search
    await page.locator("#library").click();
    for (const q of ["抛不出去", "炸线", "炒粉", "黑鱼", "打龟"]) {
      await page.getByRole("searchbox").fill(q);
      const count = await page.locator(".atlas-results li").count();
      assert.ok(count > 0, `Atlas slang query "${q}" should return results`);
    }
    await page.keyboard.press("Escape");

    // 10. Academy directory filter + Knot Lab mirror toggle + Legacy #4 above-fold sliders
    await page.goto(new URL("#academy", base).href);
    await page.locator("#academy-filter").fill("鳜鱼");
    await page.locator("#academy-filter").dispatchEvent("input");
    assert.ok(await page.locator('#outline a[href="#academy/species-mandarin"]').isVisible());

    await page.goto(new URL("#academy/knot-fg", base).href);
    const flip = page.locator(".klab-flip");
    await flip.click();
    assert.equal(await flip.getAttribute("aria-pressed"), "true");

    await page.goto(new URL("#4", base).href);
    assert.equal(await page.locator("#plate .legacy-sliders input[type=range]").count(), 2);

    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  try {
    await verify(browser, 375, 812);
    await verify(browser, 1280, 900);
    console.log("All 6 interactive labs, Tackle Twin, Socratic coach, slang atlas search, mirror knots, and responsive checks passed.");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
