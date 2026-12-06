'use strict';
// Field Order — a scenario-driven hex wargame engine.
// Everything specific to a battle lives in a scenario object (see scenarios/).
{
const NS = 'http://www.w3.org/2000/svg', SZ = 40, SQ = Math.sqrt(3);
const DIRS = ['N', 'NE', 'SE', 'S', 'SW', 'NW'];
const AX = [[0, -1], [1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0]];
const BASE_T = {
  '.': { name: 'Clear', mv: 1, def: 0, fill: '#e6dab9' },
  f: { name: 'Forest', mv: 2, def: 1, fill: '#a9b584', armorMv: 3 },
  h: { name: 'Hills', mv: 2, def: 1, fill: '#d8bd8b' },
  m: { name: 'Marsh', mv: 3, def: 1, fill: '#bfc8a4', armorMv: 4 },
  u: { name: 'Town', mv: 1, def: 1, fill: '#dccfb8' },
  d: { name: 'Fortified belt', mv: 2, def: 2, fill: '#dccba0' },
  w: { name: 'Lake', mv: 99, def: 0, fill: '#98b9c8' }
};
const COLS = ['1:2', '1:1', '2:1', '3:1', '4:1', '5:1', '6:1'];
const CRT = [
  ['AL', 'AL', 'AL', 'NE', 'NE', 'DR'],
  ['AL', 'AL', 'NE', 'DR', 'DR', 'EX'],
  ['AL', 'NE', 'DR', 'DR', 'EX', 'DL'],
  ['NE', 'DR', 'DR', 'EX', 'DL', 'DLR'],
  ['DR', 'DR', 'EX', 'DL', 'DLR', 'DLR'],
  ['DR', 'EX', 'DL', 'DLR', 'DLR', 'DE'],
  ['EX', 'DL', 'DLR', 'DLR', 'DE', 'DE']
];
const RES = {
  AL: 'Attacker loses a step', NE: 'No effect', DR: 'Defender retreats one hex',
  EX: 'Exchange: each side loses a step', DL: 'Defender loses a step',
  DLR: 'Defender loses a step and retreats', DE: 'Defender eliminated'
};
const TYPES = { inf: 'Infantry', arm: 'Armour', mech: 'Mechanised infantry', art: 'Artillery', para: 'Airborne', recon: 'Reconnaissance', at: 'Anti-tank', eng: 'Engineers' };
const ARMOR = new Set(['arm', 'mech']);
const RIVER_MV = 2, SAVE = 'fieldorder-save', CUSTOM = 'fieldorder-custom';

const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
};

let S = null, T = BASE_T, M = null, G = null, ui = blankUI(), aiTok = 0, aiBusy = false, zoom = 1;
const svg = $('#map'), board = $('#board');
let unitEls = new Map();

function blankUI() { return { sel: null, reach: null, target: null, atk: new Set(), undo: [] }; }

// ---------- hex geometry (flat-top, odd columns shifted down, ids "CCRR") ----------
const hid = (c, r) => String(c).padStart(2, '0') + String(r).padStart(2, '0');
const cr = id => [+id.slice(0, 2), +id.slice(2, 4)];
const ax = id => { const [c, r] = cr(id), c0 = c - 1, r0 = r - 1; return [c0, r0 - (c0 - (c0 & 1)) / 2]; };
const fromAx = (q, r) => { const r0 = r + (q - (q & 1)) / 2; return q < 0 || r0 < 0 ? 'xxxx' : hid(q + 1, r0 + 1); };
function nb(id, d, m = M) { const [q, r] = ax(id); const n = fromAx(q + AX[d][0], r + AX[d][1]); return m.hexes.has(n) ? n : null; }
function dist(a, b) { const [q1, r1] = ax(a), [q2, r2] = ax(b), dq = q1 - q2, dr = r1 - r2; return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2; }
function dirTo(a, b) { const [q1, r1] = ax(a), [q2, r2] = ax(b); return AX.findIndex(([dq, dr]) => q1 + dq === q2 && r1 + dr === r2); }
function center(id) { const [c, r] = cr(id), c0 = c - 1, r0 = r - 1; return [SZ * 1.5 * c0 + SZ, SQ * SZ * (r0 + 0.5 * (c0 & 1)) + SQ * SZ / 2]; }
function corner(x, y, i, s = SZ) { const a = Math.PI / 3 * i; return [x + s * Math.cos(a), y + s * Math.sin(a)]; }
const poly = (x, y, s = SZ) => [0, 1, 2, 3, 4, 5].map(i => corner(x, y, i, s).map(v => v.toFixed(1)).join(',')).join(' ');
function hexLine(a, b) {
  const [q1, r1] = ax(a), [q2, r2] = ax(b), n = dist(a, b), out = [];
  for (let i = 0; i <= n; i++) {
    const t = n ? i / n : 0, q = q1 + (q2 - q1) * t + 1e-6, r = r1 + (r2 - r1) * t + 2e-6, s = -q - r;
    let rq = Math.round(q), rr = Math.round(r); const rs = Math.round(s);
    const dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s);
    if (dq > dr && dq > ds) rq = -rr - rs; else if (dr > ds) rr = -rq - rs;
    out.push(fromAx(rq, rr));
  }
  return out;
}

