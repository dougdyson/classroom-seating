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
    const state = { format: 'tablemates', version: 2, name: 'Our classroom', students, tables,
      landmarks: [ { id: uid('mark'), label: 'WHITEBOARD', kind: 'board', x: 600, y: 38, w: 300, h: 34, angle: 0 }, { id: uid('mark'), label: 'DOOR', kind: 'door', x: 40, y: 415, w: 45, h: 90, angle: 0 }, { id: uid('mark'), label: 'TEACHER', kind: 'desk', x: 1025, y: 790, w: 170, h: 55, angle: 0 } ],
      assignments: {}, pinned: [], apart: [], together: [], balanceGender: false, grouping: emptyGrouping() };
    seatList(state).forEach((s, i) => { if (students[i]) state.assignments[s.id] = students[i].id; });
    return state;
  }
  function placementErrors(state, assignments = state.assignments, { complete = false, ignoreKeepApart = false, ignoreRules = false } = {}) {
    const errors = [], seats = new Map(seatList(state).map(s => [s.id, s])), names = new Map(state.students.map(s => [s.id, s.name]));
    const locations = new Map();
    for (const [seatId, studentId] of Object.entries(assignments)) {
      if (!seats.has(seatId) || !names.has(studentId)) { errors.push('An assignment refers to a missing seat or student.'); continue; }
      if (locations.has(studentId)) errors.push(`${names.get(studentId)} has more than one seat.`);
      locations.set(studentId, seats.get(seatId).tableId);
    }
    if (!ignoreRules) errors.push(...ruleErrors(ignoreKeepApart ? {...state, apart:[]} : state, locations));
    if (complete && locations.size !== state.students.length) errors.push('Some students do not have a seat.');
    return errors;
  }
  function move(state, studentId, targetId, { overrideKeepApart = false, overrideRules = false } = {}) {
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
    const errors = placementErrors(state, assignments, { ignoreRules: true });
    if (errors.length) return { ok: false, reason: errors[0] };
    const conflicts = placementErrors(state, assignments);
    if (conflicts.length && !overrideRules && !(overrideKeepApart && !(state.together || []).length)) return { ok: false, reason: conflicts[0], requiresOverride: true, conflicts, swap: !!other };
    return { ok: true, assignments, swap: !!other, conflicts };
  }
  const genderKey = student => (student.gender || '').trim().toLowerCase();
  const emptyGrouping = () => ({ mode: 'count', value: 4, balanceGender: false, groups: [] });
  function ruleErrors(state, locations, noun = 'tables') {
    const errors = [], names = new Map(state.students.map(s => [s.id, s.name]));
    for (const [a, b] of state.apart) if (locations.has(a) && locations.get(a) === locations.get(b)) errors.push(`${names.get(a)} and ${names.get(b)} need different ${noun}.`);
    for (const [a, b] of state.together || []) if (locations.has(a) && locations.has(b) && locations.get(a) !== locations.get(b)) errors.push(`${names.get(a)} and ${names.get(b)} need the same ${noun === 'tables' ? 'table' : 'group'}.`);
    return errors;
  }
  function balanceReport(state, locations) {
    const totals = new Map(), buckets = new Map();
    for (const s of state.students) {
      const key = genderKey(s), group = locations.get(s.id);
      totals.set(key, (totals.get(key) || 0) + 1);
      if (!locations.has(s.id)) continue;
      if (!buckets.has(group)) buckets.set(group, []);
      buckets.get(group).push(key);
    }
    const total = [...totals.values()].reduce((a,b) => a+b, 0), known = total - (totals.get('') || 0);
    let score = 0, even = true;
    for (const members of buckets.values()) for (const [key, count] of totals) {
      const expected = members.length * count / total, actual = members.filter(k => k === key).length;
      score += (actual - expected) ** 2;
      if (actual < Math.floor(expected + 1e-9) || actual > Math.ceil(expected - 1e-9)) even = false;
    }
    const categories = [...totals.keys()].filter(Boolean).length;
    let message = categories < 2 ? 'Add at least two different gender labels to use gender balancing. No labels are inferred.' : even ? 'Gender labels are spread as evenly as whole students allow, in proportion to this class.' : 'This plan has an uneven gender balance. Rules, pins or group sizes may limit balance; try generating a new plan or reviewing them.';
    if (total > known) message += ` ${total - known} students have no gender label; they are included without guessing.`;
    if (locations.size < total) message += ' This plan is incomplete; generate a plan to include everyone.';
    return { score, even, known, total, categories, message };
  }
  function togetherUnits(state) {
    const parent = new Map(state.students.map(s => [s.id, s.id]));
    const find = id => { let p = id; while (parent.get(p) !== p) p = parent.get(p); return p; };
    for (const [a,b] of state.together || []) if (parent.has(a) && parent.has(b)) parent.set(find(a), find(b));
    const units = new Map();
    for (const s of state.students) { const key = find(s.id); if (!units.has(key)) units.set(key, []); units.get(key).push(s.id); }
    return [...units.values()];
  }
  // Assign connected keep-together units to containers before choosing individual seats.
  function allocate(state, containers, { fixed = new Map(), previous = new Map(), newTable = false, balanceGender = false, spread = false, even = false, maxNodes = 160000, random = Math.random } = {}) {
    const units = togetherUnits(state), unitFor = new Map(), capacity = new Map(containers.map(c => [c.id, c.capacity]));
    units.forEach((u,i) => u.forEach(id => unitFor.set(id,i)));
    const edges = units.map(() => new Set());
    for (const [a,b] of state.apart) {
      const x = unitFor.get(a), y = unitFor.get(b);
      if (x === undefined || y === undefined) return { ok:false, reason:'A rule refers to a missing student.' };
      if (x === y) return { ok:false, reason:'A keep-together chain includes students who must stay apart. Edit one of these rules before generating.' };
      edges[x].add(y); edges[y].add(x);
    }
    const forced = units.map(u => new Set(u.filter(id => fixed.has(id)).map(id => fixed.get(id))));
    if (forced.some(f => f.size > 1)) return { ok:false, reason:'Pinned seats conflict with a keep-together rule. Unpin a student or edit the rule.' };
    if (units.some(u => u.length > Math.max(0,...capacity.values()))) return { ok:false, reason:'A keep-together group is larger than every available table or activity group. Add room or change a rule.' };
    const assigned = new Map(), counts = new Map(containers.map(c => [c.id,0]));
    function allowed(i, group) {
      return (!forced[i].size || forced[i].has(group)) && (!newTable || units[i].every(id => previous.get(id) !== group)) && ![...edges[i]].some(j => assigned.get(j) === group);
    }
    function locations() { return new Map(units.flatMap((u,i) => assigned.has(i) ? u.map(id => [id,assigned.get(i)]) : [])); }
    const randomized = list => { for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]];} return list; };
    let nodes = 0, limited = false;
    function solve(remaining) {
      if (!remaining.length) return true;
      if (++nodes > maxNodes) { limited = true; return false; }
      let chosen, options;
      for (const i of remaining) {
        const next = containers.filter(c => counts.get(c.id)+units[i].length<=c.capacity && allowed(i,c.id));
        if (!next.length) return false;
        if (!options || next.length<options.length || next.length===options.length && units[i].length>units[chosen].length) {chosen=i;options=next;}
      }
      randomized(options);
      if (even) options.sort((a,b)=>counts.get(a.id)/a.capacity-counts.get(b.id)/b.capacity);
      else if (spread && !balanceGender) options.sort((a,b)=>counts.get(a.id)-counts.get(b.id));
      if (balanceGender && !even) {
        const scores = new Map(options.map(c => {assigned.set(chosen,c.id);const score=balanceReport(state,locations()).score;assigned.delete(chosen);return [c.id,score];}));
        options.sort((a,b) => scores.get(a.id)-scores.get(b.id) || counts.get(a.id)/a.capacity-counts.get(b.id)/b.capacity);
      }
      for (const c of options) {
        assigned.set(chosen,c.id); counts.set(c.id,counts.get(c.id)+units[chosen].length);
        if (solve(remaining.filter(i=>i!==chosen))) return true;
        assigned.delete(chosen);counts.set(c.id,counts.get(c.id)-units[chosen].length);
        if (limited) return false;
      }
      return false;
    }
    if (!solve(units.map((_,i)=>i))) return {ok:false,reason:limited ? 'The search reached its limit. No changes were made. Try again or simplify the rules; this does not prove the arrangement is impossible.' : 'These rules and table capacities cannot all be satisfied. Add seats, change a rule, or turn off the new-table option. Your current arrangement is unchanged.'};
    // Bounded improvement only: accept valid, strictly better unit moves/swaps.
    // Never trade a hard rule or pin for a preference, and never claim optimality.
    // Seating preferences, in order: nobody alone at a table, tables filled
    // evenly for their size, then gender balance (when requested).
    if (balanceGender || even) {
      const key=()=>{const k=even?[[...counts.values()].filter(n=>n===1).length,containers.reduce((t,c)=>t+counts.get(c.id)**2/c.capacity,0)]:[];if(balanceGender)k.push(balanceReport(state,locations()).score);return k;};
      const better=(a,b)=>{for(let i=0;i<a.length;i++){if(a[i]<b[i]-1e-9)return true;if(a[i]>b[i]+1e-9)return false;}return false;};
      let score=key(), attempts=0, improved=true;
      while(improved && attempts<6000 && (even || score[score.length-1]>1e-9)) {
        improved=false;
        for(const i of randomized(units.map((_,i)=>i))) {
          for(const target of randomized(containers.slice())) {
            const from=assigned.get(i), to=target.id;
            if(from===to)continue;
            const partners=[null,...units.map((_,j)=>j).filter(j=>assigned.get(j)===to)];
            for(const j of partners) {
              if(++attempts>6000)break;
              const a=units[i].length,b=j===null?0:units[j].length;
              if(a===b&&j!==null&&!balanceGender)continue;
              if(counts.get(to)+a-b>capacity.get(to)||counts.get(from)-a+b>capacity.get(from))continue;
              assigned.delete(i);if(j!==null)assigned.delete(j);
              const valid=allowed(i,to)&&(j===null||allowed(j,from));
              assigned.set(i,to);if(j!==null)assigned.set(j,from);
              counts.set(from,counts.get(from)-a+b);counts.set(to,counts.get(to)+a-b);
              const next=valid?key():null;
              if(next&&better(next,score)){score=next;improved=true;break;}
              assigned.set(i,from);if(j!==null)assigned.set(j,to);
              counts.set(from,counts.get(from)+a-b);counts.set(to,counts.get(to)-a+b);
            }
            if(improved||attempts>6000)break;
          }
          if(improved||attempts>6000)break;
        }
      }
    }
    return {ok:true,locations:locations(),nodes};
  }
  function shuffle(state, { newTable = false, balanceGender = state.balanceGender || false, maxNodes = 160000, random = Math.random } = {}) {
    const seats=seatList(state), byId=new Map(seats.map(s=>[s.id,s]));
    if(state.students.length>seats.length)return {ok:false,reason:`Add ${state.students.length-seats.length} more seats before shuffling.`};
    if(!state.students.length)return {ok:false,reason:'Add some students first.'};
    const previous=new Map(Object.entries(state.assignments).map(([k,v])=>[v,byId.get(k)?.tableId])), fixed=new Map(), assignments={};
    for(const id of state.pinned){const k=studentSeat(state,id);if(!k||!byId.has(k))return {ok:false,reason:'A pinned student has no seat. Unpin them first.'};if(newTable)return {ok:false,reason:'Unpin students before requiring everyone to change tables, or turn off “New table for everyone”.'};fixed.set(id,byId.get(k).tableId);assignments[k]=id;}
    if(placementErrors(state,assignments).length)return {ok:false,reason:'Pinned seats conflict with a keep-apart or keep-together rule. Unpin a student or edit the rule.'};
    const result=allocate(state,state.tables.map(t=>({id:t.id,capacity:t.seats.length})),{fixed,previous,newTable,balanceGender,even:true,maxNodes,random});
    if(!result.ok)return result;
    for(const t of state.tables){const available=t.seats.filter(s=>!assignments[s.id]);for(let i=available.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[available[i],available[j]]=[available[j],available[i]];}const members=state.students.filter(s=>!fixed.has(s.id)&&result.locations.get(s.id)===t.id);members.forEach((s,i)=>{assignments[available[i].id]=s.id;});}
    return {ok:true,assignments,nodes:result.nodes,balance:balanceReport(state,result.locations)};
  }
  function groupLocations(groups) { return new Map(groups.flatMap(g=>g.students.map(id=>[id,g.id]))); }
  function groupErrors(state, groups = state.grouping?.groups || [], {complete=false,ignoreRules=false}={}) {
    const ids=new Set(state.students.map(s=>s.id)), seen=new Set(), errors=[];
    for(const g of groups){if(g.students.length>g.capacity)errors.push(`${g.label} has more students than places.`);for(const id of g.students){if(!ids.has(id)||seen.has(id))errors.push('A group contains a missing or duplicate student.');seen.add(id);}}
    if(!ignoreRules)errors.push(...ruleErrors(state,groupLocations(groups),'groups'));
    if(complete&&seen.size!==ids.size)errors.push('Some students do not have an activity group.');
    return errors;
  }
  function makeGroups(state, {mode=state.grouping?.mode||'count',value=state.grouping?.value||4,balanceGender=state.grouping?.balanceGender||false,maxNodes=160000,random=Math.random}={}) {
    const n=state.students.length;
    if(!n)return {ok:false,reason:'Add some students first.'};
    if(!['count','size'].includes(mode)||!Number.isInteger(value)||value<1||value>80||mode==='count'&&value>n)return {ok:false,reason:'Choose a whole number from 1 to 80, with no more groups than students.'};
    const count=mode==='count'?value:Math.ceil(n/value), base=Math.floor(n/count), extra=n%count;
    const groups=Array.from({length:count},(_,i)=>({id:uid('group'),label:`Group ${i+1}`,capacity:mode==='size'?value:base+(i<extra?1:0),students:[]}));
    const result=allocate(state,groups,{balanceGender,spread:true,maxNodes,random});
    if(!result.ok)return {...result,reason:result.reason.replace('table capacities','group sizes').replace('Add seats','Choose fewer or larger groups').replace(', or turn off the new-table option','')};
    for(const s of state.students)groups.find(g=>g.id===result.locations.get(s.id)).students.push(s.id);
    return {ok:true,groups,balance:balanceReport(state,result.locations)};
  }
  function moveGroup(state,studentId,targetId,otherId=null,{overrideRules=false}={}) {
    const groups=clone(state.grouping?.groups||[]),from=groups.find(g=>g.students.includes(studentId)),to=groups.find(g=>g.id===targetId);
    if(!state.students.some(s=>s.id===studentId)||!to||to===from)return {ok:false,reason:'Choose a student and a different group.'};
    if(otherId&&(!from||!to.students.includes(otherId)))return {ok:false,reason:'Choose an existing group member to swap with.'};
    if(!otherId&&to.students.length>=to.capacity)return {ok:false,reason:'This group is full. Select a student in it to swap.'};
    if(otherId){
      from.students[from.students.indexOf(studentId)]=otherId;
      to.students[to.students.indexOf(otherId)]=studentId;
    }else{
      if(from)from.students=from.students.filter(id=>id!==studentId);
      to.students.push(studentId);
    }
    const errors=groupErrors(state,groups,{ignoreRules:true});if(errors.length)return {ok:false,reason:errors[0]};
    const conflicts=groupErrors(state,groups);
    if(conflicts.length&&!overrideRules)return {ok:false,reason:conflicts[0],requiresOverride:true,conflicts,swap:!!otherId};
    return {ok:true,groups,conflicts,swap:!!otherId};
  }
  function validate(raw) {
    const fail = message => { throw new Error(message); };
    if (!raw || raw.format !== 'tablemates' || ![1,2].includes(raw.version)) fail('This is not a supported Tablemates class file. Use this app or a newer version to open it.');
    const text = (v, max = 80) => { if (typeof v !== 'string' || !v.trim() || v.length > max) fail('A name or label is missing or too long.'); return v.trim(); };
    const ids = new Set();
    const id = v => { if (typeof v !== 'string' || !/^[a-z][a-z0-9-]{1,90}$/i.test(v) || ['constructor','prototype','__proto__'].includes(v) || ids.has(v)) fail('The file has an invalid or duplicate ID.'); ids.add(v); return v; };
    const number = (v, lo, hi) => { if (!Number.isFinite(v) || v < lo || v > hi) fail('The file has an invalid room measurement.'); return v; };
    const list = (v, max) => { if (!Array.isArray(v) || v.length > max) fail('The file contains an invalid or oversized list.'); return v; };
    const furniture = f => ({ id: id(f.id), label: text(f.label, 40), x: number(f.x, 0, 1200), y: number(f.y, 0, 850), w: number(f.w, 30, 500), h: number(f.h, 25, 400), angle: number(f.angle, 0, 360) });
    const state = { format: 'tablemates', version: 2, name: text(raw.name),
      students: list(raw.students, 80).map(s => { if (s.gender !== undefined && (typeof s.gender !== 'string' || s.gender.length > 32)) fail('An invalid gender label was found.'); return { id:id(s.id), name:text(s.name), ...(s.gender?.trim() ? {gender:s.gender.trim()} : {}) }; }),
      tables: list(raw.tables, 20).map(t => {
        if (!['rectangle', 'round', 'oval'].includes(t.shape)) fail('Unknown table shape.');
        return { ...furniture(t), shape: t.shape, seats: list(t.seats, 16).map(s => ({ id: id(s.id), rx: number(s.rx, -2, 2), ry: number(s.ry, -2, 2) })) };
      }),
      landmarks: list(raw.landmarks, 30).map(m => { if (!['board','door','desk','label'].includes(m.kind)) fail('Unknown room feature.'); return { ...furniture(m), kind: m.kind }; }),
      assignments: {}, pinned: [], apart: [], together: [], balanceGender: false, grouping: emptyGrouping() };
    if (!raw.assignments || typeof raw.assignments !== 'object' || Array.isArray(raw.assignments)) fail('Missing assignments.');
    const seatIds = new Set(seatList(state).map(s => s.id)), studentIds = new Set(state.students.map(s => s.id));
    for (const [k, v] of Object.entries(raw.assignments)) { if (!seatIds.has(k) || !studentIds.has(v)) fail('An assignment refers to a missing student or seat.'); state.assignments[k] = v; }
    state.pinned = [...new Set(list(raw.pinned, 80))];
    if (state.pinned.some(p => !studentIds.has(p) || !studentSeat(state, p))) fail('A pinned student has no valid seat.');
    state.apart = list(raw.apart, 500).map(pair => { if (!Array.isArray(pair) || pair.length !== 2 || pair[0] === pair[1] || pair.some(p => !studentIds.has(p))) fail('An invalid keep-apart rule was found.'); return [...pair]; });
    state.together = list(raw.together === undefined ? [] : raw.together, 500).map(pair => { if (!Array.isArray(pair) || pair.length !== 2 || pair[0] === pair[1] || pair.some(p => !studentIds.has(p))) fail('An invalid keep-together rule was found.'); return [...pair]; });
    const flag = v => { if (v !== undefined && typeof v !== 'boolean') fail('An invalid option was found.'); return v || false; };
    state.balanceGender = flag(raw.balanceGender);
    if (raw.grouping !== undefined) {
      const g = raw.grouping;
      if (!g || !['count','size'].includes(g.mode) || !Number.isInteger(g.value) || g.value < 1 || g.value > 80) fail('Invalid activity group options.');
      state.grouping = {mode:g.mode,value:g.value,balanceGender:flag(g.balanceGender),groups:list(g.groups,80).map(group => {
        if (!Number.isInteger(group.capacity) || group.capacity < 1 || group.capacity > 80) fail('Invalid group size.');
        return {id:id(group.id),label:text(group.label,40),capacity:group.capacity,students:[...list(group.students,80)]};
      })};
      const errors = groupErrors(state,state.grouping.groups,{ignoreRules:true});
      if (errors.length) fail(errors[0]);
    }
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
  function seatDropTarget(state, point) {
    if (!Number.isFinite(point.x) || !Number.isFinite(point.y) || point.x < 0 || point.x > 1200 || point.y < 0 || point.y > 850) return null;
    let closest = null, distance = Infinity;
    for (const table of state.tables) for (const seat of table.seats) {
      const pos = seatPosition(table, seat), dx = Math.abs(point.x - pos.x), dy = Math.abs(point.y - pos.y);
      // Match the 130x40 floating name against the 116x58 chair. A quarter
      // overlap is enough; choose the nearest chair without filtering by rules.
      const overlapX = Math.max(0, Math.min(116, 123 - dx));
      const overlapY = Math.max(0, Math.min(40, 49 - dy));
      const squared = dx * dx + dy * dy;
      if (overlapX * overlapY >= 1300 && squared < distance) { closest = seat.id; distance = squared; }
    }
    return closest;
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
  // Release fingerprint: a short non-cryptographic hash (cyrb53) of the app's own code.
  // A label, not a lock: it only tells teachers whether this copy has been customized.
  function fingerprint(text) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < text.length; i++) { const ch = text.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
  }
  const api = { fingerprint, clone, uid, seatList, studentSeat, tableForSeat, makeSeats, makeTable, demo, placementErrors, move, shuffle, validate, parseRoster, seatPosition, seatDropTarget, resizeFurniture, resizeTable: resizeFurniture, emptyGrouping, ruleErrors, balanceReport, groupLocations, groupErrors, makeGroups, moveGroup };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Tablemates = api;
})(globalThis);
