# Release validation

## Version 0.4.25 — room orientation and hillside cleanup

Checked 11 December 2026. Removed the fixed “FRONT OF ROOM” label so it no longer overlaps a student or assumes a classroom orientation. Lowered the lone decorative tree seven pixels so its trunk meets the hillside. All 50 tests, syntax checks and the official release build pass. Verified the label removal and grounded tree in the standalone app in desktop Chrome with fictional students. The ordinary build displayed the custom-version label; the official release build displayed “Tablemates 0.4.25”. Safari, Firefox, narrow screens and physical touch devices were not rechecked.

## Version 0.4.24 — made-with-love credit

Checked 11 December 2026. A small “Made with 💚 by Doug Dyson” credit sits at the very bottom of the page, below the app, linking to his LinkedIn profile in a new tab; it is hidden when printing. Cosmetic only: no change to class files, seating or saving. All 50 tests, syntax checks and release build pass. Checked in desktop Chrome at a wide window. Narrow screens, Safari, Firefox and physical devices were not checked.

## Version 0.4.23 — custom version label

Checked 10 December 2026. Official releases are built with `npm run release`, which records a fingerprint of the app's inlined styles and scripts. When that code no longer matches, or for an ordinary build, the footer and Help show “Custom version, based on Tablemates x.y.z” and link to the README's Custom versions section; the handover prompt asks assistants to build on custom copies, and the in-app copy adds a note naming the base version. No network access is involved. All 50 tests (one new), syntax checks and both build modes pass. In desktop Chrome: the official build showed the plain version; the same build with one CSS value edited, and an ordinary build, showed the custom label, link, Help line and prompt note. Page-text-only edits are not detected, and the label is not tamper-proof. Safari, Firefox and physical devices were not checked.

## Version 0.4.22 — Save window for class files

Checked 10 December 2026. In Chrome and Edge, Save class opens the system Save window so teachers can name the class file and choose a folder; cancelling or a failed write leaves the class marked unsaved, and other browsers still download the file. README and quick start describe both. All 49 existing tests, syntax checks and standalone build pass. In desktop Chrome, a stand-in for the Save window confirmed the cancel, successful save (valid class JSON written, warning cleared) and failed-write (error shown, still unsaved) paths and the suggested name and file type. The real Save window was tested by hand on macOS Chrome. Safari and Firefox download fallback and physical devices were not checked.

## Version 0.4.21 — undo clears the unsaved warning

Checked 10 December 2026. The app remembers the class as last opened or saved; when the plan matches it again, such as after undoing every change, the header stops showing "Unsaved changes" and leaving the page no longer warns. All 49 existing tests, syntax checks and standalone build pass. In desktop Chrome with fictional data: four changes then four undos returned to the example message without amber; opening a fictional class file, shuffling twice and undoing both returned to "Class file ready", and undoing past the open showed unsaved again; the page then closed without a leave warning after a change and undo. The Save button path (a download) was not exercised in the browser. Safari and physical devices were not checked.

## Version 0.4.20 — nobody sits alone

Checked 10 December 2026. When seats outnumber students, seating shuffles start from an evenly spread layout and improve it with bounded, rule-checked moves and swaps: nobody alone at a table, tables filled evenly for their size, then gender balance when requested. Pins, keep-apart/together rules and the new-table requirement still come first; activity groups are unchanged. Four new tests (49 in total) cover lone students, even filling with varied partners over 300 seeds, pins, rules, new-table mode, keep-together units and gender balance; three of them fail against 0.4.19. An 800-shuffle stress run over random rooms and class sizes, with and without gender balance, found no avoidable lone students or unneeded empty tables. Fifteen shuffles of the fictional example in the built app in desktop Chrome all gave tables of 3 and 4. Safari, physical devices and real rule-heavy classes were not checked.

## Version 0.4.19 — grouped file buttons

