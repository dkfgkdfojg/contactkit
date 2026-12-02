import { normalizePhone } from "./urls.js";

const CRLF = "\r\n";

export function escapeVCardText(value) {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

export function foldVCardLine(line) {
  if (Buffer.byteLength(line, "utf8") <= 75) {
    return line;
  }
  const parts = [];
  let current = "";
  let bytes = 0;
  for (const character of line) {
    const size = Buffer.byteLength(character, "utf8");
    if (bytes + size > 75) {
      parts.push(current);
      current = " ";
      bytes = 1;
    }
    current += character;
    bytes += size;
  }
  parts.push(current);
  return parts.join(CRLF);
}

function telLine(number, type) {
  return `TEL;TYPE=${type}:${normalizePhone(number)}`;
}

function hoursNote(model) {
  const parts = model.hours.entries.map((entry) => `${entry.days}: ${entry.time}`);
  if (model.hours.note) parts.push(model.hours.note);
  return parts.join("; ");
}

export function buildVCard(model) {
  const { contact, vcard, business } = model;
  const firstName = vcard.firstName;
  const lastName = vcard.lastName;
  const fullName = [firstName, lastName].filter(Boolean).join(" ") || vcard.organization || business.name;

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "PRODID:-//ContactKit//Contact page//RU",
    `N:${escapeVCardText(lastName)};${escapeVCardText(firstName)};;;`,
    `FN:${escapeVCardText(fullName)}`,
    `ORG:${escapeVCardText(vcard.organization || business.name)}`,
  ];

  if (vcard.title) {
    lines.push(`TITLE:${escapeVCardText(vcard.title)}`);
  }

  lines.push(telLine(contact.phone, "WORK,VOICE"));

  if (contact.whatsapp && normalizePhone(contact.whatsapp) !== normalizePhone(contact.phone)) {
    lines.push(telLine(contact.whatsapp, "CELL"));
  }

  if (contact.email) {
    lines.push(`EMAIL;TYPE=WORK,INTERNET:${escapeVCardText(contact.email)}`);
  }
  if (model.siteUrl) {
    lines.push(`URL:${escapeVCardText(model.siteUrl)}`);
  }
  if (contact.address) {
    lines.push(`ADR;TYPE=WORK:;;${escapeVCardText(contact.address)};;;;`);
  }

  const note = hoursNote(model);
  if (note) {
    lines.push(`NOTE:${escapeVCardText(note)}`);
  }

  lines.push("END:VCARD");
  return `${lines.map(foldVCardLine).join(CRLF)}${CRLF}`;
}
