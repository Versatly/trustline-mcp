#!/usr/bin/env node
// Fails when user-facing text says "envelope" instead of "document".
// Wire identifiers that clients depend on stay, and only through KEPT below.
// Run: node scripts/check-copy.mjs
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const SURFACE = /\.(md|json|svg)$/;

const KEPT = [
  {
    kind: "event-name",
    re: /\benvelope\.(created|updated|approval_requested|approved|approval_rejected|sent|reminded|completed|voided|declined|viewed|signed|lifecycle)\b/g,
  },
  { kind: "api-field", re: /\benvelopeId\b/g },
  { kind: "api-route", re: /\/envelopes\b/g },
  { kind: "webhook-field", re: /\benvelope:? ?\{ ?id, ?status ?\}/g },
  { kind: "webhook-field", re: /(\\*")envelope\1: ?\{/g },
];

export function scan(text) {
  const kept = [];
  let masked = text;
  for (const rule of KEPT) {
    masked = masked.replace(rule.re, (m) => {
      kept.push({ kind: rule.kind, token: m });
      return "\u0000".repeat(m.length);
    });
  }
  const violations = [];
  for (const m of masked.matchAll(/envelope/gi)) {
    const line = masked.slice(0, m.index).split("\n").length;
    violations.push({ line, text: (text.split("\n")[line - 1] ?? "").trim().slice(0, 160) });
  }
  return { violations, kept };
}

const SELF_TEST = [
  ["Create an envelope and send it.", 1],
  ["No monthly Envelope cap. ENVELOPES are tracked.", 2],
  ['{"description": "Void envelope or delete webhook."}', 1],
  ["Events: `envelope.sent`, `envelope.lifecycle`; args `{envelopeId?}`", 0],
  ["Body: `{id, type, created, envelope:{id,status}, data}`", 0],
  ["curl https://trustline.app/api/v1/envelopes/env_...", 0],
  ["Create a document and send it.", 0],
];

let failures = 0;
for (const [text, want] of SELF_TEST) {
  const got = scan(text).violations.length;
  if (got !== want) {
    failures++;
    console.error(`self-test: expected ${want} violation(s), got ${got}: ${text}`);
  }
}

const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" })
  .split("\n")
  .filter((f) => SURFACE.test(f));
const kept = new Map();
for (const file of files) {
  const r = scan(readFileSync(file, "utf8"));
  for (const v of r.violations) {
    failures++;
    console.error(`${file}:${v.line} says "envelope": user-facing text says "document". Keep a wire identifier only through KEPT in scripts/check-copy.mjs.\n    ${v.text}`);
  }
  for (const k of r.kept) kept.set(`${k.kind} ${k.token}`, (kept.get(`${k.kind} ${k.token}`) ?? 0) + 1);
}

if (failures) {
  console.error(`\n${failures} copy violation(s)`);
  process.exit(1);
}
console.log(`check-copy: ${files.length} files, no "envelope" in user-facing text. Kept identifiers:`);
for (const [k, n] of [...kept].sort()) console.log(`  ${k} x${n}`);
