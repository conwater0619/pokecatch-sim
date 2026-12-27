(async (key) => {
  window.__st = 'load';
  window.__o0 = window.setTimeout.bind(window);
  const q = [], mc = new MessageChannel(); mc.port1.onmessage = () => { const f = q.shift(); f && f(); };
  window.setTimeout = (f, ms, ...a) => { if (typeof f === 'function' && (!ms || ms < 20)) { q.push(() => f(...a)); mc.port2.postMessage(0); return 0; } return window.__o0(f, ms, ...a); };
  window.requestIdleCallback = undefined;
  const t = await fetch('https://raw.githubusercontent.com/conwater0619/pokecatch-sim/main/sim.js').then(r => r.text());
  (0, eval)(t); await new Promise(r => window.__o0(r, 15000));
  const ck = document.querySelector('#pcsyncauto'); if (ck && ck.checked) ck.click();
  const A = window.__A, G = A.Game, D = G.DEX, U = A.Underground; let c = 0; const bc = {};
  const mk0 = (id, sh, t) => { const m = G.makeMon(id, 100, { shiny: !!sh }); m.uid = 'pcv' + (c++); m.shiny = !!sh; m.level = 100; m.rank = 5; m.xp = 0; m.ivs = Object.fromEntries(['hp', 'atk', 'def', 'spa', 'spd', 'spe'].map(k => [k, 31])); if (t) m.taste = { h: t === 'atk' ? 'spa' : 'atk', n: 25, sw: {}, up: { [t]: 25 } }; return m; };
  const best = id => { if (!bc[id]) { const b = G.statsOf(mk0(id, 1)); bc[id] = b.spa > b.atk ? 'spa' : 'atk'; } return bc[id]; };
  const mk = k => mk0(+k.slice(1), k[0] === 's', best(+k.slice(1)));
  const fl = async (ks, n, off = 0) => { const a = []; for (let i = 0; i < n; i++) { const r = await U.simulate(ks.map(mk), U.themeOf(key), 100, 'ten|' + (i + off)); a.push(r.floors); } return a; };
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length, bst = i => Object.values(D[i].stats).reduce((a, b) => a + b, 0), LM = [71501, 71502, 73801, 73811, 73821, 73831, 73841, 77191];
  const isL = i => !!(D[i].legendary || D[i].mythical || LM.includes(i));
  const ids = Object.keys(D).map(Number).filter(i => D[i] && D[i].stats), own = {};
  G.ownedMons().forEach(m => { const k = (m.shiny ? 's' : 'n') + m.id; own[k] = Math.max(own[k] ?? -1, m.rank || 0); });
  const nlA = ids.filter(i => !isL(i) && !D[i].mega && (i <= 721 || i === 55501) && bst(i) >= 475), lgA = ids.filter(i => isL(i) && !D[i].mega && !LM.includes(i) && bst(i) >= 570), mgA = ids.filter(i => D[i].mega && !isL(i));
  const th = U.themeOf(key), reps = [];
  for (const ty of th.types) reps.push(...ids.filter(i => D[i].types && D[i].types[0] === ty && !isL(i) && !D[i].mega).sort((a, b) => bst(b) - bst(a)).slice(0, 3));
  const sc = i => { let v = 0; for (const r of reps) { try { v += A.Adventure.counterValue(mk('s' + i), { id: r, level: 100, boss: false }) || 0; } catch (e) {} } return v; };
  const top = (l, n) => l.map(i => [i, sc(i)]).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]);
  let ar = 0; const lg = top(lgA, 40).filter(i => !(i === 493 || Math.floor(i / 100) === 493) || ar++ < 2);
  const nl = [...new Set([...top(nlA, 28), ...nlA.slice().sort((a, b) => bst(b) - bst(a)).slice(0, 14)])];
  const mg = top(mgA, 26), lm = LM.filter(i => D[i]).flatMap(i => ['s' + i, 'n' + i]);
  const S = {}; window.__st = 'p1';
  for (const k of [...nl.map(i => 's' + i), ...mg.map(i => 's' + i), ...lg.map(i => 's' + i), ...lm]) S[k] = await fl([k, k, k], 2);
  const srt = () => Object.entries(S).sort((a, b) => avg(b[1]) - avg(a[1]));
  for (const [k] of srt().slice(0, 36)) S[k].push(...await fl([k, k, k], 2, 2));
  for (const [k] of srt().filter(([k]) => k[0] === 's' && isL(+k.slice(1)) && !LM.includes(+k.slice(1))).slice(0, 14)) S['n' + k.slice(1)] = await fl(['n' + k.slice(1), 'n' + k.slice(1), 'n' + k.slice(1)], 4);
  const SEED = { flooded: 's643,s64601,s483 s150,s48701,s64602 n643,n64601,s74451 n483,s486,s73801 s64602,s483,s644 s643,s64601,s717 s484,n64602,s289 s589,s598,s74451 s149,s589,s74451', volcanic: 'n484,s245,s383 n382,s365,s70801 s245,s289,s383 n382,n484,s70801 s382,n486,s64602 n73821,s483,s64601 s484,n483,n64602', crystal: 's250,s55501,s71301 n250,s289,s484 s250,s609,s71301 n250,s484,s494 s643,n382,s55501 n643,s244,n484 s70801,s483,s644', dark: 'n250,n73821,n483 n64602,s244,s483 s485,s64601,s717 s64601,s717,s72481 s244,s483,s73031 s250,s64602,s382 n483,s643,s383 n250,s644,s71301', ancient: 's249,s382,s644 n249,s55501,s64602 s250,s73801,s144 s74451,n250,s64601 s643,s717,n64601 s644,s382,s70801 s144,s645,s73801', galleries: 'n64601,s643,n73821 n483,s716,s73061 n73821,s144,s643 n486,n64602,s73061 s64602,s486,s483 s250,s64601,n483 s55501,s382,s644 s55501,s48701,s486' }[key].split(' ').map(x => x.split(','));
  const mega = k => !!D[+k.slice(1)].mega || LM.includes(+k.slice(1)), fam = k => { const i = +k.slice(1); return i >= 70000 && mega(k) ? Math.floor((i - 70000) / 10) : i > 9999 ? Math.floor(i / 100) : i; };
  const ap = (a, b) => { const p = [a, b].map(k => +k.slice(1)).sort((x, y) => x - y).join(); return p === '643,64602' || p === '644,64601'; };
  const ok = t => new Set(t.map(fam)).size === 3 && t.filter(mega).length <= 1 && !ap(t[0], t[1]) && !ap(t[0], t[2]) && !ap(t[1], t[2]);
  const C = {}, kk = t => [...t].sort().join(','), ev = async (t, n) => { const a = C[kk(t)] = C[kk(t)] || []; if (a.length < n) a.push(...await fl(t, n - a.length, 50 + a.length)); return avg(a); };
  window.__st = 'seed'; for (const t of SEED) if (ok(t)) await ev(t, 12);
  const ord = srt().map(x => x[0]), use = {}; SEED.flat().forEach(k => { if (!ord.includes(k)) ord.push(k); });
  for (let r = 0; r < 10; r++) {
    window.__st = 'p2 r' + r + ' ' + Object.keys(C).length;
    const av = ord.filter(k => (use[k] || 0) < 2), pool = [...av.filter(k => !mega(k)).slice(0, 14), ...av.filter(mega).slice(0, 5)].sort((a, b) => ord.indexOf(a) - ord.indexOf(b)); let t = null;
    for (let i = 0; i < 9 && !t; i++) for (let j = i + 1; j < 13 && !t; j++) for (let l = j + 1; l < 16 && !t; l++) { const u = [pool[i], pool[j], pool[l]]; if (ok(u) && !C[kk(u)]) t = u; }
    if (!t) break; let cur = await ev(t, 3);
    for (const s of [2, 1, 0, 2]) for (const x of pool) { if (t.includes(x)) continue; const u = t.slice(); u[s] = x; if (!ok(u)) continue; const v = await ev(u, 3); if (v > cur) { t = u; cur = v; } }
    t.forEach(k => use[k] = (use[k] || 0) + 1);
  }
  const rank = () => Object.entries(C).map(([k, a]) => [k.split(','), avg(a), a.length]).sort((a, b) => b[1] - a[1]);
  const sel = (l, n, cap) => { const u = {}, o = []; for (const e of l) { if (o.length >= n) break; if (e[0].some(k => (u[k] || 0) >= cap)) continue; if (o.some(x => x[0].filter(k => e[0].includes(k)).length >= 2)) continue; o.push(e); e[0].forEach(k => u[k] = (u[k] || 0) + 1); } return o; };
  window.__st = 'p3'; for (const e of sel(rank(), 26, 7)) await ev(e[0], 12);
  for (const e of rank().slice(0, 30)) await ev(e[0], 12);
  const l12 = () => rank().filter(e => e[2] >= 12);
  window.__st = 'p4'; for (const e of sel(l12(), 14, 3)) await ev(e[0], 32); for (const t of SEED) if (ok(t)) await ev(t, 32);
  const f = rank().filter(e => e[2] >= 32);
  window.__pcSetOwn('pcsim-x10-' + key, JSON.stringify({ top: sel(f, 10, 3).map(e => [e[0].map(k => [k, D[+k.slice(1)].name, own[k] ?? 'X']), Math.round(e[1])]), all: f.map(e => [e[0].join(), Math.round(e[1])]), seed: SEED.map(t => [t.join(), Math.round(avg(C[kk(t)] || [0]))]), n: Object.keys(C).length }));
  window.__st = 'done';
})(window.__K).catch(e => window.__st = 'ERR ' + (e && e.stack || e));
