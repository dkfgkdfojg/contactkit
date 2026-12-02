import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

import { compileConfig } from "../src/lib/site.js";
import { demoRaw } from "./helpers.js";

test("нет CDN, внешних шрифтов, картинок и скриптов", () => {
  const { files } = compileConfig(demoRaw());
  const html = files["index.html"];
  const css = files["styles.css"];

  assert.doesNotMatch(html, /<script[^>]*\bsrc=/i);
  assert.doesNotMatch(html, /<link[^>]*rel="(?:stylesheet|preload|preconnect|modulepreload|dns-prefetch)"[^>]*\bhref="https?:/i);
  assert.doesNotMatch(html, /<(?:img|iframe|video|audio|source|object|embed)[^>]*\bsrc=/i);
  assert.doesNotMatch(html, /fonts\.googleapis|cdn\.|unpkg|jsdelivr|cloudflare|bootstrapcdn/i);
  assert.doesNotMatch(html, /\son[a-z]+\s*=/i);
  assert.match(html, /<link rel="stylesheet" href="styles\.css">/);
  assert.match(html, /<link rel="icon" href="favicon\.svg"/);

  assert.doesNotMatch(css, /@import/i);
  assert.doesNotMatch(css, /@font-face/i);
  assert.doesNotMatch(css, /url\(\s*['"]?https?:/i);
  assert.doesNotMatch(css, /fonts\.googleapis|cdn\.|unpkg|jsdelivr|cloudflare|bootstrapcdn/i);
});

test("внешние ссылки — только контакты и карта", () => {
  const { files } = compileConfig(demoRaw());
  const html = files["index.html"];
  const allowed = new Set(["wa.me", "t.me", "vk.com", "yandex.ru", "forma.example"]);
  const hrefs = [...html.matchAll(/\bhref="(https?:\/\/[^"]+)"/g)].map((match) => match[1]);
  assert.ok(hrefs.length >= 4);
  for (const href of hrefs) {
    const host = new URL(href.replaceAll("&amp;", "&")).hostname;
    assert.ok(allowed.has(host), `неожиданный внешний ресурс: ${host}`);
  }
});

test("CSP запрещает внешние ресурсы и разрешает только два inline-скрипта по хешу", () => {
  const { files } = compileConfig(demoRaw());
  const html = files["index.html"];
  const meta = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
  assert.ok(meta, "CSP meta не найден");
  const csp = meta[1].replaceAll("&#39;", "'");

  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /style-src 'self'/);
  assert.match(csp, /img-src 'self'/);
  assert.match(csp, /base-uri 'none'/);
  assert.match(csp, /form-action 'none'/);
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval/);

  const hashes = [...csp.matchAll(/'sha256-([A-Za-z0-9+/=]+)'/g)].map((match) => match[1]);
  const scripts = [
    ...html.matchAll(/<script(?:\s+type="application\/ld\+json")?>([\s\S]*?)<\/script>/g),
  ].map((match) => match[1]);
  assert.equal(scripts.length, 2, "ожидались JSON-LD и inline-скрипт копирования");
  for (const source of scripts) {
    const digest = createHash("sha256").update(source, "utf8").digest("base64");
    assert.ok(hashes.includes(digest), `хеш inline-скрипта отсутствует в CSP: ${digest}`);
  }
});
