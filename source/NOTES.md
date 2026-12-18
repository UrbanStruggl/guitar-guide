# Source for "First Seven Weeks of Guitar"

The guide is one self-contained HTML page. It is built from small pieces so each part can be edited alone.

## Rebuild and publish
1. Bump the cache name in `../sw.js` (`guitar-vN`): this is also the version tag shown in the header.
2. `python3 -I tools/build.py` then rename `first-six-weeks.html` to `first-six-weeks.built.html`.
3. `python3 -I tools/make_index.py` writes `../index.html` (adds app tags and the update-button script).
This reads `backup-v8-published.html` (the base page) and the pieces in `frag/`, and writes `first-six-weeks.html`.
`first-six-weeks.built.html` is the last build, which is also what runs at the live site (`../index.html` adds the app manifest and service worker).

## Layout
- `frag/start.*` Start tab (gear, parts of the guitar, how to hold, how to read guides)
- `frag/learnplay.*` Learn, Play, Songs and Practice sections
- `frag/tabs.*` How to read tab
- `frag/help.*` FAQ, troubleshooting, glossary, safety
- `frag/coach.*`, `frag/plan.js` Today's lesson and week unlocking
- `frag/chordanim.*` "Show me" chord animation and video links
- `frag/tokens.css`, `frag/theme.css` Warm studio look
- `widget/` Android Home Screen widget ("Guitar Practice")

## Decisions worth remembering
- Look: warm studio (parchment, espresso, brass accent), tasteful motion only.
- Tabs: Start, Learn, Tabs, Play, Songs, Practice, Help.
- Finger colours are fixed: 1 orange, 2 blue, 3 raspberry, 4 green.
- The header guitar is a picture (made by the user's ChatGPT), shrunk and embedded in `backup-v8-published.html`; the "Parts of the guitar" diagram reuses it with numbered markers placed in `frag/start.js`.
- Progress is saved only in the browser (`localStorage` keys start with `g6-`).
- Sound is synthesised in the page (no audio files).
- Dec 2026: "Warm modern" restyle (`frag/modern.css`, loaded last): sans-serif headings, crisp cards, solid buttons, no paper texture. Wood grain kept in the header only.
- When `index.html` changes, bump the cache name in `sw.js` (`guitar-vN`) BEFORE running the build. The build reads that number and shows it as the version tag (vN) in the top-left of the header, so the tag always matches what installed apps have.
- The page starts with a doctype, `<meta charset>` and a viewport tag (added by the build). Without the viewport tag phones showed a shrunk desktop page.
- When an installed copy downloads a newer version, an "Update" button appears beside the version tag; clicking it reloads into the new version. The service worker fetches fresh files (skipping the browser cache) when installing an update.