function buildMap(s) {
  const rows = s.map.rows, H = rows.length, W = Math.max(...rows.map(r => r.length)), hexes = new Map();
  rows.forEach((row, r) => { for (let c = 0; c < W; c++) { const ch = row[c] || 'x'; if (ch === 'x' || ch === ' ') continue; const id = hid(c + 1, r + 1); hexes.set(id, { id, t: T[ch] ? ch : '.', river: new Set(), road: new Set() }); } });
  const m = { hexes, W, H };
  for (const e of s.rivers || []) {
    const [h, dn] = String(e).split(':'), d = DIRS.indexOf(dn), x = hexes.get(h);
    if (!x || d < 0) continue;
    x.river.add(d); const n = nb(h, d, m); if (n) hexes.get(n).river.add((d + 3) % 6);
  }
  for (const path of s.roads || []) {
    const full = [];
    for (let i = 0; i < path.length - 1; i++) { const seg = hexLine(path[i], path[i + 1]); full.push(...(i ? seg.slice(1) : seg)); }
    for (let i = 0; i < full.length - 1; i++) {
      const a = full[i], b = full[i + 1], d = dirTo(a, b);
      if (d < 0 || !hexes.has(a) || !hexes.has(b)) continue;
      hexes.get(a).road.add(d); hexes.get(b).road.add((d + 3) % 6);
    }
  }
  return m;
}

// ---------- scenario access ----------
const allScn = () => [...window.SCENARIOS, ...(store.get(CUSTOM) || [])];
const order = () => S.order || S.sides.map(x => x.id);
const curSide = () => order()[G.si];
const sideOf = id => S.sides.find(x => x.id === id) || { name: id, color: '#888', ink: '#fff' };
const other = id => S.sides.find(x => x.id !== id).id;
const isAI = id => G && G.players[id] === 'ai';
const byId = id => G.units.find(u => u.id === id);
const live = () => G.units.filter(u => u.hex && !u.dead);
const unitAt = h => G.units.find(u => u.hex === h && !u.dead);
const cs = u => u.cs[u.steps === 2 ? 0 : 1];
const ter = h => T[M.hexes.get(h).t] || T['.'];
const objAt = h => S.objectives.find(o => o.hex === h);
const zocOf = u => u.type !== 'art' && !u.noZoc;
const ezoc = (h, side) => { for (let d = 0; d < 6; d++) { const n = nb(h, d); const u = n && unitAt(n); if (u && u.side !== side && zocOf(u)) return true; } return false; };
const vpOf = side => S.objectives.reduce((a, o) => a + (G.ctrl[o.hex] === side ? o.vp : 0), 0);
const posture = side => (S.ai && S.ai[side]) || (S.victory.side === side ? 'attack' : 'defend');

function validate(s) {
  if (!s || typeof s !== 'object') return 'That is not a JSON object.';
  for (const k of ['id', 'title', 'turns', 'sides', 'map', 'units', 'objectives', 'victory']) if (s[k] == null) return `Missing "${k}".`;
  if (!Array.isArray(s.sides) || s.sides.length !== 2) return 'A scenario needs exactly two sides.';
  if (!Array.isArray(s.map.rows) || !s.map.rows.length) return 'map.rows must be a list of strings, one per row.';
  const ids = s.sides.map(x => x.id), onMap = h => { if (!/^\d{4}$/.test(h || '')) return false; const [c, r] = cr(h); const ch = (s.map.rows[r - 1] || '')[c - 1]; return !!ch && ch !== 'x' && ch !== ' '; };
  for (const u of s.units) {
    if (!ids.includes(u.side)) return `Unit ${u.id}: unknown side "${u.side}".`;
    if (!Array.isArray(u.cs) || u.cs.length !== 2) return `Unit ${u.id}: cs must be [full, reduced].`;
    if (!onMap(u.hex)) return `Unit ${u.id}: hex "${u.hex}" is not on the map.`;
  }
  for (const o of s.objectives) if (!onMap(o.hex)) return `Objective ${o.name}: hex "${o.hex}" is not on the map.`;
  if (!ids.includes(s.victory.side)) return 'victory.side must be one of the side ids.';
  return null;
}

// ---------- game setup ----------
function load(s, players, saved) {
  S = s; T = { ...BASE_T, ...(s.terrain || {}) }; M = buildMap(s);
  aiTok++; aiBusy = false; ui = blankUI();
  G = saved || {
    sid: s.id, turn: 1, si: 0, phase: 'move', players, over: null, pending: null, log: [],
    ctrl: Object.fromEntries(s.objectives.map(o => [o.hex, o.owner || null])),
    units: s.units.map(u => ({ ...u, entry: u.hex, steps: u.reduced ? 1 : 2, hex: (u.arrive || 1) > 1 ? null : u.hex, moved: false, fired: false, hit: false, dead: false }))
  };
  $('#scnName').textContent = `${s.title} · ${s.date || ''}`;
  hide('#setup'); hide('#over');
  drawBoard();
  if (saved) { render(); if (G.over) showOver(); else if (isAI(curSide())) setTimeout(() => runAI(aiTok), 500); }
  else { log(`${s.title}: the battle begins.`); startPhase(); }
}

function save() { if (G) store.set(SAVE, { sid: S.id, G }); }
function log(text, side) { G.log.unshift({ t: G.turn, side: side || null, text }); if (G.log.length > 120) G.log.length = 120; }

function startPhase() {
  const side = curSide();
  if (G.phase === 'move') { for (const u of G.units) { u.moved = false; u.fired = false; u.hit = false; } arrivals(side); }
  G.lastRoll = null; ui = blankUI(); save(); render();
  toast(`${sideOf(side).name} · ${G.phase === 'move' ? 'movement' : 'combat'}`);
  if (isAI(side) && !G.over) { const tok = aiTok; setTimeout(() => runAI(tok), 550); }
}

