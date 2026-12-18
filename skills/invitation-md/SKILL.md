---
name: invitation-md
description: Make printed invitations and an RSVP page from a description of an event. One event file gives a 5×7 in or A5 invitation with a back for the day's plan, a 4×6 in save-the-date postcard, a details card, DL or A7 envelopes addressed from a guest CSV, and a static RSVP web page that replies by email or to the user's own form. Use for wedding invitations, birthday and kids' party invites, baby showers, anniversary and birthday dinners, launch parties, save-the-dates, RSVP pages and addressing envelopes.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/invitation-md/
  repository: https://github.com/isatimur/invitation-md
---

# invitation-md

Turn what the user says about their day into one small JSON file, and that file into cards to print and an RSVP page. Each card is one HTML file. The user opens it and prints it, or saves it as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/invitation-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/invitation-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/invitation-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/invitation-md.mjs`.

## Rules

- **Never invent facts.** Use only the names, dates, times, places, addresses and reply details the user gives. Ask for what is missing. Never make up a dress code, a schedule or a gift note.
- **Never invent an email address or a form link.** The RSVP needs one from the user.
- **The RSVP page collects nothing.** Say so plainly when you hand it over: in email mode it opens the guest's email app with the reply written out; in link mode it sends the form to the https address the user gave (their own form service). invitation-md stores no replies and runs no server.
- **Guest addresses are private.** Keep the guest CSV on the user's machine. Do not paste it anywhere else.
- **Keep the user's files.** Do not overwrite or delete their notes, JSON or CSV.
- Write the cards in the user's language and set `lang`. The engine has its own words in English, Portuguese, Spanish, French and Arabic. For another language, write `invite_line`, `save_the_date_note`, `date_text` and `time_text` yourself. Arabic, Hebrew, Persian and Urdu read right to left.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet:

- The kind of event: `wedding`, `birthday`, `baby-shower`, `dinner` or `launch`.
- Who it is for (`honourees`, 1 to 4 names) and who hosts (`hosts`, optional). For a birthday, the age if they want it shown.
- Date, start time and the time zone (a city is enough; you pick the IANA name, e.g. `Europe/Lisbon`).
- Venue name and address. A map link if they have one.
- How guests reply: an email address, or an https form link. A reply-by date.
- Optional: dress code, the day's plan (`schedule`), notes (parking, rooms, gifts), a photo, the return address for envelopes, and a guest list for envelopes.

If the user says "no questions", take the defaults: theme from the table below, size `5x7`, envelopes `a7`, no schedule, no notes. Say which defaults you took. You still need the names, date, time, place and a reply address.

### 2. Write the JSON

Write `event.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```json
{
  "lang": "en-US",
  "event": "birthday",
  "hosts": "Maya and Theo Lindqvist",
  "honourees": ["Pip"],
  "age": 5,
  "date": "2027-04-17",
  "time": "11:00",
  "end_time": "13:00",
  "timezone": "America/Chicago",
  "venue": { "name": "Bramble Park Pavilion", "address": "400 Larkspur Avenue\nMaple Falls", "map_url": "https://maps.example.com/bramble-park" },
  "schedule": [{ "time": "11:00", "item": "Bouncy castle opens" }, { "time": "12:15", "item": "Cake!" }],
  "rsvp": { "by": "2027-04-05", "method": "email", "email": "maya@example.com", "max_party": 4 }
}
```

For envelopes, write the guests to `guests.csv` with a `name` column and address columns: `address1`, `address2`, `city`, `region`, `postcode`, `country` (or one `address` column with lines split by `|`). Quote a value that has a comma.

### 3. Validate

```bash
node "ENGINE" validate event.json --guests guests.csv
```

Fix every error and run it again. Read the warnings too.

### 4. Show three themes

Skip this step when the user named a theme. Otherwise render the invitation front in three themes side by side and ask the user to pick one. The command picks three that suit the event; see [references/themes.md](references/themes.md).

| Event | Themes shown |
| --- | --- |
| wedding | engraved, garden, deco |
| birthday | party, garden, minimal |
| baby-shower | garden, party, minimal |
| dinner | deco, engraved, minimal |
| launch | minimal, deco, party |

```bash
node "ENGINE" preview event.json --out event-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 5. Render and open

```bash
node "ENGINE" render event.json --theme party --guests guests.csv --out-dir invitations
```

This writes `invitation.html`, `save-the-date.html`, `details.html`, `envelopes.html` (only with `--guests`) and `rsvp.html` into the folder. For one card, use `--card invitation` (or `save-the-date`, `details`, `envelopes`, `rsvp`) with `--out file.html`. `--size a5` makes an A5 invitation and an A6 details card. `--envelope dl` makes DL envelopes.

Open the files. To print: margins "None", "Background graphics" on, scale 100%. The invitation's second page is its back; print double-sided, flip on the long edge.

`node "ENGINE" pdf invitations/invitation.html` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

### 6. The RSVP page

`rsvp.html` is one static file. The user can put it on any web host (GitHub Pages, Netlify, their own site) and share the link, or print its address on the card. Remind them: the page keeps nothing, and replies arrive in their email or their own form service.

## Report back

Tell the user the folder, the files, the theme and the sizes, how replies reach them, and any warnings. Keep it short.

## Troubleshooting

- **Text looks small.** Long notes or a long schedule shrink the type to fit. Cut the notes, or use `--size a5`.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.
- **The wrong time zone on the RSVP page.** Set `timezone` to the IANA name of the venue's zone, not the user's.

## Related skills

When the job grows past invitation-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/invitation-md.

- `envelope-md`, when the invitations go out in addressed envelopes: `/plugin install envelope-md@artifacts`
- `seating-md`, when the RSVPs turn into a seating chart: `/plugin install seating-md@artifacts`
- `program-md`, when the day needs a printed programme: `/plugin install program-md@artifacts`
