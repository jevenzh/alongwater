// Run against a served copy: node qa/shore-animation.cjs http://localhost:8000/
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const base = new URL(process.argv[2] || "http://localhost:8000/");

async function verify(page) {
  await page.clock.install();
  await page.goto(new URL("#outline", base).href);
  await page.locator('#outline a[href="#academy"]').click();
    await page.locator(".directory-group summary").filter({hasText:"配套练习"}).click();
    await page.locator('#outline a[href="#pilot/shore"]').click();
  const stage = page.locator(".shore-stage");
  const scrub = stage.getByRole("slider", { name: "演示进度" });
  await scrub.waitFor();
  const transport = stage.getByRole("group", { name: "教学动画控制" });
  const play = transport.getByRole("button", { name: "播放", exact: true });
  const pause = transport.getByRole("button", { name: "暂停", exact: true });
  const replay = transport.getByRole("button", { name: "重播", exact: true });
  const seek = async (seconds) => scrub.fill(String(seconds));
  const time = async () => Number(await scrub.inputValue());
  const mapBait = stage.locator(".shore-dynamic .shore-lure");
  const sideBait = stage.locator(".shore-profile .shore-lure");
  const position = (bait) => bait.getAttribute("transform");

  assert.equal(await time(), 0, "The lesson starts paused");
  await play.click();
  await page.clock.runFor(700);
  await pause.click();
  const pausedTime = await time();
  const pausedFrame = await position(sideBait);
  assert.ok(pausedTime > 0);
  await page.clock.runFor(500);
  assert.equal(await time(), pausedTime);
  assert.equal(await position(sideBait), pausedFrame);

  await stage.getByRole("button", { name: "落水", exact: true }).click();
  assert.match(await scrub.getAttribute("aria-valuetext"), /落水/);
  await seek(2.7);
  assert.match(await scrub.getAttribute("aria-valuetext"), /下沉/);
  const overhead = await position(mapBait);
  const depthBefore = Number((await position(sideBait)).match(/translate\([^ ]+ ([^ )]+)/)[1]);
  await stage.getByRole("button", { name: "下沉", exact: true }).click();
  const depthAfter = Number((await position(sideBait)).match(/translate\([^ ]+ ([^ )]+)/)[1]);
  assert.equal(await position(mapBait), overhead, "The bait still looks stationary from above");
  assert.ok(depthAfter > depthBefore, "The same frame reveals the bait sinking from the side");

  await stage.getByRole("button", { name: "收回", exact: true }).click();
  assert.match(await scrub.getAttribute("aria-valuetext"), /收回/);
  await scrub.press("ArrowRight");
  assert.ok(await time() > 4);
  await replay.click();
  assert.ok(await time() < 0.5);
  await page.clock.runFor(6600);
  assert.equal(await time(), 6.4);
  assert.ok(await play.isVisible());

  await page.getByRole("button", { name: "看五次空竿" }).click();
  await scrub.press("End");
  assert.match(await scrub.getAttribute("aria-valuetext"), /五竿几乎重叠/);
  await page.getByRole("button", { name: "试走新路线" }).click();
  assert.equal(await time(), 0);
  await scrub.press("End");
  assert.match(await scrub.getAttribute("aria-valuetext"), /新路线.*草缘/);
  await page.getByRole("button", { name: "换岸试一竿" }).click();
  await page.getByRole("button", { name: "比较远处" }).click();
  await scrub.press("End");
  assert.match(await scrub.getAttribute("aria-valuetext"), /更远.*依旧没有经过/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  await page.goto(new URL("#pilot/shore/step/1/view/2", base).href);
  await page.locator(".pilot-views").getByRole("button", { name: "看回收方向", pressed: true }).waitFor();
}

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  try {
    const errors = [];
    for (const viewport of [{ width: 1280, height: 900 }, { width: 375, height: 812 }]) {
      const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
      page.on("pageerror", (error) => errors.push(error.message));
      await verify(page);
      await page.close();
    }
    assert.deepEqual(errors, []);
    console.log("Shore timelines passed at desktop and mobile widths.");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
