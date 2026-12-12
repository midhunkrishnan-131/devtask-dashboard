# DevTask — Task Management Dashboard

A responsive, keyboard-accessible task dashboard built with semantic HTML, CSS and vanilla JavaScript. It fetches tasks from the public JSONPlaceholder API and stores user changes in browser `localStorage`.

## Tech used

- HTML5 (semantic landmarks, labelled forms)
- CSS3 (responsive layouts, visible focus, reduced-motion support)
- Vanilla JavaScript (fetch API, localStorage)
- JSONPlaceholder public REST API (no key needed)
- Node.js scripts with Playwright and Lighthouse for verification and evidence capture

## Features

- Three views: Dashboard, All tasks, and Create a task.
- Real API request to `https://jsonplaceholder.typicode.com/todos?_limit=24` (no API key).
- Search by task title or description; filter by status; sort by newest, oldest, or title.
- Create, complete/reopen, and delete tasks.
- Browser persistence through `localStorage`.
- Loading skeleton, empty state, error state with retry, and successful data state.
- Semantic landmarks, explicit form labels, skip link, live status announcements, visible keyboard focus, and reduced-motion support.
- Responsive layouts for narrow phones, tablets, desktop, and landscape phones.

## Run locally

The app uses `fetch`, so run it from a local HTTP server rather than opening `index.html` as a `file://` URL.

### Python

```bash
python -m http.server 5500
```

Open <http://localhost:5500>.

### VS Code

Open this folder in VS Code and use the Live Server extension, then open the local URL it provides.

## API and persistence notes

The app makes a GET request to JSONPlaceholder. JSONPlaceholder is a public demo API: its todos are sample data and it does not provide durable write operations for this project. New tasks and status/deletion changes are therefore managed locally and persisted in this browser using `localStorage`. The remote sample tasks are read-only demo records from the app's perspective. Clearing browser storage removes locally saved tasks.

There is no API key in this project. If a future API requires a secret key, it must not be placed in browser JavaScript or HTML because frontend code and network requests are visible to every visitor. A small backend proxy would keep the key in a server-side environment variable and expose only the required safe endpoints to the frontend.

## Demonstrating the four states

Use the QA query parameter to force each visual state without modifying source code:

| State | URL |
|---|---|
| Success | `http://localhost:5500/?state=success` |
| Empty | `http://localhost:5500/?state=empty` |
| Error with retry | `http://localhost:5500/?state=error` |
| Loading skeleton | `http://localhost:5500/?state=loading` |

The loading preview intentionally remains visible so it can be captured. In normal mode (no `state` query parameter), the app performs the real API request and displays the loading skeleton while the request is pending. The error preview includes a Retry button that calls the live API.

For evidence, capture each state at desktop and mobile widths and save the images under `evidence/states/`. Do not present the forced preview as proof of a real network failure; use DevTools Network throttling/offline mode to additionally test an actual failed or slow request.

## Responsive test matrix

Test these viewport sizes in browser DevTools and capture one screenshot at each size:

- 320 × 640 (small phone)
- 768 × 1024 (tablet)
- 1024 × 768 (small desktop)
- 1440 × 900 (large desktop)
- 844 × 390 (landscape phone; adapt to the device under test)

Suggested screenshot names: `viewport-320.png`, `viewport-768.png`, `viewport-1024.png`, `viewport-1440.png`, and `viewport-landscape.png`.

## Keyboard-only test

1. Reload the page and do not touch the mouse.
2. Press Tab; the Skip to main content link should receive focus and be visibly outlined.
3. Press Enter to skip the sidebar/header and move focus to the main content.
4. Use Tab/Shift+Tab to reach the navigation links and activate All tasks with Enter.
5. Tab to the search field; type a search phrase. Use Tab to reach status and sort filters, then use arrow keys to change selections.
6. Activate a task's completion control with Space or Enter; confirm its accessible name and pressed state update.
7. Navigate to Add a task, fill the title and optional fields, and submit with Enter.
8. Confirm the task appears in the task list and the live status message is announced.

All interactive controls use native links, buttons, inputs and selects. Focus indicators are defined with `:focus-visible`.

## Self-review record (Part B)

This is a review checklist to complete against the actual browser build. Record the date, browser/version, findings, and fixes in `docs/SELF_REVIEW.md`. No browser screenshots, screen recordings, or Lighthouse scores are claimed by this source package.

- [ ] Resize: 320, 768, 1024, 1440 and landscape phone.
- [ ] Console: no uncaught errors or warnings during load, navigation, search, create, toggle, delete, retry.
- [ ] Keyboard: complete primary journey without a mouse; visible focus at each step.
- [ ] Slow 3G: observe skeleton, delayed API response, and recovery; test offline error and retry.
- [ ] Lighthouse: run mobile and desktop audits; target 90+ in Performance, Accessibility, Best Practices and SEO.
- [ ] View Source: confirm semantic landmarks, heading hierarchy, labels, meta description, and that no content is injected as the only page structure.