Checked 10 December 2026. New class now sits in the header beside Open class and Save class, and Help & customize moved into the workspace beside Undo and Print chart. Button behaviour is unchanged. All 45 existing tests, syntax checks and standalone build pass. The built HTML was checked in desktop Chrome at a wide width with the fictional example: both button rows in the expected order and the Help dialog opening from its new position. Narrow widths, print preview, Safari and physical devices were not rechecked for this layout-only change.

## Version 0.4.18 — tighter header spacing

Checked 10 December 2026. Reduced the gap between the full-width header and the rounded page card, and the padding above the class name, so the workspace sits a little higher. All 45 existing tests, syntax checks and standalone build pass. The built HTML was checked in desktop Chrome at a wide width with the fictional example. Narrow widths, print preview, Safari and physical devices were not rechecked for this spacing-only change.

## Version 0.4.17 — header save status and sky backdrop

Checked 10 December 2026. The save status now sits in the header beside Save class (amber when there are unsaved changes), replacing the “Works offline · no account” tag. A soft sky gradient and pale hills SVG sit behind the page, the page content sits in one rounded card, and the full-width white header lines up its logo and file buttons with that card’s content. The backdrop and cards are removed for printing. All 45 existing tests, syntax checks and standalone build pass. The built HTML was checked in desktop Chrome at a wide width with the fictional example: status wording and amber unsaved state, backdrop, header and card alignment, and a smooth hill seam. Narrow widths, print preview, Safari and physical devices were not checked for this layout change.

## Version 0.4.16 — right-aligned version footer

Checked 10 December 2026. Moved the version/update link to the bottom right and removed the permanent footer save reminder. README version-location guidance now says bottom right. All 45 existing tests, syntax checks, standalone build and Pages preparation pass. Source and built HTML passed headless Chrome checks at 1500- and 390-pixel widths with both sidebar sections expanded and collapsed: exact footer wording, right alignment, no page overflow, update anchor/new-tab target and footer hidden in print. Safari and physical devices were not rechecked for this layout-only change.

## Version 0.4.15 — clearer footer wording

Checked 10 December 2026. Added “You are using” before the linked app version. Parsed source and built HTML to verify the full wording and retained update-section URL/new-tab target. All 45 existing tests, syntax checks and standalone build pass. This is a text-only follow-up to 0.4.14.

## Version 0.4.14 — footer version and update link

Checked 10 December 2026. The bottom-left footer now shows the app version and links directly to the repository README’s Update Tablemates section in a new tab. The accessible label explains the destination and new tab. Source and built HTML were parsed to check the version, exact anchored URL, target and noopener/noreferrer attributes; the README heading and live GitHub section were verified. All 45 existing core tests, syntax checks and standalone build pass. No new browser interaction tests were needed for this static link change.

## Version 0.4.13 — preserve group positions during swaps

Checked 10 December 2026. Group swaps replace each student at the other student’s existing list index instead of appending both to the bottom. Two regression tests reproduced the old behavior before the fix and now pass: every first/middle/last combination, unchanged peers and input state, reverse swaps, saved-file order, ordinary open-place moves and confirmed rule exceptions. All 45 core tests, syntax checks and standalone build pass. Source and built HTML passed headless Chrome checks for exact rows after dragging and keyboard swaps, Undo, both completion cues and confirmed exceptions. This domain-only correction does not change pointer handling; physical touch and Safari were not rechecked.

## Version 0.4.12 — drag students between activity groups

Checked 10 December 2026 with fictional data. Group members support pointer dragging onto another member or an open-place button, accepting substantial overlap of the floating name. Mouse previews follow the pointer; touch previews sit above the finger. The same target receives the preview outline and drop. Page-edge scrolling reaches longer group lists. Existing group move validation handles swaps, capacity and explicit rule exceptions. Person icons, purple selection, blue swap targets and short completion pulses/bounces match the seating chart. Completion feedback also applies to click/keyboard moves, respects reduced motion and is hidden in print.

