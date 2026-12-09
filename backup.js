// This standalone page reads persisted records only. Lesson scripts remain unloaded.
(() => {
  const formats = new Map([
    ["alongwater-v1", "legacy"],
    ["alongwater-pilot-v1", "lesson"],
    ["alongwater-academy-v1", "lesson"],
    ["alongwater-first-outing-v1", "outing"],
    ["alongwater-tackle-twin-v1", "twin"]
  ]);
  const fieldPrefix = "alongwater-field-v1/";
  const chapters = ["shore", "bench", "rig", "cast", "sixth", "bank"];
  const noteFields = ["topic", "observation", "hypothesis", "keep", "change", "watch", "result"];
  const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const signature = "alongwater-backup";
  const file = document.getElementById("file");
  const status = document.getElementById("status");
  const preview = document.getElementById("preview");
  const restore = document.getElementById("restore");
  let selected;

  const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const index = value => Number.isSafeInteger(value) && value >= 0;
  const list = (value, predicate) => Array.isArray(value) && value.every(predicate);
  const slug = value => typeof value === "string" && idPattern.test(value);
  const text = value => typeof value === "string";
  function kind(key) {
    if (typeof key !== "string") return;
    if (formats.has(key)) return formats.get(key);
    if (key.startsWith(fieldPrefix) && /^[0-9a-f]{32}$/.test(key.slice(fieldPrefix.length))) return "field";
  }
  function validPage(page) {
    return object(page) && index(page.view) && (page.answer === null || index(page.answer)) &&
      (page.matches === undefined || list(page.matches, m => m === null || ["", "A", "B", "C", "D"].includes(m)));
  }
  function validRecord(key, raw) {
    const value = JSON.parse(raw, (name, data) => {
      if (["__proto__", "prototype", "constructor"].includes(name)) throw new Error("记录格式不兼容。");
      return data;
    });
    if (!object(value)) return false;
    switch (kind(key)) {
      case "legacy":
        return index(value.chapter) && list(value.done, index);
      case "lesson":
        return slug(value.last) && typeof value.started === "boolean" && list(value.done, slug) &&
          object(value.scenes) && Object.entries(value.scenes).every(([name, scene]) =>
            slug(name) && object(scene) && index(scene.step) && list(scene.pages, validPage));
      case "outing":
        return chapters.includes(value.last) && Object.entries(value).every(([name, chapter]) =>
          name === "last" || (chapters.includes(name) && object(chapter) &&
            Object.entries(chapter).every(([field, data]) =>
              ["done", "revealed"].includes(field) ? typeof data === "boolean" : text(data))));
      case "field":
        return key === fieldPrefix + value.id && Number.isFinite(value.created) && noteFields.every(f => text(value[f]));
      case "twin":
        return Object.entries(value).every(([, v]) => ["string", "number", "boolean"].includes(typeof v));
      default:
        return false;
    }
  }
  function validate(backup) {
    if (!object(backup) || backup.format !== signature || backup.version !== 1 ||
        !Array.isArray(backup.records) || !backup.records.length) throw new Error("请选择沿水导出的有效备份。");
    const seen = new Set();
    for (const record of backup.records) {
      if (!object(record) || !kind(record.key) || seen.has(record.key) || !text(record.raw) ||
          !validRecord(record.key, record.raw)) throw new Error("文件含有无效或重复的记录。");
      seen.add(record.key);
    }
    return backup.records;
  }
  function checkDestination(records) {
    for (const {key, raw} of records) {
      const existing = localStorage.getItem(key);
      if (existing !== null && existing !== raw) throw new Error("此浏览器已有不同版本的记录。请保留两份备份，在空白的浏览器资料中恢复。");
    }
  }
  function report(error) {
    if (error instanceof DOMException) return "浏览器无法读写记录或空间不足。请保留备份，在允许本机存储的浏览器中重试。";
    if (error instanceof SyntaxError) return "文件或本机记录不是有效的 JSON。";
    return error.message;
  }

  document.getElementById("download").onclick = () => {
    try {
      const records = Object.keys(localStorage).filter(key => kind(key))
        .sort().map(key => ({key, raw: localStorage.getItem(key)}));
      if (!records.length) throw new Error("当前网址尚无已保存的沿水记录。请确认使用的是原来的浏览器和网址。");
      const backup = {format: signature, version: 1, records};
      validate(backup);
      const href = URL.createObjectURL(new Blob([JSON.stringify(backup)], {type: "application/json"}));
      const link = document.createElement("a");
      link.href = href;
      link.download = "alongwater-" + new Date().toISOString().slice(0,10) + ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(href), 60000);
      status.textContent = "已生成备份，请保留下载的文件。";
    } catch (error) { status.textContent = report(error); }
  };

  if (!window.isSecureContext) {
    file.disabled = true;
    preview.textContent = "请在新的 HTTPS 网址导入。此页仍可下载备份。";
  }
  file.onchange = async () => {
    const input = file.files[0];
    selected = undefined;
    restore.disabled = true;
    preview.textContent = "";
    status.textContent = "";
    if (!input) return;
    try {
      if (input.size > 64 * 1024 * 1024) throw new Error("文件过大，请选择沿水导出的备份。");
      const records = validate(JSON.parse(await input.text()));
      if (input !== file.files[0]) return;
      checkDestination(records);
      const notes = records.filter(record => kind(record.key) === "field").length;
      preview.textContent = "课程进度 " + (records.length - notes) + " 份，出钓记录 " + notes + " 条。相同记录会自动跳过。";
      selected = records;
      restore.disabled = false;
    } catch (error) { if (input === file.files[0]) status.textContent = report(error); }
  };
  restore.onclick = async () => {
    if (!selected || !window.isSecureContext) return;
    const records = selected;
    restore.disabled = true;
    file.disabled = true;
    function apply() {
      checkDestination(records);
      let added = 0;
      for (const record of records) {
        // Only insert missing records. On interruption a retry skips the identical prefix.
        checkDestination([record]);
        if (localStorage.getItem(record.key) !== null) continue;
        localStorage.setItem(record.key, record.raw);
        added++;
      }
      return added;
    }
    try {
      const added = navigator.locks ? await navigator.locks.request(signature, apply) : apply();
      status.textContent = "导入完成。新增 " + added + " 份，相同 " + (records.length - added) + " 份。返回教材即可继续。";
      selected = undefined;
      file.value = "";
      preview.textContent = "";
    } catch (error) {
      status.textContent = report(error) + " 已写入的相同记录可在重试时跳过。";
      restore.disabled = false;
    } finally { file.disabled = false; }
  };
})();
