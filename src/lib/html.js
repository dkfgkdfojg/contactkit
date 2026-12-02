import { createHash } from "node:crypto";

import { escapeAttribute, escapeHtml, jsonForScript } from "./escape.js";
import { PAGE_SCRIPT } from "./page-script.js";
import { buildVCard } from "./vcard.js";

const ICONS = {
  phone: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7.2 3.8 9.4 8.3l-1.8 1.8a15.6 15.6 0 0 0 6.3 6.3l1.8-1.8 4.5 2.2v2.4c0 .9-.7 1.6-1.6 1.6C10.7 20.8 3.2 13.3 3.2 5.4c0-.9.7-1.6 1.6-1.6h2.4Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  whatsapp: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.5 11.7a8.5 8.5 0 0 1-12.5 7.6L3.5 20.5l1.3-4.4a8.5 8.5 0 1 1 15.7-4.4Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.6 8.4c.3-.1.6 0 .8.3l.7 1.2c.1.2.1.5 0 .7l-.5.6a5.8 5.8 0 0 0 2.7 2.7l.6-.5c.2-.2.5-.2.7 0l1.2.7c.3.2.4.5.3.8-.2.8-1 1.4-1.8 1.3-3.2-.4-5.8-3-6.2-6.2-.1-.8.5-1.6 1.3-1.8Z" fill="currentColor"/></svg>`,
  telegram: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 4 3.7 10.9l5.3 1.9M21 4l-3 15.2-5.1-4.1M21 4 9.3 12.9m-.3 0 .3 4.3 2.5-3.3" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  copy: `<svg class="icon-copy" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path d="M15.5 5.6V4.5A1.5 1.5 0 0 0 14 3H5.5A1.5 1.5 0 0 0 4 4.5V13a1.5 1.5 0 0 0 1.5 1.5h1" stroke="currentColor" stroke-width="1.5"/></svg>`,
  check: `<svg class="icon-check" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  download: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v11m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  arrow: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

function hash(text) {
  return createHash("sha256").update(text, "utf8").digest("base64");
}

function link(href, text, extra = "") {
  return `<a href="${escapeAttribute(href)}"${extra}>${escapeHtml(text)}</a>`;
}

function copyButton(value, label) {
  return `<button class="copy-btn" type="button" data-copy="${escapeAttribute(value)}" data-label="${escapeAttribute(label)}" aria-label="${escapeAttribute(label)}">${ICONS.copy}${ICONS.check}</button>`;
}

function row({ label, note, value, copy, actions }) {
  const copyMarkup = copy && actions.copy ? copyButton(copy.value, copy.label) : "";
  return `<li class="contact-row">
            <div class="row-head"><span class="row-label">${escapeHtml(label)}</span>${note ? `<span class="row-note">${escapeHtml(note)}</span>` : ""}</div>
            <div class="row-value">${value}${copyMarkup}</div>
          </li>`;
}

function pageActions(model) {
  const { contact, actions } = model;
  const buttons = [];
  if (actions.call) {
    buttons.push(`<a class="btn btn-primary" href="${escapeAttribute(contact.tel)}">${ICONS.phone}<span>Позвонить</span></a>`);
  }
  if (actions.whatsapp && contact.whatsapp) {
    buttons.push(`<a class="btn" href="${escapeAttribute(contact.whatsappHref)}" rel="noopener">${ICONS.whatsapp}<span>WhatsApp</span></a>`);
  }
  if (actions.telegram && contact.telegramHref) {
    buttons.push(`<a class="btn" href="${escapeAttribute(contact.telegramHref)}" rel="noopener">${ICONS.telegram}<span>Telegram</span></a>`);
  }
  return buttons.length ? `<div class="actions">${buttons.join("\n            ")}</div>` : "";
}

function contactRows(model) {
  const { contact, actions } = model;
  const rows = [];
  if (actions.call && contact.phone) {
    rows.push(
      row({
        label: "Телефон",
        note: contact.phoneNote,
        value: link(contact.tel, contact.phoneDisplay),
        copy: { value: contact.phoneDisplay, label: "Скопировать телефон" },
        actions,
      }),
    );
  }
  if (actions.whatsapp && contact.whatsapp) {
    rows.push(
      row({
        label: "WhatsApp",
        note: contact.whatsappNote,
        value: link(contact.whatsappHref, contact.whatsapp, ' rel="noopener"'),
        actions,
      }),
    );
  }
  if (actions.telegram && contact.telegramHref) {
    rows.push(
      row({
        label: "Telegram",
        note: contact.telegramNote,
        value: link(contact.telegramHref, `@${contact.telegramHandle}`, ' rel="noopener"'),
        actions,
      }),
    );
  }
  if (actions.vk && contact.vkHref) {
    rows.push(
      row({
        label: "ВКонтакте",
        note: contact.vkNote,
        value: link(contact.vkHref, `vk.com/${contact.vkHandle}`, ' rel="noopener"'),
        actions,
      }),
    );
  }
  if (actions.email && contact.email) {
    rows.push(
      row({
        label: "Почта",
        note: contact.emailNote,
        value: link(contact.emailHref, contact.email),
        copy: { value: contact.email, label: "Скопировать почту" },
        actions,
      }),
    );
  }
  return rows.join("\n");
}

function hoursBlock(model) {
  if (!model.hours.entries.length) return "";
  const rows = model.hours.entries
    .map(
      (entry) => `<div class="hours-row">
              <span class="days">${escapeHtml(entry.days)}</span><span class="dots" aria-hidden="true"></span><span class="time">${escapeHtml(entry.time)}</span>
            </div>`,
    )
    .join("\n");
  return `<div class="hours">
            <h3 class="hours-title">${escapeHtml(model.hours.title)}</h3>
            <div class="hours-list">${rows}</div>
            ${model.hours.note ? `<p class="hours-note">${escapeHtml(model.hours.note)}</p>` : ""}
          </div>`;
}

function addressBlock(model) {
  const { contact } = model;
  if (!contact.address && !contact.mapUrl) return "";
  return `<div class="address-block">
            <span class="address-label">Адрес</span>
            ${contact.address ? `<address class="address">${escapeHtml(contact.address)}</address>` : ""}
            ${contact.mapUrl ? `<a class="map-link" href="${escapeAttribute(contact.mapUrl)}" rel="noopener">${escapeHtml(contact.mapLabel)}${ICONS.arrow}</a>` : ""}
          </div>`;
}

function footer(model) {
  const vcardLink = model.actions.vcard
    ? `<a class="vcard" href="${escapeAttribute(model.vcard.fileName)}" download="${escapeAttribute(model.vcard.fileName)}" type="text/vcard">${ICONS.download}<span>Скачать визитку</span><span class="ext">.vcf</span></a>`
    : "";
  const note = model.footerNote || (model.siteUrl ? new URL(model.siteUrl).host : "");
  if (!vcardLink && !note) return "";
  return `<footer class="card-foot">
          ${vcardLink}
          ${note ? `<p class="foot-note">${escapeHtml(note)}</p>` : ""}
        </footer>`;
}

function stickyCall(model) {
  if (!model.actions.call || !model.contact.phone) return "";
  return `<div class="sticky-call">
      <a href="${escapeAttribute(model.contact.tel)}">${ICONS.phone}<span>Позвонить</span></a>
    </div>`;
}

function structuredData(model) {
  const { business, contact, actions } = model;
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: business.name,
    description: model.business.description || model.metaDescription,
  };
  if (actions.call) data.telephone = contact.phone;
  if (actions.email && contact.email) data.email = contact.email;
  if (model.siteUrl) data.url = model.siteUrl;
  if (contact.address) {
    data.address = {
      "@type": "PostalAddress",
      streetAddress: contact.address,
      addressLocality: business.city || undefined,
    };
  }
  const sameAs = [];
  if (actions.telegram && contact.telegramHref) sameAs.push(contact.telegramHref);
  if (actions.vk && contact.vkHref) sameAs.push(contact.vkHref);
  if (sameAs.length) data.sameAs = sameAs;
  return jsonForScript(data);
}

export function renderFavicon(model) {
  const letters = escapeHtml(model.business.monogram);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="1" y="1" width="62" height="62" rx="31" fill="${escapeAttribute(model.theme.surface)}" stroke="${escapeAttribute(model.theme.ink)}" stroke-width="2"/>
  <text x="32" y="42" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="28" fill="${escapeAttribute(model.theme.accent)}">${letters}</text>
</svg>
`;
}

