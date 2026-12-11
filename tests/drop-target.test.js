const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');

function room() {
  const table = C.makeTable('Example', 400, 300, 'rectangle', 1);
  table.seats[0].rx = table.seats[0].ry = 0;
  return { tables: [table], assignments: {}, pinned: [], apart: [] };
}

test('floating names snap with substantial overlap, but not distant or off-room drops', () => {
  const s = room(), id = s.tables[0].seats[0].id;
  for (const [dx, dy] of [[0, 0], [80, 0], [-80, 0], [0, 35], [0, -35], [60, 20]]) {
    assert.equal(C.seatDropTarget(s, { x: 400 + dx, y: 300 + dy }), id);
  }
  for (const p of [{ x: 500, y: 300 }, { x: 400, y: 345 }, { x: 0, y: 0 }, { x: -1, y: 300 }, { x: NaN, y: 300 }]) {
    assert.equal(C.seatDropTarget(s, p), null);
  }
});

test('nearest overlapping seat wins, including an occupied or pinned seat', () => {
  const s = room(), second = C.makeTable('Second', 520, 300, 'rectangle', 1);
  second.seats[0].rx = second.seats[0].ry = 0;
  s.tables.push(second);
  const firstId = s.tables[0].seats[0].id, secondId = second.seats[0].id;
  s.assignments[secondId] = 'pinned-student'; s.pinned.push('pinned-student');
  const before = C.clone(s);
  assert.equal(C.seatDropTarget(s, { x: 450, y: 300 }), firstId);
  assert.equal(C.seatDropTarget(s, { x: 470, y: 300 }), secondId);
  assert.equal(C.seatDropTarget(s, { x: 400, y: 300 }), firstId);
  assert.deepEqual(s, before, 'targeting must not move students or bypass rules');
});

test('drop targets follow individually positioned seats on rotated tables', () => {
  const s = room(), table = s.tables[0], seat = table.seats[0];
  table.angle = 90; seat.rx = 1; seat.ry = 0.3;
  const p = C.seatPosition(table, seat);
  assert.equal(C.seatDropTarget(s, { x: p.x + 70, y: p.y }), seat.id);
});
