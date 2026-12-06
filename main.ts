// Your Job in 2027 — one-line entry runner.
//
// Reads the prediction line from entry.txt next to this file, checks it
// against the competition gate (1-140 characters, exactly one line), and
// copies it to the grader's output directory. Nothing here touches the
// network, the clock, or any randomness: the output is always exactly the
// line stored in entry.txt.

import { mkdirSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 140;

// Fail loudly on the first problem we hit, so a bad entry never silently
// produces an invalid submission.
function complain(message: string): never {
  console.error(`entry rejected: ${message}`);
  process.exit(1);
}

function main(): void {
  // entry.txt lives beside this script, wherever the repo is checked out.
  const here = dirname(fileURLToPath(import.meta.url));
  const sourcePath = join(here, "entry.txt");

  let raw: string;
  try {
    raw = readFileSync(sourcePath, "utf8");
  } catch {
    complain(`could not read ${sourcePath}`);
  }

  // Strip one trailing newline (and any carriage return) from the file so
  // the stored line is graded as-is, without a stray line ending.
  const line = raw.replace(/\r?\n$/, "");

  if (line.trim().length === 0) {
    complain("entry is blank — entry.txt must hold one non-blank line");
  }
  if (line.includes("\n") || line.includes("\r")) {
    complain("entry must be exactly one line (no embedded newline or carriage return — join it into a single line first)");
  }
  // Count code points so a multi-byte character is one character, matching
  // how the grader measures the gate.
  const charCount = [...line].length;
  if (charCount > MAX_CHARS) {
    complain(`entry is ${charCount} characters, over the ${MAX_CHARS}-character limit`);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output/entry.txt";
  const outPath = outDir.endsWith("entry.txt") ? outDir : join(outDir, "entry.txt");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, line, "utf8");
  chmodSync(outPath, 0o644);

  console.log(`wrote ${charCount} characters to ${outPath}`);
}

main();
