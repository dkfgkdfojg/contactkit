import { readFileSync } from "node:fs";

export function demoRaw() {
  return JSON.parse(readFileSync(new URL("../config.json", import.meta.url), "utf8"));
}

export function clone(value) {
  return structuredClone(value);
}