### Lighthouse instructions

1. Serve the app over localhost and open Chrome DevTools → Lighthouse.
2. Run a Mobile audit and a Desktop audit in a clean profile, with extensions disabled.
3. Save the HTML/JSON report or screenshots in `evidence/lighthouse/`.
4. If any category is below 90, record the exact failing audits and the corrective action needed. Scores depend on the machine, browser, network, and Lighthouse version; they cannot be honestly guaranteed from source inspection alone.

### Page weight and image optimisation

The app contains no raster images or icon-font files, so there are no large image assets to compress and no below-the-fold images to lazy-load. Decorative icons are text glyphs and the layout is CSS. The Google Fonts stylesheet is an external network dependency; if offline/low-weight operation is important, replace it with locally hosted, subsetted WOFF2 fonts and use `font-display: swap`. Record actual transferred bytes from DevTools Network (Disable cache, reload, filter by Img/All) before and after any optimisation in `docs/SELF_REVIEW.md`. This repository does not claim measured before/after page-weight values.

## Interview simulation (Part C — speaking notes)

1. **What does it do?** DevTask lets me view, search, filter and manage a personal task list in one responsive dashboard.
2. **Structure:** `index.html` contains the semantic shell, navigation, header, main landmark, three view sections, labelled form, and footer. `styles.css` owns visual tokens, layout, focus styles, and responsive breakpoints. `app.js` owns API loading, routing by hash, state rendering, form validation, task actions and local persistence. I kept the app framework-free so the data flow is easy to inspect.
3. **Breakpoints:** 1100px changes the sidebar and card grid for compact desktops/tablets; 767px switches to the mobile header and single-column form; 380px tightens spacing for narrow devices. A landscape-phone media query reduces vertical chrome and keeps the stats in one row when space allows. These are layout-content breakpoints, not device-brand breakpoints.
4. **Slow connection:** the normal API flow first renders skeleton rows and sets `aria-busy=true`. If the request fails, it shows a retry action; if saved data exists, it keeps that data visible and reports that the API is unavailable. Demonstrate with DevTools Network → Slow 3G, then Offline and Retry.
5. **Keyboard/screen reader:** the skip link is first in the tab order. Navigation uses real anchors; the active view is indicated with `aria-current`. Form controls have associated labels and validation text. Task completion uses native buttons with an accessible name and `aria-pressed`; result regions announce updates through `aria-live`. A real screen-reader test is still required before claiming a specific screen-reader experience.
6. **API key:** none. JSONPlaceholder is a public demo endpoint. If a key were needed, it would belong in a backend proxy, never the browser bundle.
7. **Largest asset:** there are no local image assets. The only notable external visual dependency is the Google Fonts stylesheet/font files. For production, self-host a subsetted WOFF2 font and compare actual transfer size in DevTools.
8. **Hardest state/layout problem:** keeping dashboard counts, recent tasks, filters and the full list consistent after each action. I centralised rendering in `renderAll()` and persist the updated task array after mutations. The mobile toolbar wraps while search remains full-width.
9. **Another week:** add automated unit and end-to-end tests, a real backend for durable multi-device data, edit-task support, pagination, stronger API contract handling, and a documented screen-reader test matrix.

## Project structure

```text
devtask-dashboard/
├── index.html
├── styles.css
├── app.js
├── README.md
├── docs/
│   └── SELF_REVIEW.md
├── evidence/
│   ├── states/
│   ├── responsive/
│   ├── keyboard/
│   └── lighthouse/
└── .gitignore
```

## Automated evidence capture (added)

Install the development tools and start the server in separate terminals:

```bash
npm install
npm run install:browser
npm run serve
```

Then run:

```bash
npm run capture:evidence
npm test
```

The Playwright script writes four state screenshots to `evidence/states/`, five viewport screenshots to `evidence/responsive/`, a keyboard-event video and final screenshot to `evidence/keyboard/`, and a console findings file to `evidence/console-check.txt`. Review the generated files: an automated keyboard demonstration is not a replacement for a human keyboard-only run or a screen-reader test.

Run Lighthouse after the server is running:

```bash
npm run audit:lighthouse:mobile
npm run audit:lighthouse:desktop
```

Save the generated reports in `evidence/lighthouse/` and enter the actual scores in `docs/SELF_REVIEW.md`. The mobile and desktop audit scripts are convenience commands; Lighthouse results must be checked and not assumed to be 90+.

### Evidence honesty

The repository includes scripts and folders to generate evidence locally. It does not ship fabricated screenshots, screen recordings, Lighthouse scores, console results, or page-weight measurements. The reviewer should be able to reproduce the evidence using the commands above and inspect the actual generated outputs.
