import { normalizeConfig } from "./config.js";
import { renderCss } from "./css.js";
import { renderPage } from "./html.js";

export function renderSite(model) {
  const css = renderCss(model.theme);
  const page = renderPage(model);
  const files = {
    "index.html": page.html,
    "styles.css": css,
    "favicon.svg": page.favicon,
  };
  if (model.actions.vcard) {
    files[model.vcard.fileName] = page.vcard;
  }
  return { model, files };
}

export function compileConfig(raw) {
  return renderSite(normalizeConfig(raw));
}
