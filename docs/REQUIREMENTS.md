# MVP scope

Confirmed teacher requirements (December 2026): manual seat switching is the highest priority; optionally make every student change tables each shuffle; model actual tables with individual seats; orient the room using the door, whiteboard and teacher's desk; allow three co-teachers to use the tool. The private source email is not included in this public repository.

Product decisions: standalone local use on Windows and macOS; public GitHub distribution; Apache-2.0; no attendance or shared backend. Co-teachers use copies of the app and saved class files. Room/furniture, seats, and students are separate. Empty chairs remain visible. Valid manual moves and swaps are highlighted, with Undo and a tap alternative to dragging. Keep-apart means separate tables for this MVP. Future seat-adjacency rules need an explicit neighbor model.

New-table option: compare to the arrangement on screen immediately before the shuffle, including any manual edits. Every previously seated student must move to a different table. Unseated/new students can use any eligible table. Do not interpret this as never returning to any previously visited table. No hidden preference scoring: all enabled rules are hard constraints. Report pin conflicts, insufficient capacity, impossible arrangements, or a search limit without mutating the plan.

Room editing: rectangle, round, oval and single-desk starting shapes; individual seats that move with furniture; numeric dimensions/rotation and draggable positions; landmarks. No architectural scale, automatic collision resolution, or room photo reconstruction. Teachers keep labels and seats in bounds and readable.

Local file sharing: a versioned, whitelisted JSON schema with explicit save/open; no cloud sync or automatic merge. Preserve identity through renames and save/reload. Warn before replacing unsaved work. Class files are private and excluded from Git by default.

Educational distribution: a teacher can download and use the app, or copy ONE unchanged handover prompt into their existing assistant. The prompt assumes a first-time non-technical teacher, elicits requirements, helps them answer questions, confirms intent, explains setup only as needed, guides a small change and verification, and preserves a backup. Capability gaps are explicit; no assumption of GitHub Copilot entitlement.

Deferred: attendance capture/history/submission; account management; live team editing; cloud storage; calendar/scheduled layouts; all-time group rotation; student photos; school-system integration; physical iPad certification. These are not implied by the MVP.