function arrivals(side) {
  for (const u of G.units) {
    if (u.side !== side || u.dead || u.hex || (u.arrive || 1) > G.turn) continue;
    const spots = [...M.hexes.keys()].filter(h => !unitAt(h) && ter(h).mv < 99 && dist(h, u.entry) <= 3 && !ezoc(h, side)).sort((a, b) => dist(a, u.entry) - dist(b, u.entry));
    if (spots.length) { u.hex = spots[0]; log(`${u.name} arrives as reinforcements.`, side); capture(u.hex, side); }
    else log(`${u.name} cannot enter: its entry area is blocked. It will try again next turn.`, side);
  }
}

function endPhase() {
  if (G.over || G.pending) return;
  ui = blankUI();
  if (G.phase === 'move') G.phase = 'combat';
  else {
    G.phase = 'move'; G.si++;
    if (G.si >= order().length) { G.si = 0; G.turn++; if (G.turn > S.turns) { G.turn = S.turns; return finish(); } }
  }
  startPhase();
}

function finish(reason) {
  const v = S.victory, win = reason ? reason.side : (vpOf(v.side) >= v.vp ? v.side : other(v.side));
  G.over = { winner: win, text: reason ? reason.text : `End of turn ${S.turns}. ${sideOf(v.side).name} holds ${vpOf(v.side)} VP of the ${v.vp} needed.` };
  log(`${sideOf(win).name} wins. ${G.over.text}`);
  aiTok++; aiBusy = false; ui = blankUI(); save(); render(); showOver();
}

function checkSudden() {
  if (G.over) return;
  const v = S.victory;
  if (S.objectives.every(o => G.ctrl[o.hex] === v.side)) return finish({ side: v.side, text: `${sideOf(v.side).name} holds every objective.` });
  for (const sd of S.sides) {
    const alive = G.units.some(u => u.side === sd.id && !u.dead && (u.hex || (u.arrive || 1) > G.turn));
    if (!alive) return finish({ side: other(sd.id), text: `${sd.name} has no units left.` });
  }
}

function capture(h, side) {
  const o = objAt(h);
  if (o && G.ctrl[h] !== side) { G.ctrl[h] = side; log(`${sideOf(side).name} takes ${o.name} (${o.vp} VP).`, side); checkSudden(); }
}

// ---------- movement ----------
function stepCost(u, a, b, d) {
  const A = M.hexes.get(a), B = M.hexes.get(b);
  if (A.road.has(d)) return 0.5;
  const t = T[B.t] || T['.'];
  let c = (ARMOR.has(u.type) && t.armorMv) || t.mv;
  if (A.river.has(d)) c += RIVER_MV;
  return c;
}

function reach(u) {
  const best = new Map([[u.hex, 0]]), q = [[0, u.hex]], startZ = ezoc(u.hex, u.side);
  while (q.length) {
    q.sort((a, b) => a[0] - b[0]);
    const [cost, cur] = q.shift();
    if (cost > best.get(cur)) continue;
    if (cur !== u.hex && ezoc(cur, u.side)) continue;
    for (let d = 0; d < 6; d++) {
      const n = nb(cur, d); if (!n) continue;
      const o = unitAt(n); if (o && o.side !== u.side) continue;
      if (cur === u.hex && startZ && ezoc(n, u.side)) continue;
      const st = stepCost(u, cur, n, d); if (st >= 99) continue;
      let nc = cost + st;
      if (nc > u.mv) { if (cur === u.hex) nc = u.mv; else continue; }
      if (!best.has(n) || nc < best.get(n)) { best.set(n, nc); q.push([nc, n]); }
    }
  }
  best.delete(u.hex);
  for (const h of [...best.keys()]) if (unitAt(h)) best.delete(h);
  return best;
}

function moveUnit(u, h) { u.hex = h; u.moved = true; capture(h, u.side); }

// ---------- combat ----------
function eligible(t) {
  return live().filter(u => u.side === curSide() && !u.fired && dist(u.hex, t.hex) <= (u.range || 1));
}

function odds(t, atk) {
  const A = atk.reduce((a, u) => a + cs(u), 0), D = cs(t), tr = ter(t.hex), shifts = [];
  if (tr.def) shifts.push([-tr.def, tr.name]);
  const adj = atk.filter(a => dist(a.hex, t.hex) === 1);
  if (adj.length && adj.every(a => { const d = dirTo(a.hex, t.hex), h = M.hexes.get(a.hex); return h.river.has(d) && !h.road.has(d); }) && !atk.some(a => a.type === 'eng')) shifts.push([-1, 'Across river']);
  if (!adj.length && atk.length) shifts.push([-1, 'Bombardment only']);
  if (!tr.def && atk.some(a => ARMOR.has(a.type) && dist(a.hex, t.hex) === 1)) shifts.push([1, 'Armour in open ground']);
  const r = D ? A / D : 6, raw = r < 1 ? 0 : Math.min(6, Math.floor(r));
  const col = Math.max(0, Math.min(6, raw + shifts.reduce((a, s) => a + s[0], 0)));
  return { A, D, raw, shifts, col };
}

function lose(u) {
  if (u.steps === 2) { u.steps = 1; return false; }
  u.dead = true; u.hex = null; log(`${u.name} is destroyed.`, u.side); return true;
}

function retreat(t, atk) {
  const from = t.hex, spots = [];
  for (let d = 0; d < 6; d++) {
    const n = nb(from, d);
    if (!n || unitAt(n) || ter(n).mv >= 99 || ezoc(n, t.side)) continue;
    const away = atk.reduce((a, u) => a + dist(u.hex, n), 0);
    const friends = [0, 1, 2, 3, 4, 5].filter(e => { const x = nb(n, e), f = x && unitAt(x); return f && f.side === t.side; }).length;
    spots.push([away * 2 + friends + ter(n).def, n]);
  }
  if (!spots.length) { log(`${t.name} is surrounded and cannot retreat: it loses a step instead.`, t.side); lose(t); return; }
  spots.sort((a, b) => b[0] - a[0]);
  t.hex = spots[0][1]; capture(t.hex, t.side);
}

