# Release validation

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
