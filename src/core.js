/* Copyright 2026 Doug Dyson. SPDX-License-Identifier: Apache-2.0 */
(function (root) {
  'use strict';
  const clone = value => JSON.parse(JSON.stringify(value));
  const uid = prefix => prefix + '-' + (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2));
  const seatList = state => state.tables.flatMap(t => t.seats.map(s => ({ ...s, tableId: t.id })));
  const studentSeat = (state, studentId) => Object.keys(state.assignments).find(k => state.assignments[k] === studentId);
  const tableForSeat = (state, seatId) => state.tables.find(t => t.seats.some(s => s.id === seatId))?.id;
  function makeSeats(count, shape = 'rectangle') {
    return Array.from({ length: count }, (_, i) => {
      if (shape !== 'rectangle') {
        const a = -Math.PI / 2 + i * Math.PI * 2 / count;
        return { id: uid('seat'), rx: Math.cos(a), ry: Math.sin(a) };
      }
      const top = Math.ceil(count / 2), bottom = count - top;
      const n = i < top ? top : bottom, j = i < top ? i : i - top;
      return { id: uid('seat'), rx: n === 1 ? 0 : -0.72 + j * 1.44 / (n - 1), ry: i < top ? -1 : 1 };
    });
  }
  function makeTable(label, x = 600, y = 420, shape = 'rectangle', count = 4) {
    return { id: uid('table'), label, x, y, w: shape === 'round' ? 175 : 235, h: shape === 'rectangle' ? 105 : 175, angle: 0, shape, seats: makeSeats(count, shape) };
  }
  function demo() {
    const tables = [makeTable('Willow', 210, 235), makeTable('Maple', 600, 235, 'round'), makeTable('Cedar', 990, 235), makeTable('Birch', 210, 590, 'oval'), makeTable('Oak', 600, 590), makeTable('Aspen', 990, 590, 'round')];
    const names = ['Alex', 'Amara', 'Ben', 'Chloe', 'Dev', 'Elena', 'Finn', 'Grace', 'Harper', 'Isla', 'Jules', 'Kai', 'Leo', 'Maya', 'Noah', 'Olive', 'Priya', 'Quinn', 'Rory', 'Sam'];
    const students = names.map(name => ({ id: uid('student'), name }));
    const state = { format: 'tablemates', version: 1, name: 'Our classroom', students, tables,
      landmarks: [ { id: uid('mark'), label: 'WHITEBOARD', kind: 'board', x: 600, y: 38, w: 300, h: 34, angle: 0 }, { id: uid('mark'), label: 'DOOR', kind: 'door', x: 40, y: 415, w: 45, h: 90, angle: 0 }, { id: uid('mark'), label: 'TEACHER', kind: 'desk', x: 1025, y: 790, w: 170, h: 55, angle: 0 } ],
      assignments: {}, pinned: [], apart: [] };
    seatList(state).forEach((s, i) => { if (students[i]) state.assignments[s.id] = students[i].id; });
    return state;
  }
  function placementErrors(state, assignments = state.assignments, { complete = false, ignoreKeepApart = false } = {}) {
    const errors = [], seats = new Map(seatList(state).map(s => [s.id, s])), names = new Map(state.students.map(s => [s.id, s.name]));
    const locations = new Map();
    for (const [seatId, studentId] of Object.entries(assignments)) {
      if (!seats.has(seatId) || !names.has(studentId)) { errors.push('An assignment refers to a missing seat or student.'); continue; }
      if (locations.has(studentId)) errors.push(`${names.get(studentId)} has more than one seat.`);
      locations.set(studentId, seats.get(seatId).tableId);
    }
    if (!ignoreKeepApart) for (const [a, b] of state.apart) if (locations.has(a) && locations.get(a) === locations.get(b)) errors.push(`${names.get(a)} and ${names.get(b)} need different tables.`);
    if (complete && locations.size !== state.students.length) errors.push('Some students do not have a seat.');
    return errors;
  }
  function move(state, studentId, targetId, { overrideKeepApart = false } = {}) {
    const seats = seatList(state);
    if (!state.students.some(s => s.id === studentId) || !seats.some(s => s.id === targetId)) return { ok: false, reason: 'Choose a student and an existing seat.' };
    const from = studentSeat(state, studentId), other = state.assignments[targetId];
    if (from === targetId) return { ok: false, reason: 'This is their current seat.' };
    if (state.pinned.includes(studentId)) return { ok: false, reason: 'Unpin this student before moving them.' };
    if (other && state.pinned.includes(other)) return { ok: false, reason: 'The student in that seat is pinned.' };
    if (other && !from) return { ok: false, reason: 'Choose an empty seat for an unseated student.' };
    const assignments = { ...state.assignments };
    if (from) delete assignments[from];
    assignments[targetId] = studentId;
    if (other) assignments[from] = other;
    const errors = placementErrors(state, assignments, { ignoreKeepApart: true });
    if (errors.length) return { ok: false, reason: errors[0] };
    const conflicts = placementErrors(state, assignments);
    if (conflicts.length && !overrideKeepApart) return { ok: false, reason: conflicts[0], requiresOverride: true, conflicts, swap: !!other };
    return { ok: true, assignments, swap: !!other, conflicts };
  }
  function shuffle(state, { newTable = false, maxNodes = 160000, random = Math.random } = {}) {
    const seats = seatList(state), byId = new Map(seats.map(s => [s.id, s]));
    if (state.students.length > seats.length) return { ok: false, reason: `Add ${state.students.length - seats.length} more seats before shuffling.` };
    if (!state.students.length) return { ok: false, reason: 'Add some students first.' };
    const previous = new Map(Object.entries(state.assignments).map(([k, v]) => [v, byId.get(k)?.tableId]));
    const placed = {}, assignments = {}, used = new Set(), apart = new Map(state.students.map(s => [s.id, new Set()]));
    state.apart.forEach(([a, b]) => { apart.get(a)?.add(b); apart.get(b)?.add(a); });
    for (const id of state.pinned) {
      const k = studentSeat(state, id);
      if (!k || !byId.has(k)) return { ok: false, reason: 'A pinned student has no seat. Unpin them first.' };
      if (newTable) return { ok: false, reason: 'Unpin students before requiring everyone to change tables, or turn off “New table for everyone”.' };
      assignments[k] = id; placed[id] = byId.get(k).tableId; used.add(k);
    }
    if (placementErrors(state, assignments).length) return { ok: false, reason: 'Pinned seats conflict with a keep-apart rule. Unpin a student or edit the rule.' };
    const candidates = id => seats.filter(s => !used.has(s.id) && (!newTable || previous.get(id) !== s.tableId) && ![...apart.get(id)].some(other => placed[other] === s.tableId));
    let nodes = 0, limited = false;
    function solve(remaining) {
      if (!remaining.length) return true;
      if (++nodes > maxNodes) { limited = true; return false; }
      let selected, options;
      for (const id of remaining) {
        const list = candidates(id);
        if (!list.length) return false;
        if (!options || list.length < options.length) { selected = id; options = list; }
      }
      for (let i = options.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [options[i], options[j]] = [options[j], options[i]]; }
      // Seats at one table are equivalent for these rules. Try one per table to avoid factorial dead ends.
      const tried = new Set();
      for (const seat of options) {
        if (tried.has(seat.tableId)) continue;
        tried.add(seat.tableId); used.add(seat.id); placed[selected] = seat.tableId; assignments[seat.id] = selected;
        if (solve(remaining.filter(id => id !== selected))) return true;
        used.delete(seat.id); delete placed[selected]; delete assignments[seat.id];
        if (limited) return false;
      }
      return false;
    }
    const ok = solve(state.students.map(s => s.id).filter(id => !state.pinned.includes(id)));
    if (!ok) return { ok: false, reason: limited ? 'The search reached its limit. No changes were made. Try again or simplify the rules; this does not prove the arrangement is impossible.' : 'These rules and table capacities cannot all be satisfied. Add seats, change a rule, or turn off the new-table option. Your current arrangement is unchanged.' };
    return { ok: true, assignments, nodes };
  }
  function validate(raw) {
    const fail = message => { throw new Error(message); };
    if (!raw || raw.format !== 'tablemates' || raw.version !== 1) fail('This is not a supported Tablemates class file (version 1).');
    const text = (v, max = 80) => { if (typeof v !== 'string' || !v.trim() || v.length > max) fail('A name or label is missing or too long.'); return v.trim(); };
    const ids = new Set();
    const id = v => { if (typeof v !== 'string' || !/^[a-z][a-z0-9-]{1,90}$/i.test(v) || ['constructor','prototype','__proto__'].includes(v) || ids.has(v)) fail('The file has an invalid or duplicate ID.'); ids.add(v); return v; };
    const number = (v, lo, hi) => { if (!Number.isFinite(v) || v < lo || v > hi) fail('The file has an invalid room measurement.'); return v; };
    const list = (v, max) => { if (!Array.isArray(v) || v.length > max) fail('The file contains an invalid or oversized list.'); return v; };
    const furniture = f => ({ id: id(f.id), label: text(f.label, 40), x: number(f.x, 0, 1200), y: number(f.y, 0, 850), w: number(f.w, 30, 500), h: number(f.h, 25, 400), angle: number(f.angle, 0, 360) });
    const state = { format: 'tablemates', version: 1, name: text(raw.name),
      students: list(raw.students, 80).map(s => ({ id: id(s.id), name: text(s.name) })),
      tables: list(raw.tables, 20).map(t => {
        if (!['rectangle', 'round', 'oval'].includes(t.shape)) fail('Unknown table shape.');
        return { ...furniture(t), shape: t.shape, seats: list(t.seats, 16).map(s => ({ id: id(s.id), rx: number(s.rx, -2, 2), ry: number(s.ry, -2, 2) })) };
      }),
      landmarks: list(raw.landmarks, 30).map(m => { if (!['board','door','desk','label'].includes(m.kind)) fail('Unknown room feature.'); return { ...furniture(m), kind: m.kind }; }),
      assignments: {}, pinned: [], apart: [] };
    if (!raw.assignments || typeof raw.assignments !== 'object' || Array.isArray(raw.assignments)) fail('Missing assignments.');
    const seatIds = new Set(seatList(state).map(s => s.id)), studentIds = new Set(state.students.map(s => s.id));
    for (const [k, v] of Object.entries(raw.assignments)) { if (!seatIds.has(k) || !studentIds.has(v)) fail('An assignment refers to a missing student or seat.'); state.assignments[k] = v; }
    state.pinned = [...new Set(list(raw.pinned, 80))];
    if (state.pinned.some(p => !studentIds.has(p) || !studentSeat(state, p))) fail('A pinned student has no valid seat.');
    state.apart = list(raw.apart, 500).map(pair => { if (!Array.isArray(pair) || pair.length !== 2 || pair[0] === pair[1] || pair.some(p => !studentIds.has(p))) fail('An invalid keep-apart rule was found.'); return [...pair]; });
    // Existing rule conflicts can be a legitimate editable draft; duplicate student placement cannot.
    if (new Set(Object.values(state.assignments)).size !== Object.values(state.assignments).length) fail('A student is assigned more than once.');
    return state;
  }
  function parseRoster(input) {
    if (input.length > 200000) throw new Error('That roster is too large. Use up to 80 students.');
    const rows = []; let row = [], cell = '', quoted = false;
    for (let i = 0; i < input.length; i++) {
      const c = input[i];
      if (c === '"') { if (quoted && input[i + 1] === '"') { cell += '"'; i++; } else quoted = !quoted; }
      else if (!quoted && (c === ',' || c === '\t')) { row.push(cell.trim()); cell = ''; }
      else if (!quoted && (c === '\n' || c === '\r')) { if (c === '\r' && input[i + 1] === '\n') i++; row.push(cell.trim()); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (quoted) throw new Error('A quotation mark is not closed in the roster.');
    row.push(cell.trim()); rows.push(row);
    const nonempty = rows.filter(r => r.some(Boolean));
    if (!nonempty.length) return [];
    const header = nonempty[0].map(c => c.toLowerCase().replace(/[^a-z]/g, ''));
    const full = header.findIndex(c => ['name','fullname','student','studentname'].includes(c));
    const first = header.findIndex(c => ['first','firstname','givenname'].includes(c));
    const last = header.findIndex(c => ['last','lastname','surname','familyname'].includes(c));
    const hasHeader = full >= 0 || first >= 0 || last >= 0;
    const names = (hasHeader ? nonempty.slice(1) : nonempty).map(r => full >= 0 ? r[full] : first >= 0 || last >= 0 ? [r[first], r[last]].filter(Boolean).join(' ') : r.filter(Boolean).join(', ')).filter(Boolean);
    if (names.length > 80 || names.some(n => n.length > 80)) throw new Error('Use up to 80 students, with names under 81 characters.');
    return names;
  }
  function seatPosition(t, s) {
    const dx = s.rx * (t.w / 2 + 24), dy = s.ry * (t.h / 2 + 40), a = t.angle * Math.PI / 180;
    return { x: t.x + dx * Math.cos(a) - dy * Math.sin(a), y: t.y + dx * Math.sin(a) + dy * Math.cos(a) };
  }
  function resizeFurniture(table, corner, dx, dy) {
    if (!['nw', 'ne', 'sw', 'se'].includes(corner) || !Number.isFinite(dx) || !Number.isFinite(dy)) throw new Error('Choose a furniture corner and a finite movement.');
    const sx = corner.endsWith('e') ? 1 : -1, sy = corner.startsWith('s') ? 1 : -1;
    const angle = table.angle * Math.PI / 180, cos = Math.cos(angle), sin = Math.sin(angle);
    // Convert the pointer movement to the table's axes, including rotated tables.
    const localX = dx * cos + dy * sin, localY = -dx * sin + dy * cos;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    let w = clamp(table.w + sx * localX, 30, 500), h = clamp(table.h + sy * localY, 25, 400);
    if (table.shape === 'round') w = h = clamp(table.w + (sx * localX + sy * localY) / 2, 30, 400);
    w = Math.round(w); h = Math.round(h);
    // Moving the centre by half the size change holds the opposite corner still.
    const shiftX = sx * (w - table.w) / 2, shiftY = sy * (h - table.h) / 2;
    const worldX = shiftX * cos - shiftY * sin, worldY = shiftX * sin + shiftY * cos;
    let fraction = 1;
    if (worldX) fraction = Math.min(fraction, (worldX > 0 ? 1200 - table.x : -table.x) / worldX);
    if (worldY) fraction = Math.min(fraction, (worldY > 0 ? 850 - table.y : -table.y) / worldY);
    fraction = clamp(fraction, 0, 1);
    return { x: clamp(table.x + worldX * fraction, 0, 1200), y: clamp(table.y + worldY * fraction, 0, 850), w: table.w + (w - table.w) * fraction, h: table.h + (h - table.h) * fraction };
  }
  const api = { clone, uid, seatList, studentSeat, tableForSeat, makeSeats, makeTable, demo, placementErrors, move, shuffle, validate, parseRoster, seatPosition, resizeFurniture, resizeTable: resizeFurniture };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Tablemates = api;
})(globalThis);
