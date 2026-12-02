# Event JSON

One event is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any field not listed here is an error.

## Required

| Field | Type | What it holds |
| --- | --- | --- |
| `event` | `wedding`, `birthday`, `baby-shower`, `dinner` or `launch` | Picks the built-in invitation line and the themes to preview. |
| `honourees` | list of 1 to 4 names, 60 characters each | The couple, the birthday child, the guest of honour, or the thing launched. |
| `date` | `YYYY-MM-DD` | The day. |
| `time` | `HH:MM`, 24 hour | The start time, at the venue. |
| `timezone` | IANA zone, e.g. `Europe/Lisbon` | The venue's time zone. The RSVP page and the calendar file use it. |
| `venue` | object | `name` (required, 100), `address` (240, new lines split lines), `city` (60, shown on the save-the-date), `map_url` (http or https). |
| `rsvp` | object | `method`: `email` or `link`. `email` for email mode. `url` (https) for link mode. `by` (`YYYY-MM-DD`, on or before the event). `note` (200). `max_party` (1 to 12, default 2). |

## Optional

| Field | Limit | What it holds |
| --- | --- | --- |
| `lang` | language tag | Default `en`. Built-in words for `en`, `pt`, `es`, `fr`, `ar`. `ar`, `he`, `fa`, `ur` read right to left. |
| `theme` | | `engraved` (default), `minimal`, `garden`, `party`, `deco`. See [themes.md](themes.md). |
| `size` | | `5x7` (default): 5×7 in invitation, 4×6 in details card. `a5`: A5 invitation, A6 details card. |
| `envelope` | | `a7` (default, 7¼×5¼ in) or `dl` (220×110 mm). |
| `hosts` | 160 | Who invites, e.g. "Margaret and David Ellery". |
| `age` | 0 to 130 | Shown as "turning 5" and in the party badge. |
| `invite_line` | 160 | Your own line before the names. Replaces the built-in one. |
| `end_time` | `HH:MM` | For the calendar file. Default: four hours after the start. |
| `date_text` | 80 | The printed date, e.g. "Saturday the nineteenth of June". Default: the date in `lang`. |
| `time_text` | 60 | The printed time, e.g. "at half past two o'clock". |
| `dress_code` | 60 | |
| `schedule` | up to 8 | `[{ "time": "16:00", "item": "Ceremony" }]`. `HH:MM` times are formatted for `lang`; other text stays as written. |
| `notes` | 600 | Parking, rooms, gifts. A blank line starts a paragraph; lines that start with `- ` make a list. |
| `photo` | | An https URL, or a `.jpg`, `.png`, `.webp`, `.gif` or `.svg` path next to the JSON. Local files are embedded, so each card stays one file. |
| `photo_alt` | 200 | What the photo shows. |
| `monogram` | 3 | Letters for the monogram. Default: the first letter of each name. |
| `return_address` | 240 | Printed on the envelopes. |
| `save_the_date_note` | 120 | The line under the save-the-date. Default "Invitation to follow". |
| `$schema` | | Lets editors check the file. |

## What prints where

- **Invitation front:** monogram, hosts, invitation line, names, age, date, time, venue, address, dress code, reply line.
- **Invitation back** (only when there is a schedule, notes, a map link or a photo): the day's plan, venue, map link, notes, photo.
- **Save-the-date:** names, date, city, the note.
- **Details card:** when (with time zone), where, the day, dress code, notes, how to reply.
- **Envelopes:** return address and monogram, then each guest's name and address.
- **RSVP page:** everything above, a map link, an "Add to calendar" file, and the reply form.

All text is escaped. HTML in any field shows as text; it never runs.

## Guest CSV

The first row is the header and needs a `name` column. Address columns, in print order: `address1`, `address2`, `address3`, then `city`, `region` and `postcode` on one line, then `country`. Or use one `address` column with lines split by `|`.

```csv
name,address1,city,postcode,country
"Hart, Clementine",The Mill House,Ashby Row,NR0 3XX,United Kingdom
```
