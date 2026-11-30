// Run against a served release with the same Playwright setup as qa/pilot.cjs.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = new URL(process.argv[2] || "http://localhost:8000/");

async function run() {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(new URL("#outline", base).href);
    const openAtlas = page.locator("#library");
    const atlas = page.locator("#book");
    await openAtlas.click();
    const volumeNumbers = await atlas.locator(".atlas-volume").evaluateAll(items => items.map(item => Number(item.dataset.volume)));
    assert.deepEqual(volumeNumbers, [...new Set(volumeNumbers)].sort((a, b) => a - b));
    assert.ok(volumeNumbers.length >= 10);
    assert.equal(await atlas.locator(".atlas-volume[open]").count(), 0);
    const shownRoutes = await atlas.locator(".atlas-lesson").evaluateAll(items => items.map(item => item.dataset.href));
    const courses = await page.evaluate(() => [
      ...Object.keys(pilotLessons).map(id => "#pilot/" + id),
      ...Object.keys(academyBooks).map(id => "#academy/" + id),
      ...order.map(id => "#" + id),
    ]);
    for (const route of courses) assert.ok(shownRoutes.includes(route), route);
    const volume = atlas.locator('.atlas-volume[data-volume="7"]');
    await volume.locator(":scope > summary").press("Enter");
    const swivel = volume.locator('.atlas-lesson[data-href="#academy/knot-swivel-snap"]');
    await swivel.locator(":scope > summary").press("Enter");
    const card = swivel.locator(".atlas-card").first();
    await card.locator("summary").click();
    await card.locator("p").first().waitFor();
    assert.ok((await card.innerText()).length > 20);
    await swivel.locator('a[href="#academy/knot-swivel-snap"]').first().click();
    await atlas.waitFor({ state: "hidden" });
    await page.locator('.pilot-route [aria-current][href="#academy/knot-swivel-snap"]').waitFor();
    await openAtlas.click();
    assert.equal(await atlas.locator(".atlas-lesson[open]").getAttribute("data-href"), "#academy/knot-swivel-snap");
    assert.ok(await atlas.evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.keyboard.press("Escape");
    assert.ok(await openAtlas.evaluate(el => el === document.activeElement));

    for (let id = 0; id <= 12; id++) {
      await page.goto(new URL("#" + id, base).href);
      await page.locator('#chapters a[aria-current][href="#' + id + '"]').waitFor();
      const note = page.locator("#legacy-principle");
      assert.ok((await note.innerText()).trim());
      if (id === 3) {
        const original = await note.innerText();
        await page.getByRole("button", { name: "滑铅", exact: true }).click();
        assert.notEqual(await note.innerText(), original);
      } else {
        const controls = await page.locator("#tools button").all();
        const texts = new Set();
        for (const button of controls) {
          await button.click();
          texts.add(await note.innerText());
        }
        assert.equal(texts.size, controls.length);
      }
    }
    await page.goto(new URL("#2", base).href);
    await page.locator("#refs button").click();
    await atlas.locator('.atlas-card[data-key="legacy-3"][open]').waitFor();
    await page.keyboard.press("Escape");

    await openAtlas.click();
    await atlas.getByRole("searchbox").fill("桂花鱼");
    await atlas.locator(".atlas-results button").first().click();
    assert.equal(await atlas.locator(".atlas-lesson[open]").getAttribute("data-href"), "#academy/species-mandarin");
    assert.match(await atlas.locator(".atlas-card[open]").innerText(), /Siniperca chuatsi/);
    await page.keyboard.press("Escape");

    await page.goto(new URL("#academy/contact-replay/step/1/view/2", base).href);
    await page.getByRole("slider", {name:"逐帧查看观察记录"}).fill("3");
    assert.match(await page.locator(".contact-stage svg").getAttribute("aria-label"), /波纹扩散/);
    await page.getByRole("button", {name:"重播记录"}).click();
    await page.getByRole("button", {name:"暂停", exact:true}).click();

    await page.goto(new URL("#field", base).href);
    await page.getByRole("button", {name:"全程没口"}).click();
    await page.getByRole("button", {name:"多竿都经过同一片明水"}).click();
    await page.getByRole("button", {name:"用这条线索写记录"}).click();
    await page.locator("textarea").first().fill("三次回收都经过同一片明水。");
    await page.getByRole("button", {name:"保存记录"}).click();
    await page.reload();
    await page.locator(".field-notebook details summary").first().click();
    assert.match(await page.locator(".field-notebook details[open]").innerText(), /三次回收都经过/);

    await page.goto(new URL("#3", base).href);
    await page.getByRole("link", {name:"学习转环"}).click();
    await page.locator('.pilot-route [aria-current][href="#academy/knot-swivel-snap"]').waitFor();
    assert.deepEqual(errors, []);
    console.log("Verified atlas order, chapter coverage, keyboard navigation, linked cards and 13 interactive legacy lessons.");
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