export function renderPage(model) {
  const ldJson = structuredData(model);
  const csp = [
    "default-src 'none'",
    `script-src 'sha256-${hash(PAGE_SCRIPT)}' 'sha256-${hash(ldJson)}'`,
    "style-src 'self'",
    "img-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");

  const title = escapeHtml(model.title);
  const description = escapeAttribute(model.metaDescription);
  const contactRowsMarkup = contactRows(model);
  const footerMarkup = footer(model);
  const actionMarkup = pageActions(model);
  const canonical = model.siteUrl
    ? `<link rel="canonical" href="${escapeAttribute(model.siteUrl)}">
<meta property="og:url" content="${escapeAttribute(model.siteUrl)}">`
    : "";

  const html = `<!doctype html>
<html lang="${escapeAttribute(model.lang)}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${escapeAttribute(csp)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="${escapeAttribute(model.theme.surface)}">
<title>${title}</title>
<meta name="description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
${canonical}${canonical ? "\n" : ""}<link rel="stylesheet" href="styles.css">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<script type="application/ld+json">${ldJson}</script>
</head>
<body>
<a class="skip" href="#main">Перейти к контактам</a>
<div class="page">
  <main class="card" id="main" aria-labelledby="business-name">
    <section class="identity" aria-label="О компании">
      <span class="monogram" aria-hidden="true">${escapeHtml(model.business.monogram)}</span>
      ${model.business.eyebrow ? `<p class="eyebrow">${escapeHtml(model.business.eyebrow)}</p>` : ""}
      <h1 class="name" id="business-name">${escapeHtml(model.business.name)}</h1>
      ${model.business.tagline ? `<p class="tagline">${escapeHtml(model.business.tagline)}</p>` : ""}
      ${model.business.description ? `<p class="description">${escapeHtml(model.business.description)}</p>` : ""}
      ${actionMarkup}
    </section>
    <section class="details" aria-labelledby="contacts-title">
      <h2 class="section-title" id="contacts-title"><span>Связаться</span><span aria-hidden="true">01</span></h2>
      <ul class="contact-list">
        ${contactRowsMarkup}
      </ul>
      ${hoursBlock(model)}
      ${addressBlock(model)}
    </section>
    ${footerMarkup}
  </main>
</div>
${stickyCall(model)}
<p class="copy-status" id="copy-status" role="status" aria-live="polite"></p>
<script>${PAGE_SCRIPT}</script>
</body>
</html>
`;

  return { html, vcard: buildVCard(model), favicon: renderFavicon(model) };
}
