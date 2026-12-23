/** Text must stay readable on a cheap screen in sunlight: WCAG AA. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const color = (name: string) => {
  const hex = css.match(new RegExp(`--color-${name}:\\s*#([0-9a-f]{6})`))?.[1];
  assert.ok(hex, `--color-${name} is not a hex colour in globals.css`);
  return hex;
};
const luminance = (hex: string) => {
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(color(a)), luminance(color(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** [text, background] pairs the pages use. */
const TEXT = [
  ["foreground", "background"],
  ["foreground", "sky"],
  ["foreground", "dawn"],
  ["muted-foreground", "sky"],
  ["primary", "limewash"],
  ["paint", "limewash"],
  ["foreground", "muted"],
  ["muted-foreground", "background"],
  ["muted-foreground", "muted"],
  ["primary", "background"],
  ["primary", "accent-soft"],
  ["primary-foreground", "primary"],
  ["primary-foreground", "primary-hover"],
  ["accent-soft-foreground", "accent-soft"],
  ["verdict-yes", "background"],
  ["verdict-yes", "verdict-yes-soft"],
  ["verdict-info", "background"],
  ["verdict-info", "verdict-info-soft"],
  ["verdict-no", "background"],
  ["verdict-no", "verdict-no-soft"],
  ["destructive", "background"],
  ["destructive", "destructive-soft"],
];

test("text colours reach 4.5:1", () => {
  for (const [text, background] of TEXT) {
    const value = ratio(text, background);
    assert.ok(value >= 4.5, `${text} on ${background} is ${value.toFixed(2)}:1`);
  }
});

test("edges of form controls reach 3:1", () => {
  assert.ok(ratio("input", "background") >= 3);
  assert.ok(ratio("ring", "background") >= 3);
  assert.ok(ratio("ring", "dawn") >= 3);
});
