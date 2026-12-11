const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');
function small(capacities, names) {
  const state = {format:'tablemates',version:1,name:'Test class',students:names.map((name,i)=>({id:`student-${i}`,name})),tables:capacities.map((n,i)=>C.makeTable(`Table ${i+1}`,200+i*300,300,'rectangle',n)),landmarks:[],assignments:{},pinned:[],apart:[]};
  C.seatList(state).forEach((s,i)=>{if(state.students[i])state.assignments[s.id]=state.students[i].id;}); return state;
}
function seeded(seed) { return () => { seed = Math.imul(1664525,seed)+1013904223|0; return (seed>>>0)/4294967296; }; }
test('demo round-trips with all identities, furniture and assignments',()=>{const s=C.demo();assert.deepEqual(C.validate(JSON.parse(JSON.stringify(s))),s);assert.deepEqual(C.placementErrors(s,s.assignments,{complete:true}),[]);});
test('manual swap checks the displaced student too and does not mutate on failure',()=>{const s=small([2,2],['A','B','C','D']);s.apart=[['student-2','student-1']];const before=C.clone(s);const result=C.move(s,'student-0',C.studentSeat(s,'student-2'));assert.equal(result.ok,false);assert.match(result.reason,/different tables/);assert.deepEqual(s,before);});
test('valid swap is atomic with unique students',()=>{const s=small([2,2],['A','B','C','D']);const a=C.studentSeat(s,'student-0'),b=C.studentSeat(s,'student-2');const result=C.move(s,'student-0',b);assert.equal(result.ok,true);assert.equal(result.assignments[a],'student-2');assert.equal(result.assignments[b],'student-0');assert.equal(new Set(Object.values(result.assignments)).size,4);});
test('empty-seat move clears the old seat',()=>{const s=small([2,2],['A','B','C']);const old=C.studentSeat(s,'student-0'),empty=C.seatList(s)[3].id;const r=C.move(s,'student-0',empty);assert.equal(r.ok,true);assert.equal(r.assignments[old],undefined);assert.equal(r.assignments[empty],'student-0');});
test('unseated student can use empty seat but cannot displace an occupied seat',()=>{const s=small([2],['A','B']);delete s.assignments[C.studentSeat(s,'student-1')];assert.equal(C.move(s,'student-1',C.studentSeat(s,'student-0')).ok,false);assert.equal(C.move(s,'student-1',C.seatList(s)[1].id).ok,true);});
test('pins block moves in either direction and survive ordinary shuffles',()=>{const s=small([2,2],['A','B','C','D']);s.pinned=['student-0'];const old=C.studentSeat(s,'student-0');assert.equal(C.move(s,'student-0',C.studentSeat(s,'student-2')).ok,false);assert.equal(C.move(s,'student-2',old).ok,false);const r=C.shuffle(s);assert.equal(r.ok,true);assert.equal(r.assignments[old],'student-0');assert.equal(C.shuffle(s,{newTable:true}).ok,false);});
test('new-table shuffles change everyone and preserve rules over 60 rounds',()=>{const s=C.demo();s.apart=[[s.students[0].id,s.students[1].id],[s.students[2].id,s.students[3].id]];for(let i=1;i<=60;i++){const before=new Map(Object.entries(s.assignments).map(([k,v])=>[v,C.tableForSeat(s,k)]));const r=C.shuffle(s,{newTable:true,random:seeded(i)});assert.equal(r.ok,true,r.reason);assert.deepEqual(C.placementErrors(s,r.assignments,{complete:true}),[]);for(const[k,v]of Object.entries(r.assignments))assert.notEqual(C.tableForSeat(s,k),before.get(v));s.assignments=r.assignments;}});
test('new-table baseline includes manual changes and unseated students remain eligible',()=>{const s=small([2,2,2],['A','B','C','D']);s.assignments=C.move(s,'student-0',C.seatList(s)[4].id).assignments;delete s.assignments[C.studentSeat(s,'student-1')];const r=C.shuffle(s,{newTable:true});assert.equal(r.ok,true);for(const[k,v]of Object.entries(r.assignments)){const old=C.studentSeat(s,v);if(old)assert.notEqual(C.tableForSeat(s,k),C.tableForSeat(s,old));}assert.equal(Object.keys(r.assignments).length,4);});
test('impossible new-table arrangement is reported without changing the plan',()=>{const s=small([3,1],['A','B','C','D']);const before=C.clone(s);const r=C.shuffle(s,{newTable:true});assert.equal(r.ok,false);assert.match(r.reason,/cannot all be satisfied/);assert.deepEqual(s,before);});
test('impossible pair clique and pinned conflict fail explicitly',()=>{const s=small([2,2],['A','B','C']);s.apart=[['student-0','student-1'],['student-0','student-2'],['student-1','student-2']];assert.equal(C.shuffle(s).ok,false);s.pinned=['student-0','student-1'];assert.match(C.shuffle(s).reason,/Pinned seats conflict/);});
test('shortage, empty roster, and bounded search are different failures',()=>{assert.match(C.shuffle(small([1],['A','B'])).reason,/1 more seats/);assert.match(C.shuffle(small([1],[])).reason,/Add some students/);assert.match(C.shuffle(C.demo(),{maxNodes:0}).reason,/does not prove/);});
test('same-named students are distinct and both are assigned',()=>{const s=small([2],['Alex','Alex']);assert.equal(Object.values(C.shuffle(s).assignments).length,2);assert.deepEqual(C.parseRoster('Alex\nAlex'),['Alex','Alex']);});
test('CSV handles quoted commas, escaped quotes, CRLF and headers',()=>{assert.deepEqual(C.parseRoster('Last Name,First Name\r\n"Smith, Jr.",Alex\r\nBrown,"A""B"\r\n'),['Alex Smith, Jr.','A"B Brown']);assert.deepEqual(C.parseRoster('Name,Email\nAlex,ignore@example.com'),['Alex']);assert.deepEqual(C.parseRoster('first\tlast\nJo\tSmith'),['Jo Smith']);assert.deepEqual(C.parseRoster('Smith, Alex\nJones, Sam'),['Smith, Alex','Jones, Sam']);assert.throws(()=>C.parseRoster('"unfinished'),/not closed/);});
test('imports reject malformed schema and assignment corruption',()=>{for(const mutate of [s=>s.version=99,s=>s.tables[0].x=Infinity,s=>s.tables[0].id=s.students[0].id,s=>s.tables[0].seats[0].rx=999,s=>s.assignments['missing-seat']=s.students[0].id,s=>s.assignments[C.seatList(s)[1].id]=s.students[0].id,s=>s.pinned=['missing-student'],s=>s.apart=[['missing-student',s.students[0].id]],s=>s.students[0].id='__proto__']){const s=C.demo();mutate(s);assert.throws(()=>C.validate(s));}});
test('imports omit unknown fields and permit a clearly editable rule-conflict draft',()=>{const s=C.demo();s.secret='not retained';s.apart=[[s.students[0].id,s.students[1].id]];const restored=C.validate(s);assert.equal(restored.secret,undefined);assert.equal(C.placementErrors(restored).length,1);});
test('rotating a table rotates seat positions, not student identities',()=>{const t=C.makeTable('Test',300,300);const s={id:'seat-1',rx:1,ry:0};const before=C.seatPosition(t,s);t.angle=90;const after=C.seatPosition(t,s);assert.ok(Math.abs(after.x-300)<1e-8);assert.ok(Math.abs(after.y-(300+before.x-300))<1e-8);});
test('random small problems agree with a brute-force table assignment oracle',()=>{
  const rand=seeded(42);
  for(let trial=0;trial<80;trial++){
    const s=small([2,2,2],['A','B','C','D','E']);
    for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)if(rand()<.35)s.apart.push([`student-${a}`,`student-${b}`]);
    const rotate=trial%2===0, original=Object.fromEntries(s.students.map(p=>[p.id,C.tableForSeat(s,C.studentSeat(s,p.id))]));
    const counts=[0,0,0], placed={};
    function brute(i){if(i===5)return true;const id=`student-${i}`;for(let t=0;t<3;t++){if(counts[t]===2||(rotate&&s.tables[t].id===original[id]))continue;if(s.apart.some(([a,b])=>a===id&&placed[b]===t||b===id&&placed[a]===t))continue;placed[id]=t;counts[t]++;if(brute(i+1))return true;counts[t]--;delete placed[id];}return false;}
    assert.equal(C.shuffle(s,{newTable:rotate,random:rand}).ok,brute(0),`trial ${trial}`);
  }
});

