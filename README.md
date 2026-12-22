# results.city

The Results City homepage. Plain HTML, CSS and a small script, hosted free on GitHub Pages.

- `index.html` — the whole page. Boost cards, copy and form settings live here.
- `css/tokens/` — the Results City design tokens, copied verbatim from the Claude Design handoff. Change colours, type and spacing here.
- `css/site.css` — page components, built on the tokens.
- `privacy/consent.js`: the YouTube notice. Nothing from YouTube loads before a yes. Use `data-yt-src` instead of `src` for any YouTube picture, and `MunyaoPrivacy.play()` for any player.
- `privacy/index.html`: the privacy policy. If it changes in a way that affects the YouTube choice, change `data-policy-date` on every page, and visitors are asked again.
- `fonts/`: Exo 2, kept here so that pages do not contact Google.
- `js/site.js` — hero player, video modal, form confirmation.

Forms post to FormSubmit and are delivered by email.

To publish a change, commit to `main`. GitHub Pages redeploys in about a minute.