All 43 core tests, syntax checks and the standalone build pass. Source and built HTML passed isolated headless Chrome checks for drag swaps, partially overlapping open-place drops, target highlighting, one/two completion cues, cleanup, Undo, save/reopen, Escape, pointer cancellation, lost capture and distant misses. Tests exercised keep-together conflicts for the dragged student and keep-apart conflicts for the displaced student, pending/cancelled/confirmed overrides, empty-place overrides, click/keyboard fallbacks, reduced-motion styling and printed names/hidden rings. Saved JSON comparisons confirmed classroom assignments, furniture, pins, roster and rules were unchanged by group moves. Both builds passed CDP-emulated touch swap/preview checks and 390-pixel edge-scroll cancellation. The desktop selection layout was visually inspected. Physical touch devices, Safari, Windows browser interactions and screen-reader speech were not tested.

Regression: create groups with spare places; drag a member onto another group member and then onto an open-place button. Verify the highlighted destination matches the drop, swaps pulse twice, moves pulse once, and Undo restores membership. Repeat with a keep-together pair in the source group and a keep-apart pair that the displaced student would violate. Cancel must preserve both groups; Confirm must retain the saved rules and show conflicts. Escape or lost pointer capture must leave membership unchanged and remove the floating name.

## Version 0.4.11 — collapsible student rules

Checked 10 December 2026. Student rules has a matching disclosure header and total count of saved keep-apart/together pairs. It opens by default, remembers its collapsed state across workspace changes for the current session, and does not add Undo history or class-file state. All 43 existing core tests, syntax checks and the standalone build pass. Source and built HTML passed headless Chrome checks for mouse/Enter/Space, retained focus and unfinished form choices, no Undo from toggling, Groups/Room round trips, counts after adding/removing/Undo, independent roster collapse, 390-pixel header layout and reopening after refresh. The collapsed desktop layout was visually inspected. Physical touch, Safari and screen readers were not checked.

## Version 0.4.10 — student rules in seat hover text

Checked 10 December 2026. Occupied seats include saved keep-apart and keep-together partners on separate lines below the existing seat details, in both the SVG title and accessible label. All 43 existing core tests, syntax checks and the standalone build pass. Source and built HTML passed headless Chrome checks with fictional data for both ends of a rule, multiple partners, no rules on unrelated/empty seats, escaped names, retained pin details, matching accessible labels, rule removal/Undo and Room mode. Native tooltip appearance and screen-reader speech were not visually or audibly verified; Safari and physical touch were not checked. No rule, assignment or storage behavior changed.

## Version 0.4.9 — singular Room tab

Checked 10 December 2026. Corrected the tab and its README/quick-start references to Room, singular. Parsed source and built HTML to verify the exact tab label and confirmed the panel still uses Room designer. All 43 existing core tests, syntax checks and the standalone build pass. This is a text-only follow-up to the 0.4.8 layout check.

## Version 0.4.8 — shorter Rooms tab

Checked 10 December 2026. Renamed the workspace tab to Rooms and retained Room designer as the panel title. README and bundled quick-start directions match the tab. Source and built HTML passed headless Chrome checks at 1500, 900 and 390 pixels: tab text stays on one line, selects the room workspace, and shows the existing panel title. All 43 existing core tests, syntax checks and the standalone build pass.

## Version 0.4.7 — clearer amber instructions

Checked 10 December 2026. Removed the standalone exclamation mark after Amber from the selected-student instructions, general seating instructions and Help. Source and built HTML passed headless Chrome text checks for all three places. All 43 existing core tests, syntax checks and the standalone build pass. Seat badges and rule behavior are unchanged.

## Version 0.4.6 — both names in swap status

Checked 10 December 2026. The seating status names both students after a swap, including teacher-confirmed rule exceptions. All 43 existing core tests, syntax checks and the standalone build pass. Source and built HTML passed headless Chrome checks for the exact Rory/Maya swap message, the Alex/Harper exception message, unchanged empty-seat wording and both completion rings. No domain or storage changes.

