# Azure Learning Studio

A personal, local-first learning platform for **Microsoft Certified: Azure AI Apps and Agents Developer Associate**, exam **AI-103: Developing AI Apps and Agents on Azure**. **AI-500 (Multi-Agent AI Solutions Expert)** is the planned next step.

It runs entirely in your browser. No account, no server, no API keys, no paid services. The app never creates or touches Azure resources: the labs tell you what to create in your own subscription and how to delete it.

**Live version:** https://tomas1802.github.io/azure-learning-studio/

> Progress is stored per web address. The live site and `localhost` keep **separate** data. To move progress between them, use *Settings → Download backup* on one and *Restore from backup* on the other.

## Quick start (Windows)

Requires [Node.js](https://nodejs.org) 20 or newer.

```powershell
cd azure-learning-studio
npm install   # first time only
npm run dev
```

The app opens at **http://localhost:5173**. Always use the same address, because browser storage is tied to it.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the app |
| `npm test` | Run the automated test suite |
| `npm run check:links` | Verify every course link responds (HTTP 200) |
| `npm run build` then `npm run preview` | Production build served locally |

## The AI-103 course

**45 sessions, 10 modules, about 9 weeks**, Monday to Friday at about 90 minutes a day, with no weekend sessions. It is built around the official skills measured (as of **April 16, 2026**) and the 31 modules and labs of the official course AI-103T00.

| Module | Days | Exam domains | Project |
| --- | --- | --- | --- |
| 1. Foundry Foundations and Solution Planning | 1–5 | Plan & manage | P1 |
| 2. Generative AI App with Foundry | 6–10 | Generative AI, Plan & manage | P1: Azure AI Application |
| 3. Responsible AI, Evaluation and Observability | 11–15 | Plan & manage, Generative AI | P1 hardening |
| 4. Enterprise RAG with Azure AI Search | 16–20 | Information extraction, Generative AI | P2: Enterprise RAG |
| 5. Agents with Tools | 21–25 | Generative AI, Plan & manage | P3: Agent with tools |
| 6. Workflows and Multi-Agent Orchestration | 26–29 | Generative AI | P3 |
| 7. Computer Vision Solutions | 30–34 | Computer vision | P4: Multimodal & document intelligence |
| 8. Text Analysis, Translation and Speech | 35–39 | Text analysis | P4 |
| 9. Document and Content Extraction | 40–42 | Information extraction | P4 |
| 10. Production Readiness and Exam Prep | 43–45 | Plan & manage, Generative AI | P5: Production-ready |

Exam weights: Plan and manage 25–30%, Generative AI and agents 30–35%, and Computer vision, Text analysis, and Information extraction 10–15% each.

Lessons are **build-first**. Each one has:

- **Your mission:** what to build for the project, as a checklist, with a "done when" check,
- lab requirements: Azure resources, permissions, potential charges, a free or local alternative, and clean-up steps,
- verified links to build with: the Microsoft Learn module, the official MicrosoftLearning lab, and docs,
- **Concepts you'll need:** the essential theory, collapsed until you want it, plus `.NET` notes where they help,
- **Build log:** notes on what you built, plus a quick "what broke / why / fix" form that adds each failure to the Mistake Journal,
- **Exam debrief:** 3 scenario questions tied to what you built (original practice questions, not official exam questions), and the exam skills covered.

Day 1 is the official **Practice Assessment**, which tests knowledge. Day 45 is the **Exam Sandbox**, which only demonstrates the exam interface. Labs use Python, like the exam. All data is synthetic (a fictional retailer, "Trailhead Gear").

The AI-500 roadmap appears on the Dashboard and Progress pages as a future milestone. It is never counted in AI-103 completion.

## Before running any lab

- Use a personal or free Azure subscription, never company infrastructure.
- Read the lesson's **Lab requirements and cost** section first. Lessons marked *High cost* (fine-tuning, video generation) say how to complete them as a reading exercise instead.
- Set a budget on Day 4, and delete lab resource groups when the lesson says so. Day 43 includes a final clean-up.

## Storage, backups and the AZ-104 archive

All personal data lives in your browser's IndexedDB (database `azure-learning-studio`): lesson statuses, checklists, notes, study sessions, quiz results, practice scores, mistakes, preferences, and archived courses.

- **Backup:** *Settings → Download backup (JSON)*. Keep the file somewhere safe.
- **Restore:** validated first, with a summary before anything changes. A safety snapshot is taken automatically before every restore or reset.
- **AZ-104 data is preserved, not deleted.** On first launch after the upgrade, a database migration (schema v2) moves AZ-104 progress, notes, sessions, scores, and mistakes into an archive, in one transaction. Open *Settings → Archived courses* to read the notes or download them. Restoring an old AZ-104 backup file adds it to the archive and leaves AI-103 progress untouched. *Reset all progress* never erases archives.
- AI-103 lesson IDs (`ai103-01` … `ai103-45`) can't collide with AZ-104's (`day-01` …), and progress is stored by ID, separate from course content. So course updates never overwrite progress.

## Project structure

```
src/data/ai-103/     course definition: exam metadata, projects, AI-500 milestone, lessons (by day range), link helpers
src/data/build-course.ts   validation (exam-skill coverage, URLs, knowledge checks) + derived course
src/db/              Dexie schema & migrations, repository functions, backup/restore, AZ-104 archive helpers
src/lib/             progress, domain coverage, streaks, chart data (pure functions), dates, search
src/pages/, src/components/   UI (unchanged design system, adapted to AI-103)
scripts/check-links.ts      live link verification
archive/az-104/      the previous AZ-104 curriculum and workbook importer (not compiled)
```

To restore the full AZ-104 version of the app: `git checkout az104-final`.

Stack: React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, Lucide, React Router, Recharts, Dexie, Zod. Tests: Vitest + fake-indexeddb.

## Tests

`npm test` covers course validation (45 lessons, every AI-103 skill group covered, official domain weights, link hosts, knowledge-check integrity), progress, domain coverage and streak calculations, lesson completion and persistence, notes, sessions, scores, mistakes, backup/restore, the AZ-104 legacy backup import, and the v1 → v2 database migration.

## Updating the course

Edit the files in `src/data/ai-103/`. Keep the `day` numbers contiguous, and only use URLs you have verified. Then run `npm test` and `npm run check:links`. Before your exam, re-check the [official study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103) for changes to the skills measured.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`: install, test, build with `BASE_PATH=/<repo>/`, and publish to GitHub Pages. A failing test blocks the deploy.
