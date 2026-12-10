<div align="center">

# dash4U

**All your projects, tasks and deadlines in one calm command center.**

A local-first project dashboard with a drag-and-drop board, project detail views, and two-way GitHub issue sync.

> **Built for study, shared as a base.** dash4U started as a learning project and is open-source so you can study it, fork it, or use it as a starting point for your own dashboard.

[![React](https://img.shields.io/badge/React-19-101115?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-101115?style=flat-square&logo=vite&logoColor=FFD62E)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-101115?style=flat-square&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com)
[![GitHub sync](https://img.shields.io/badge/GitHub-two--way_sync-c9f45b?style=flat-square&logo=github&logoColor=101115)](#github-sync)
[![Local-first](https://img.shields.io/badge/data-local--first-c9f45b?style=flat-square)](#data--privacy)
[![License: MIT](https://img.shields.io/badge/license-MIT-c9f45b?style=flat-square)](LICENSE)

<img src="docs/screenshots/overview.png" alt="dash4U overview" width="920" />

</div>

## Why dash4U

dash4U is a single, private workspace for the work you actually look at every day. No account, no backend, no second app to keep in sync. Projects and tasks live in your browser; GitHub is a sync target, not another home to maintain.

- **See the whole picture** — live counts for active projects, open tasks, work due this week and recently shipped.
- **Move work forward** — drag cards across four stages, tick tasks off, or open a project to see its progress ring and full task list.
- **Keep GitHub in step** — import repositories as projects, pull issues onto the board, and push status and title changes back.

## Screenshots

### Projects and board

| Projects | Board |
| :---: | :---: |
| ![Projects grid with search and filters](docs/screenshots/projects.png) | ![Drag-and-drop board with four stages](docs/screenshots/board.png) |

### Project detail and GitHub sync

| Project detail | GitHub sync |
| :---: | :---: |
| ![Project drawer with progress and tasks](docs/screenshots/project-detail.png) | ![Importing repositories from GitHub](docs/screenshots/github-sync.png) |

## Features

- **Overview** — time-aware greeting, stat tiles, closest-deadline projects, an "up next" list you can tick off, and recently shipped work.
- **Projects** — searchable grid with status filters. Every card opens a detail drawer with progress, members, deadline, tasks, edit and delete.
- **Board** — To do, In progress, Review and Done. Drag cards between stages, filter by project, add or edit tasks.
- **GitHub sync** — import repositories, map issues to tasks, and push task changes back. See [GitHub sync](#github-sync).
- **Settings** — display name, five accent palettes, JSON export/import, demo reset and full clear.
- **Local-first** — everything persists to `localStorage`; the GitHub token never leaves this browser.

## Quick start

```bash
npm install
npm run dev
```

Open <http://localhost:5173>.

```bash
npm run build     # production build in dist/
npm run preview   # serve the production build
```

## GitHub sync

dash4U calls the GitHub REST API directly from the browser — there is no server in between.

1. Open **Projects → GitHub sync** (or **Settings → GitHub → Connect GitHub**).
2. Paste a personal access token:
   - **Fine-grained token:** grant **Issues: read & write** and **Metadata: read** on the repositories you want.
   - **Classic token:** the `repo` scope (private repositories) or `public_repo` (public only).
3. Pick repositories from the searchable list and import. Each repository becomes a project.

### What syncs

| Action in dash4U | Effect on GitHub |
| --- | --- |
| Complete or reopen a task | Closes or reopens its issue |
| Edit a task title | Updates the issue title |
| Create a task (option on) | Opens a new issue |
| Sync a project or **Sync all** | Pulls new and updated issues; pull requests are ignored |
| Delete a task or project | **No change** — GitHub issues are never deleted |

**Issue → task mapping:** closed issues become **Done**; labels such as `priority: high`, `p1`, `needs review` or `in progress` map to priority and stage. Existing linked tasks track remote titles and open/closed state.

Disconnecting pauses sync but keeps project links, so you can reconnect later without losing work. Use **Sync** in a project drawer for a single repository, or **Sync all projects** in the dialog.

## Data & privacy

Everything lives in your browser's `localStorage` under `dash4u:workspace:v1`. There are no accounts, analytics or background requests. The GitHub token is stored in that same local payload and sent only to `api.github.com` when you trigger a sync.

Use **Settings → Export backup** to move a workspace between browsers, and **Import backup** to restore it.

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 19 + Vite 8 |
| Styling | Tailwind CSS 4, custom theme tokens and accent palettes |
| State | React state + `localStorage` persistence |
| Icons | Hand-drawn inline SVG set |
| GitHub | Direct browser calls to the GitHub REST API |

## Project structure

```
src/
  App.jsx                 state, persistence, view routing, GitHub actions
  index.css               theme tokens, accent palettes, component classes
  lib/
    data.js               seed data, localStorage load/save, colors
    format.js             dates, due labels, progress, greetings
    theme.js              task/project status and priority metadata
    github.js             GitHub REST client, token and error handling
    sync.js               issue → task mapping and merge logic
  components/
    Sidebar.jsx           fixed navigation shell
    ProjectCard.jsx       project summary card
    ProjectDrawer.jsx     slide-over project detail
    ProjectDialog.jsx     create/edit project
    TaskDialog.jsx        create/edit task
    GitHubDialog.jsx      connect, import repositories, sync
    Toast.jsx             sync notifications
    Modal.jsx, Bits.jsx   shared modal, avatars, progress, ring, pills
  pages/
    Overview.jsx  Projects.jsx  Board.jsx  Settings.jsx
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server on port 5173 |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

## License

dash4U is open-source under the [MIT License](LICENSE).

You are free to use, copy, modify, merge, publish, distribute, sublicense and sell copies of this software, as long as the copyright and permission notices are kept. The software is provided **"as is"**, without warranty of any kind.

Copyright © 2026 Rafael Hayafuzi.

---

<div align="center">
<sub>Built for one person who wants to see everything at once. Runs entirely in your browser.</sub>
</div>