## Version 0.4.5 — completion cue for empty-seat moves

Checked 10 December 2026. Successful moves to empty seats now pulse and bounce the destination, including placement of an unseated student. Swaps retain the cue on both seats. All 43 existing core tests, syntax checks and the standalone build pass. Source and built HTML passed headless Chrome checks for click, keyboard and partial-overlap drag moves; unseated placement; one destination cue; cleanup and Undo; reduced motion; swap regression; and rule-exception Cancel/Confirm. Physical touch and Safari/Windows interactions were not checked for this small extension.

## Version 0.4.4 — swap completion cue

Checked 10 December 2026 with fictional students. Successful classroom swaps briefly pulse an outer ring on both affected seats and bounce their person icons. The cue is transient DOM decoration, creates no additional Undo entry, and is interrupted by a new render. Reduced-motion users get a static ring instead; printing hides the rings and stops icon motion.

All 43 existing core tests, syntax checks and the standalone build pass. Source and built HTML passed headless Chrome checks for click, keyboard and drag swaps; both seat/animation targets; automatic cleanup; Undo during the cue; reduced-motion styling; print; and no completion cue on blocked swaps, pending/cancelled rule exceptions or empty-seat moves. Confirming a swap exception does play the cue. A frame of the built-app pulse was visually inspected. Physical touch, Safari and Windows browser interactions were not checked for this presentation change.

## Version 0.4.3 — selected label placement

Checked 10 December 2026. The active student's Selected label is centered below the chair, with a purple double arrow above at the right. A pinned student keeps PIN above and Selected below. All 43 existing core tests, syntax checks and the standalone build pass. Source and built HTML passed headless Chrome checks for label placement/color, pin/unpin markers, clearing selection with Done, and hiding the label in print. The desktop result was visually inspected. This presentation change was not checked on physical touch hardware or in Safari/Windows browsers.

## Version 0.4.2 — forgiving student drops and clear selection

Checked 10 December 2026 with fictional students. Reproduced a missed drop when the old floating name covered a chair but the cursor was below it. Mouse previews now follow the cursor; touch previews stay above the finger. Both highlight and drop use the floating name's position, accepting at least a quarter-name overlap with the closest chair. Pins and teacher-confirmed rule exceptions still use the existing move checks.

All 43 core tests, syntax checks and the standalone build pass. New core cases cover partial overlap, distant/off-room drops, nearest-seat choice, occupied/pinned destinations and rotated seat positions. Isolated headless Chrome checks passed against source and built HTML via localhost: all four empty demo chairs, horizontal and vertical near misses, swaps, Undo, Escape and pointer cancellation, distant misses, pinned students, exception Cancel/Confirm, floating-preview cleanup, save/reopen, keyboard selection and print hiding the selection label. Downloaded class files retain the move and saved rule. An emulated touch drag in the built app confirmed preview/drop alignment. The selected student's purple outline and Selected/Pin label were visually inspected.

Direct-file navigation, physical touch, Safari, Windows browser interactions and screen readers were not tested for this release. No schema or storage changes.

## Version 0.4.1 — collapsible student section

Checked 10 December 2026 with fictional students. All 40 core tests, syntax checks and the standalone build pass. Chromium checks against both source and built HTML via localhost passed: expanded by default; mouse, Enter and Space toggle the whole header; the count remains visible; roster controls hide together; focus stays on the toggle; Student rules moves upward without clearing an unfinished rule choice; and collapsing does not create an Undo entry. Collapse state and roster scroll position survive tab changes and shuffles. Appending a student updates the count, the More students scroll cue still works, and narrow layouts remain usable. Refresh starts expanded again. The collapsed desktop sidebar was visually inspected.

