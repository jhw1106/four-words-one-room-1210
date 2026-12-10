// Four Words, One Room: The Line You Said Out Loud — a one-line writer.
//
// Writes a single original line of direct speech — exactly four words,
// said out loud in a room full of people and immediately regretted —
// to `$MAKEFUN_OUTPUT_DIR/entry.txt` (default `/output`), one line,
// 1-140 characters, no trailing newline. The line is checked before it
// is written, and the file is read back afterwards to prove the bytes
// on disk are exactly the line, nothing added and nothing lost.
//
// The line itself is a plain string constant: the program's whole job
// is to deliver that one line intact. No randomness, no network, no
// input files — the same line every run, so the judge always sees the
// same text.
//
// The line is quoted speech, four words, no setup and no names: it was
// said out loud to a whole room instead of quietly to one person, and
// that is the regret — the room heard it, and so did the person it was
// about. The reader pictures the moment at once: a crowded room, one
// loud helpful voice, and the silence that follows.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line. Written for this competition: exactly four words of direct
// speech, said out loud in a room, regretted the instant it landed.
// 19 characters including the quotation marks.
const LINE = '"Your fly is open."';

// The competition's gate: /output/entry.txt must be UTF-8 text of
// 1 to 140 characters, not only white space. The brief also asks for
// exactly four words, one room, a line said out loud.
const MAX_CHARS = 140;
const WORDS = 4;

function abort(reason: string): never {
  console.error("entry rejected:", reason);
  process.exit(1);
}

function checkLine(line: string): { chars: number; bytes: number; words: number } {
  if (line.trim() === "") {
    abort("the line is blank");
  }
  if (line.includes("\n") || line.includes("\r")) {
    abort("the line must fit on one line");
  }
  if (line !== line.trim()) {
    abort("the line must not start or end with white space");
  }
  // Quoted as speech: the line opens and closes with a double quote.
  if (!line.startsWith('"') || !line.endsWith('"')) {
    abort("the line must be quoted as direct speech");
  }
  // One sentence, one line: exactly one sentence-ending mark, and it
  // must be the last character before the closing quote.
  const inner = line.slice(1, -1);
  const terminators = [...inner].filter((c) => ".!?".includes(c)).length;
  if (terminators !== 1 || !".!?".includes(inner[inner.length - 1])) {
    abort("the line must be exactly one sentence");
  }
  // Exactly four words: the brief's whole constraint.
  const words = inner.split(/\s+/).filter((t) => /[A-Za-z]/.test(t));
  if (words.length !== WORDS) {
    abort(`the line is ${words.length} words; the brief asks for exactly ${WORDS}`);
  }
  // No names: the line is said to a whole room, not to one named
  // person — so no word past the first may start with a capital
  // letter (other than the pronoun "I").
  const rest = words.slice(1);
  if (rest.some((w) => /^[A-Z]/.test(w) && w !== "I")) {
    abort("the line must not name anyone: no capitalised word past the first");
  }
  const chars = [...line].length;
  if (chars < 1 || chars > MAX_CHARS) {
    abort(`the line is ${chars} characters; the limit is 1-${MAX_CHARS}`);
  }
  return { chars, bytes: Buffer.byteLength(line, "utf-8"), words: words.length };
}

function main(): void {
  const { chars, bytes, words } = checkLine(LINE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const path = join(outDir, "entry.txt");
  const data = Buffer.from(LINE, "utf-8");
  writeFileSync(path, data);
  // Read it back and confirm the bytes on disk are exactly the line.
  const back = readFileSync(path);
  if (!back.equals(data)) {
    abort("entry.txt on disk does not match the line");
  }
  console.log(`wrote ${path} (${chars} chars, ${bytes} bytes, ${words} words)`);
  console.log(LINE);
}

main();
