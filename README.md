# DevTask — Task Management Dashboard

A responsive, keyboard-accessible task dashboard built with semantic HTML, CSS and vanilla JavaScript. It loads sample tasks from the public JSONPlaceholder API and saves your changes in the browser with `localStorage`.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?logo=javascript&logoColor=black)
![Playwright](https://img.shields.io/badge/Playwright-testing-2EAD33?logo=playwright&logoColor=white)

## Features

- **Three views** with hash-based navigation: Dashboard, All tasks, and Add a task.
- **Dashboard overview** with total, completed, in-progress and completion-rate cards, plus a list of recent tasks.
- **API loading** from `https://jsonplaceholder.typicode.com/todos?_limit=24` (public demo API, no key required), with a connection indicator in the top bar.
- **Task management:** create tasks with a title, optional description (up to 500 characters), priority (low, normal, high) and due date; mark tasks complete or move them back to to do; delete tasks.
- **Search, filter and sort:** search by title or description, filter by status, sort by newest, oldest or title (A–Z), and clear all filters in one click.
- **Browser persistence** in `localStorage` under the key `devtask.tasks.v1`. Saved tasks are merged with the API sample tasks on load.
- **UI states:** loading skeleton, empty state, error state with a Retry button, and the normal success state. If the API fails but saved tasks exist, the saved tasks stay visible with a notice.
- **QA state previews** through a `?state=` query parameter (`success`, `empty`, `error`, `loading`).
- **Accessibility:** skip link, semantic landmarks, labelled form fields with inline validation, `aria-current` on the active nav link, `aria-pressed` on completion buttons, `aria-live` status and toast messages, visible `:focus-visible` outlines, and `prefers-reduced-motion` support.
- **Responsive layout** with breakpoints at 1100px, 767px and 380px, plus a landscape-phone layout.

## Tech stack

| Area | Technology |
|---|---|
| Markup | HTML5 (semantic landmarks, labelled forms) |
| Styling | CSS3 (custom properties, responsive media queries, reduced-motion support) |
| Logic | Vanilla JavaScript (Fetch API, `localStorage`, hash routing) |
| Data | JSONPlaceholder public REST API |
| Dev tooling | Node.js, Playwright, Lighthouse / Lighthouse CI |

The app itself has no runtime dependencies and no build step.

## Project structure

```text
devtask-dashboard/
├── index.html              # Page structure and the three views
├── styles.css              # Design tokens, layout, focus styles, responsive rules
├── app.js                  # API loading, routing, rendering, task actions, persistence
├── package.json            # npm scripts for serving, testing and audits
├── scripts/
│   ├── verify-app.mjs      # Playwright functional and overflow checks
│   └── capture-evidence.mjs# Playwright screenshots and keyboard recording
├── docs/
│   └── SELF_REVIEW.md      # Self-review checklist and notes
├── README.md
└── .gitignore
```

## Getting started

### Prerequisites

- A modern browser
- Python 3 (for the built-in static server) or any static file server
- Node.js, only if you want to run the Playwright checks or Lighthouse audits

### Run locally

The app uses `fetch`, so serve it over HTTP instead of opening `index.html` as a `file://` URL.

```bash
git clone https://github.com/midhunkrishnan-131/devtask-dashboard.git
cd devtask-dashboard
npm run serve        # runs: python -m http.server 5500
```

Or start the server directly:

```bash
python -m http.server 5500
```

Then open <http://localhost:5500>. In VS Code you can also use the Live Server extension.

### Development tools (optional)

```bash
npm install
npm run install:browser
```

With the server running in another terminal:

```bash
npm test                        # Playwright functional checks and horizontal-overflow checks
npm run capture:evidence        # Screenshots of states and viewports, keyboard recording
npm run audit:lighthouse:mobile
npm run audit:lighthouse:desktop
```

`npm test` and `npm run capture:evidence` use `http://127.0.0.1:5500` by default; set `BASE_URL` to point them elsewhere. The capture script writes to `evidence/`, which is created when it runs.

## Usage

- **Dashboard:** see your task summary and recent tasks, or jump to creating a task with **New task**.
- **All tasks:** type in the search field, choose a status filter and a sort order. Use the check button on a task to complete or reopen it, and the × button to delete it.
- **Add a task:** enter a title (required), and optionally a description, priority and due date, then select **Create task**.

### Previewing the UI states

| State | URL |
|---|---|
| Success | `http://localhost:5500/?state=success` |
| Empty | `http://localhost:5500/?state=empty` |
| Error with retry | `http://localhost:5500/?state=error` |
| Loading skeleton | `http://localhost:5500/?state=loading` |

Remove the query parameter to use the live API again. To test a real failed or slow request, use the Network panel in browser DevTools (offline mode or throttling).

### Data and API notes

JSONPlaceholder is a public demo API, so the sample tasks are read-only from the app's point of view. Tasks you create and any status or deletion changes are stored only in your browser. Clearing browser storage removes them. The project does not use an API key; if a future API needed a secret, it would belong behind a server-side proxy, never in frontend code.

## Roadmap

Possible improvements:

- Edit existing tasks
- Filter by priority and sort by due date
- A backend with a database for durable, multi-device storage
- Unit tests alongside the Playwright checks
- A documented keyboard and screen-reader test matrix

## Author

**Midhun Krishnan B**

- GitHub: [midhunkrishnan-131](https://github.com/midhunkrishnan-131)
- LinkedIn: [midhun-krishnan-342084436](https://www.linkedin.com/in/midhun-krishnan-342084436/)