This is session-only interface state, not saved class data. No schema or storage changes. Direct-file navigation is blocked by the browser test tool; Safari, Windows browsers, physical touch and screen-reader interactions were not checked for this change.

## Version 0.4.0 — shared rules, gender balance and activity groups

Checked 10 December 2026 with fictional data. All 40 core tests pass. Coverage includes transitive keep-together units, contradictory rules, capacity failures, exact pins, new-table exclusions with balancing, explicit manual exceptions for both sides of a swap, balanced and uneven gender outcomes, blank/custom labels, independent activity groups, count/maximum-size settings, group moves/swaps, version-1 migration, version-2 round trips, and rejection of corrupt memberships/options. A 100-case exhaustive oracle checks the combined-rule solver; an 80-student case checks full-size balanced grouping. Syntax checks and the standalone build pass.

Chromium automation against source and built HTML via localhost passed: opening an old class, adding shared rules, editing optional gender labels, seating generation, group generation, confirming/cancelling rule exceptions in both plans, Undo, save/reopen, count/size controls, unchanged groups on impossible generation, and narrow layouts. Downloaded JSON files were compared to confirm that activity grouping preserved classroom furniture and seating. Additional built-app checks passed roster removal (including rule/group cleanup), appending an ungrouped newcomer, replacing the roster, room resize handles/Undo and seating after roster changes.

The Groups layout was visually inspected. Print-media checks confirm groups are shown while classroom diagram, editing controls, gender labels and balance summary are hidden; seating printing remains separate. Direct-file browser navigation is blocked by this test tool, so checks used localhost; the app remains a self-contained offline HTML file. These new features have not been interactively checked in Safari, Windows browsers, on physical touch hardware or with a screen reader. Teacher feedback on group sizing and balancing remains valuable. Gender balance is a bounded preference, not a guarantee of an optimal solution.

## Version 0.3.4 — interrupted room drags

Reproduced a snap-back by dragging a table in a fresh room, releasing pointer capture before mouse-up, and moving the pointer again. The old handler restored the initial layout. Normal repeated drags did not reproduce the user-reported intermittent trigger, so the cause of capture loss on the user's machine remains unconfirmed.

The same induced capture-loss check now preserves the last visible room edit as one Undo step. Chromium checks passed against source and built HTML via localhost: ordinary repeated drags, capture loss and Undo, Escape rollback, explicit pointer-cancel rollback, ignoring cancellation from a different pointer, interrupted resizing, and preserving seating after an interrupted student drag. All 25 core tests, syntax checks and standalone build pass. Physical touch hardware and Safari/Windows interactions were not tested for this change.

Regression procedure: start a room drag, move the table, call `room.releasePointerCapture(pointerId)` for that active pointer, then move/release the mouse. The table must stay at its last position, and one Undo must restore its starting position. Escape and `pointercancel` for the active pointer must still restore the starting position.

## Version 0.3.3 — student list scroll cue

All 25 core tests, syntax checks and standalone build pass. Chromium checks against source and built HTML via localhost passed: partial next row, clickable More students chevron, hiding the cue at the bottom and for short lists, restoring it after scrolling up or adding students, preserving scroll position when selecting a student, keyboard scrolling, narrow viewport and switching workspace modes. The desktop sidebar was visually inspected. This UI change has not been checked on physical touch hardware or in Safari/Windows browsers.

## Version 0.3.1 — landmark resizing

All 25 core tests pass, including resizing and round-trip validation for every landmark kind at multiple rotations. Syntax checks and the standalone build pass. Chromium checks against source and built HTML via localhost passed whiteboard, door, teacher desk and label dragging; rotated labels; Undo; keyboard resizing; save/reopen; and hiding handles in Seating mode and print. Physical touch hardware and Safari/Windows browser interactions remain untested for handles.

## Version 0.3.0 — corner resizing

