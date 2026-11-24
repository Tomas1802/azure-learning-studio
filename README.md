# Azure Learning Studio

A personal, local learning platform for the **Microsoft Azure Administrator Associate (AZ-104)** certification, built from the 45-day study plan in `AZ-104 _ Plan detallado de 45 días.xlsx`.

It runs entirely in your browser. No account, no server, no API keys, no paid services.

**Live version:** https://tomas1802.github.io/azure-learning-studio/

> Progress is stored per web address. The live site and `localhost` keep **separate** data. To move progress between them, use *Settings → Download backup* on one and *Restore from backup* on the other.

## Quick start (Windows)

Requires [Node.js](https://nodejs.org) 20 or newer.

```powershell
cd azure-learning-studio
npm install   # first time only
npm run dev
```

The app opens at **http://localhost:5173**. Leave the terminal window open while studying; press `Ctrl+C` to stop.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the app |
| `npm test` | Run the automated test suite |
| `npm run build` then `npm run preview` | Production build served locally |
| `npm run import:workbook [file.xlsx]` | Re-import the course workbook |

> Always open the app at the same address (`http://localhost:5173`). Browser storage is tied to the address, so a different port means an empty profile.

## What's inside

- **Dashboard** – completion, current module, measured study time, streak, estimated remaining time, weekly study chart, *Continue learning* card, recently completed lessons, and areas that need reinforcement.
- **Curriculum** – the nine modules and 45 lessons in their original order, with search (topic, Azure service, module, day) and filters by status and lesson type.
- **Lesson player** – course outline, objective, study guide, main and supporting resources (opened in a new tab), cost/access warning, study checklist, knowledge check, autosaving notes, study timer, status control, *Mark as complete*, and previous/next navigation. The original Spanish row is shown at the bottom of the tools panel for reference.
- **Progress** – module progress, cumulative completions, weekly study time, a 20-week activity calendar, current/longest streak, pending lessons, topics marked for review, and practice-assessment scores. Measured values and estimates are labelled separately.
- **Notes & Mistakes** – every lesson note in one place, plus a mistake journal that mirrors the workbook's *Registro de errores* columns (topic, mistake, cause, correct explanation, reference, review date, priority, status, notes) and links back to lessons.
- **Resources** – all 58 unique links from the workbook, searchable and filtered by category, each with the days that use it. Links are the exact original URLs.
- **Settings & Backup** – name, theme (light/dark/system), backup download, restore, safety snapshots, course-data validation report, and reset.

Press **Ctrl+K** anywhere to search lessons.

### How progress works

- Lessons are **Not Started**, **In Progress**, **Completed**, or **Needs Review**.
- A lesson is completed **only** when you press *Mark as complete* (or pick the status). Opening resources never completes anything. Starting the timer or ticking a checklist item moves a lesson to *In Progress*.
- Every lesson is estimated at **90 minutes**. Real study time comes only from timer sessions (one minute or longer).
- **Streaks** count consecutive study days (a timer session or a completion). Because the plan runs Monday–Friday, missed weekends never break a streak, but weekend study still counts. A day without study yet today doesn't break it either.
- The timer survives page refreshes and browser restarts, so you can keep a session running.

### About the knowledge checks

The quick knowledge checks are original practice questions written for this plan, based on Microsoft documentation. They are **not** official Microsoft exam questions. Days 1 and 41–45 (assessments and personal review) have no knowledge check, by design.

## Storage and backups

All personal data is stored in your browser's **IndexedDB** (database `azure-learning-studio`, via Dexie): lesson statuses and completion times, checklist ticks, notes, study sessions, knowledge-check results, practice scores, mistakes, and preferences.

Browser data can be lost if you clear site data, use a private window, or switch browsers or profiles. To protect it:

1. Go to **Settings & Backup → Download backup (JSON)** regularly and keep the file somewhere safe (e.g. OneDrive).
2. To restore, choose **Restore from backup**. The file is validated first and you'll see a summary before anything changes.
3. Before every restore or reset, the app automatically saves a **safety snapshot** (the last 5 are kept) that you can restore from the same page.

Backups are versioned (`version: 1`). Database changes use Dexie schema versions with upgrade steps, so updating the app does not erase progress.

## Course data and re-importing

```
source/az104-plan.xlsx               copy of the original workbook
scripts/parse-workbook.ts            workbook parser + validation
scripts/import-workbook.ts           writes src/data/source/workbook.json
src/data/source/workbook.json        verbatim (Spanish) extracted rows: the course ships with this
src/data/content/                    English translations, study guides, checklists, knowledge checks (keyed by day)
src/data/build-course.ts             merges both, validates, builds modules and the resource library
```

- Lesson IDs are stable (`day-01` … `day-45`). Progress is stored by ID, never inside course content, so **re-importing or editing course content never overwrites personal progress**.
- Statuses in the workbook (`Pendiente`, `En curso`, `Completado`, `Reforzar`) are used as the initial status until you set your own.
- After editing the spreadsheet, export it as `.xlsx` and run `npm run import:workbook path\to\file.xlsx`. The import aborts and lists problems if a sheet, header, day, field or URL is missing or malformed. If you add a new day, add its English content in `src/data/content/` as well (the build reports any day without one).
- *Settings → Course data* shows the validation result inside the app.

## Project structure

```
src/
  pages/            Dashboard, Curriculum, Lesson, Progress, Journal, Resources, Settings
  components/       shared UI, lesson parts (timer, notes, checklist, quiz, resources), layout
  components/ui/    shadcn/ui components (Base UI variant)
  db/               Dexie schema, repository functions, backup/restore
  lib/              progress, streak and chart calculations (pure functions), dates, search
  hooks/            live data, theme, timer
```

Stack: React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, Lucide, React Router, Recharts, Dexie, Zod. Tests: Vitest + fake-indexeddb.

## Tests

`npm test` covers the workbook import (against the real `.xlsx`), course building and validation, progress and streak calculations, lesson completion, persistence across database reopen, notes, sessions, scores, mistakes, and backup/restore.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`: install, run tests, build with `BASE_PATH=/<repo>/`, and publish `dist/` to GitHub Pages. A failing test blocks the deploy.

## Google Sheets sync (not included)

Sync is intentionally not implemented. A future integration can read and write through the repository functions in `src/db/repo.ts` and the backup format in `src/db/backup.ts`. It should use a user-authorized OAuth flow run locally, never embedded credentials or a public write endpoint.
