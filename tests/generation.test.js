import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { generate } from "../src/generate.js";
import { compileConfig } from "../src/lib/site.js";
import { demoRaw } from "./helpers.js";

function tempProject(t) {
  const dir = mkdtempSync(join(tmpdir(), "contactkit-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const configPath = join(dir, "config.json");
  writeFileSync(configPath, `${JSON.stringify(demoRaw(), null, 2)}\n`, "utf8");
  return { dir, configPath, out: join(dir, "site") };
}

test("generate пишет index.html, styles.css, favicon и vCard", (t) => {
  const { configPath, out } = tempProject(t);
  const result = generate(configPath, out);

  assert.equal(result.files.length, 4);
  assert.deepEqual(
    result.files.map((file) => file.path),
    ["favicon.svg", "forma.vcf", "index.html", "styles.css"],
  );
  for (const file of result.files) {
    assert.ok(existsSync(join(out, file.path)), `${file.path} не создан`);
    assert.ok(file.bytes > 0);
  }

  const html = readFileSync(join(out, "index.html"), "utf8");
  const css = readFileSync(join(out, "styles.css"), "utf8");
  const vcf = readFileSync(join(out, "forma.vcf"), "utf8");

  assert.match(html, /^<!doctype html>/);
  assert.match(html, /<html lang="ru">/);
  assert.match(html, /href="tel:\+74951203846"/);
  assert.match(html, /href="https:\/\/wa\.me\/79162401873"/);
  assert.match(html, /href="https:\/\/t\.me\/forma_workshop"/);
  assert.match(html, /href="https:\/\/vk\.com\/forma\.workshop"/);
  assert.match(html, /href="mailto:hello@forma\.example"/);
  assert.match(html, /yandex\.ru\/maps/);
  assert.match(html, /Часы приёма/);
  assert.match(html, /10:00–20:00/);
  assert.match(html, /Позвонить/);
  assert.match(html, /data-copy="\+7 495 120-38-46"/);
  assert.match(html, /download="forma\.vcf"/);
  assert.match(html, /href="styles\.css"/);
  assert.match(html, /<div class="sticky-call">/);

  assert.match(css, /@media \(max-width: 760px\)/);
  assert.match(css, /@media \(max-width: 430px\)/);
  assert.match(css, /\.sticky-call/);
  assert.match(css, /--accent: #9c3f28;/);

  assert.match(vcf, /^BEGIN:VCARD\r\n/);
  assert.match(vcf, /\r\nEND:VCARD\r\n$/);
  assert.match(vcf, /TEL;TYPE=WORK,VOICE:\+74951203846/);
});

test("генерация детерминирована и не зависит от времени", () => {
  const first = compileConfig(demoRaw());
  const second = compileConfig(demoRaw());
  assert.deepEqual(first.files, second.files);
  assert.equal(first.files["index.html"], second.files["index.html"]);
});

test("CLI печатает JSON и создаёт файлы", (t) => {
  const { configPath, out } = tempProject(t);
  const cli = fileURLToPath(new URL("../src/generate.js", import.meta.url));
  const stdout = execFileSync(
    process.execPath,
    [cli, "--config", configPath, "--out", out],
    { encoding: "utf8" },
  );
  const payload = JSON.parse(stdout);
  assert.equal(payload.ok, true);
  assert.equal(payload.files.length, 4);
  assert.ok(existsSync(join(out, "index.html")));
});

test("CLI возвращает JSON-ошибку для плохого конфига", (t) => {
  const { dir } = tempProject(t);
  const bad = join(dir, "bad.json");
  writeFileSync(bad, "{ not json", "utf8");
  const cli = fileURLToPath(new URL("../src/generate.js", import.meta.url));
  let failed = false;
  try {
    execFileSync(process.execPath, [cli, "--config", bad, "--out", join(dir, "x")], {
      encoding: "utf8",
      stdio: "pipe",
    });
  } catch (error) {
    failed = true;
    assert.equal(error.status, 1);
    const payload = JSON.parse(error.stderr);
    assert.equal(payload.ok, false);
    assert.match(payload.error, /JSON/);
  }
  assert.equal(failed, true);
});

test("минимальный конфиг: только имя и телефон", () => {
  const { files } = compileConfig({
    business: { name: "Тест" },
    contact: { phone: "+7 999 123-45-67" },
  });
  const html = files["index.html"];
  assert.match(html, /<title>Тест — контакты<\/title>/);
  assert.match(html, /href="tel:\+79991234567"/);
  assert.equal(html.includes("wa.me"), false);
  assert.equal(html.includes("t.me"), false);
  assert.equal(html.includes("vk.com"), false);
  assert.equal(html.includes('class="hours"'), false);
  assert.equal(html.includes('class="address-block"'), false);
  assert.ok(files["contact.vcf"]);
  assert.match(files["contact.vcf"], /^FN:Тест\r$/m);
});

test("actions: false скрывает кнопки, строки, копирование и vCard", () => {
  const raw = demoRaw();
  raw.actions = {
    call: false,
    whatsapp: false,
    telegram: false,
    vk: false,
    email: false,
    copy: false,
    vcard: false,
  };
  const { files } = compileConfig(raw);
  const html = files["index.html"];
  assert.equal(html.includes("tel:"), false);
  assert.equal(html.includes("wa.me"), false);
  assert.equal(html.includes("t.me"), false);
  assert.equal(html.includes("vk.com"), false);
  assert.equal(html.includes("mailto:"), false);
  assert.equal(html.includes("data-copy="), false);
  assert.equal(html.includes("download="), false);
  assert.equal(html.includes('class="sticky-call"'), false);
  assert.equal(files["forma.vcf"], undefined);
  assert.match(html, /class="hours"/);
  assert.match(html, /class="address-block"/);
});
