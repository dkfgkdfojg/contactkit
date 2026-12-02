import { readFileSync } from "node:fs";

import { ConfigError } from "./errors.js";
import { httpUrl, mailtoHref, normalizePhone, telegramHref, vkHref, whatsappHref } from "./urls.js";

const THEME_DEFAULTS = {
  accent: "#9c3f28",
  ink: "#241f1a",
  paper: "#e9e1d2",
  surface: "#fbf7ef",
};

const ACTION_KEYS = ["call", "whatsapp", "telegram", "vk", "email", "copy", "vcard"];

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function optionalText(value, label) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") {
    throw new ConfigError(`Поле ${label} должно быть строкой`);
  }
  return value.trim();
}

function requiredText(value, label) {
  const text = optionalText(value, label);
  if (!text) {
    throw new ConfigError(`Не заполнено обязательное поле ${label}`);
  }
  return text;
}

function limited(value, max, label) {
  if (value.length > max) {
    throw new ConfigError(`Поле ${label} длиннее ${max} символов`);
  }
  return value;
}

function color(value, label, fallback) {
  const text = optionalText(value, label);
  if (!text) return fallback;
  if (!/^#[0-9a-fA-F]{6}$/.test(text)) {
    throw new ConfigError(`Цвет ${label} должен быть в формате #rrggbb`);
  }
  return text.toLowerCase();
}

function actions(raw) {
  if (raw === undefined || raw === null) {
    return Object.fromEntries(ACTION_KEYS.map((key) => [key, true]));
  }
  if (!isObject(raw)) {
    throw new ConfigError("Поле actions должно быть объектом");
  }
  const result = {};
  for (const key of ACTION_KEYS) {
    const value = raw[key];
    if (value === undefined) {
      result[key] = true;
    } else if (typeof value === "boolean") {
      result[key] = value;
    } else {
      throw new ConfigError(`Поле actions.${key} должно быть true или false`);
    }
  }
  return result;
}

function hours(raw) {
  if (raw === undefined || raw === null) {
    return { title: "Часы работы", entries: [], note: "" };
  }
  if (!isObject(raw)) {
    throw new ConfigError("Поле hours должно быть объектом");
  }
  const entries = raw.entries === undefined ? [] : raw.entries;
  if (!Array.isArray(entries)) {
    throw new ConfigError("Поле hours.entries должно быть массивом");
  }
  if (entries.length > 14) {
    throw new ConfigError("Слишком много строк в hours.entries");
  }
  return {
    title: optionalText(raw.title, "hours.title") || "Часы работы",
    entries: entries.map((entry, index) => {
      if (!isObject(entry)) {
        throw new ConfigError(`hours.entries[${index}] должен быть объектом`);
      }
      return {
        days: limited(requiredText(entry.days, `hours.entries[${index}].days`), 80, "hours.entries.days"),
        time: limited(requiredText(entry.time, `hours.entries[${index}].time`), 80, "hours.entries.time"),
      };
    }),
    note: limited(optionalText(raw.note, "hours.note"), 400, "hours.note"),
  };
}

function vcardSettings(raw, businessName, defaultFile) {
  if (raw !== undefined && raw !== null && !isObject(raw)) {
    throw new ConfigError("Поле vcard должно быть объектом");
  }
  const source = isObject(raw) ? raw : {};
  const fileName = optionalText(source.fileName, "vcard.fileName") || defaultFile;
  if (!/^[A-Za-z0-9._-]{1,80}\.vcf$/i.test(fileName) || fileName.includes("..")) {
    throw new ConfigError("vcard.fileName должен быть безопасным именем файла .vcf");
  }
  const firstName = limited(optionalText(source.firstName, "vcard.firstName"), 120, "vcard.firstName");
  const lastName = limited(optionalText(source.lastName, "vcard.lastName"), 120, "vcard.lastName");
  return {
    firstName,
    lastName,
    organization: limited(optionalText(source.organization, "vcard.organization") || businessName, 200, "vcard.organization"),
    title: limited(optionalText(source.title, "vcard.title"), 160, "vcard.title"),
    fileName,
  };
}

