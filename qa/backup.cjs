// Run against a local HTTP preview. A temporary HTTPS origin serves the same app.
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { createServer } = require("node:https");
const http = require("node:http");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { chromium } = require("playwright");

async function verify(browser, source, destination) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();
  const errors = [];
  const writes = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", r => { if (r.method() !== "GET") writes.push(r.method()); });
  const status = page.getByRole("status");
  const stored = () => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  const selectFile = data => page.locator("#file").setInputFiles({
    name: "dummy.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(data))
  });
  const importFile = async data => {
    await selectFile(data);
    await page.getByRole("button", { name: "确认导入" }).click();
    await status.filter({ hasText: "导入完成" }).waitFor();
  };
  try {
    await page.goto(new URL("backup.html", source).href);
    assert.equal(await page.evaluate(() => isSecureContext), false);
    assert.equal(await page.locator("#file").isDisabled(), true);
    await page.getByRole("button", { name: "下载沿水备份" }).click();
    await status.filter({ hasText: "尚无" }).waitFor();

    // Create real on-disk representations through the app in this disposable browser.
    for (const route of ["#1", "#pilot/bench", "#academy/rig-wacky-neko-ned", "#outing/shore"]) {
      await page.goto(new URL(route, source).href);
      await page.locator("h1:focus").waitFor();
    }
    await page.locator('[name="observation"]').fill("练习便条");
    await page.goto(new URL("#field",source).href);
    await page.locator(".field-options button").first().click();
    await page.locator(".field-cues button").first().click();
    await page.locator(".field-plan button").click();
    await page.locator("textarea").first().fill("练习笔记");
    await page.getByRole("button", { name: "保存记录" }).click();
    await page.evaluate(() => localStorage.setItem("unrelated", "exclude me"));
    await page.goto(new URL("#outline", source).href);
    await page.getByRole("link", { name: "备份与恢复" }).click();
    const original = await stored();
    const downloadEvent = page.waitForEvent("download");
    await page.getByRole("button", { name: "下载沿水备份" }).click();
    const download = await downloadEvent;
    const backup = JSON.parse(await fs.readFile(await download.path(), "utf8"));
    assert.equal(backup.records.length, 5);
    assert.equal(JSON.stringify(backup).includes("exclude me"), false);
    assert.deepEqual(await stored(), original);

    await page.goto(new URL("backup.html", destination).href);
    assert.equal(await page.evaluate(() => isSecureContext), true);
    await selectFile({ ...backup, records: [...backup.records, { key: "unrelated", raw: "{}" }] });
    await status.filter({ hasText: "无效" }).waitFor();
    assert.deepEqual(await stored(), {});
    const existing = backup.records.find(record => record.key === "alongwater-v1");
    await page.evaluate(key => localStorage.setItem(key, '{"chapter":2,"done":[2]}'), existing.key);
    await selectFile(backup);
    await status.filter({ hasText: "不同版本" }).waitFor();
    assert.equal(await page.locator("#restore").isDisabled(), true);
    assert.deepEqual(await stored(), { [existing.key]: '{"chapter":2,"done":[2]}' });
    await page.evaluate(key => localStorage.removeItem(key), existing.key);

    await selectFile(backup);
    await page.locator("#preview").filter({ hasText: "课程进度 4 份，出钓记录 1 条" }).waitFor();
    assert.deepEqual(await stored(), {});
    // Simulate a quota interruption after one successful insert, then retry.
    await page.evaluate(() => {
      const originalSet = Storage.prototype.setItem;
      let remaining = 1;
      Storage.prototype.setItem = function(key, value) {
        if (remaining-- === 0) {
          Storage.prototype.setItem = originalSet;
          throw new DOMException("full", "QuotaExceededError");
        }
        return originalSet.call(this, key, value);
      };
    });
    await page.locator("#restore").click();
    await status.filter({ hasText: "重试" }).waitFor();
    assert.equal(Object.keys(await stored()).length, 1);
    await page.locator("#restore").click();
    await status.filter({ hasText: "新增 4 份，相同 1 份" }).waitFor();
    await importFile(backup);
    assert.match(await status.innerText(), /新增 0 份，相同 5 份/);
    const expected = {...original};
    delete expected.unrelated;
    assert.deepEqual(await stored(), expected);

    await page.getByRole("link", { name: "← 教材首页" }).click();
    await page.locator(".start").click();
    assert.equal(await page.locator('[name="observation"]').inputValue(), "练习便条");
    await page.goto(new URL("#field", destination).href);
    await page.locator(".field-history summary").click();
    assert.equal(await page.locator(".field-history dd").first().innerText(), "练习笔记");
    assert.deepEqual(writes, []);
    assert.deepEqual(errors, []);
    console.log("HTTP to HTTPS: five records, exact restore, consent, conflicts, quota retry, unrelated-key exclusion and app recovery passed.");
  } finally { await context.close(); }
}

(async () => {
  const upstream = new URL(process.argv[2]);
  assert.ok(upstream.protocol === "http:" && upstream.hostname === "127.0.0.1", "Use a local HTTP preview at 127.0.0.1");
  const scratch = await fs.mkdtemp(path.join(os.tmpdir(), "alongwater-tls-"));
  let server, browser;
  try {
    const key = path.join(scratch, "key.pem"), cert = path.join(scratch, "cert.pem");
    execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1",
      "-subj", "/CN=localhost", "-keyout", key, "-out", cert], { stdio: "ignore" });
    server = createServer({key: await fs.readFile(key), cert: await fs.readFile(cert)}, (req,res) => {
      const url = new URL(upstream.origin);
      url.pathname = new URL(req.url, upstream).pathname;
      http.get(url, response => { res.writeHead(response.statusCode,response.headers); response.pipe(res); })
        .on("error", () => res.writeHead(502).end());
    });
    await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0,"127.0.0.1",resolve); });
    browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL,
      args: ["--no-proxy-server", "--host-resolver-rules=MAP alongwater.test 127.0.0.1"] });
    const source = new URL(upstream); source.hostname = "alongwater.test";
    const destination = new URL(upstream); destination.protocol = "https:"; destination.port = server.address().port;
    await verify(browser, source, destination);
  } finally {
    await browser?.close();
    if (server) await new Promise(resolve => server.close(resolve));
    await fs.rm(scratch, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
