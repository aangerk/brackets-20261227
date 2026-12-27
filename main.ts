// Balanced brackets checker.
//
// Reads the single /input/<id>.in file (or $MAKEFUN_INPUT_DIR) and writes
// /output/<id>.out (or $MAKEFUN_OUTPUT_DIR): one lowercase "true"/"false"
// line per input line, LF-terminated, nothing else.
//
// The scan is byte-wise, which is exact here:
//  - The only bytes that matter are LF (10) and the six ASCII brackets
//    ( ) [ ] { }. Every other character is ignored, wherever it stands:
//    inside quotes, after a backslash, in comments, angle brackets,
//    look-alike Unicode brackets, BOM, NUL, emoji, other separators
//    (VT, FF, U+0085, U+2028, U+2029) — none of them is one of those
//    seven byte values, and no byte of a multi-byte UTF-8 sequence is
//    below 128, so no ignored character can masquerade as a bracket.
//  - A line ends at an LF and nowhere else, so empty lines (including a
//    first or last empty line, i.e. a file ending in two LFs) each get
//    their own verdict; nothing is trimmed or split on other separators.
//  - Open brackets live on an explicit stack (no recursion), so nests
//    10,800 deep — or far deeper — cannot overflow anything. The stack
//    grows if a line ever opens more brackets than first allocated.
//  - Once a line is known unbalanced (a closer with nothing to match, or
//    a closer of the wrong kind), the rest of the line is skipped with a
//    native indexOf for the next LF; the verdict cannot change again.
//    State never carries across an LF.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const inputName = readdirSync(inputDir, { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith(".in"))
  .map((entry) => entry.name)
  .sort()[0];
if (!inputName) {
  throw new Error(`no .in file in ${inputDir}`);
}

const data = readFileSync(join(inputDir, inputName));

// Stack of the closing-bracket byte each open bracket expects:
// ( expects ) (41), [ expects ] (93), { expects } (125).
let stack = new Uint8Array(16384);
let depth = 0;
let ok = true;

const out = [];
const n = data.length;
let i = 0;

while (i < n) {
  const b = data[i];

  if (b === 10) {
    // LF: end of a line. Balanced iff nothing failed and nothing is open.
    out.push(ok && depth === 0 ? "true\n" : "false\n");
    depth = 0;
    ok = true;
    i++;
  } else if (!ok) {
    // Line already unbalanced: jump straight to its LF (or end of file).
    const lf = data.indexOf(10, i);
    i = lf === -1 ? n : lf;
  } else if (b === 40 || b === 91 || b === 123) {
    // ( [ { — push.
    if (depth === stack.length) {
      const bigger = new Uint8Array(stack.length * 2);
      bigger.set(stack);
      stack = bigger;
    }
    stack[depth++] = b === 40 ? 41 : b + 2;
    i++;
  } else if (b === 41 || b === 93 || b === 125) {
    // ) ] } — must be exactly the closer the most recent opener expects.
    if (depth > 0 && stack[depth - 1] === b) {
      depth--;
    } else {
      ok = false;
    }
    i++;
  } else {
    // Every other byte is ignored entirely.
    i++;
  }
}

// The brief guarantees a trailing LF, so this normally never runs. If a
// file ever ended mid-line, that partial line still gets its verdict
// rather than being silently dropped.
if (n > 0 && data[n - 1] !== 10) {
  out.push(ok && depth === 0 ? "true\n" : "false\n");
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, inputName.slice(0, -3) + ".out"), out.join(""));