export function normalizeConfig(raw) {
  if (!isObject(raw)) {
    throw new ConfigError("config.json должен содержать объект");
  }
  if (!isObject(raw.business)) {
    throw new ConfigError("В config.json отсутствует объект business");
  }
  if (!isObject(raw.contact)) {
    throw new ConfigError("В config.json отсутствует объект contact");
  }

  const name = limited(requiredText(raw.business.name, "business.name"), 160, "business.name");
  const city = limited(optionalText(raw.business.city, "business.city"), 120, "business.city");
  const founded = limited(optionalText(raw.business.founded, "business.founded"), 20, "business.founded");
  const monogramSource = optionalText(raw.business.monogram, "business.monogram");
  const monogram = limited(monogramSource || Array.from(name)[0] || "•", 3, "business.monogram");

  const phoneDisplay = limited(requiredText(raw.contact.phone, "contact.phone"), 40, "contact.phone");
  const phone = normalizePhone(phoneDisplay);

  const email = optionalText(raw.contact.email, "contact.email");
  if (email) {
    mailtoHref(email);
  }

  const whatsapp = optionalText(raw.contact.whatsapp, "contact.whatsapp");
  const telegram = optionalText(raw.contact.telegram, "contact.telegram");
  const vk = optionalText(raw.contact.vk, "contact.vk");
  const address = limited(optionalText(raw.contact.address, "contact.address"), 400, "contact.address");
  const mapUrlRaw = optionalText(raw.contact.mapUrl, "contact.mapUrl");

  const telegramValue = telegram ? telegramHref(telegram) : null;
  const vkValue = vk ? vkHref(vk) : null;

  const meta = isObject(raw.meta) ? raw.meta : {};
  const lang = limited(optionalText(meta.lang, "meta.lang") || "ru", 20, "meta.lang");
  if (!/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})?$/.test(lang)) {
    throw new ConfigError("meta.lang должен быть кодом языка, например ru");
  }
  const siteUrl = httpUrl(optionalText(meta.siteUrl, "meta.siteUrl"), "meta.siteUrl");
  const mapUrl = httpUrl(mapUrlRaw, "contact.mapUrl");

  const themeSource = isObject(raw.theme) ? raw.theme : {};
  const theme = {
    accent: color(themeSource.accent, "theme.accent", THEME_DEFAULTS.accent),
    ink: color(themeSource.ink, "theme.ink", THEME_DEFAULTS.ink),
    paper: color(themeSource.paper, "theme.paper", THEME_DEFAULTS.paper),
    surface: color(themeSource.surface, "theme.surface", THEME_DEFAULTS.surface),
  };

  const vcard = vcardSettings(raw.vcard, name, "contact.vcf");

  const description = limited(
    optionalText(raw.business.description, "business.description") || optionalText(meta.description, "meta.description"),
    1200,
    "business.description",
  );
  const title = limited(
    optionalText(meta.title, "meta.title") || `${name} — контакты`,
    200,
    "meta.title",
  );
  const metaDescription = limited(
    optionalText(meta.description, "meta.description") || description || `Контактная страница ${name}`,
    400,
    "meta.description",
  );

  const eyebrowParts = [city, founded ? `с ${founded}` : ""].filter(Boolean);
  const eyebrow = limited(
    optionalText(raw.business.eyebrow, "business.eyebrow") || eyebrowParts.join(" · "),
    160,
    "business.eyebrow",
  );

  return {
    lang,
    title,
    metaDescription,
    siteUrl,
    footerNote: limited(optionalText(meta.footerNote, "meta.footerNote"), 240, "meta.footerNote"),
    business: {
      name,
      city,
      founded,
      monogram,
      eyebrow,
      tagline: limited(optionalText(raw.business.tagline, "business.tagline"), 200, "business.tagline"),
      description,
    },
    contact: {
      phoneDisplay,
      phone,
      tel: `tel:${phone}`,
      phoneNote: limited(optionalText(raw.contact.phoneNote, "contact.phoneNote"), 160, "contact.phoneNote"),
      whatsapp,
      whatsappHref: whatsapp ? whatsappHref(whatsapp) : "",
      whatsappNote: limited(optionalText(raw.contact.whatsappNote, "contact.whatsappNote"), 160, "contact.whatsappNote"),
      telegramHandle: telegramValue?.handle || "",
      telegramHref: telegramValue?.href || "",
      telegramNote: limited(optionalText(raw.contact.telegramNote, "contact.telegramNote"), 160, "contact.telegramNote"),
      vkHandle: vkValue?.handle || "",
      vkHref: vkValue?.href || "",
      vkNote: limited(optionalText(raw.contact.vkNote, "contact.vkNote"), 160, "contact.vkNote"),
      email,
      emailHref: email ? mailtoHref(email) : "",
      emailNote: limited(optionalText(raw.contact.emailNote, "contact.emailNote"), 160, "contact.emailNote"),
      address,
      mapUrl,
      mapLabel: limited(optionalText(raw.contact.mapLabel, "contact.mapLabel") || "Открыть на карте", 120, "contact.mapLabel"),
    },
    hours: hours(raw.hours),
    actions: actions(raw.actions),
    theme,
    vcard,
  };
}

export function loadConfig(path) {
  let source;
  try {
    source = readFileSync(path, "utf8");
  } catch (error) {
    throw new ConfigError(`Не удалось прочитать ${path}: ${error.message}`);
  }
  let raw;
  try {
    raw = JSON.parse(source);
  } catch (error) {
    throw new ConfigError(`Некорректный JSON в ${path}: ${error.message}`);
  }
  return normalizeConfig(raw);
}
