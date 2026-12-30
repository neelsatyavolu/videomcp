# video-mcp design

How videomcp.xanom.co looks (`site/`). Follows `~/MODERN DESIGN.md`; this file holds what is ours.

- **Idea: sorted.** A pile of clips becomes a filed shoot. The first thing on the page does exactly that.
- **Seen first:** the shoot, with nine clips that move between "As shot" and "Sorted".
- **Neutrals:** true gray, no warm or cool cast. Canvas, plane, well and tint, in light and dark. Tokens are at the top of `site/styles.css`.
- **Type:** Instrument Sans at 400, 500 and 600. Geist Mono for file names, commands and output only. Both are self-hosted.
- **Accent: record red.** Only the record dot in the logo, the playhead and the focus ring.
- **State:** green for keep, amber for reject, always on the word. Never red, so it can't be mistaken for the accent.
- **Motif: the clip.** A waveform drawn from the clip's kind: speech for A-roll, near silence for B-roll, black for a black clip. No filler pictures.
- **Radii:** clips 8, controls 9 to 10, wells 12, cards 16.
- **Signature movement:** clips travel from the folder to where they were filed, 24ms apart, on the one spring.
- **Scroll:** sections below the first screen rise 28px and fade in once (`startRise` in `site/app.js`). Only the script hides them.
- The page works without JavaScript: it shows the sorted shoot and the dry run.

The example shoot is the same nine clips everywhere. Keep names, topics, counts and reasons in step across the shoot, the terminal, the verdict and the report.
