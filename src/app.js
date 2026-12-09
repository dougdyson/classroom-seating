/* Copyright 2026 Doug Dyson. SPDX-License-Identifier: Apache-2.0 */
(() => {
  'use strict';
  const C = Tablemates, $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  let state = C.demo(), history = [], mode = 'seating', selectedStudent = null, selectedObject = null, selectedSeat = null, dirty = false, example = true, newTable = false, gesture = null, suppressClick = false, pendingMove = null;
  const room = $('room');
  const rosterResizeObserver = new ResizeObserver(updateRosterScrollCue);
  const prompt = `You are helping a non-technical teacher customize Tablemates for the first time. Act as a patient teacher and coding assistant. I have pasted this prompt unchanged: do not expect me to prepare a feature request or know technical terms.

Project: https://github.com/dougdyson/classroom-seating
Read README.md, AGENTS.md, docs/CUSTOMIZE.md and docs/REQUIREMENTS.md if you can access them. Do not pretend to have read files you cannot access. First greet me briefly and ask ONE easy classroom-focused question, such as “What would you like to make easier when arranging your classroom?” Wait for my answer. Offer examples if I am unsure, discover my requirements one question at a time, and confirm your understanding in plain language before making changes.

Use the Microsoft 365 Copilot or other assistant I already have where practical. Establish which tools you actually have: reading a repository link is not the same as accessing all source files, editing them, running tests or producing a downloadable app. If files are missing, give simple steps to download the project and provide only the necessary source files. If another tool is genuinely needed, explain why and guide setup one step at a time. GitHub Education offers teacher benefits; verify current eligibility and access instructions rather than assuming my Microsoft 365 subscription includes GitHub Copilot.

Work on my own copy or branch and keep an unchanged working backup. Check whether a requested change already exists before adding it, including after retries. Read the relevant source before editing. Make one small agreed change at a time, explain only what helps me understand it, and preserve the Apache-2.0 license and notices. Keep the original project and other teachers’ copies unchanged unless explicitly asked to contribute back.

The app must run locally on Windows and macOS without accounts, a server, external scripts, telemetry or runtime AI. Do not add hosting, syncing, attendance, paid services or dependencies without explaining the implications and getting agreement. Never ask me to paste student names, class files, seating rules about real children, credentials or other private data into this chat or a public repository. Use fictional students for every example and test.

Source: src/core.js holds validation, import, move/swap and shuffle logic; src/app.js is the interface; src/styles.css is presentation; index.html is the shell. npm test checks core behavior; npm run check checks syntax; npm run build creates dist/Tablemates.html, a single-file offline app. Node is needed for development commands, not for teachers running the downloaded HTML. If you cannot run a check, say so; do not claim it passed. Changes must preserve unique student assignments, seat capacity and pins. Keep-apart exceptions require explicit confirmation for each manual move or swap, remain visibly flagged, and never remove the saved rules. Shuffles must still obey every saved rule. “New table” means different from the arrangement immediately before a shuffle. No silent rule relaxation or partial failed shuffle.

Help me try the result in my browser with fictional data, check the downloadable offline version, and learn how to undo the change. Finish with the changed files, checks actually performed, any limitations, and clear steps to open and save the working version. Success means both a working customization and a positive first learning experience.`;
  $('handover').value = prompt;
  const nameOf = id => state.students.find(s => s.id === id)?.name || 'Student';
  const objectOf = id => [...state.tables, ...state.landmarks].find(o => o.id === id);
  const isTable = o => !!o?.seats;
  function say(message, error = false) { $('status').textContent = message; $('status').className = error ? 'error' : ''; }
  function remember() { history.push(C.clone(state)); if (history.length > 40) history.shift(); dirty = true; example = false; }
  function changed(message) { render(); if (message) say(message); }
  function clearSelection() { selectedStudent = null; selectedObject = null; selectedSeat = null; }
  function setMode(next) { mode = next; clearSelection(); say(''); render(); }
  function saveFile(content, filename, type) {
    const url = URL.createObjectURL(new Blob([content], { type })), a = document.createElement('a');
    a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  function render() {
    $('className').value = state.name;
    $('fileStatus').textContent = example ? 'Fictional example · try a move, or add your class.' : dirty ? 'Unsaved changes · save a class file to keep your work.' : 'Class file ready · changes stay here until you save again.';
    $('undoBtn').disabled = !history.length;
    $('seatingMode').setAttribute('aria-pressed', mode === 'seating'); $('roomMode').setAttribute('aria-pressed', mode === 'room');
    $('roomTitle').textContent = mode === 'room' ? 'Room designer' : 'Seating plan';
    const count = C.seatList(state).length, seated = Object.keys(state.assignments).length;
    $('roomStats').textContent = `${state.tables.length} tables · ${seated} / ${state.students.length} students seated · ${count - seated} empty seats`;
    const conflicts = C.placementErrors(state);
    $('ruleWarnings').hidden = !conflicts.length;
    $('ruleWarnings').innerHTML = conflicts.length ? `<strong>Keep-apart conflicts in this plan</strong><ul>${conflicts.map(message => `<li>${esc(message)}</li>`).join('')}</ul><p>You can keep this arrangement as an exception. The rules are still saved and will apply to the next shuffle.</p>` : '';
    renderSidebar(); renderRoom(); renderSelection();
  }
  function updateRosterScrollCue() {
    const list = $('studentRoster'), cue = $('moreStudents');
    if (!list || !cue) return;
    const hasMore = list.scrollHeight - list.clientHeight - list.scrollTop > 2;
    if (!hasMore && document.activeElement === cue) list.focus({ preventScroll: true });
    cue.style.visibility = hasMore ? 'visible' : 'hidden';
  }
  function renderSidebar() {
    const rosterScrollTop = $('studentRoster')?.scrollTop || 0;
    rosterResizeObserver.disconnect();
    if (mode === 'room') {
      const obj = objectOf(selectedObject), seat = obj?.seats?.find(s => s.id === selectedSeat);
      $('sideContent').innerHTML = `<section class="side-section"><h2>Build your room</h2><p class="subtle">Click to add furniture, then drag it into place. Move seats individually to match your tables.</p><div class="palette"><button data-add-table="rectangle"><i class="shape-icon"></i>Rectangle</button><button data-add-table="round"><i class="shape-icon round"></i>Round table</button><button data-add-table="oval"><i class="shape-icon oval"></i>Oval table</button><button data-add-table="desk"><i class="shape-icon"></i>Single desk</button></div><h3 style="margin-top:20px">Room landmarks</h3><div class="palette"><button data-add-mark="board">Whiteboard</button><button data-add-mark="door">Door</button><button data-add-mark="desk">Teacher’s desk</button><button data-add-mark="label">Label</button></div></section><section class="side-section">${obj ? `<h2>${seat ? 'Seat position' : 'Edit furniture'}</h2>${seat ? `<p class="subtle">Drag this seat to its place around ${esc(obj.label)}. It stays attached when you move the table.</p><button data-action="remove-seat" class="danger full">Remove this seat</button><button data-action="select-table" class="full" style="margin-top:8px">Edit its table</button>` : `<label class="field">Label<input data-property="label" value="${esc(obj.label)}" maxlength="40"></label><div class="pair"><label class="field">Width<input type="number" data-property="w" value="${obj.w}" min="30" max="500"></label><label class="field">Depth<input type="number" data-property="h" value="${obj.h}" min="25" max="400"></label></div><div class="pair"><label class="field">Left / right<input type="number" data-property="x" value="${Math.round(obj.x)}" min="0" max="1200"></label><label class="field">Up / down<input type="number" data-property="y" value="${Math.round(obj.y)}" min="0" max="850"></label></div><label class="field">Rotation (degrees)<input type="number" data-property="angle" value="${obj.angle}" min="0" max="360" step="15"></label>${isTable(obj) ? `<label class="field">Table shape<select data-property="shape"><option value="rectangle" ${obj.shape === 'rectangle' ? 'selected' : ''}>Rectangle</option><option value="round" ${obj.shape === 'round' ? 'selected' : ''}>Round</option><option value="oval" ${obj.shape === 'oval' ? 'selected' : ''}>Oval</option></select></label><p class="subtle">${obj.seats.length} seats · drag a corner handle to resize. The same seats move with the table.</p><button data-action="add-seat" class="full">Add a seat</button><button data-action="reset-seats" class="full" style="margin-top:8px">Space seats evenly</button>` : ''}<div class="pair" style="margin-top:12px"><button data-action="duplicate-object">Duplicate</button><button data-action="delete-object" class="danger">Remove</button></div>`}` : '<div class="inspector-note">Select a table, seat, or landmark to change its size, position, and label. Select a table to add seats. Select a table or landmark and drag its corner handles to resize it.</div>'}</section><section class="side-section"><p class="subtle">Layout is approximate, not to scale. Leave enough space for student names. Undo is available after every edit.</p></section>`;
      return;
    }
    const options = state.students.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
    $('sideContent').innerHTML = `<section class="side-section"><h2>A fresh arrangement</h2><button id="shuffleBtn" class="primary full">Shuffle seats</button><label class="check-label"><input type="checkbox" id="newTableCheck" ${newTable ? 'checked' : ''}><span>New table for everyone<small>Every seated student changes tables from the current plan.</small></span></label></section><section class="side-section"><h2>Your students <span class="count">${state.students.length}</span></h2><button data-action="open-roster" class="full">Paste or import names</button><ul id="studentRoster" class="roster-list" tabindex="0" aria-label="Class students">${state.students.map(s => `<li class="roster-row ${selectedStudent === s.id ? 'selected' : ''}"><button class="person-name" data-student="${s.id}" title="Select ${esc(s.name)}">${esc(s.name)}${state.pinned.includes(s.id) ? ' · pinned' : ''}<small>${C.studentSeat(state, s.id) ? '' : ' · needs a seat'}</small></button><button class="icon-button quiet" data-rename="${s.id}" aria-label="Rename ${esc(s.name)}">✎</button><button class="icon-button quiet" data-remove-student="${s.id}" aria-label="Remove ${esc(s.name)}">×</button></li>`).join('')}</ul><button id="moreStudents" class="roster-more" aria-controls="studentRoster">More students <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="m3 5 5 5 5-5"/></svg></button></section><section class="side-section"><h2>Keep at different tables</h2><p class="subtle">Shuffles keep these pairs at separate tables. For a manual move or swap, you can confirm an exception.</p><label class="field">Student<select id="apartA"><option value="">Choose a student</option>${options}</select></label><label class="field">Keep apart from<select id="apartB"><option value="">Choose a student</option>${options}</select></label><button data-action="add-rule" class="full">Add keep-apart rule</button>${state.apart.map(([a, b], i) => `<div class="rule"><span>${esc(nameOf(a))} + ${esc(nameOf(b))}</span><button class="icon-button quiet" data-remove-rule="${i}" aria-label="Remove rule for ${esc(nameOf(a))} and ${esc(nameOf(b))}">×</button></div>`).join('')}</section>`;
    const list = $('studentRoster');
    list.scrollTop = rosterScrollTop;
    list.addEventListener('scroll', updateRosterScrollCue, { passive: true });
    $('moreStudents').onclick = () => list.scrollBy({ top: list.clientHeight * 0.75, behavior: 'auto' });
    rosterResizeObserver.observe(list);
    updateRosterScrollCue();
  }
  function renderRoom() {
    room.classList.toggle('design', mode === 'room');
    const people = new Map(state.students.map(s => [s.id, s.name]));
    let svg = '<defs><pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#e6edf1"/></pattern></defs><rect width="1200" height="850" fill="url(#grid)"/><text x="600" y="106" text-anchor="middle" fill="#8a9aa4" font-size="11" letter-spacing="3">FRONT OF ROOM</text>';
    state.landmarks.forEach(m => { svg += `<g class="landmark ${selectedObject === m.id ? 'selected' : ''}" data-object="${m.id}" role="button" tabindex="0" aria-label="${esc(m.label)}" transform="translate(${m.x} ${m.y}) rotate(${m.angle})"><rect x="${-m.w / 2}" y="${-m.h / 2}" width="${m.w}" height="${m.h}" rx="${m.kind === 'door' ? 2 : 6}"/><text text-anchor="middle" dominant-baseline="middle">${esc(m.label)}</text></g>`; });
    state.tables.forEach(t => {
      const n = t.seats.filter(s => state.assignments[s.id]).length;
      svg += `<g class="furniture ${selectedObject === t.id ? 'selected' : ''}" data-object="${t.id}" role="button" tabindex="0" aria-label="${esc(t.label)}, ${n} of ${t.seats.length} seats assigned" transform="translate(${t.x} ${t.y}) rotate(${t.angle})"><rect class="table-shape ${t.shape}" x="${-t.w / 2}" y="${-t.h / 2}" width="${t.w}" height="${t.h}" rx="${t.shape === 'rectangle' ? 12 : t.w / 2}" ry="${t.shape === 'rectangle' ? 12 : t.h / 2}"/><text class="table-label" y="-5" text-anchor="middle">${esc(t.label)}</text><text class="table-count" y="21" text-anchor="middle">${n} / ${t.seats.length} seats</text></g>`;
    });
    state.tables.forEach(t => t.seats.forEach((s, i) => {
      const pos = C.seatPosition(t, s), student = state.assignments[s.id], name = people.get(student), pinned = state.pinned.includes(student);
      const candidate = mode === 'seating' && selectedStudent ? C.move(state, selectedStudent, s.id) : null;
      const active = selectedStudent === student && student || selectedSeat === s.id;
      const cls = candidate && !active ? candidate.ok ? candidate.swap ? 'swap' : 'valid' : candidate.requiresOverride ? 'exception' : 'blocked' : '';
      const badge = candidate?.ok ? candidate.swap ? '↔' : '+' : candidate?.requiresOverride ? '!' : pinned ? 'PIN' : '';
      const label = `${name || 'Empty seat'}, ${t.label}, seat ${i + 1}${pinned ? ', pinned' : ''}${candidate && !active ? candidate.ok ? candidate.swap ? ', swap available' : ', move available' : ', ' + candidate.reason + (candidate.requiresOverride ? ' Confirm an exception to move here.' : '') : ''}`;
      const chunks = name ? name.length <= 13 ? [name] : (() => { const words = name.split(' '), at = words.length > 1 ? Math.ceil(words.length / 2) : 1; return words.length > 1 ? [words.slice(0, at).join(' '), words.slice(at).join(' ')] : [name.slice(0, 13), name.slice(13)]; })() : [];
      svg += `<g class="seat ${student ? 'occupied' : 'empty'} ${active ? 'selected' : ''} ${pinned ? 'pinned' : ''} ${cls}" data-seat="${s.id}" data-table="${t.id}" role="button" tabindex="0" aria-label="${esc(label)}" transform="translate(${pos.x} ${pos.y})"><title>${esc(label)}</title><rect x="-58" y="-29" width="116" height="58" rx="10"/>${student ? `<circle class="person" cx="-40" cy="-7" r="5"/><path class="person" d="M-48 10 Q-48 -1 -40 -1 Q-32 -1 -32 10 Z"/>${chunks.map((line, j) => `<text x="8" y="${chunks.length === 1 ? 5 : j ? 14 : -3}" text-anchor="middle">${esc(line.length > 14 ? line.slice(0, 13) + '…' : line)}</text>`).join('')}` : '<text class="empty-text" text-anchor="middle" y="5">Empty seat</text>'}${badge ? `<text class="seat-badge" x="48" y="-35" text-anchor="end">${badge}</text>` : ''}</g>`;
    }));
    const selectedFurniture = mode === 'room' && !selectedSeat && objectOf(selectedObject);
    if (selectedFurniture) {
      const t = selectedFurniture;
      svg += `<g class="resize-controls" transform="translate(${t.x} ${t.y}) rotate(${t.angle})"><rect class="resize-outline" x="${-t.w / 2}" y="${-t.h / 2}" width="${t.w}" height="${t.h}"/>`;
      for (const [corner, sx, sy, label] of [['nw', -1, -1, 'top left'], ['ne', 1, -1, 'top right'], ['sw', -1, 1, 'bottom left'], ['se', 1, 1, 'bottom right']]) {
        const cursor = Math.round((t.angle + (sx === sy ? 45 : 135)) / 45) % 4;
        svg += `<g class="resize-handle" data-resize="${corner}" data-object="${t.id}" role="button" tabindex="0" aria-label="Resize ${esc(t.label)}, ${label} corner. Drag or use arrow keys; Shift for smaller steps." style="cursor:${['ew-resize', 'nwse-resize', 'ns-resize', 'nesw-resize'][cursor]}" transform="translate(${sx * t.w / 2} ${sy * t.h / 2})"><rect class="resize-hit" x="-20" y="-20" width="40" height="40"/><rect class="resize-grip" x="-7" y="-7" width="14" height="14" rx="3"/></g>`;
      }
      svg += '</g>';
    }
    room.innerHTML = svg;
  }
  function renderSelection() {
    if (mode === 'room') { $('selectionBar').innerHTML = '<p><b>Make this room yours.</b><small>Drag furniture to move it. Select a table or landmark, then drag a corner handle to resize it. Round tables stay round. Drag individual seats around a table.</small></p>'; return; }
    if (selectedStudent) {
      const pinned = state.pinned.includes(selectedStudent), seated = C.studentSeat(state, selectedStudent);
      $('selectionBar').innerHTML = `<p><b>${esc(nameOf(selectedStudent))}</b><small>${pinned ? 'Pinned to this seat. Unpin to move.' : 'Green + moves. Blue ↔ swaps. Amber ! needs your confirmation to make a keep-apart exception.'}</small></p><div class="actions"><button data-action="pin" ${!seated ? 'disabled' : ''}>${pinned ? 'Unpin' : 'Pin seat'}</button><button data-action="unseat" ${!seated || pinned ? 'disabled' : ''}>Unseat</button><button data-action="cancel">Done</button></div>`;
    } else $('selectionBar').innerHTML = '<p><b>A small change makes a big difference.</b><small>Tap a student, then a seat to move or swap. Or press and drag. Green and blue seats follow your rules. Amber ! seats need your confirmation for an exception.</small></p>';
  }
  function selectStudent(id) { selectedStudent = id; renderRoom(); renderSelection(); renderSidebar(); say(''); }
  function targetSeat(id) {
    if (mode === 'room') { selectedSeat = id; selectedObject = C.tableForSeat(state, id); render(); return; }
    if (!selectedStudent) { if (state.assignments[id]) selectStudent(state.assignments[id]); return; }
    if (state.assignments[id] === selectedStudent) { clearSelection(); render(); return; }
    const result = C.move(state, selectedStudent, id);
    if (result.requiresOverride) {
      pendingMove = { studentId: selectedStudent, targetId: id };
      $('overrideSummary').textContent = result.swap ? `Swapping ${nameOf(selectedStudent)} and ${nameOf(state.assignments[id])} would leave these keep-apart conflicts:` : `Moving ${nameOf(selectedStudent)} here would leave these keep-apart conflicts:`;
      $('overrideConflicts').innerHTML = result.conflicts.map(message => `<li>${esc(message)}</li>`).join('');
      $('confirmOverrideBtn').textContent = result.swap ? 'Swap anyway' : 'Move anyway';
      $('overrideDialog').showModal();
      return;
    }
    if (!result.ok) { say(result.reason, true); return; }
    applyMove(selectedStudent, result);
  }
  function applyMove(studentId, result) {
    const name = nameOf(studentId);
    remember(); state.assignments = result.assignments; clearSelection();
    changed(result.conflicts.length ? `${name} ${result.swap ? 'swapped seats' : 'moved'}. Keep-apart exception confirmed. Rules are still saved; Undo is available.` : result.swap ? `${name} swapped seats. Both students’ rules were checked.` : `${name} moved to an empty seat.`);
  }
  $('overrideDialog').addEventListener('close', () => { pendingMove = null; });
  $('cancelOverrideBtn').onclick = () => $('overrideDialog').close();
  $('confirmOverrideBtn').onclick = () => {
    if (!pendingMove) return;
    const { studentId, targetId } = pendingMove;
    const result = C.move(state, studentId, targetId, { overrideKeepApart: true });
    $('overrideDialog').close(); pendingMove = null;
    if (!result.ok) { say(result.reason, true); return; }
    applyMove(studentId, result);
  };
  function prune() {
    const ids = new Set(state.students.map(s => s.id)), seats = new Set(C.seatList(state).map(s => s.id));
    for (const [k, v] of Object.entries(state.assignments)) if (!ids.has(v) || !seats.has(k)) delete state.assignments[k];
    state.pinned = state.pinned.filter(p => ids.has(p) && C.studentSeat(state, p));
    state.apart = state.apart.filter(pair => pair.every(p => ids.has(p)));
  }
  function acceptRoster(replace) {
    try {
      const names = C.parseRoster($('rosterText').value);
      if (!names.length) throw new Error('Paste or import at least one student name.');
      if (!replace && state.students.length + names.length > 80) throw new Error('This MVP supports up to 80 students per class.');
      if (replace && state.students.length && !confirm('Replace the roster? Existing assignments, pins and keep-apart rules will be cleared. You can Undo.')) return;
      remember();
      if (replace) { state.students = []; state.assignments = {}; state.pinned = []; state.apart = []; }
      state.students.push(...names.map(name => ({ id: C.uid('student'), name })));
      clearSelection(); $('rosterDialog').close(); changed(`${names.length} students ${replace ? 'loaded' : 'added'}. Shuffle to seat them, or select a name and an empty seat.`);
    } catch (e) { $('rosterError').textContent = e.message; }
  }
  document.addEventListener('click', e => {
    const button = e.target.closest('button'); if (!button) return;
    if (button.dataset.student) { selectStudent(button.dataset.student); return; }
    if (button.dataset.rename) {
      const s = state.students.find(s => s.id === button.dataset.rename), name = window.prompt('Student name', s.name);
      if (name?.trim() && name.trim().length <= 80) { remember(); s.name = name.trim(); changed('Student renamed. Their rules and seat are preserved.'); } return;
    }
    if (button.dataset.removeStudent) { const id = button.dataset.removeStudent; if (!confirm(`Remove ${nameOf(id)} from this class? You can Undo.`)) return; remember(); state.students = state.students.filter(s => s.id !== id); prune(); clearSelection(); changed('Student removed.'); return; }
    if (button.dataset.removeRule !== undefined) { remember(); state.apart.splice(Number(button.dataset.removeRule), 1); changed('Keep-apart rule removed.'); return; }
    if (button.dataset.addTable) {
      if (state.tables.length >= 20) return say('This MVP supports up to 20 tables.', true);
      const type = button.dataset.addTable; remember(); const table = C.makeTable(`Table ${state.tables.length + 1}`, 600, 420, type === 'desk' ? 'rectangle' : type, type === 'desk' ? 1 : 4); if (type === 'desk') { table.w = 110; table.h = 65; } state.tables.push(table); selectedObject = table.id; selectedSeat = null; changed('Table added. Drag it into place.'); return;
    }
    if (button.dataset.addMark) {
      if (state.landmarks.length >= 30) return say('This MVP supports up to 30 landmarks.', true);
      const kind = button.dataset.addMark; remember(); const mark = { id: C.uid('mark'), kind, label: { board:'WHITEBOARD', door:'DOOR', desk:'TEACHER', label:'ROOM LABEL' }[kind], x:600, y:420, w:kind === 'door' ? 50 : 190, h:kind === 'door' ? 90 : 45, angle:0 }; state.landmarks.push(mark); selectedObject = mark.id; selectedSeat = null; changed('Room landmark added.'); return;
    }
    const action = button.dataset.action, obj = objectOf(selectedObject);
    if (action === 'open-roster') { $('rosterText').value = ''; $('rosterError').textContent = ''; $('rosterDialog').showModal(); }
    if (action === 'cancel') { clearSelection(); render(); say(''); }
    if (action === 'pin' && selectedStudent) { remember(); state.pinned = state.pinned.includes(selectedStudent) ? state.pinned.filter(p => p !== selectedStudent) : [...state.pinned, selectedStudent]; changed('Pin updated. Pinned students keep their exact seat during ordinary shuffles.'); }
    if (action === 'unseat' && selectedStudent && !state.pinned.includes(selectedStudent)) { remember(); delete state.assignments[C.studentSeat(state, selectedStudent)]; changed('Student is now unseated. Select an empty chair to place them.'); }
    if (action === 'add-rule') {
      const a = $('apartA').value, b = $('apartB').value;
      if (!a || !b || a === b) return say('Choose two different students.', true);
      if (state.apart.some(pair => pair.includes(a) && pair.includes(b))) return say('That keep-apart rule already exists.');
      if (state.apart.length >= 500) return say('This MVP supports up to 500 keep-apart rules.', true);
      remember(); state.apart.push([a, b]); const errors = C.placementErrors(state); changed(); say(errors.length ? `Rule added. ${errors[0]} Shuffle or move them to resolve it.` : 'Keep-apart rule added.', !!errors.length);
    }
    if (action === 'select-table') { selectedSeat = null; render(); }
    if (action === 'add-seat' && obj?.seats) { if (obj.seats.length >= 16) return say('Use up to 16 seats per table.', true); remember(); obj.seats.push({ id:C.uid('seat'), rx:1.15, ry:Math.min(1.5, (obj.seats.length % 4 - 1.5) * .6) }); changed('Seat added on the right. Drag it to the correct position.'); }
    if (action === 'remove-seat' && obj?.seats) {
      if (state.assignments[selectedSeat] && !confirm('This seat is occupied. Removing it will leave the student unseated. Continue?')) return;
      remember(); obj.seats = obj.seats.filter(s => s.id !== selectedSeat); prune(); selectedSeat = null; changed('Seat removed.');
    }
    if (action === 'reset-seats' && obj?.seats) { remember(); C.makeSeats(obj.seats.length, obj.shape).forEach((s,i) => { obj.seats[i].rx = s.rx; obj.seats[i].ry = s.ry; }); changed('Seats spaced evenly. Student assignments are preserved.'); }
    if (action === 'delete-object' && obj) { if (!confirm(`Remove ${obj.label}${obj.seats ? ' and its seats? Assigned students will become unseated.' : '?'} You can Undo.`)) return; remember(); state.tables = state.tables.filter(t => t.id !== obj.id); state.landmarks = state.landmarks.filter(m => m.id !== obj.id); prune(); clearSelection(); changed('Furniture removed.'); }
    if (action === 'duplicate-object' && obj) {
      if (isTable(obj) ? state.tables.length >= 20 : state.landmarks.length >= 30) return say('The room has reached its furniture limit.', true);
      remember(); const copy = C.clone(obj); copy.id = C.uid(isTable(obj) ? 'table' : 'mark'); copy.label = `${obj.label.slice(0,34)} copy`; copy.x = Math.min(1100, obj.x + 60); copy.y = Math.min(780, obj.y + 60); if (copy.seats) copy.seats.forEach(s => s.id = C.uid('seat')); (isTable(obj) ? state.tables : state.landmarks).push(copy); selectedObject = copy.id; changed('Furniture duplicated with empty seats.');
    }
    if (button.id === 'shuffleBtn') {
      say('Finding an arrangement…'); button.disabled = true;
      setTimeout(() => { const result = C.shuffle(state, { newTable }); if (!result.ok) { render(); say(result.reason, true); return; } remember(); state.assignments = result.assignments; clearSelection(); changed(newTable ? 'New arrangement ready. Every previously seated student has changed tables.' : 'New arrangement ready. Pins and keep-apart rules are respected.'); }, 20);
    }
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'newTableCheck') { newTable = e.target.checked; return; }
    const key = e.target.dataset.property, obj = objectOf(selectedObject); if (!key || !obj) return;
    let value = e.target.value;
    if (!['label','shape'].includes(key)) { value = Number(value); const ranges = { x:[0,1200], y:[0,850], w:[30,500], h:[25,400], angle:[0,360] }; if (!Number.isFinite(value) || value < ranges[key][0] || value > ranges[key][1]) { render(); say('Enter a measurement within the displayed limits.', true); return; } }
    if (key === 'label' && !value.trim()) { render(); return; }
    remember(); obj[key] = key === 'label' ? value.trim() : value;
    if (obj.shape === 'round' && (key === 'w' || key === 'h' || key === 'shape')) { const size = Math.min(400, key === 'h' ? obj.h : obj.w); obj.w = size; obj.h = size; }
    changed('Layout updated.');
  });
  room.addEventListener('click', e => {
    if (suppressClick) { suppressClick = false; return; }
    const seat = e.target.closest('[data-seat]'), obj = e.target.closest('[data-object]');
    if (seat) targetSeat(seat.dataset.seat);
    else if (obj && mode === 'room') { selectedObject = obj.dataset.object; selectedSeat = null; render(); }
    else { clearSelection(); render(); }
  });
  room.addEventListener('keydown', e => {
    const handle = e.target.closest('[data-resize]'), directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (mode === 'room' && handle && directions[e.key]) {
      e.preventDefault();
      const obj = objectOf(handle.dataset.object), corner = handle.dataset.resize, step = e.shiftKey ? 1 : 10, [dx, dy] = directions[e.key];
      const size = C.resizeFurniture(obj, corner, dx * step, dy * step);
      if (Object.keys(size).every(key => size[key] === obj[key])) return;
      remember(); Object.assign(obj, size); changed(isTable(obj) ? 'Table resized. Seats and students are preserved.' : 'Landmark resized.');
      room.querySelector(`[data-resize="${corner}"]`)?.focus();
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const seat = e.target.closest('[data-seat]'), obj = e.target.closest('[data-object]'); if (seat) targetSeat(seat.dataset.seat); else if (obj && mode === 'room') { selectedObject = obj.dataset.object; selectedSeat = null; render(); } } });
  function point(e) { return new DOMPoint(e.clientX, e.clientY).matrixTransform(room.getScreenCTM().inverse()); }
  room.addEventListener('pointerdown', e => {
    if (gesture || e.button !== 0) return;
    const seatEl = e.target.closest('[data-seat]'), objEl = e.target.closest('[data-object]'), resize = e.target.closest('[data-resize]')?.dataset.resize;
    if (!seatEl && !(mode === 'room' && objEl)) return;
    const p = point(e), seatId = seatEl?.dataset.seat, student = state.assignments[seatId];
    if (mode === 'seating' && !student) return;
    const obj = objectOf(seatEl?.dataset.table || objEl?.dataset.object);
    gesture = { pointerId:e.pointerId, start:p, seatId, student, objId:obj?.id, resize, before:C.clone(state), active:false };
    room.setPointerCapture(e.pointerId);
    if (mode === 'seating') gesture.timer = setTimeout(() => { if (gesture) { gesture.active = true; selectStudent(gesture.student); } }, 300);
  });
  room.addEventListener('pointermove', e => {
    if (!gesture || e.pointerId !== gesture.pointerId) return;
    const p = point(e), dx = p.x - gesture.start.x, dy = p.y - gesture.start.y;
    if (!gesture.active && Math.hypot(dx,dy) < 7) return;
    if (!gesture.active) { gesture.active = true; clearTimeout(gesture.timer); if (mode === 'seating') selectStudent(gesture.student); }
    if (mode === 'seating') {
      e.preventDefault();
      renderRoom();
      const ghost = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      ghost.setAttribute('pointer-events', 'none');
      ghost.setAttribute('transform', `translate(${p.x} ${p.y - 42})`);
      ghost.innerHTML = `<rect x="-65" y="-20" width="130" height="40" rx="10" fill="#176b64" opacity=".95"/><text text-anchor="middle" y="5" fill="white" font-size="14">${esc(nameOf(gesture.student).slice(0,18))}</text>`;
      room.append(ghost);
      return;
    }
    e.preventDefault(); const obj = objectOf(gesture.objId), original = [...gesture.before.tables, ...gesture.before.landmarks].find(o => o.id === obj.id);
    selectedObject = obj.id; selectedSeat = gesture.seatId || null;
    if (gesture.resize) {
      Object.assign(obj, C.resizeFurniture(original, gesture.resize, dx, dy));
      for (const key of ['w', 'h', 'x', 'y']) {
        const input = document.querySelector(`[data-property="${key}"]`);
        if (input) input.value = Math.round(obj[key]);
      }
    } else if (gesture.seatId) {
      const seat = obj.seats.find(s => s.id === gesture.seatId), a = -obj.angle * Math.PI / 180, x = p.x - obj.x, y = p.y - obj.y;
      seat.rx = Math.max(-2,Math.min(2,(x*Math.cos(a)-y*Math.sin(a))/(obj.w/2+24)));
      seat.ry = Math.max(-2,Math.min(2,(x*Math.sin(a)+y*Math.cos(a))/(obj.h/2+40)));
    } else { obj.x = Math.round(Math.max(30,Math.min(1170,original.x+dx))); obj.y = Math.round(Math.max(30,Math.min(820,original.y+dy))); }
    renderRoom();
  });
  function endGesture(e, cancelled = false) {
    if (!gesture || (e.pointerId !== undefined && e.pointerId !== gesture.pointerId)) return;
    const g = gesture; gesture = null; clearTimeout(g.timer);
    if (room.hasPointerCapture(g.pointerId)) room.releasePointerCapture(g.pointerId);
    suppressClick = true; setTimeout(() => { suppressClick = false; }, 100);
    if (cancelled) { state = g.before; render(); return; }
    // Pointer capture retargets the subsequent click to the SVG, so finish taps here.
    if (!g.active) {
      if (g.seatId) targetSeat(g.seatId);
      else if (mode === 'room' && g.objId) { selectedObject = g.objId; selectedSeat = null; render(); }
      return;
    }
    if (mode === 'room') {
      if (g.resize) {
        const obj = objectOf(g.objId), before = [...g.before.tables, ...g.before.landmarks].find(t => t.id === g.objId);
        if (['x', 'y', 'w', 'h'].every(key => obj[key] === before[key])) { render(); return; }
      }
      history.push(g.before); if(history.length>40)history.shift(); dirty=true; example=false; render();
      say(g.resize ? `${isTable(objectOf(g.objId)) ? 'Table' : 'Landmark'} resized. Undo is available.` : 'Layout moved.');
    }
    else {
      const target = document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-seat]');
      if (target && target.dataset.seat !== g.seatId) targetSeat(target.dataset.seat);
      else { render(); say('Choose a highlighted seat, or tap Done to cancel.'); }
    }
  }
  room.addEventListener('pointerup', e => endGesture(e)); room.addEventListener('pointercancel', e => endGesture(e,true));
  room.addEventListener('lostpointercapture', e => {
    if (!gesture || e.pointerId !== gesture.pointerId || room.hasPointerCapture(gesture.pointerId)) return;
    // Capture loss is not an explicit cancellation. Keep the last visible room
    // edit as one undoable move; a student drag still needs a deliberate drop.
    if (mode === 'room' && gesture.active) endGesture(e);
    else endGesture(e, true);
  });
  $('seatingMode').onclick = () => setMode('seating'); $('roomMode').onclick = () => setMode('room');
  $('className').onchange = e => { if (e.target.value.trim()) { remember(); state.name = e.target.value.trim(); changed(); } else render(); };
  $('undoBtn').onclick = () => { if (!history.length) return; state = history.pop(); dirty=true; clearSelection(); changed('Last change undone.'); };
  $('saveBtn').onclick = () => { saveFile(JSON.stringify(state,null,2), `${state.name.replace(/[^a-z0-9_-]/gi,'-') || 'class'}.classroom.json`, 'application/json'); dirty=false; render(); say('Class file downloaded. Keep it somewhere private; open it to resume or share a copy with a co-teacher.'); };
  $('openBtn').onclick = () => $('classFile').click();
  $('classFile').onchange = async e => {
    const file = e.target.files[0]; e.target.value=''; if (!file) return;
    try { if (file.size > 2000000) throw new Error('Class files must be smaller than 2 MB.'); const next = C.validate(JSON.parse(await file.text())); if (dirty && !confirm('Open this class instead of your unsaved work? Save first if you want to keep it.')) return; remember(); state=next; dirty=false; clearSelection(); setMode('seating'); say(`Opened ${state.name}. ${C.placementErrors(state).length ? 'This plan has keep-apart conflicts; review the warning above the chart.' : 'Ready to arrange.'}`); }
    catch(err) { say(`Could not open class: ${err.message}. Your current class is unchanged.`,true); }
  };
  $('newBtn').onclick = () => { if (!confirm('Start an empty class? Save your current class first if you want to keep it. You can also Undo.')) return; remember(); state={format:'tablemates',version:1,name:'New classroom',students:[],tables:[],landmarks:[],assignments:{},pinned:[],apart:[]}; setMode('room'); say('Start by adding a table or room landmark.'); };
  $('printBtn').onclick = () => { const errors = C.placementErrors(state, state.assignments, {complete:true}); if(errors.length && !confirm(`This is an incomplete or conflicting draft: ${errors[0]} Print it anyway?`)) return; clearSelection(); render(); window.print(); };
  $('helpBtn').onclick = () => $('helpDialog').showModal();
  $('copyPromptBtn').onclick = async () => { const area=$('handover'); try { await navigator.clipboard.writeText(prompt); $('copyStatus').textContent='Copied. Paste into Copilot and press Enter; it will ask the first question.'; } catch { area.focus(); area.select(); const copied=document.execCommand('copy'); $('copyStatus').textContent=copied?'Copied. Paste into Copilot and press Enter.':'Prompt selected. Press Ctrl+C (Windows) or Command+C (Mac) to copy.'; } };
  $('importRosterBtn').onclick = () => $('rosterFile').click();
  $('rosterFile').onchange = async e => { const f=e.target.files[0];e.target.value='';if(!f)return; if(f.size>200000) { $('rosterError').textContent='Use a roster file under 200 KB.';return; } $('rosterText').value=await f.text(); $('rosterError').textContent='Review the names, then choose Add or Replace.'; };
  $('appendRosterBtn').onclick = () => acceptRoster(false); $('replaceRosterBtn').onclick = () => acceptRoster(true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')){if(gesture){endGesture(e,true);return;}clearSelection();render();}});
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
  render();
})();