test('keep-apart override is explicit, reports both sides of a swap, and keeps rules', () => {
  const s = small([2,2], ['A','B','C','D']);
  s.apart = [['student-0','student-3'], ['student-2','student-1']];
  const before = C.clone(s), target = C.studentSeat(s, 'student-2');
  const preview = C.move(s, 'student-0', target);
  assert.equal(preview.ok, false);
  assert.equal(preview.requiresOverride, true);
  assert.equal(preview.conflicts.length, 2);
  assert.equal(preview.assignments, undefined);
  assert.deepEqual(s, before);
  const result = C.move(s, 'student-0', target, {overrideKeepApart:true});
  assert.equal(result.ok, true);
  assert.equal(result.swap, true);
  assert.deepEqual(result.conflicts, preview.conflicts);
  assert.equal(new Set(Object.values(result.assignments)).size, 4);
  assert.deepEqual(s, before);
  s.assignments = result.assignments;
  const restored = C.validate(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(restored.apart, before.apart);
  assert.equal(C.placementErrors(restored).length, 2);
  const shuffled = C.shuffle(restored, {random:seeded(2)});
  assert.equal(shuffled.ok, true);
  assert.deepEqual(C.placementErrors(restored, shuffled.assignments), []);
});
test('empty-seat and unseated placements can be confirmed without deleting keep-apart rules', () => {
  const s = small([2,2], ['A','B']);
  s.apart = [['student-0','student-1']];
  const destination = C.seatList(s)[2].id;
  s.assignments = C.move(s, 'student-1', destination).assignments;
  const target = C.seatList(s)[3].id;
  for (const unseated of [false, true]) {
    const copy = C.clone(s);
    if (unseated) delete copy.assignments[C.studentSeat(copy, 'student-0')];
    assert.equal(C.move(copy, 'student-0', target).requiresOverride, true);
    const result = C.move(copy, 'student-0', target, {overrideKeepApart:true});
    assert.equal(result.ok, true);
    assert.equal(result.swap, false);
    assert.equal(result.conflicts.length, 1);
    assert.equal(Object.values(result.assignments).filter(id => id === 'student-0').length, 1);
  }
});
test('keep-apart override cannot bypass pins, missing IDs, occupied unseated targets, or invalid assignments', () => {
  const s = small([2,2], ['A','B','C','D']);
  const a = C.studentSeat(s, 'student-0'), c = C.studentSeat(s, 'student-2');
  s.pinned = ['student-0'];
  for (const [student, target] of [['student-0',c], ['student-2',a], ['missing-student',c], ['student-2','missing-seat']]) {
    const result = C.move(s, student, target, {overrideKeepApart:true});
    assert.equal(result.ok, false);
    assert.equal(result.requiresOverride, undefined);
  }
  s.pinned = [];
  delete s.assignments[a];
  assert.equal(C.move(s, 'student-0', c, {overrideKeepApart:true}).ok, false);
  s.assignments[a] = 'student-1'; // Duplicate assignment cannot become an override.
  assert.equal(C.move(s, 'student-2', C.studentSeat(s, 'student-3'), {overrideKeepApart:true}).ok, false);
});
test('existing conflicts can be repaired one move at a time without losing remaining rules', () => {
  const s = small([2,2,2], ['A','B','C','D']);
  s.apart = [['student-0','student-1'], ['student-2','student-3']];
  const first = C.move(s, 'student-0', C.seatList(s)[4].id, {overrideKeepApart:true});
  assert.equal(first.ok, true);
  assert.equal(first.conflicts.length, 1);
  s.assignments = first.assignments;
  const second = C.move(s, 'student-2', C.seatList(s)[5].id);
  assert.equal(second.ok, true);
  assert.deepEqual(second.conflicts, []);
  assert.equal(s.apart.length, 2);
});

test('corner resizing anchors the opposite corner at every rotation and preserves table contents', () => {
  const cornerPoint = (t, sx, sy) => {
    const a=t.angle*Math.PI/180, x=sx*t.w/2, y=sy*t.h/2;
    return {x:t.x+x*Math.cos(a)-y*Math.sin(a), y:t.y+x*Math.sin(a)+y*Math.cos(a)};
  };
  for (const shape of ['rectangle','oval','round']) for (const angle of [0,45,90,180,315]) for (const corner of ['nw','ne','sw','se']) {
    const t=C.makeTable('Resize test',600,425,shape,4);t.angle=angle;
    const before=C.clone(t), sx=corner.endsWith('e')?1:-1, sy=corner.startsWith('s')?1:-1;
    const a=angle*Math.PI/180, dx=sx*40*Math.cos(a)-sy*20*Math.sin(a), dy=sx*40*Math.sin(a)+sy*20*Math.cos(a);
    const resized={...t,...C.resizeTable(t,corner,dx,dy)}, anchor=cornerPoint(t,-sx,-sy), next=cornerPoint(resized,-sx,-sy);
    assert.ok(Math.abs(anchor.x-next.x)<1e-8 && Math.abs(anchor.y-next.y)<1e-8, `${shape} ${angle} ${corner}`);
    assert.ok(resized.w>t.w && resized.h>t.h);
    if(shape==='round')assert.equal(resized.w,resized.h);
    assert.deepEqual(t,before);
    assert.deepEqual(resized.seats,before.seats);
  }
});
test('resizing clamps dimensions, prevents corner flips, and respects class-file coordinate limits', () => {
  for (const shape of ['rectangle','oval','round']) {
    const t=C.makeTable('Test',600,425,shape,1);
    const large=C.resizeTable(t,'se',10000,10000), small=C.resizeTable(t,'se',-10000,-10000);
    assert.ok(large.w<=500 && large.h<=400);
    assert.equal(small.w,30);assert.equal(small.h,shape==='round'?30:25);
    if(shape==='round')assert.equal(large.w,large.h);
    for (const x of [0,1200]) for (const y of [0,850]) for (const angle of [0,45,90,225]) {
      const edge={...t,x,y,angle}, result=C.resizeTable(edge,'se',1000,1000);
      assert.ok(result.x>=0 && result.x<=1200 && result.y>=0 && result.y<=850);
      assert.ok(result.w>=30 && result.w<=500 && result.h>=25 && result.h<=400);
    }
  }
  assert.throws(()=>C.resizeTable(C.makeTable('T'),'bad',1,1));
  assert.throws(()=>C.resizeTable(C.makeTable('T'),'se',Infinity,1));
});
test('resizing moves seats with furniture and survives save/reopen without changing assignments or rules', () => {
  const s=C.demo(), before=C.clone(s), t=s.tables[0], oldSeat=C.seatPosition(t,t.seats[0]);
  s.pinned=[s.students[0].id];s.apart=[[s.students[0].id,s.students[4].id]];
  Object.assign(t,C.resizeTable(t,'se',70,40));
  assert.notDeepEqual(C.seatPosition(t,t.seats[0]),oldSeat);
  assert.deepEqual(s.assignments,before.assignments);
  assert.deepEqual(t.seats,before.tables[0].seats);
  assert.deepEqual(C.validate(JSON.parse(JSON.stringify(s))),s);
  assert.deepEqual(C.placementErrors(s),[]);
});

test('all landmark kinds resize and round-trip without changing kind, label or classroom seating', () => {
  for (const kind of ['board','door','desk','label']) for (const angle of [0,45,90]) {
    const s=C.demo(), before=C.clone(s), landmark={id:'mark-resize',kind,label:'Test landmark',x:600,y:425,w:190,h:45,angle};
    s.landmarks.push(landmark);
    const geometry=C.resizeFurniture(landmark,'se',40,30);
    Object.assign(landmark,geometry);
    assert.notEqual(landmark.w,190);
    assert.equal(landmark.kind,kind);assert.equal(landmark.label,'Test landmark');assert.equal(landmark.angle,angle);
    assert.deepEqual(s.tables,before.tables);assert.deepEqual(s.assignments,before.assignments);
    assert.deepEqual(C.validate(JSON.parse(JSON.stringify(s))),s);
  }
});
test('release fingerprint is stable and changes when the code changes',()=>{const code='body{color:red}\n<script>app()</script>';assert.equal(C.fingerprint(code),C.fingerprint(code));assert.match(C.fingerprint(code),/^[0-9a-f]{14}$/);assert.notEqual(C.fingerprint(code),C.fingerprint(code.replace('red','blue')));assert.notEqual(C.fingerprint(code),C.fingerprint(code+' '));});
