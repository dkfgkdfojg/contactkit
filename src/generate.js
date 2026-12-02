#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

import { loadConfig } from "./lib/config.js";
import { renderSite } from "./lib/site.js";

const USAGE = `ContactKit — статическая контактная страница из config.json

Usage:
  node src/generate.js [--config config.json] [--out site]

Options:
  -c, --config <path>  Путь к JSON-конфигу (по умолчанию config.json)
  -o, --out <dir>      Каталог результата (по умолчанию site)
  -h, --help           Показать эту справку

Result: index.html, styles.css, favicon.svg и .vcf-файл визитки.
`;

export function writeSite(outDir, files) {
  mkdirSync(outDir, { recursive: true });
  const written = [];
  for (const name of Object.keys(files).sort()) {
    const target = resolve(outDir, name);
    writeFileSync(target, files[name], "utf8");
    written.push({ path: name, bytes: Buffer.byteLength(files[name], "utf8") });
  }
  return written;
}

export function generate(configPath, outDir) {
  const model = loadConfig(configPath);
  const { files } = renderSite(model);
  const written = writeSite(outDir, files);
  return { out: resolve(outDir), files: written };
}

function main() {
  let values;
  try {
    ({ values } = parseArgs({
      options: {
        config: { type: "string", short: "c", default: "config.json" },
        out: { type: "string", short: "o", default: "site" },
        help: { type: "boolean", short: "h", default: false },
      },
    }));
  } catch (error) {
    process.stderr.write(`${JSON.stringify({ ok: false, error: error.message })}\n`);
    process.exitCode = 2;
    return;
  }

  if (values.help) {
    process.stdout.write(USAGE);
    return;
  }

  try {
    const result = generate(values.config, values.out);
    process.stdout.write(`${JSON.stringify({ ok: true, ...result })}\n`);
  } catch (error) {
    process.stderr.write(`${JSON.stringify({ ok: false, error: error.message })}\n`);
    process.exitCode = 1;
  }
}

const entry = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : "";
if (entry && import.meta.url === entry) {
  main();
}
