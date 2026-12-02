# invitation-md

[![CI](https://github.com/isatimur/invitation-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/invitation-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/invitation-md)](https://github.com/isatimur/invitation-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-2b1b30)](https://isatimur.github.io/invitation-md/)

Tell your agent about the day, get invitations to print, a save-the-date and an RSVP page.

![An engraved wedding invitation, a garden save-the-date, a party envelope and a deco RSVP page, all made by invitation-md](site/og.png)

invitation-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/invitation-md/

## What it does

From one small JSON file about your event, it makes:

- an invitation, 5×7 in or A5, with a back for the day's plan;
- a 4×6 in save-the-date postcard;
- a details card: when, where, dress code, notes, how to reply;
- envelopes, DL or A7, one per guest from a CSV;
- an RSVP web page: one static file that opens the guest's email app with the reply, or sends it to your own form. It stores nothing.

Five themes, each with its own type and drawn ornaments. Built-in words in English, Portuguese, Spanish, French and Arabic. Arabic, Hebrew, Persian and Urdu read right to left. All text is escaped. The type shrinks to fit each card.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/invitation-md
/plugin install invitation-md@invitation-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/invitation-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/invitation-md render party.json --guests guests.csv
```

## Ask your agent

> Make invitations for Pip's fifth birthday. Saturday 17 April, 11 till 1, Bramble Park Pavilion. Replies to maya@example.com by the 5th.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show your invitation in three themes, so you can pick one.
5. Render every card and the RSVP page, and open them for you to print.

The skill never invents names, dates, places or reply addresses.

## Themes

| | | |
| --- | --- | --- |
| ![Engraved: navy script on white cotton](site/shots/engraved.jpg) **engraved** | ![Garden: leaf sprays and blush roses](site/shots/garden.jpg) **garden** | ![Minimal: big serif and one cobalt dot](site/shots/minimal.jpg) **minimal** |
| ![Party: bunting, confetti and an age badge](site/shots/party.jpg) **party** | ![Deco: gold foil on deep green](site/shots/deco.jpg) **deco** | |

More in [skills/invitation-md/references/themes.md](skills/invitation-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/invitation-md.mjs <command>`. Without a clone, use `npx github:isatimur/invitation-md <command>`.

```text
invitation-md validate <event.json> [--guests guests.csv]
invitation-md render   <event.json> [--card invitation|save-the-date|details|envelopes|rsvp|all]
                       [--theme <id>] [--size 5x7|a5] [--envelope dl|a7] [--guests guests.csv]
                       [--out file.html | --out-dir folder]
invitation-md preview  <event.json> [--themes a,b,c] [--out previews.html]
invitation-md pdf      <file.html> [--out file.pdf]    # only when Playwright is installed
invitation-md themes
```

The input format is in [skills/invitation-md/references/schema.md](skills/invitation-md/references/schema.md) and [schema/invitation-md.schema.json](schema/invitation-md.schema.json). The six examples in [examples/](examples/) are invented, one in Portuguese and one in Arabic.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x card x size prints on the right pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
