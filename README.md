# Tablemates

**A little room for everyone.** A free, offline classroom seating planner for teachers who work with real tables, real constraints, and last-minute changes.

## Download and use

1. Open [the latest release](https://github.com/dougdyson/classroom-seating/releases/latest).
2. Download **Tablemates-offline.zip** and extract it.
3. Open **Tablemates.html** in a current browser on Windows or macOS. If double-click opens a text editor, use **Open with** and choose your browser.

No installation, account, API key, subscription, internet connection, or server is needed to use the downloaded app. Node.js is only for development. You can also download the source ZIP from GitHub and open `index.html`, keeping its `src/` folder beside it.

**Start with fictional students.** Use Room designer to arrange tables, seats, a whiteboard, a door, and a teacher's desk. Paste your roster and shuffle. Tap a student and then another seat to move or swap them; valid empty seats and valid swaps are highlighted. Dragging is also supported. Pin a student to keep their exact seat during ordinary shuffles.

### Included in the MVP

- Manual moves and atomic swaps that validate both students.
- Rectangle, round and oval tables; individual desks; movable seats; furniture sizing and rotation.
- Room landmarks and named tables, visible empty chairs and student icons.
- Paste/import names (plain text, TSV or CSV; first/last-name headers supported).
- Keep two students at different tables and pin students to exact seats.
- **New table for everyone:** each previously seated student moves to a different table from the arrangement immediately before the shuffle. This is not an all-time history of tables visited. Pins conflict with this option and must be removed explicitly.
- Undo, print / browser Save as PDF, and portable class files for co-teachers.
- An unchanged, copy-and-paste beginner customization prompt in Help and [docs/HANDOVER-PROMPT.txt](docs/HANDOVER-PROMPT.txt).

### Saving and co-teaching

Click **Save class** to download a `.classroom.json` file containing the class name, roster, seating, layout, pins and rules. Click **Open class** to resume. Each co-teacher can use the same free app and open a copy of the file. **Copies do not synchronize.** Agree who owns the current version and use the school's approved sharing method. The app does not automatically retain work after closing; save before leaving. Browser unload warnings are a convenience, not a backup.

Class files contain student information. Store them in a school-approved location and remember that some device folders automatically sync to cloud storage. Never attach real class files to a public GitHub issue, commit, or AI chat. Only fictional examples belong in this repository.

### Compatibility and limits

Designed for current desktop Chrome, Edge, Firefox, and Safari on Windows/macOS. Actual release checks and remaining device coverage are recorded in [docs/VALIDATION.md](docs/VALIDATION.md). Touch and tap-to-select interactions are included; physical iPad behavior and local-file opening must be validated before promising iPad distribution. No operating-system installer is required.

This MVP supports up to 80 students, 20 tables (16 seats per table), and 30 landmarks. Names can repeat; add an initial so people can tell students apart. Layout positions are approximate, not to scale; keep seats and labels within the room and avoid overlap. Rules operate at table level; seat adjacency is not yet modeled. There is no attendance, student photo storage, cloud sync, calendar, historical table-rotation balancing, or school-system integration.

The bounded constraint solver never applies a partial or failed shuffle. It distinguishes a proved impossible arrangement from a search limit. New keep-apart rules can create a visible draft conflict; shuffle or change seating before using the plan. Manual moves do not silently override pins or rules. On a failed swap, choose another destination, unseat an unpinned student, or deliberately edit the relevant rule. Printing warns about unseated students or rule conflicts.

## Customize with an AI assistant

You do not need to know what to ask for in advance. Open **Help & customize**, copy the handover prompt, paste it into your existing Microsoft 365 Copilot or another assistant, and press Enter. It is instructed to ask about your classroom one question at a time, help discover requirements, confirm the proposed change, and guide setup and testing. Tool capabilities vary; the prompt includes a fallback when the assistant cannot read or edit project files. It does not guarantee that a particular school account can edit or export an app. See [the customization guide](docs/CUSTOMIZE.md).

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

Copyright 2026 Doug Dyson. Licensed under the **Apache License, Version 2.0**. See [LICENSE](LICENSE). The source, examples, documentation, and our distributable app use this license. Tablemates is an independent project; it does not contain Shuffle Buddy source code or assets.
