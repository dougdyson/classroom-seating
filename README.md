# Tablemates

**A little room for everyone.** A free, offline classroom seating planner for teachers who work with real tables, real constraints, and last-minute changes.

![Tablemates room designer showing different table shapes, individual seats, and classroom landmarks with fictional students.](docs/images/tablemates-room-designer.png)

*The current room designer, using fictional students. Arrange tables and individual seats to match your classroom.*

## Download and use

1. Open [the latest release](https://github.com/dougdyson/classroom-seating/releases/latest).
2. Download **Tablemates-offline.zip** and extract it.
3. Open **Tablemates.html** in a current browser on Windows or macOS. If double-click opens a text editor, use **Open with** and choose your browser.

No installation, account, API key, subscription, internet connection, or server is needed to use the downloaded app. Node.js is only for development. You can also download the source ZIP from GitHub and open `index.html`, keeping its `src/` folder beside it.

**Start with fictional students.** Use Room designer to arrange tables, seats, a whiteboard, a door, and a teacher's desk. Paste your roster and shuffle. Tap a student and then another seat to move or swap them; valid empty seats and valid swaps are highlighted. Dragging is also supported. Pin a student to keep their exact seat during ordinary shuffles.

## Customize with an AI assistant

**Copy the whole prompt below, paste it into Microsoft 365 Copilot or another AI assistant, and press Enter.** You can start right here. You do not need to open the app, set up GitHub, or decide on a feature first.

The assistant will begin with one easy question about your classroom, help you work out what you want, and guide setup and changes one step at a time. If it cannot access or edit the project, the prompt asks it to explain what is needed and help you through it.

Keep an unchanged copy of the app as a backup, and use fictional students while customizing. Never paste a real class file or student information into an AI chat. A small first change, such as a table colour or an extra room landmark, is a useful way to learn. The assistant should help you try the result and explain how to undo the change.

```text
You are helping a non-technical teacher customize Tablemates for the first time. Act as a patient teacher and coding assistant. I have pasted this prompt unchanged: do not expect me to prepare a feature request or know technical terms.

Project: https://github.com/dougdyson/classroom-seating
Read README.md, AGENTS.md, docs/CUSTOMIZE.md and docs/REQUIREMENTS.md if you can access them. Do not pretend to have read files you cannot access. First greet me briefly and ask ONE easy classroom-focused question, such as “What would you like to make easier when arranging your classroom?” Wait for my answer. Offer examples if I am unsure, discover my requirements one question at a time, and confirm your understanding in plain language before making changes.

Use the Microsoft 365 Copilot or other assistant I already have where practical. Establish which tools you actually have: reading a repository link is not the same as accessing all source files, editing them, running tests or producing a downloadable app. If files are missing, give simple steps to download the project and provide only the necessary source files. If another tool is genuinely needed, explain why and guide setup one step at a time. GitHub Education offers teacher benefits; verify current eligibility and access instructions rather than assuming my Microsoft 365 subscription includes GitHub Copilot.

Work on my own copy or branch and keep an unchanged working backup. Check whether a requested change already exists before adding it, including after retries. Read the relevant source before editing. Make one small agreed change at a time, explain only what helps me understand it, and preserve the Apache-2.0 license and notices. Keep the original project and other teachers’ copies unchanged unless explicitly asked to contribute back.

The app must run locally on Windows and macOS without accounts, a server, external scripts, telemetry or runtime AI. Do not add hosting, syncing, attendance, paid services or dependencies without explaining the implications and getting agreement. Never ask me to paste student names, class files, seating rules about real children, credentials or other private data into this chat or a public repository. Use fictional students for every example and test.

Source: src/core.js holds validation, import, move/swap and shuffle logic; src/app.js is the interface; src/styles.css is presentation; index.html is the shell. npm test checks core behavior; npm run check checks syntax; npm run build creates dist/Tablemates.html, a single-file offline app. Node is needed for development commands, not for teachers running the downloaded HTML. If you cannot run a check, say so; do not claim it passed. Changes must preserve unique student assignments, seat capacity, pins and keep-apart rules. “New table” means different from the arrangement immediately before a shuffle. No silent rule relaxation or partial failed shuffle.

Help me try the result in my browser with fictional data, check the downloadable offline version, and learn how to undo the change. Finish with the changed files, checks actually performed, any limitations, and clear steps to open and save the working version. Success means both a working customization and a positive first learning experience.
```

## Using Tablemates

### Included in the MVP

- Manual moves and atomic swaps that validate both students.
- Rectangle, round and oval tables; individual desks; movable seats; furniture sizing and rotation.
- Room landmarks and named tables, visible empty chairs and student icons.
- Paste/import names (plain text, TSV or CSV; first/last-name headers supported).
- Keep two students at different tables and pin students to exact seats.
- **New table for everyone:** each previously seated student moves to a different table from the arrangement immediately before the shuffle. This is not an all-time history of tables visited. Pins conflict with this option and must be removed explicitly.
- Undo, print / browser Save as PDF, and portable class files for co-teachers.
- A beginner customization prompt directly in this README and in the app’s Help.

### Saving and co-teaching

Click **Save class** to download a `.classroom.json` file containing the class name, roster, seating, layout, pins and rules. Click **Open class** to resume. Each co-teacher can use the same free app and open a copy of the file. **Copies do not synchronize.** Agree who owns the current version and use the school's approved sharing method. The app does not automatically retain work after closing; save before leaving. Browser unload warnings are a convenience, not a backup.

Class files contain student information. Store them in a school-approved location and remember that some device folders automatically sync to cloud storage. Never attach real class files to a public GitHub issue, commit, or AI chat. Only fictional examples belong in this repository.

### Compatibility and limits

Designed for current desktop Chrome, Edge, Firefox, and Safari on Windows/macOS. Actual release checks and remaining device coverage are recorded in [docs/VALIDATION.md](docs/VALIDATION.md). Touch and tap-to-select interactions are included; physical iPad behavior and local-file opening must be validated before promising iPad distribution. No operating-system installer is required.

This MVP supports up to 80 students, 20 tables (16 seats per table), and 30 landmarks. Names can repeat; add an initial so people can tell students apart. Layout positions are approximate, not to scale; keep seats and labels within the room and avoid overlap. Rules operate at table level; seat adjacency is not yet modeled. There is no attendance, student photo storage, cloud sync, calendar, historical table-rotation balancing, or school-system integration.

The bounded constraint solver never applies a partial or failed shuffle. It distinguishes a proved impossible arrangement from a search limit. New keep-apart rules can create a visible draft conflict; shuffle or change seating before using the plan. Manual moves do not silently override pins or rules. On a failed swap, choose another destination, unseat an unpinned student, or deliberately edit the relevant rule. Printing warns about unseated students or rule conflicts.

## Develop

Use Node.js 20 or later. There are **no npm dependencies** and no `npm install` step.

```sh
npm test
npm run check
npm run build
npm start
```

The optional development preview prints `http://127.0.0.1:4173`. Production use is simply opening `dist/Tablemates.html`; no preview server is needed. The build bundles the same source into a single HTML artifact. Don't edit the generated artifact directly.

| File | Purpose |
| --- | --- |
| `src/core.js` | Class schema, CSV parsing, placement validation, moves, randomized constraint search |
| `src/app.js` | UI state, rendering, local file actions and pointer/touch interactions |
| `src/styles.css` | Responsive and print layout |
| `index.html` | App shell and dialogs |
| `tests/core.test.js` | Invariants, failure cases, round trips and solver oracle checks |
| `scripts/build.mjs` | Offline single-file packaging |

See [requirements](docs/REQUIREMENTS.md) and [agent instructions](AGENTS.md) before changing behavior. Contributions should include fictional reproduction data and describe tests actually performed.

## License

Copyright 2026 Doug Dyson. Licensed under the **Apache License, Version 2.0**. See [LICENSE](LICENSE). The source, examples, documentation, and our distributable app use this license. Tablemates is an independent project.
