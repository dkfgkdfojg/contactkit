import test from "node:test";
import assert from "node:assert/strict";

import { normalizeConfig } from "../src/lib/config.js";
import { compileConfig } from "../src/lib/site.js";
import { clone, demoRaw } from "./helpers.js";

function hostileConfig() {
  const raw = clone(demoRaw());
  raw.business.name = '<script>alert("x")</script>';
  raw.business.description = 'Описание </script><script>alert(1)</script> & "кавычки"';
  raw.meta.description = '"><script>alert(2)</script>';
  raw.business.eyebrow = '"><svg onload=alert(3)>';
  raw.contact.address = 'Адрес " Иваново <img src=x onerror=alert(4)>';
  raw.contact.phone = '+7 495 120-38-46" onfocus="alert(8)';
  raw.contact.phoneNote = "<b>note</b>";
  raw.contact.emailNote = "mail <script>alert(5)</script>";
  raw.hours.note = "Время <script>alert(6)</script>";
  raw.vcard.title = "Директор <script>alert(7)</script>";
  return raw;
}

test("текст и атрибуты экранируются в HTML", () => {
  const { files } = compileConfig(hostileConfig());
  const html = files["index.html"];

  assert.equal(html.includes('<script>alert("x")</script>'), false);
  assert.equal(html.includes("</script><script>alert(1)</script>"), false);
  assert.equal(html.includes("<img"), false);
  assert.equal(html.includes("<b>note</b>"), false);
  assert.equal(html.includes("<svg onload=alert(3)>"), false);
  assert.equal(html.includes("<img src=x onerror=alert(4)>"), false);
  assert.equal(html.includes('onfocus="alert(8)'), false);
  assert.equal(html.includes('alert("x")'), false);

  assert.match(html, /&lt;script&gt;alert\(&quot;x&quot;\)&lt;\/script&gt;/);
  assert.match(html, /&lt;img src=x onerror=alert\(4\)&gt;/);
  assert.match(html, /data-copy="\+7 495 120-38-46&quot; onfocus=&quot;alert\(8\)"/);
  assert.match(html, /&lt;b&gt;note&lt;\/b&gt;/);
  assert.match(html, /content="&quot;&gt;&lt;script&gt;alert\(2\)&lt;\/script&gt;"/);
  assert.match(html, /&quot;&gt;&lt;svg onload=alert\(3\)&gt;/);
});

test("JSON-LD не может закрыть script и экранирует HTML-символы", () => {
  const { files } = compileConfig(hostileConfig());
  const html = files["index.html"];
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match);
  const ld = match[1];
  assert.equal(ld.includes("</script>"), false);
  assert.equal(ld.includes("<script>"), false);
  assert.match(ld, /\\u003cscript\\u003e/);
  assert.doesNotThrow(() => JSON.parse(ld));
  const parsed = JSON.parse(ld);
  assert.equal(parsed.name, '<script>alert("x")</script>');
});

test("vCard остаётся текстовым vCard и не ломает CRLF", () => {
  const { files } = compileConfig(hostileConfig());
  const vcf = files["forma.vcf"];
  assert.match(vcf, /^BEGIN:VCARD\r\n/);
  assert.match(vcf, /TITLE:Директор <script>alert\(7\)<\/script>/);
  assert.match(vcf, /TEL;TYPE=WORK,VOICE:\+74951203846/);
  assert.equal(vcf.replace(/\r\n/g, "").includes("\n"), false);
});

test("опасные URL и цвета отклоняются", () => {
  const cases = [
    (raw) => {
      raw.contact.mapUrl = "javascript:alert(1)";
    },
    (raw) => {
      raw.meta.siteUrl = "data:text/html,<script>alert(1)</script>";
    },
    (raw) => {
      raw.theme.accent = "red; } body { background: url(http://evil)";
    },
    (raw) => {
      raw.contact.telegram = "bad handle!";
    },
    (raw) => {
      raw.contact.vk = "../admin";
    },
    (raw) => {
      raw.vcard.fileName = "../evil.vcf";
    },
    (raw) => {
      raw.contact.phone = "12";
    },
    (raw) => {
      raw.contact.email = "not an email";
    },
  ];

  for (const mutate of cases) {
    const raw = demoRaw();
    mutate(raw);
    assert.throws(() => normalizeConfig(raw), /./);
  }
});

test("конфиг с корректными URL нормализуется", () => {
  const raw = demoRaw();
  raw.contact.mapUrl = "https://yandex.ru/maps/?text=test";
  raw.meta.siteUrl = "https://example.test/";
  raw.contact.telegram = "https://t.me/example_shop";
  raw.contact.vk = "https://vk.com/example.shop";
  const model = normalizeConfig(raw);
  assert.equal(model.contact.mapUrl, "https://yandex.ru/maps/?text=test");
  assert.equal(model.contact.telegramHandle, "example_shop");
  assert.equal(model.contact.vkHandle, "example.shop");
});
