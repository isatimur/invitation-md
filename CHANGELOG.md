# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-02

First release.

### Added

- Agent skill `invitation-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes one event JSON file, validates it, shows three theme previews and renders every card.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Five outputs from one file: a 5×7 in or A5 invitation with an optional back, a 4×6 in save-the-date postcard, a details card, DL or A7 envelopes from a guest CSV, and a static RSVP page.
- The RSVP page stores nothing. It opens the guest's email app with the reply, or posts to the host's own https form. It has a map link and an "Add to calendar" file.
- Five themes: `engraved`, `minimal`, `garden`, `party` and `deco`, with SVG monograms and drawn ornaments.
- Dates and times in the event's language and time zone. Built-in words in English, Portuguese, Spanish, French and Arabic. Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Six invented examples, one in Portuguese and one in Arabic.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/invitation-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/invitation-md/releases/tag/v0.1.0
