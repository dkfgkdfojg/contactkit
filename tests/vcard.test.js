import test from "node:test";
import assert from "node:assert/strict";

import { normalizeConfig } from "../src/lib/config.js";
import { buildVCard, escapeVCardText, foldVCardLine } from "../src/lib/vcard.js";
import { clone, demoRaw } from "./helpers.js";

function lineBytes(line) {
  return Buffer.byteLength(line, "utf8");
}

test("vCard 3.0 содержит контакты, адрес и часы", () => {
  const model = normalizeConfig(demoRaw());
  const vcf = buildVCard(model);

  assert.match(vcf, /^BEGIN:VCARD\r\nVERSION:3\.0\r\n/);
  assert.match(vcf, /\r\nEND:VCARD\r\n$/);
  assert.match(vcf, /^N:Ковалёва;Анна;;;\r$/m);
  assert.match(vcf, /^FN:Анна Ковалёва\r$/m);
  assert.match(vcf, /^ORG:Мастерская «Форма»\r$/m);
  assert.match(vcf, /^TITLE:Основатель\\, реставратор\r$/m);
  assert.match(vcf, /^TEL;TYPE=WORK,VOICE:\+74951203846\r$/m);
  assert.match(vcf, /^TEL;TYPE=CELL:\+79162401873\r$/m);
  assert.match(vcf, /^EMAIL;TYPE=WORK,INTERNET:hello@forma\.example\r$/m);
  assert.match(vcf, /^URL:https:\/\/forma\.example\/\r$/m);
  const unfolded = vcf.replace(/\r\n /g, "");
  assert.match(unfolded, /^ADR;TYPE=WORK:;;.+;;;;\r$/m);
  assert.ok(vcf.includes("Пн–Пт: 10:00–20:00"));
});

test("vCard использует только CRLF и строки не длиннее 75 байт", () => {
  const model = normalizeConfig(demoRaw());
  const vcf = buildVCard(model);
  assert.equal(vcf.replace(/\r\n/g, "").includes("\n"), false);
  assert.equal(vcf.replace(/\r\n/g, "").includes("\r"), false);
  const lines = vcf.split("\r\n").filter(Boolean);
  for (const line of lines) {
    assert.ok(lineBytes(line) <= 75, `строка длиннее 75 байт: ${lineBytes(line)} — ${line}`);
  }
});

test("vCard экранирует обратный слэш, перевод строки, ; и ,", () => {
  assert.equal(escapeVCardText("a;b,c\\d\ne"), "a\\;b\\,c\\\\d\\ne");
  assert.equal(escapeVCardText("строка\r\nвторая"), "строка\\nвторая");

  const raw = clone(demoRaw());
  raw.vcard.firstName = "Анна;";
  raw.vcard.lastName = "Ковалёва,";
  raw.contact.address = "A;B,C";
  raw.contact.phone = "+7 495 120-38-46";
  const vcf = buildVCard(normalizeConfig(raw));
  assert.match(vcf, /^N:Ковалёва\\,;Анна\\;;;;\r$/m);
  assert.match(vcf, /^ADR;TYPE=WORK:;;A\\;B\\,C;;;;\r$/m);
});

test("длинная UTF-8 строка складывается без разрыва символов", () => {
  const line = `NOTE:${"ё".repeat(120)}`;
  const folded = foldVCardLine(line);
  const physical = folded.split("\r\n");
  assert.ok(physical.length > 1);
  for (const part of physical) {
    assert.ok(lineBytes(part) <= 75, `часть длиннее 75 байт: ${lineBytes(part)}`);
    assert.equal(part.includes("\uFFFD"), false);
  }
  assert.equal(folded.replace(/\r\n /g, ""), line);
});
