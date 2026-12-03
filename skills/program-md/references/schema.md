# Programme JSON

One programme is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any unknown field is an error.

## Top level

| Field | Required | What it holds |
| --- | --- | --- |
| `event` | yes | The event. See below. |
| `items` | yes | The running order, in order. At least one real entry. |
| `kind` | no | `concert` (default), `play` or `ceremony`. Sets the cover label and the heading above the people. |
| `theme` | no | `concert` (default), `playbill`, `recital`, `memorial` or `jazz`. See [themes.md](themes.md). |
| `paper` | no | `a4` (default) or `letter`. A4 folds to A5 pages. Letter folds to half-letter pages. |
| `lang` | no | Language tag. Default `en`. Built-in words for `en`, `en-US`, `pt`, `es`, `fr`, `de`. `ar`, `he`, `fa` and `ur` run right to left. |
| `people` | no | Groups of performers or cast. |
| `crew` | no | Credits: `{ "role": "Director", "name": "..." }`. |
| `welcome` | no | A short welcome, up to 1200 characters. |
| `acknowledgements` | no | Thanks, up to 900 characters. |
| `sponsors` | no | Plain names, up to 40. No logos. |
| `times` | no | `durations` (default), `clock` or `none` beside each entry. `none` for a ceremony. |
| `contents` | no | `true`, `false` or `"auto"` (default). Auto adds a contents list for two or more sections, or a long booklet. |
| `runningTime` | no | `true` or `false`. Prints the total running time. Default true; false for a ceremony. |
| `labels` | no | Override printed words, such as `{ "interval": "Pause" }`. Keys: see below. |

## event

| Field | Limit | What it holds |
| --- | --- | --- |
| `title` (required) | 120 | The name of the event, or of the person for a memorial. |
| `subtitle` | 160 | A second line: the programme, or dates of a life. |
| `organiser` | 100 | Who presents it. |
| `date` | | `YYYY-MM-DD`. |
| `time` | | 24-hour `HH:MM`. |
| `timezone` | 60 | IANA name such as `Europe/London`. Shows a zone name beside the time. |
| `venue`, `address` | 120, 160 | Where. |
| `webUrl` | 200 | The `http(s)` address of the phone page. Printed as a QR code on the back cover. |

## items

Each entry has a `type`. The default is `piece`.

| `type` | Use for |
| --- | --- |
| `piece` | A work, a tune, a set. |
| `song`, `hymn` | Sung items. Put the words in `text` only when you may print them. |
| `reading` | A reading or poem. |
| `speech` | A welcome, tribute or address. |
| `scene` | A scene in a play. |
| `moment` | A moment with no author: a vow, a silence. |
| `section` | A heading such as "Part One" or "Act Two". It has a `title` and a `subtitle`, and no time. |
| `interval` | An interval. `minutes` is required. |

Other fields on an entry:

| Field | Limit | What it holds |
| --- | --- | --- |
| `title` | 140 | Required, except for an interval. |
| `subtitle` | 120 | A setting or a movement. |
| `by` | 100 | The composer, author or writer. |
| `performers` | 240 | Text, or a list of up to 20 names. |
| `minutes` | 0 to 600 | Whole minutes. Without it, the running time is approximate. |
| `text` | 1800 | Words: lyrics or a reading. A blank line starts a new stanza. |
| `note` | 900 | A programme note. A blank line starts a new paragraph. |

## people and crew

```json
"people": [
  { "heading": "Cast", "members": ["Maya Thornton", { "name": "Oscar Adeyemi", "role": "Mr Tock", "bio": "Short bio, 360 characters at most." }] }
],
"crew": [{ "role": "Director", "name": "Ms Eleanor Prosser" }]
```

A member is a name, or an object with `name` (80), `role` (80) and `bio` (360). Up to 20 groups of up to 80 members. The first group without a heading gets the default: Performers, Cast or Taking part.

## labels

`labels` overrides the words the engine prints. The keys are: `kindConcert`, `kindPlay`, `kindCeremony`, `peopleConcert`, `peoplePlay`, `peopleCeremony`, `crew`, `thanks`, `supporters`, `welcome`, `contents`, `atAGlance`, `order`, `notes`, `continued`, `interval`, `date`, `time`, `venue`, `organiser`, `starts`, `endsAbout`, `runningTime`, `about`, `noInterval`, `withInterval`, `withIntervals`, `h`, `min`, `words`, `more`, `scanToRead`, `addToCalendar`, `jump`, and `type` (an object with `song`, `hymn`, `reading`, `speech`, `scene`, `piece`, `moment`).

## The booklet

The booklet has a cover, the contents and the running order, the people, the thanks, notes pages and a back cover. The page count is always a multiple of four, so the sheets fold and staple. `validate` reports the page count and the number of sheets.

## Example

```json
{
  "kind": "play",
  "theme": "playbill",
  "event": { "title": "The Clockmaker's Garden", "date": "2027-06-18", "time": "18:00", "timezone": "Europe/London", "venue": "Millbrook School Hall" },
  "items": [
    { "type": "section", "title": "Act One" },
    { "type": "scene", "title": "The silent square", "subtitle": "Morning, the market square", "minutes": 8 },
    { "type": "interval", "minutes": 15 }
  ],
  "people": [{ "heading": "Cast", "members": [{ "name": "Maya Thornton", "role": "Pip" }] }]
}
```
