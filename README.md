# DevCircle

DevCircle is a fictional student developer club and a front-end portfolio demo.

**[Open the live demo](https://vishnureddy-code.github.io/devcircle-landing/)**

## Explore
- Open site-wide search from the header, or press / or Ctrl/Cmd + K. Use the arrows and Enter to open an event, project brief, or track.
- Browse and sort six sample events, then return to your saved or recently opened events.
- Open event details to save or unsave an event, copy a shareable link, or download an explicitly marked demo event as an .ics calendar file.
- Open **Saved** to download one calendar of all your saved demo events (even if a search or category hides some cards). Each entry is marked fictional and does not register you.
- Try three project briefs, browse the FAQ, and pick a starter track.
- Find three working [portfolio tools](https://vishnureddy-code.github.io/devcircle-landing/#tools) from search or the page. Their GitHub links use the official project names.
- Switch themes or browse on mobile. In **About and FAQ → What happens when I save something?**, reset this demo’s saved events, recent history, theme and starter track. The confirmation leaves unrelated browser data and downloaded calendar files untouched. The interactive controls work without an account.

## Run locally

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. The current page uses semantic HTML, plain CSS, inline SVG, and vanilla JavaScript. No build step, dependencies, cookies, or account are required for the demo. The original Tailwind files are retained in the repository but are not loaded by the current page.

Run the calendar export tests with Node.js 18 or newer: `node --test calendar.test.cjs`.

To check local-data reset in a browser, save two sample events, open one, switch themes and select a starter track. Cancel the reset once and confirm the choices remain. Then confirm it, reload, and verify no saved or recent events remain, the dark theme returns, and the track result is hidden. If the browser denies access to local storage, the page resets its current state and warns that preferences may return on reload.

Events are fictional. The page does not register visitors or collect personal information; theme, track, saved events, and recently opened events are stored only in the current browser. The website is hosted by GitHub Pages.

Project by **[P. Vishnu Vardhan Reddy](https://github.com/vishnureddy-code)** · B.Tech Computer Science Engineering, SRM IST · Class of 2029.