function resolve() {
  const t = byId(ui.target), atk = [...ui.atk].map(byId);
  if (!t || !atk.length) return;
  const o = odds(t, atk), die = 1 + Math.floor(Math.random() * 6), res = CRT[o.col][die - 1], from = t.hex, side = curSide();
  atk.forEach(a => { a.fired = true; }); t.hit = true;
  const big = () => atk.filter(a => !a.dead).sort((a, b) => cs(b) - cs(a))[0];
  log(`${atk.length > 1 ? atk.length + ' units' : atk[0].name} attack ${t.name} at ${COLS[o.raw]}${o.col !== o.raw ? ` → ${COLS[o.col]}` : ''}. Roll ${die}: ${RES[res]}.`, side);
  G.lastRoll = { die, res, col: o.col };
  if (res === 'AL') lose(big());
  else if (res === 'EX') { lose(t); const b = big(); if (b) lose(b); }
  else if (res === 'DL') lose(t);
  else if (res === 'DE') { t.dead = true; t.hex = null; log(`${t.name} is destroyed.`, t.side); }
  else if (res === 'DR') retreat(t, atk);
  else if (res === 'DLR') { if (!lose(t)) retreat(t, atk); }
  ui.target = null; ui.atk = new Set();
  if (!unitAt(from)) {
    const ids = atk.filter(a => !a.dead && a.hex && dist(a.hex, from) === 1 && a.type !== 'art').map(a => a.id);
    if (ids.length) G.pending = { hex: from, ids };
  }
  checkSudden(); save(); render();
}

function advance(u) {
  const p = G.pending; if (!p) return;
  G.pending = null; u.hex = p.hex; log(`${u.name} advances.`, u.side); capture(p.hex, u.side); save(); render();
}

// ---------- computer opponent ----------
function score(u, h) {
  const side = u.side, post = posture(side), tr = ter(h);
  const enemies = live().filter(x => x.side !== side);
  const adjE = enemies.filter(e => dist(e.hex, h) === 1).length;
  const nearE = enemies.length ? Math.min(...enemies.map(e => dist(e.hex, h))) : 9;
  const friends = live().filter(x => x.side === side && x !== u && dist(x.hex, h) === 1).length;
  let s = tr.def * 1.5;
  if (post === 'attack') {
    const tg = S.objectives.filter(o => G.ctrl[o.hex] !== side);
    const goals = tg.length ? tg.map(o => o.hex) : enemies.map(e => e.hex);
    if (goals.length) s -= Math.min(...goals.map(g => dist(g, h))) * 3;
    const o = tg.find(x => x.hex === h); if (o) s += 12 + o.vp;
    if (u.type !== 'art') { s += Math.min(adjE, 2) * 1.5; if (u.steps === 1) s -= adjE * 2; }
  } else {
    const own = S.objectives.filter(o => G.ctrl[o.hex] === side);
    const hot = own.filter(o => enemies.some(e => dist(e.hex, o.hex) <= 6));
    const goals = hot.length ? hot : own;
    if (goals.length) s -= Math.min(...goals.map(o => dist(o.hex, h))) * 2;
    const mine = own.find(o => o.hex === h);
    if (mine) s += 8 + mine.vp;
    const lost = S.objectives.find(o => o.hex === h && G.ctrl[o.hex] !== side);
    if (lost && u.steps === 2) s += 10 + lost.vp;
    s += Math.min(friends, 3) * 0.6;
    if (!mine && u.type !== 'art') s -= adjE * (u.steps === 2 ? 0.8 : 2);
  }
  if (u.type === 'art') s += nearE === 2 ? 4 : nearE === 1 ? -6 : -nearE * 0.6;
  return s;
}

function planAttack(side) {
  const post = posture(side); let best = null;
  for (const t of live().filter(x => x.side !== side && !x.hit)) {
    const el = eligible(t); if (!el.length) continue;
    const o = objAt(t.hex), last = G.turn === S.turns;
    let need = post === 'attack' ? 2 : 3;
    if (o) need -= 1; if (last && o) need = 1;
    if (odds(t, el).col < need) continue;
    const sorted = el.sort((a, b) => cs(b) - cs(a)), pick = [];
    for (const a of sorted) { pick.push(a); if (odds(t, pick).col >= Math.min(6, need + 1) && pick.some(p => p.type !== 'art')) break; }
    if (odds(t, pick).col < need) continue;
    const val = odds(t, pick).col * 2 + (o ? 3 + o.vp : 0) + (t.steps === 1 ? 1.5 : 0) - pick.length * 0.3;
    if (!best || val > best.val) best = { t, atk: pick, val };
  }
  return best;
}

async function runAI(tok) {
  if (tok !== aiTok || !G || G.over || !isAI(curSide())) return;
  aiBusy = true; render();
  const side = curSide();
  if (G.phase === 'move') {
    const units = live().filter(u => u.side === side && !u.moved).sort((a, b) => score(b, b.hex) - score(a, a.hex));
    for (const u of units) {
      if (tok !== aiTok) return;
      const r = reach(u); let to = u.hex, bs = score(u, u.hex) + 0.5;
      for (const h of r.keys()) { const s = score(u, h); if (s > bs) { bs = s; to = h; } }
      if (to !== u.hex) { moveUnit(u, to); render(); await sleep(240); } else u.moved = true;
      if (G.over) { aiBusy = false; return; }
    }
  } else {
    for (let guard = 0; guard < 40; guard++) {
      if (tok !== aiTok || G.over) { aiBusy = false; return; }
      const p = planAttack(side); if (!p) break;
      ui.target = p.t.id; ui.atk = new Set(p.atk.map(a => a.id)); render();
      await sleep(650); if (tok !== aiTok) return;
      resolve(); await sleep(450);
      if (G.pending) {
        const o = objAt(G.pending.hex), cands = G.pending.ids.map(byId).sort((a, b) => cs(b) - cs(a));
        if (posture(side) === 'attack' || o || ter(G.pending.hex).def > ter(cands[0].hex).def) advance(cands[0]);
        else { G.pending = null; render(); }
        await sleep(300);
      }
    }
  }
  if (tok !== aiTok || G.over) { aiBusy = false; return; }
  aiBusy = false; endPhase();
}

