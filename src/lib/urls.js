import { ConfigError } from "./errors.js";

export function digitsOnly(value) {
  return String(value ?? "").replace(/\D/g, "");
}

export function normalizePhone(value) {
  const digits = digitsOnly(value);
  if (digits.length < 6 || digits.length > 15) {
    throw new ConfigError(`Некорректный номер телефона: ${JSON.stringify(value)}`);
  }
  return `+${digits}`;
}

export function telHref(value) {
  return `tel:${normalizePhone(value)}`;
}

export function whatsappHref(value, message = "") {
  const digits = digitsOnly(value);
  if (digits.length < 6 || digits.length > 15) {
    throw new ConfigError(`Некорректный номер WhatsApp: ${JSON.stringify(value)}`);
  }
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${query}`;
}

export function telegramHref(value) {
  const raw = String(value ?? "").trim();
  const link = raw.match(/^(?:https?:\/\/)?(?:www\.)?t\.me\/([A-Za-z0-9_]+)\/?$/i);
  const handle = (link ? link[1] : raw).replace(/^@/, "");
  if (!/^[A-Za-z0-9_]{3,32}$/.test(handle)) {
    throw new ConfigError(`Некорректный Telegram: ${JSON.stringify(value)}`);
  }
  return { handle, href: `https://t.me/${handle}` };
}

export function vkHref(value) {
  const raw = String(value ?? "").trim();
  const link = raw.match(/^(?:https?:\/\/)?(?:www\.|m\.)?vk\.com\/([A-Za-z0-9._-]+)\/?$/i);
  const handle = (link ? link[1] : raw).replace(/^@/, "");
  if (!/^[A-Za-z0-9._-]{2,64}$/.test(handle)) {
    throw new ConfigError(`Некорректный VK: ${JSON.stringify(value)}`);
  }
  return { handle, href: `https://vk.com/${handle}` };
}

export function httpUrl(value, label = "URL") {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new ConfigError(`Некорректный ${label}: ${JSON.stringify(raw)}`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new ConfigError(`Разрешены только http(s) ссылки (${label}): ${JSON.stringify(raw)}`);
  }
  if (url.username || url.password) {
    throw new ConfigError(`Ссылка ${label} не должна содержать логин или пароль`);
  }
  return url.href;
}

export function mailtoHref(email) {
  const raw = String(email ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) || /[\u0000-\u001f<>"]/.test(raw)) {
    throw new ConfigError(`Некорректный email: ${JSON.stringify(raw)}`);
  }
  return `mailto:${raw}`;
}
