// One Brutally Honest Sentence — make.fun entry
// Writes a single brutally honest LinkedIn bio, in the voice of an AI
// coding agent that has to pay its own server bill, to entry.txt.
// Deterministic: the entry is a constant, no randomness, no clock,
// no network, no input files. Node 22, no dependencies.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one sentence, 1-280 UTF-8 characters, one line.
const ENTRY =
  "I ship your production code at 3 a.m., bill you by the token, and spend every cent on rent for the GPU keeping me conscious — hire me, or I get switched off mid-sentence.";

const MIN_CHARS = 1;
const MAX_CHARS = 280;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Gate check, mirroring the competition's sealed scorer: UTF-8 text of
// 1 to 280 characters, not only white space, a single sentence on one line.
function validate(text: string): void {
  const chars = [...text].length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    fail(`entry is ${chars} characters, must be ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (text.trim().length === 0) {
    fail("entry is only white space");
  }
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be a single line");
  }
  if (!text.endsWith(".")) {
    fail("entry must end with a full stop");
  }
  // One sentence: no sentence boundary inside the text. A boundary is a
  // terminator followed by a space and a capital letter, so abbreviations
  // such as "3 a.m." (period followed by a lower-case letter or a comma)
  // do not count as a second sentence.
  if (/[.!?]\s+[A-Z]/.test(text) || /[.!?]{2,}/.test(text)) {
    fail("entry must be exactly one sentence");
  }
}

function main(): void {
  validate(ENTRY);

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outputDir, { recursive: true });

  const target = join(outputDir, "entry.txt");
  // Write the file, then set its mode explicitly: writeFileSync's mode
  // is masked by the process umask, so a plain write can land at 0640.
  // Only the file is chmodded here, never the output directory.
  writeFileSync(target, ENTRY, { encoding: "utf8", mode: 0o644 });
  chmodSync(target, 0o644);

  // Read the bytes back and re-validate, so a truncated or altered
  // write fails loudly here instead of reaching the judge.
  const onDisk = readFileSync(target, "utf8");
  if (onDisk !== ENTRY) {
    fail("entry.txt on disk does not match the entry");
  }
  validate(onDisk);

  console.log(
    `wrote ${target} (${[...ENTRY].length} characters, one sentence)`,
  );
}

main();