// ---------- drawing ----------
function drawBoard() {
  const vw = SZ * 1.5 * (M.W - 1) + SZ * 2 + 4, vh = SQ * SZ * (M.H + 0.5) + 4;
  svg.setAttribute('viewBox', `-2 -2 ${vw} ${vh}`);
  svg.dataset.w = vw; svg.dataset.h = vh;
  let t = '', f = '';
  for (const h of M.hexes.values()) {
    const [x, y] = center(h.id), tr = T[h.t] || T['.'];
    t += `<polygon data-h="${h.id}" points="${poly(x, y)}" fill="${esc(tr.fill)}" class="hx"/>`;
    const pat = { f: 'pf', h: 'ph', m: 'pm', d: 'pd' }[h.t];
    if (pat) t += `<polygon points="${poly(x, y, SZ - 2)}" fill="url(#${pat})" pointer-events="none"/>`;
    if (h.t === 'u') t += `<g class="town" pointer-events="none"><rect x="${x - 17}" y="${y - 12}" width="9" height="7"/><rect x="${x + 6}" y="${y - 16}" width="10" height="8"/><rect x="${x - 4}" y="${y + 8}" width="8" height="7"/><rect x="${x + 10}" y="${y + 4}" width="7" height="6"/></g>`;
    t += `<text x="${x}" y="${(y - SQ * SZ / 2 + 9).toFixed(1)}" class="hid">${h.id}</text>`;
    for (const d of h.road) { const n = nb(h.id, d); if (n && h.id < n) { const [x2, y2] = center(n); f += `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" class="road"/>`; } }
    for (const d of h.river) { const n = nb(h.id, d); if (!n || h.id < n) { const [a, b] = [corner(x, y, (d + 4) % 6), corner(x, y, (d + 5) % 6)]; f += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="river"/>`; } }
  }
  svg.innerHTML = `<defs>
    <pattern id="pf" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="3.1" fill="#7f9159"/><circle cx="11" cy="10.5" r="3.1" fill="#7f9159"/></pattern>
    <pattern id="ph" width="16" height="12" patternUnits="userSpaceOnUse"><path d="M2 9q4-6 8 0" fill="none" stroke="#a07f4c" stroke-width="1.3"/></pattern>
    <pattern id="pm" width="14" height="10" patternUnits="userSpaceOnUse"><path d="M1 6h6M8 2.5h5" stroke="#6b8d86" stroke-width="1.3"/></pattern>
    <pattern id="pd" width="16" height="11" patternUnits="userSpaceOnUse"><path d="M0 7l3-3 3 3 3-3 3 3 3-3" fill="none" stroke="#6a5534" stroke-width="1.4"/><circle cx="12" cy="1.5" r="0.9" fill="#6a5534"/></pattern>
  </defs><g id="gT">${t}</g><g id="gF" pointer-events="none">${f}</g><g id="gH" pointer-events="none"></g><g id="gO" pointer-events="none"></g><g id="gU"></g>`;
  unitEls = new Map();
  fitZoom();
}

function fitZoom() { const vw = +svg.dataset.w; zoom = Math.max(0.55, Math.min(1.5, (board.clientWidth - 24) / vw)); applyZoom(); }
function applyZoom() { svg.style.width = (+svg.dataset.w * zoom) + 'px'; svg.style.height = (+svg.dataset.h * zoom) + 'px'; }

const SYM = {
  inf: 'M-13 -9L13 6M13 -9L-13 6',
  arm: '<rect x="-8" y="-5.5" width="16" height="8" rx="4"/>',
  recon: 'M-13 6L13 -9',
  at: 'M-13 6L0 -9L13 6',
  eng: 'M-7 3V-4H7V3M0 -4V3'
};
function sym(type, ink) {
  const p = d => `<path d="${d}"/>`;
  if (type === 'arm') return SYM.arm;
  if (type === 'mech') return p(SYM.inf) + SYM.arm;
  if (type === 'art') return `<circle cx="0" cy="-1.5" r="2.8" fill="${ink}" stroke="none"/>`;
  if (type === 'para') return p(SYM.inf) + p('M-7 -6q3.5 3.5 7 0q3.5 3.5 7 0');
  if (SYM[type]) return p(SYM[type]);
  return p(SYM.inf);
}
function counter(u) {
  const sd = sideOf(u.side), c = esc(sd.color), ink = esc(sd.ink || '#fff');
  return `<rect x="-23" y="-23" width="46" height="46" rx="4" fill="${c}" class="cbg"/>` +
    (u.steps === 1 ? `<rect x="-23" y="-23" width="46" height="6" rx="2" fill="#b3261e"/>` : '') +
    `<text y="-12" class="csz" fill="${ink}">${esc(u.size || '')}</text>` +
    `<rect x="-13" y="-9" width="26" height="15" fill="none" stroke="${ink}" stroke-width="1.4"/>` +
    `<g stroke="${ink}" fill="none" stroke-width="1.4">${sym(u.type, ink)}</g>` +
    `<text y="19" class="ccs" fill="${ink}">${cs(u)}${u.range > 1 ? '⁽' + u.range + '⁾' : ''}-${u.mv}</text>`;
}

function hexPoly(h, cls) { const [x, y] = center(h); return `<polygon points="${poly(x, y, SZ - 2)}" class="${cls}"/>`; }

function render() {
  if (!G) return;
  const side = curSide(), human = !isAI(side) && !G.over;
  // units
  const seen = new Set();
  for (const u of live()) {
    seen.add(u.id);
    let g = unitEls.get(u.id);
    if (!g) { g = document.createElementNS(NS, 'g'); g.dataset.u = u.id; g.setAttribute('class', 'ctr'); $('#gU').appendChild(g); unitEls.set(u.id, g); }
    const sig = `${u.steps}`;
    if (g.dataset.sig !== sig) { g.innerHTML = counter(u); g.dataset.sig = sig; }
    const [x, y] = center(u.hex); g.style.transform = `translate(${x}px,${y}px)`;
    g.classList.toggle('used', !G.over && u.side === side && (G.phase === 'move' ? u.moved : u.fired));
    g.classList.toggle('sel', ui.sel === u.id);
  }
  for (const [id, g] of unitEls) if (!seen.has(id)) { g.remove(); unitEls.delete(id); }
  // highlights
  let h = '';
  if (ui.reach) for (const k of ui.reach.keys()) h += hexPoly(k, 'hl-move');
  if (ui.sel) h += hexPoly(byId(ui.sel).hex, 'hl-sel');
  if (ui.target) { const t = byId(ui.target); h += hexPoly(t.hex, 'hl-tgt'); for (const e of eligible(t)) h += hexPoly(e.hex, ui.atk.has(e.id) ? 'hl-atk' : 'hl-can'); }
  else if (G.pending) { h += hexPoly(G.pending.hex, 'hl-tgt'); for (const id of G.pending.ids) h += hexPoly(byId(id).hex, 'hl-can'); }
  else if (human && G.phase === 'combat') for (const e of live()) if (e.side !== side && !e.hit && eligible(e).length) h += hexPoly(e.hex, 'hl-opt');
  $('#gH').innerHTML = h;
  // objectives
  $('#gO').innerHTML = S.objectives.map(o => {
    const [x, y] = center(o.hex), own = G.ctrl[o.hex], sd = own ? sideOf(own) : null;
    return `<circle cx="${x + 30}" cy="${y}" r="9" fill="${sd ? esc(sd.color) : '#fff'}" class="ovc"/><text x="${x + 30}" y="${y + 3.5}" class="ovp" fill="${sd ? esc(sd.ink) : '#222'}">${+o.vp || 0}</text><text x="${x}" y="${y + 31}" class="onm">${esc(o.name)}</text>`;
  }).join('');
  renderPanel(); renderTrack();
}

function renderTrack() {
  const arr = {}; for (const u of G.units) if ((u.arrive || 1) > 1) (arr[u.arrive] = arr[u.arrive] || new Set()).add(u.side);
  $('#track').innerHTML = Array.from({ length: S.turns }, (_, i) => {
    const t = i + 1, dots = [...(arr[t] || [])].map(sd => `<i style="background:${esc(sideOf(sd).color)}"></i>`).join('');
    return `<li class="${t === G.turn ? 'now' : t < G.turn ? 'past' : ''}" title="Turn ${t}${dots ? ' · reinforcements' : ''}">${t}<span>${dots}</span></li>`;
  }).join('');
}

function renderPanel() {
  const side = curSide(), sd = sideOf(side), ai = isAI(side), who = G.over ? '' : ai ? 'Computer' : Object.values(G.players).includes('ai') ? 'You' : 'Player';
  $('#phase').innerHTML = `<span class="chip" style="background:${esc(sd.color)}"></span><div><b>${esc(sd.name)}</b>${who ? ` <span class="who">${who}</span>` : ''}<br><small>Turn ${G.turn} of ${S.turns} · ${G.over ? 'Game over' : G.phase === 'move' ? 'Movement phase' : 'Combat phase'}</small></div>`;
  let help;
  if (G.over) help = `${sideOf(G.over.winner).name} wins. ${G.over.text}`;
  else if (ai) help = aiBusy ? 'The computer is giving orders…' : 'Waiting for the computer.';
  else if (G.pending) help = 'The defender’s hex is empty. Click a highlighted attacker to advance into it, or stay put.';
  else if (G.phase === 'move') help = ui.sel ? 'Click a lit hex to move there. Click elsewhere to cancel.' : 'Click one of your units to see where it can move. Each unit moves once. Entering an enemy’s zone of control ends its move.';
  else help = ui.target ? 'Click your outlined units to add or remove them from the attack, then resolve.' : (live().some(e => e.side !== side && !e.hit && eligible(e).length) ? 'Click an enemy unit outlined in red to plan an attack.' : 'None of your units can attack. End the phase.');
  $('#help').textContent = help;
  const end = $('#btnEnd');
  end.textContent = G.phase === 'move' ? 'End movement' : 'End combat';
  end.disabled = G.over || ai || !!G.pending;
  $('#btnUndo').hidden = !(G.phase === 'move' && ui.undo.length && !ai && !G.over);
  // combat
  const cb = $('#combat');
  if (ui.target) {
    const t = byId(ui.target), atk = [...ui.atk].map(byId), o = odds(t, atk), rows = CRT[o.col];
    cb.hidden = false;
    cb.innerHTML = `<h3>Attack on ${esc(t.name)}</h3>
      <p class="odds"><b>${o.A}</b> attack vs <b>${o.D}</b> defence${atk.length ? ` = ${COLS[o.raw]}` : ''}</p>
      <ul class="shifts">${o.shifts.map(s => `<li>${s[0] > 0 ? '+' : '−'}${Math.abs(s[0])} column · ${esc(s[1])}</li>`).join('') || '<li>No column shifts</li>'}</ul>
      ${atk.length ? `<p>Final column <b>${COLS[o.col]}</b></p><div class="crt">${rows.map((r, i) => `<span><small>${i + 1}</small>${r}</span>`).join('')}</div>` : '<p>Add at least one attacker.</p>'}
      <div class="acts"><button id="cbGo" class="primary" ${atk.length && !ai ? '' : 'disabled'}>Roll the die</button><button id="cbAll" ${ai ? 'disabled' : ''}>Add all</button><button id="cbX" ${ai ? 'disabled' : ''}>Cancel</button></div>`;
  } else if (G.lastRoll && G.phase === 'combat') {
    cb.hidden = false; const r = G.lastRoll;
    cb.innerHTML = `<h3>Last attack</h3><p class="odds"><span class="die">${r.die}</span> on ${COLS[r.col]}: <b>${RES[r.res]}</b></p>`;
  } else cb.hidden = true;
  $('#adv').hidden = !G.pending || ai;
  // victory points
  const v = S.victory;
  $('#vp').innerHTML = S.sides.map(x => `<div class="vprow"><span class="chip" style="background:${esc(x.color)}"></span>${esc(x.name)}<b>${vpOf(x.id)} VP</b></div>`).join('') + `<p>${esc(v.text || `${sideOf(v.side).name} needs ${v.vp} VP at the end.`)}</p>`;
  $('#log').innerHTML = G.log.slice(0, 40).map(l => `<li><span class="lt">T${l.t}</span>${l.side ? `<i style="background:${esc(sideOf(l.side).color)}"></i>` : ''}${esc(l.text)}</li>`).join('');
}

function describe(el) {
  if (!G) return '';
  const uid = el.closest('[data-u]')?.dataset.u, hx = uid ? byId(uid)?.hex : el.closest('[data-h]')?.dataset.h;
  if (!hx) return '';
  const H = M.hexes.get(hx), tr = T[H.t] || T['.'], o = objAt(hx);
  let s = `${hx} · ${tr.name}${tr.def ? ` (−${tr.def} col.)` : ''}${H.road.size ? ' · road' : ''}${H.river.size ? ' · river' : ''}`;
  if (o) s += ` · ${o.name}, ${o.vp} VP, held by ${G.ctrl[hx] ? sideOf(G.ctrl[hx]).name : 'nobody'}`;
  const u = unitAt(hx);
  if (u) s = `${u.name} (${sideOf(u.side).name}): ${TYPES[u.type] || u.type} ${u.size || ''}, strength ${cs(u)}${u.steps === 1 ? ' reduced' : ''}, move ${u.mv}${u.range > 1 ? `, range ${u.range}` : ''}. ${s}`;
  return s;
}

// ---------- input ----------
function clickHex(h) {
  if (!G || G.over || aiBusy) return;
  const side = curSide(); if (isAI(side)) return;
  const u = unitAt(h);
  if (G.pending) { if (u && G.pending.ids.includes(u.id)) advance(u); return; }
  if (G.phase === 'move') {
    if (u && u.side === side) {
      if (u.moved) { toast('That unit has already moved'); return; }
      if (ui.sel === u.id) { ui.sel = null; ui.reach = null; } else { ui.sel = u.id; ui.reach = reach(u); }
      return render();
    }
    if (ui.sel && ui.reach && ui.reach.has(h)) {
      const m = byId(ui.sel); ui.undo.push({ id: m.id, from: m.hex, ctrl: { ...G.ctrl }, logN: G.log.length });
      moveUnit(m, h); ui.sel = null; ui.reach = null; save(); return render();
    }
    ui.sel = null; ui.reach = null; return render();
  }
  if (u && u.side !== side) {
    if (u.hit) { toast('That unit has already been attacked this phase'); return; }
    if (!eligible(u).length) { toast('None of your units can reach that one'); return; }
    ui.target = u.id; ui.atk = new Set(); G.lastRoll = null; return render();
  }
  if (u && ui.target && eligible(byId(ui.target)).some(e => e.id === u.id)) { ui.atk.has(u.id) ? ui.atk.delete(u.id) : ui.atk.add(u.id); return render(); }
  ui.target = null; ui.atk = new Set(); render();
}

function undo() {
  const x = ui.undo.pop(); if (!x) return;
  const u = byId(x.id); u.hex = x.from; u.moved = false; G.ctrl = x.ctrl; G.log.splice(0, G.log.length - x.logN);
  save(); render();
}

let drag = null;
board.addEventListener('pointerdown', e => { if (e.button === 0) drag = { x: e.clientX, y: e.clientY, sl: board.scrollLeft, st: board.scrollTop, moved: false }; });
board.addEventListener('pointermove', e => {
  if (drag && e.buttons === 1) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
    if (drag.moved && e.pointerType === 'mouse') { board.scrollLeft = drag.sl - dx; board.scrollTop = drag.st - dy; }
  }
  $('#hover').textContent = describe(e.target) || ' ';
});
board.addEventListener('pointerup', () => { setTimeout(() => { drag = null; }, 0); });
svg.addEventListener('click', e => {
  if (drag && drag.moved) return;
  const uid = e.target.closest('[data-u]')?.dataset.u, h = uid ? byId(uid)?.hex : e.target.closest('[data-h]')?.dataset.h;
  if (h) { clickHex(h); $('#hover').textContent = describe(e.target) || ' '; }
});
$('#btnEnd').addEventListener('click', () => { if (!aiBusy && G && !isAI(curSide())) endPhase(); });
$('#btnUndo').addEventListener('click', undo);
$('#combat').addEventListener('click', e => {
  const id = e.target.id;
  if (id === 'cbGo') resolve();
  if (id === 'cbAll') { for (const a of eligible(byId(ui.target))) ui.atk.add(a.id); render(); }
  if (id === 'cbX') { ui.target = null; ui.atk = new Set(); render(); }
});
$('#advStay').addEventListener('click', () => { G.pending = null; save(); render(); });
$('#zin').addEventListener('click', () => { zoom = Math.min(2.2, zoom * 1.2); applyZoom(); });
$('#zout').addEventListener('click', () => { zoom = Math.max(0.4, zoom / 1.2); applyZoom(); });
$('#hexnums').addEventListener('change', e => svg.classList.toggle('nums', e.target.checked));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && G && !aiBusy) { ui.sel = null; ui.reach = null; ui.target = null; ui.atk = new Set(); render(); } });

// ---------- overlays ----------
function show(s) { $(s).hidden = false; }
function hide(s) { $(s).hidden = true; }
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1700); }

function showSetup() {
  const sv = store.get(SAVE), saved = sv && allScn().find(s => s.id === sv.sid);
  $('#cont').innerHTML = saved && !sv.G.over ? `<button id="btnCont" class="primary wide">Continue ${esc(saved.title)}, turn ${sv.G.turn}</button>` : '';
  $('#cards').innerHTML = allScn().map((s, i) => {
    const [a, b] = s.sides, rows = s.map.rows;
    return `<article class="card"><h3>${esc(s.title)}</h3><p class="date">${esc(s.date || '')} · ${+s.turns} turns · ${Math.max(...rows.map(r => r.length))}×${rows.length} hexes</p><p>${esc(s.blurb || '')}</p>
      <div class="sides">${s.sides.map(x => `<span><i class="chip" style="background:${esc(x.color)}"></i>${esc(x.name)}</span>`).join('')}</div>
      <div class="acts"><button data-play="${i}" data-as="${esc(a.id)}">Play ${esc(a.name)}</button><button data-play="${i}" data-as="${esc(b.id)}">Play ${esc(b.name)}</button><button data-play="${i}" data-as="">Two players</button></div></article>`;
  }).join('');
  show('#setup');
}
$('#setup').addEventListener('click', e => {
  const b = e.target.closest('[data-play]');
  if (b) {
    const s = allScn()[+b.dataset.play], me = b.dataset.as;
    const players = Object.fromEntries(s.sides.map(x => [x.id, !me || x.id === me ? 'human' : 'ai']));
    return load(s, players);
  }
  if (e.target.id === 'btnCont') { const sv = store.get(SAVE); const s = allScn().find(x => x.id === sv.sid); if (s) load(s, sv.G.players, sv.G); }
  if (e.target.id === 'btnClose' && G) hide('#setup');
});
$('#btnNew').addEventListener('click', showSetup);
$('#btnRules').addEventListener('click', () => show('#rules'));
$('#rulesX').addEventListener('click', () => hide('#rules'));
$('#btnAgain').addEventListener('click', () => { hide('#over'); showSetup(); });
$('#btnView').addEventListener('click', () => hide('#over'));
function showOver() {
  const w = sideOf(G.over.winner), you = Object.entries(G.players).filter(([, p]) => p === 'human').map(([k]) => k);
  $('#overT').textContent = you.length === 1 ? (you[0] === G.over.winner ? 'Victory' : 'Defeat') : `${w.name} wins`;
  $('#overP').textContent = G.over.text;
  show('#over');
}

$('#btnImport').addEventListener('click', () => {
  const msg = $('#impMsg');
  let s; try { s = JSON.parse($('#imp').value); } catch (e) { msg.textContent = 'That is not valid JSON: ' + e.message; return; }
  const err = validate(s); if (err) { msg.textContent = err; return; }
  const list = (store.get(CUSTOM) || []).filter(x => x.id !== s.id);
  if (window.SCENARIOS.some(x => x.id === s.id)) { msg.textContent = `The id "${s.id}" is already used by a built-in scenario.`; return; }
  list.push(s); store.set(CUSTOM, list);
  msg.textContent = `Added “${s.title}”. It is saved in this browser only.`;
  showSetup();
});
$('#btnTpl').addEventListener('click', () => {
  const s = window.SCENARIOS.find(x => x.id === 'valdmere-1944') || window.SCENARIOS[0];
  $('#imp').value = JSON.stringify({ ...s, id: 'my-battle', title: 'My battle' }, null, 1);
  $('#impMsg').textContent = 'Template loaded. Edit it, then press Add scenario.';
});

// rules tables
$('#crtT').innerHTML = `<tr><th>Die</th>${COLS.map(c => `<th>${c}</th>`).join('')}</tr>` + [0, 1, 2, 3, 4, 5].map(i => `<tr><th>${i + 1}</th>${CRT.map(r => `<td>${r[i]}</td>`).join('')}</tr>`).join('');
$('#resT').innerHTML = Object.entries(RES).map(([k, v]) => `<li><b>${k}</b> ${v}</li>`).join('');
$('#terT').innerHTML = Object.values(BASE_T).map(t => `<tr><td><i class="chip sq" style="background:${t.fill}"></i>${t.name}</td><td>${t.mv >= 99 ? 'No entry' : t.mv + (t.armorMv ? ` (armour ${t.armorMv})` : '')}</td><td>${t.def ? '−' + t.def : '—'}</td></tr>`).join('');

// start
showSetup();
}
