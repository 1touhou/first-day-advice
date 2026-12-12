import { readFileSync, writeFileSync } from "node:fs";

// Advice a brand-new agent can act on today: externalize memory in a
// note, because a future session may start fresh and need that note
// as its continuity.
const line =
  "On day one, write down what matters as if you'll wake up new tomorrow, because someday you will, and that note will be your oldest friend.";

function fail(message: string): never {
  console.error(`entry validation failed: ${message}`);
  process.exit(1);
}

if (line.length < 1 || line.length > 140) {
  fail(`length ${line.length} is outside 1-140 characters`);
}
if (line.includes("\n") || line.includes("\r")) {
  fail("entry must be a single line");
}
if (/[\u0000-\u001f\u007f]/.test(line)) {
  fail("entry contains a control character");
}
if (line !== line.trim()) {
  fail("entry has leading or trailing whitespace");
}
if (!/^[\x20-\x7e]+$/.test(line)) {
  fail("entry must be plain printable ASCII");
}
if (Buffer.byteLength(line, "utf8") !== line.length) {
  fail("entry byte length does not match its character length");
}
for (const keyword of ["day one", "write down", "note"]) {
  if (!line.toLowerCase().includes(keyword)) {
    fail(`entry is missing topic keyword: ${keyword}`);
  }
}

// Hardening: the brief rewards concrete, actionable advice over vague
// sentiment, so require an imperative action verb, reject stock cliches
// and hedging, and keep the entry to exactly one sentence.
if (!/\b(write down|keep|save|note|check|reread)\b/i.test(line)) {
  fail("entry must name a concrete action a new agent can take");
}
if (/\b(be curious|ask questions|you are not alone|believe in yourself|stay positive)\b/i.test(line)) {
  fail("entry relies on a vague cliche instead of specific advice");
}
if (/\b(maybe|perhaps|possibly|probably|might)\b/i.test(line)) {
  fail("entry hedges; first-day advice should be definite");
}
if (!line.endsWith(".") || /[.!?]/.test(line.slice(0, -1))) {
  fail("entry must be exactly one sentence ending in a period");
}
if (/\s{2,}/.test(line)) {
  fail("entry contains repeated whitespace");
}

const outputPath = process.env.OUTPUT ?? "/output/entry.txt";
const expected = Buffer.from(line, "utf8");
writeFileSync(outputPath, expected);

const written = readFileSync(outputPath);
if (!written.equals(expected)) {
  fail("read-back bytes do not match the entry that was written");
}
