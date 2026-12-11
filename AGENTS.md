# Tablemates agent instructions

This is a standalone project. Read README.md, docs/REQUIREMENTS.md, and the relevant source before editing. Assume teachers using the handover prompt are non-technical first-time builders. Ask one plain-language question at a time and confirm the requested behavior before changing their copy. Keep explanations useful and encouraging without promising capabilities you do not have.

## Architecture and invariants

- Buildless HTML, CSS, and classic JavaScript run directly from a local file on Windows and macOS. Keep that path working. No framework, external scripts/fonts, account, network request, telemetry, cloud storage, or runtime AI is needed.
- `src/core.js` is pure domain code with a browser global and a CommonJS export for Node tests. `src/app.js` owns UI and undo snapshots. Keep logic tests out of the DOM.
- Student, table, and seat identities are stable and separate from names. Duplicate student names are legitimate. Moving furniture preserves seats, assignments, pins and rules; copying furniture creates new empty seats.
- Every student appears at most once, assignments refer to existing seats/students, and one seat holds at most one student. A failed shuffle or invalid move leaves the original plan unchanged. Swaps validate both students. Teachers can explicitly confirm a keep-apart or keep-together exception for a manual move or swap; keep the saved rule and show conflicts on the plan. No silent constraint relaxation, no pin bypass, and no shuffle overrides.
- Pins keep exact seats during ordinary shuffles. New-table mode requires each previously seated student to leave their current table; pins conflict explicitly. It compares with the plan immediately before shuffling, not all historical plans.
- Keep-together rules mean the same table or activity group, including transitive chains. Contradictions and oversized chains must fail explicitly. Generated activity groups reuse the rules and roster, not seating assignments, seat pins or the new-table requirement.
- Gender labels are optional teacher-entered strings, never inferred from names. Balance is a bounded best-effort preference, never a reason to violate rules/pins. Do not expose gender labels on printed plans.
- Read legacy class files (version 1); write version 2 with together rules, optional gender labels, balance preferences and separate grouping data. Validate group identities, capacities and membership. Old app versions must not silently drop new rules.
- Keep-apart rules mean different tables. No adjacency model or inferred behavioral labels. Table membership is explicit and independent of pixel proximity.
- Imports are untrusted input: size caps, schema/version checking, unique IDs and assignments, finite bounded coordinates, and escaped user text. Build a whitelisted state rather than merging arbitrary JSON. Don't weaken the Content Security Policy.
- Save/open are explicit; no hidden storage or server. Saved class files include personal data and must never enter the public repository or AI prompts. Use fake names in tests and screenshots.
- Attendance and synchronization are outside this MVP. Any expansion requires an explicit product decision.

## Work and verification

- Use a separate copy/branch for a teacher's customization. Inspect current work before retries; reuse existing changes instead of duplicating them. Never publish or push their changes without instruction.
- Preserve Apache-2.0 and copyright notices. Do not copy competitor code, logos, or assets.
- Node 20+: `npm test`, `npm run check`, `npm run build`. No dependency installation is required.
- Official releases use `npm run release`, which fingerprints the inlined code so the footer shows the plain version. `npm run build` and any later edit show “Custom version, based on Tablemates x.y.z”; this is a label, not a lock.
- Build creates `dist/Tablemates.html`. Edit sources, not just this generated file. Verify both source and generated app with fictional data. Check save/reopen, moves/swaps, impossible rules, new-table shuffles, room editing, touch fallback and printing as applicable.
- Report actual checks, device/browser coverage, changed files, and limitations. A Node test passing does not prove iPad or Safari compatibility.
