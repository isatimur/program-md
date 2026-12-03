# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `program-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, checks the running time, shows theme previews and renders the programme.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `timing`, `render`, `preview`, `pdf` and `themes`.
- Four outputs: an imposed saddle-stitch booklet, the same pages in reading order, a one-page sheet and an offline phone page with an add-to-calendar link.
- Booklet imposition for A4 to A5 and Letter to half-letter. The page count is padded to a multiple of four with notes pages. Sheet order is tested for left-to-right and right-to-left binding.
- Running time with intervals, clock times and the finish time, tested, including shows that pass midnight.
- A QR code on the back cover and the sheet, built by a small encoder in the engine.
- Five themes: `concert`, `playbill`, `recital`, `memorial` and `jazz`.
- Built-in words for English, US English, Portuguese, Spanish, French and German. Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Seven fictional example programmes, one in Portuguese.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/program-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/program-md/releases/tag/v0.1.0