Checked 9 December 2026. All 24 core tests pass. New checks cover all four corners across rectangular, oval and round tables at five rotations, opposite-corner anchoring, dimension/coordinate limits, circle proportions, seat identity and assignment preservation, and save/reopen validation. Syntax checks and the standalone build pass.

Chromium automation against source and built HTML via localhost passed rectangle, round table, oval table and single-desk drags; rotated resizing; one-step Undo; Escape cancellation; keyboard resizing; and absence of handles in Seating mode and print media. The selected round-table layout was also visually inspected. Physical touch hardware and Safari/Windows browser interactions remain untested for this feature. Earlier coverage and direct-file limitations are recorded below.

## Version 0.2.0 — teacher-confirmed keep-apart exceptions

Checked 9 December 2026 with fictional students. All 21 core tests pass, including explicit overrides, both sides of a swap, empty and unseated placements, retained rules after save/reopen, shuffle enforcement, incremental conflict repair, and rejection of pin/identity/assignment violations. Syntax checks and standalone build pass.

Automated Chromium checks against both source and built HTML via a temporary localhost server passed: amber destinations; Cancel and Escape leave seating unchanged; keyboard opens confirmation; both swap conflicts are listed; explicit confirmation changes seating; Undo restores the plan; save/reopen retains conflicts and rules; warnings remain visible in Room designer; subsequent shuffle respects saved rules. The built app also passed empty-seat confirmation, mouse-drag confirmation, and warning visibility under print media.

This browser tool blocks direct `file:` navigation, so these new interaction checks used localhost. No runtime server or dependency was added to the app. The earlier direct-file Chrome/Safari checks below remain the baseline; this new dialog has not been interactively checked on Windows, Safari, or physical touch hardware.

## Version 0.1.0 baseline

Version 0.1.0, checked 9 December 2026. All examples and manual checks used fictional students.

## Automated checks

- `npm test`: 17 tests passed. Covers moves to empty seats, atomic swaps (including the displaced student's rules), pinned seats, duplicate names, CSV/TSV import, schema rejection, round trips and coordinate rotation.
- Shuffle checks include 60 successive new-table arrangements, impossible capacity and rule combinations, search-limit behavior, and 80 small randomized cases compared with an independent brute-force oracle.
- `npm run check`: both application JavaScript files pass Node syntax checks.
- `npm run build`: produces a self-contained HTML file with inline CSS and JavaScript, license, quick-start instructions and customization prompt. No npm dependencies are installed.

## Manual browser checks on macOS

Chrome: source preview and the generated HTML opened directly with a `file:` URL. Checked seat selection and highlighted destinations, tap/click swaps, mouse drag swaps, new-table shuffle, room editing, dragging a table, table rename, adding a chair, CSV roster paste/replace and seating imported students. Verified the customization prompt appears in Help.

Saved a fictional class file, validated the downloaded data, and reopened it with the edited furniture and chairs intact. An unsupported JSON file was rejected without replacing the current class. Print preview reported one page for the sample classroom.

Safari: generated HTML opened directly from disk. Checked seat selection/highlights, a two-student swap, and new-table shuffle.

An initial pointer-capture issue prevented ordinary seat taps in Chrome. It was fixed and the tap/swap flow was rechecked in both Chrome and Safari; mouse drag swaps were also checked in Chrome.

## Coverage still needed

Windows/Edge/Firefox and a physical iPad were not available for interactive testing. The app uses the same browser-based files on Windows and Mac; this is a portability design, not a claim of testing every device. Touch gestures are implemented but have not been checked on physical touch hardware. School device policies may restrict downloaded HTML or local file access.

Printed paper, Safari save/reopen, screen-reader usability, very small screens and unusually dense room layouts still need teacher/device testing. The room does not prevent overlaps or keep every chair inside the canvas automatically. Use the printed preview and review seating before relying on a plan.

There is no background saving or synchronization. Save class files explicitly, keep backups, and share them through the school's approved method. Browser close warnings cannot guarantee recovery.
