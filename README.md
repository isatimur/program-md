# program-md

[![CI](https://github.com/isatimur/program-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/program-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/program-md)](https://github.com/isatimur/program-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-0e0f11)](https://isatimur.github.io/program-md/)

Give your agent the running order and the people, get a printed programme for your concert, play or ceremony.

![A concert booklet laid flat, a one-page sheet and the same programme on a phone](site/shots/booklet-sheet.jpg)

program-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/program-md/

## What it does

- Turns a running order and a list of people into one small JSON file, then into three outputs: a folded booklet, a one-page sheet and a phone page.
- Adds up the running time, with the interval, and the finish time.
- Sets the booklet for saddle-stitch printing: A4 sheets fold to A5 pages, Letter sheets to half-letter pages. The page count is a multiple of four, padded with notes pages, and the sheets come in the right order for double-sided printing.
- Prints a QR code on the back cover that points to the phone page.
- Ships five themes, each with its own type and layout: concert hall, theatre playbill, school recital, memorial service and jazz club.
- Escapes all user text. Arabic and Hebrew run right to left, and the booklet binds on the right.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/program-md
/plugin install program-md@program-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/program-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/program-md render programme.json --out-dir out
```

## Ask your agent

> Make a programme for our spring concert on 12 March at 19:30 in St Brannock's Hall. Two halves with a 20-minute interval. Here is the running order and the orchestra list.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and show you the running time and finish time.
4. Show your programme in three themes, so you can pick one.
5. Render the booklet, the sheet and the phone page, and open them.

The skill never invents dates, names, bios or the words of a song.

## Themes

| | |
| --- | --- |
| ![Concert theme cover](site/shots/concert-cover.jpg) **concert**: midnight blue and gold, Garamond | ![Playbill theme cover](site/shots/playbill-cover.jpg) **playbill**: red velvet and a fat display face |
| ![Recital theme cover](site/shots/recital-cover.jpg) **recital**: round letters, numbered cards | ![Memorial theme cover](site/shots/memorial-cover.jpg) **memorial**: pale stone, a low sun |
| ![Jazz theme cover](site/shots/jazz-cover.jpg) **jazz**: a blue record, amber condensed type | |

More in [skills/program-md/references/themes.md](skills/program-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/program-md.mjs <command>`.

```text
program-md validate <programme.json>
program-md timing   <programme.json> [--json]
program-md render   <programme.json> [--format booklet|pages|sheet|web|all] [--theme <id>] [--paper a4|letter]
                    [--out file.html | --out-dir folder]
program-md preview  <programme.json> [--themes a,b,c] [--out previews.html]
program-md pdf      <file.html> [--out file.pdf]    # only when Playwright is installed
program-md themes
```

To print the booklet: double-sided, flip on the short edge, margins none, background graphics on. Fold the stack and staple the fold.

The input format is in [skills/program-md/references/schema.md](skills/program-md/references/schema.md) and [schema/program-md.schema.json](schema/program-md.schema.json). The programmes in [examples/](examples/) are fictional.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper x output prints to the right page count (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
