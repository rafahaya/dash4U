# dash4U

A personal project command center. See every project, task and deadline in one place: an overview with the numbers that matter, a project grid with a detail drawer, a drag-and-drop board, and settings that keep everything local.

![dash4U](https://img.shields.io/badge/version-1.0-c9f45b?style=flat-square) ![stack](https://img.shields.io/badge/React%2019%20%2B%20Vite%20%2B%20Tailwind%204-101115?style=flat-square)

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173.

```bash
npm run build     # production build in dist/
npm run preview   # serve the production build
```

## What's inside

- **Overview** — time-aware greeting, live stat tiles (active projects, open tasks, due this week, momentum), closest-deadline project cards, an "up next" task list you can tick off, and recently shipped work.
- **Projects** — searchable grid with status filters. Click any card to open the detail drawer: progress ring, team, deadline, task list, edit and delete.
- **Board** — four stages (To do, In progress, Review, Done), drag cards between them, filter by project, add or edit tasks.
- **GitHub sync** — connect a repository, import issues as tasks, and push task changes back to GitHub. See below.
- **Settings** — display name, accent color (lime, violet, sky, peach, rose), JSON export/import, demo reset and full clear.

## GitHub sync

dash4U talks directly to the GitHub REST API from your browser — there is no server in between.

1. Open **Projects → GitHub sync** (or **Settings → GitHub → Connect GitHub**).
2. Paste a personal access token:
   - **Fine-grained token:** grant **Issues: read & write** and **Metadata: read** on the repositories you want.
   - **Classic token:** the `repo` scope (needed for private repositories; `public_repo` is enough for public ones).
3. Connect, pick repositories from the list, and import. Each repository becomes a project.

What syncs:

- **Pull:** issues become tasks. Closed issues map to **Done**; labels like `priority: high`, `needs review` or `in progress` map to priority and stage. Pull requests are ignored.
- **Push:** completing or reopening a task opens/closes its issue; editing a task title updates the issue title. New tasks can optionally be created as issues (on by default for linked projects).
- **Scope:** deleting a task or project never deletes anything on GitHub. Disconnecting stops sync but keeps the local links intact.

Use **Sync** in a project drawer or **Sync all projects** in the GitHub dialog to refresh on demand. The token is stored only in this browser's `localStorage`.

## Data

Everything lives in your browser's `localStorage` under `dash4u:workspace:v1`. No backend, no accounts, no tracking. Seed data is generated relative to today so the dashboard always looks alive on first run. Use **Settings → Export backup** to move your workspace between browsers.

## Project structure

```
src/
  App.jsx                 state, persistence, routing between views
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
