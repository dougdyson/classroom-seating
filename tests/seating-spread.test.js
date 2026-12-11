const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');
function small(capacities, count) {
  const state = {format:'tablemates',version:2,name:'Test class',students:Array.from({length:count},(_,i)=>({id:`student-${i}`,name:`Student ${i+1}`})),tables:capacities.map((n,i)=>C.makeTable(`Table ${i+1}`,200+i*300,300,'rectangle',n)),landmarks:[],assignments:{},pinned:[],apart:[],together:[]};
  C.seatList(state).forEach((s,i)=>{if(state.students[i])state.assignments[s.id]=state.students[i].id;}); return state;
}
function seeded(seed) { return () => { seed = Math.imul(1664525,seed)+1013904223|0; return (seed>>>0)/4294967296; }; }
const ids = (...n) => n.map(i => `student-${i}`);
function tableCounts(s, assignments) { return s.tables.map(t => t.seats.filter(seat => assignments[seat.id]).length); }

test('shuffles never leave a student alone when the room allows company', () => {
  for (const [capacities, count] of [[[4,4,4],5], [[4,4,4,4],7], [[4,4,4,4,4,4],13], [[6,4,4],7], [[3,3,3],4]]) {
    for (let seed = 1; seed <= 40; seed++) {
      const s = small(capacities, count), r = C.shuffle(s, {random:seeded(seed)});
      assert.equal(r.ok, true, r.reason);
      const counts = tableCounts(s, r.assignments);
      assert.ok(!counts.includes(1), `${capacities} with ${count}: ${counts}`);
      assert.equal(counts.reduce((a,b)=>a+b), count);
    }
  }
});

test('shuffles fill same-size tables evenly, but still vary who sits together', () => {
  const s = small([4,4,4,4,4,4], 20), partners = new Set();
  for (let seed = 1; seed <= 300; seed++) {
    const r = C.shuffle(s, {random:seeded(seed)}), counts = tableCounts(s, r.assignments);
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 1, `${counts}`);
    const first = s.tables.find(t => t.seats.some(seat => r.assignments[seat.id] === 'student-0'));
    for (const seat of first.seats) if (r.assignments[seat.id]) partners.add(r.assignments[seat.id]);
  }
  assert.ok(partners.size > 8);
});

test('even seating never overrides rules, pins or new-table changes', () => {
  // Three students who must all be apart across three tables leave at least two alone.
  let s = small([4,4,4], 4);
  s.apart = [ids(0,1), ids(0,2), ids(1,2)];
  let r = C.shuffle(s, {random:seeded(3)});
  assert.equal(r.ok, true, r.reason);
  assert.deepEqual(C.placementErrors(s, r.assignments, {complete:true}), []);
  // A pinned student keeps their exact seat, and nobody else is left alone.
  s = small([4,4,4], 6);
  s.pinned = ids(0);
  const seat = C.studentSeat(s, 'student-0');
  for (let seed = 1; seed <= 20; seed++) {
    r = C.shuffle(s, {random:seeded(seed)});
    assert.equal(r.assignments[seat], 'student-0');
    assert.ok(!tableCounts(s, r.assignments).includes(1));
  }
  // New-table mode still moves everyone and still avoids lone students.
  s = small([4,4,4,4], 9);
  for (let seed = 1; seed <= 20; seed++) {
    const before = new Map(Object.entries(s.assignments).map(([k,v]) => [v, C.tableForSeat(s,k)]));
    r = C.shuffle(s, {newTable:true, random:seeded(seed)});
    assert.equal(r.ok, true, r.reason);
    for (const [k,v] of Object.entries(r.assignments)) assert.notEqual(C.tableForSeat(s,k), before.get(v));
    assert.ok(!tableCounts(s, r.assignments).includes(1));
    s.assignments = r.assignments;
  }
});

test('keep-together units and gender balance still work with even seating', () => {
  const s = small([4,4,4], 9);
  s.students.forEach((p,i) => p.gender = i % 3 ? 'Girl' : 'Boy');
  s.together = [ids(0,1), ids(1,2)];
  for (let seed = 1; seed <= 15; seed++) {
    const r = C.shuffle(s, {balanceGender:true, random:seeded(seed)});
    assert.equal(r.ok, true, r.reason);
    assert.deepEqual(C.placementErrors(s, r.assignments, {complete:true}), []);
    assert.ok(!tableCounts(s, r.assignments).includes(1));
  }
});
