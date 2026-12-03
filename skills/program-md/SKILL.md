---
name: program-md
description: Turn a running order and a list of people into a printed programme for a concert, play, recital, wedding, memorial service or club night. Builds a folded saddle-stitch booklet (A4 to A5, or Letter to half-letter), a one-page sheet and an offline phone page, with the running time added up. Use when the user wants a concert programme, a playbill, an order of service, a set list or a printed programme for an event.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/program-md/
  repository: https://github.com/isatimur/program-md
---

# program-md

Turn the user's running order and people into a programme. One JSON file goes in. Four HTML files come out: a booklet in sheet order for printing, the same pages in reading order, a one-page sheet, and a phone page.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/program-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/program-md.mjs" help`. Keep the quotes. In a clone of the repository, `node cli/program-md.mjs` runs the same engine. Without a clone, `npx github:isatimur/program-md <command>` runs it too.

Below, `ENGINE` stands for the full path to `scripts/program-md.mjs`.

## Rules

- **Never invent facts.** Use only the dates, times, venues, names, roles, lengths and bios the user gives. Ask for what is missing. Do not write a bio, a welcome note or a programme note the user did not supply.
- **Words of songs, hymns and readings.** Put words in `text` only when the user supplies them, or when they are in the public domain or original to the user. Never type lyrics from memory for a song that may be in copyright. For those, list the title and the writer, and tell the user to add the words if they hold the right to print them.
- **Sponsors are plain text.** List names only. Do not add logos or links.
- **Keep the user's words.** Fix spelling. Do not add slogans, quotes or praise.
- **Keep the user's files.** Do not overwrite or delete their notes or JSON.
- **Be gentle with a memorial service.** Keep the tone plain and quiet. Do not add religious content the user did not give.
- Write the programme in the user's language. Set `lang` (`en`, `en-US`, `pt-PT`, `es`, `fr`, `de`, `ar`, `he`, ...). Arabic, Hebrew, Persian and Urdu run right to left, and the booklet binds on the right.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet:

- The kind: `concert`, `play` or `ceremony` (a wedding, memorial or service). For a ceremony, ask which occasion, because it picks the mood.
- The event: title, date, start time, time zone (for example `Europe/London`), venue, who presents it.
- The running order, in order: each title, the composer or author, who performs, how many minutes. Intervals with their length. Acts or parts as sections.
- The people: performers or cast with roles, and short bios only if the user supplies them. Crew credits. Thanks. Sponsors.
- The web address where the phone page will live, if any. It becomes the QR code on the back cover.
- The paper: A4 (default) or US Letter.

If the user says "no questions", take the defaults: kind `concert`, theme `concert`, paper `a4`, language `en`. Say which defaults you took.

### 2. Write the JSON

Write `programme.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```json
{
  "kind": "concert",
  "event": { "title": "Spring Concert", "date": "2027-03-12", "time": "19:30", "timezone": "Europe/London", "venue": "St Brannock's Hall" },
  "items": [
    { "type": "section", "title": "Part One" },
    { "title": "Overture", "by": "W. A. Mozart", "performers": "The orchestra", "minutes": 4 },
    { "type": "interval", "minutes": 20 }
  ],
  "people": [{ "heading": "First violins", "members": [{ "name": "Elena Marsh", "role": "Leader" }] }]
}
```

### 3. Validate and check the time

```bash
node "ENGINE" validate programme.json
node "ENGINE" timing programme.json
```

Fix every error. Read the warnings: an entry without `minutes` makes the running time approximate, so ask the user for the length. Show the user the running time and the finish time, and ask them to confirm.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render three themes side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview programme.json --out programme-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 5. Render and open

```bash
node "ENGINE" render programme.json --theme concert --paper a4 --out-dir out
```

This writes four files: `*-booklet.html` (print this one), `*-pages.html` (reading order), `*-sheet.html` and `*-web.html`. Use `--format booklet` with `--out file.html` for one file.

Open the files. To print the booklet: double-sided, flip on the short edge, margins "None", background graphics on. Fold the stack in half and staple the fold. Home printers leave a white edge on the dark covers; a print shop can print to the edge.

`node "ENGINE" pdf out/programme-booklet.html --out booklet.pdf` writes a PDF when Playwright is installed. If it is not, tell the user to print from the browser.

The phone page is one file. Host it at the `event.webUrl` you used, so the QR code on the back cover reaches it.

## Report back

Tell the user the output folder, the theme and paper, the page count and sheets, the running time and finish time, and any warnings. Keep it short.

## Troubleshooting

- **A page text looks small.** That page was long, so its text shrank to fit. Shorten a note or the words, or split the entry.
- **The page count is higher than expected.** The count is always a multiple of four. Spare pages are notes pages before the back cover.
- **The order is wrong on the printed sheets.** Print double-sided and flip on the short edge. For a right-to-left language, the sheets are already set to bind on the right.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
