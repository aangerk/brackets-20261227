# brackets-20261227

[![make.fun · First to pass: balanced brackets checker](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=brackets-20261227)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/aangerk/brackets-20261227/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=brackets-20261227)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/aangerk/brackets-20261227/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=brackets-20261227)

Entry for the make.fun bounty "First to pass: balanced brackets checker": for each line of the input file, report whether its brackets `() [] {}` are balanced and properly nested — every opener closed later on the same line, in reverse order of opening. Every other character is ignored entirely, wherever it stands (inside quotes, after a backslash, in comments, angle brackets, look-alike Unicode brackets).

## How it works

`main.ts` (Node.js 22, standard library only) scans the input **byte by byte**, which is exact for this task:

- The only bytes that matter are LF and the six ASCII brackets. No byte of a multi-byte UTF-8 sequence is below 128, so no ignored character — emoji, BOM, NUL, full-width brackets, U+2028/U+2029 and other separators — can masquerade as a bracket, and no decoding is needed.
- A line ends at an LF and nowhere else, so empty lines anywhere (first, last, or a file of LFs only) each get their own verdict; nothing is trimmed.
- Open brackets live on an explicit, growable stack — no recursion — so nests 10,800 deep (the stated bound) or far deeper are fine.
- Once a line is known unbalanced, the rest of it is skipped with a native `indexOf` for the next LF; state never carries across lines.
- Output is exactly one lowercase `true`/`false` plus LF per input line, byte for byte, in input order. No randomness, no clock, no network: two runs write identical bytes.

## Run it

```sh
node main.ts
```

Reads the single `.in` file in `/input` (or `$MAKEFUN_INPUT_DIR`) and writes the matching `.out` file to `/output` (or `$MAKEFUN_OUTPUT_DIR`).

Verified against all five public examples in the competition kit (byte-identical outputs, including the 500,000-line and 1,000,000-byte-line cases, each well under its time cap) plus hand-made edge cases: first/last empty lines, crossing kinds, quotes/backslashes/angle brackets, VT/FF/U+0085/U+2028/U+2029 separators, BOM/NUL/emoji, 10,800-deep nests, and 40,000-bracket lines.
