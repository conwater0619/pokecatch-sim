(async () => {
  const ID = 'pcsim';
  const old = document.getElementById(ID);
  if (old) { old.style.display = 'block'; return; }
  const box = document.createElement('div');
  box.id = ID;
  box.style.cssText = 'position:fixed;top:8px;right:8px;width:min(520px,calc(100vw - 16px));max-height:calc(100vh - 16px);overflow:auto;background:#fff;color:#111;border:2px solid #4a6cf7;border-radius:10px;padding:12px;z-index:2147483647;font:13px/1.5 sans-serif;box-shadow:0 4px 20px rgba(0,0,0,.25)';
  document.body.appendChild(box);
  const msg = h => { box.innerHTML = h; };

  if (!/pokecatch-online\.app$/.test(location.hostname) || !/robots/.test(location.pathname)) {
    msg('<b>포캐 시뮬</b><br>게임 화면에서는 실행하지 않아.<br>새 탭에서 <a href="https://pokecatch-online.app/robots.txt" style="color:#4a6cf7">pokecatch-online.app/robots.txt</a> 를 연 다음 북마크를 다시 눌러줘.');
    return;
  }

  msg('<b>포캐 시뮬</b><br>⏳ 게임 코드 불러오는 중… (5초쯤)');
  let A = window.__A;
  if (!A) {
    try {
      const boot = await (await fetch('/boot.js?' + Date.now(), { cache: 'no-store' })).text();
      const bpath = (boot.match(/bundle\/app\.[0-9a-f]+\.js/) || [])[0];
      const kourl = (boot.match(/ko:\["([^"]+)"\]/) || [])[1];
      if (!bpath) throw new Error('번들 경로를 못 찾음');
      let src = await (await fetch('/' + bpath)).text();
      const kosrc = kourl ? await (await fetch(kourl)).text() : '';
      // 저장·통신 차단
      const noop = () => {};
      const realSet = Storage.prototype.setItem;
      window.__pcSetOwn = (k, v) => { if (!/^pcsim-/.test(k)) return; try { realSet.call(localStorage, k, v); } catch (e) {} };  // 시뮬 자기 기록(pcsim-*)만 저장, 게임 세이브는 못 건드림
      Storage.prototype.setItem = noop; Storage.prototype.removeItem = noop; Storage.prototype.clear = noop;
      window.fetch = () => Promise.reject(new Error('blocked'));
      XMLHttpRequest.prototype.send = noop; XMLHttpRequest.prototype.open = noop;
      window.WebSocket = class { send(){} close(){} addEventListener(){} };
      navigator.sendBeacon = () => true;
      window.BroadcastChannel = class { postMessage(){} close(){} addEventListener(){} set onmessage(v){} };
      try { indexedDB.open = () => { throw new Error('blocked'); }; } catch (e) {}
      window.__pcOpenGame = window.open.bind(window);  // 폰 데이터 불러오기 버튼 전용 (게임 메인 화면만 엶)
      window.open = () => null;
      window.LANG_PICK = { pref: 'ko', lang: kosrc ? 'ko' : 'fr', LANGS: ['fr', 'ko'] };
      if (kosrc) { try { (0, eval)(kosrc); } catch (e) {} }
      const tlm = /([\w$]+)\.TabLock=function\(\)\{/.exec(src); const n0 = tlm ? tlm.index : -1;
      const pjm = src.match(/function ([\w$]+)\(\)\{if\([^)]{0,40}inSandbox\(\)\)return!0;/); const pj = pjm ? pjm[0] : '@@none@@';
      if (n0 < 0 || !src.includes(pj)) throw new Error('게임 코드 구조가 바뀜');
      src = src.slice(0, n0) + 'window.__A=' + tlm[1] + ';' + src.slice(n0);
      src = src.replace(pj, 'function ' + pjm[1] + '(){return!0;');
      {const r1 = /([\w$]+)\?!([\w$]+)\.eliteOpen\(([\w$]+)\)\|\|!/; src = src.replace(r1, '$1?!');
       const r3 = /([\w$]+)===2:[\w$]+\.eliteOpen\([\w$]+\)&&\(/; src = src.replace(r3, '$1===2:(');  // 이로치전도 아직 못 여는 상대(이번 주 테오키스 폼 등)까지 계산되게
       const r4 = /state:([\w$]+),second:([\w$]+),trio:([\w$]+),three:([\w$]+),trioHp:([\w$]+),trioTips:([\w$]+),shinyId:([\w$]+)/; src = src.replace(r4, (m, a, b, c, d, e, f, g) => `state:(...x)=>window.__WBF||${a}(...x),second:${b},trio:(...x)=>window.__WBF?window.__WBF.second.types:${c}(...x),three:(...x)=>window.__WBF?!0:${d}(...x),trioHp:${e},trioTips:${f},shinyId:(...x)=>window.__WBF?493:${g}(...x)`); src = src.replace(/,caught:([\w$]+),catchable:/, ',caught:(...x)=>window.__WBF?!0:$1(...x),catchable:');  // 아르세우스 두 번째 방패 타입을 골라서 계산
       const r2 = /[\w$]+\.LegendZones\.shut\(([\w$]+)\.zone\.id\)\|\|/; src = src.replace(r2, '');}
      {const r5 = /const ([\w$]+)=([\w$]+)\.awayDice\(Math\.round\(([^;]{5,60}?)\)\);([\w$]+)\|\|\(/; window.__pcAwayOK = r5.test(src); src = src.replace(r5, 'const $1=$2.awayDice(Math.round(window.__pcDice||($3)));window.__pcDice||$4||(');}  // 쩔러 비교: 자리 비운 시간 한도 없이, 정해 준 주사위로
      {const rc = /function ([\w$]+)\(\)\{const ([\w$]+)=([\w$]+)\(\);return ([\w$]+)\?\.day===\2\?\4:([\w$]+)\(\)\?/; src = src.replace(rc, 'function $1(){const $2=$3();if(window.__CT)return{day:$2,type:window.__CT};return $4?.day===$2?$4:$5()?');}
      try { (0, eval)(src); } catch (e) {}
      await new Promise(r => setTimeout(r, 2000));
      A = window.__A;
      if (!A || !A.Game || !A.Game.S) throw new Error('세이브를 못 읽음');
    } catch (e) {
      msg('<b>포캐 시뮬</b><br>❌ 실패: ' + e.message + '<br>게임 업데이트 때문일 수 있어. 탭 닫고 다시 해보거나 Claude한테 말해줘.');
      return;
    }
  }
  // 게임이 그린 화면 요소 숨기기
  for (const el of [...document.body.children]) if (el !== box) el.style.display = 'none';

  A.STORY.KALOS_PREVIEW = true;
  const G = A.Game, S = G.S, st = new Proxy({}, { get: (_, k) => A.Adventure.state[k], set: (_, k, v) => { A.Adventure.state[k] = v; return true; }, has: (_, k) => k in A.Adventure.state, deleteProperty: (_, k) => delete A.Adventure.state[k] });  // 다른 지방으로 들어가면 게임이 상태를 새 객체로 바꿔서, 늘 지금 것을 보게 함
  // 세이브 복사용: 시뮬 돌리기 전 상태 그대로 보관 (폰은 세이브가 다른 곳에 저장돼 있을 수 있음)
  try { window.__pcSaveRaw = window.__pcSaveRaw || JSON.stringify(S); } catch (e) {}
  // 처음 상태 원본 보관 (시뮬 후 항상 이걸로 되돌림)
  window.__pcBase = window.__pcBase || new Map(G.ownedMons().map(m => [m.uid, JSON.stringify(m)]));
  const BASE = window.__pcBase;
  const LZ0 = A.LegendZones;
  const REG = { kanto: '관동', johto: '성도', hoenn: '호연', sinnoh: '신오', unova: '하나', kalos: '칼로스' };
  const zl = x => Array.isArray(x) ? x : Object.values(x || {});
  const MEGA_IDS = [77191, 71501, 71502, 73801, 73811, 73821, 73831, 73841];
  const BOSSES = (() => {
    const out = MEGA_IDS.map(id => [id, '메가레이드 · ' + (G.DEX[id]?.name || id)]);
    const seen = new Set(MEGA_IDS);
    for (const z of [...zl(LZ0.ZONES), ...zl(LZ0.ROAM_ZONES)]) {
      if (!z || (z.noElite && !z.chromaOf) || seen.has(z.id)) continue; seen.add(z.id);
      let f = z.id; try { f = LZ0.eliteFoe(z) || z.id; } catch (e) {}
      out.push([z.id, (REG[z.region] || z.region || '') + ' · ' + (G.DEX[f]?.name || f) + (z.chromaOf ? ' (이로치전만)' : '')]);
    }
    if (!seen.has(493) && A.WorldBoss) out.push([493, '👑 아르세우스 (엘리트·이로치전)']);
    for (const reg of ['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos']) {
      let open = true; try { open = LZ0.leagueOpen(reg); } catch (e) {}
      if (open) out.push(['L:' + reg, '리그 · ' + REG[reg]]);
    }
    return out;
  })();
  const TASTE = { phys: { h: 'spa', n: 25, sw: {}, up: { atk: 25 } }, spec: { h: 'atk', n: 25, sw: {}, up: { spa: 25 } } };
  // 게임 규칙: 같이 못 쓰는 조합 (예: 레시라무+화이트큐레무, 제크로무+블랙큐레무) — 같이 넣으면 게임이 한 마리를 빼버림
  const APART = (A.CONFIG && A.CONFIG.TEAM_APART) || [[643, [64602]], [644, [64601]]];
  // 같은 포켓몬의 다른 폼(쉐이미·스카이폼, 큐레무 3종, 로토무 폼들 등)도 한 팀에 하나만 — 게임 규칙(FORMS.single)
  const formKey = id => { if ((G.DEX[id] || {}).mega) return 'mega'; let k = null; try { k = A.FORMS && A.FORMS.single ? A.FORMS.single(id) : null; } catch (e) {} return k != null ? 'f:' + k : 'sp:' + id; };
  const apartOk = team => {
    if (team.filter(m => /^pcguest-/.test(m.uid)).length > 1) return false;  // 빌린 포켓몬은 팀당 1마리
    const ids = team.map(m => m.id);
    if (APART.some(([a, bs]) => ids.includes(a) && bs.some(b => ids.includes(b)))) return false;
    const seen = new Set(); for (const id of ids) { const k = formKey(id); if (k === 'mega') continue; if (seen.has(k)) return false; seen.add(k); }
    return true;
  };
  const own = G.ownedMons().filter(m => G.DEX[m.id]);
  const nm = id => G.DEX[id]?.name || ('#' + id);
  const inBox = m => S.mons.some(x => x.uid === m.uid);
  // 칸에 뜨는 이름: '메타그로스★ 5랭' (100레벨이 아니면 레벨도). 똑같은 이름이 또 있으면 뒤에 (2), (3)
  const LBL = new Map(), LBU = new Map();
  const label = m => {
    const o = JSON.parse(BASE.get(m.uid) || JSON.stringify(m));
    const k = `${nm(o.id)}${o.shiny ? '★' : ''}${o.level < 100 ? ' Lv.' + o.level : ''}${o.rank ? ' ' + o.rank + '랭' : ''}${/^pcguest-/.test(o.uid) ? ' 🤝' : ''}`;
    const c = LBL.get(o.uid); if (c && c.k === k) return c.v;
    if (c) LBU.delete(c.v);
    let v = k; for (let i = 2; LBU.has(v); i++) v = `${k} (${i})`;
    LBU.set(v, o.uid); LBL.set(o.uid, { k, v }); return v;
  };
  const byLabel = new Map(own.map(m => [label(m), m]));
  const sorted = [...own].sort((a, b) => (b.rank || 0) - (a.rank || 0) || (b.shiny ? 1 : 0) - (a.shiny ? 1 : 0) || b.level - a.level);
  // 친구한테 빌렸다고 치는 가상 포켓몬 (팀당 1마리)
  const GUESTS = [];
  // 🤝 실제 친구들이 빌려주는 포켓몬: 게임이 이 브라우저에 저장해 둔 친구 목록에서 읽음 (읽기만 함)
  const FRIENDS = [];
  // 우정 단계별 지하 보상 보너스 (돈·조각·도구만, 원석은 그대로): 게임 설정값 그대로
  const frBonus = f => { try { const C = A.CONFIG.FRIENDS, p = +A.FriendLend.total(f) || 0, l = C.LEVELS.filter(x => p >= x).length; return l ? C.LOOT[l - 1] || 0 : 0; } catch (e) { return 0; } };
  const loadFriends = () => {
    FRIENDS.length = 0; let L = null, at = 0;
    try { const j = JSON.parse(localStorage.getItem('pokecatch-cloud-friends')); L = j && j.friends; at = (j && j.at) || 0; } catch (e) {}
    for (const f of Array.isArray(L) ? L : []) for (const m of Array.isArray(f.lend) ? f.lend : []) {
      const d = m && G.DEX[m.id]; if (!d || !m.u || d.legendary || d.mythical) continue;
      const g = { uid: 'pcguest-f:' + f.uid + ':' + m.u, id: m.id, level: Math.max(1, Math.min(100, m.level || 1)), xp: 0, shiny: !!m.shiny, rank: m.rank || 0, reg: 'kanto', caughtAt: 1, frName: f.name || '친구', frKey: 'f:' + f.uid + ':' + m.u };
      if (m.sb) g.sb = m.sb; if (m.taste) g.taste = m.taste; g.frB = frBonus(f);
      const same = own.find(x => x.id === m.id); if (same && same.reg) g.reg = same.reg;
      FRIENDS.push(g); BASE.set(g.uid, JSON.stringify(g)); byLabel.set(label(g), g);
    }
    return { people: Array.isArray(L) ? L.length : 0, n: FRIENDS.length, at };
  };
  const isGuest = m => /^pcguest-/.test(m.uid);
  const guestSync = () => { for (const g of GUESTS) { BASE.set(g.uid, JSON.stringify(g)); byLabel.set(label(g), g); } };
  const pick = (id, sh) => { const c = own.filter(m => m.id === id); const m = c.find(x => !!x.shiny === sh) || c[0]; return m ? label(m) : ''; };

  const sel = (opts, cls) => `<select class="${cls}" style="font-size:12px">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;
  const rankOpts = [['', '랭크 그대로'], ...[0, 1, 2, 3, 4, 5].map(r => [r, 'R' + r])];
  const tasteOpts = [['', '맛 그대로'], ['none', '맛 없음'], ['phys', '물리 +20%'], ['spec', '특수 +20%']];
  box.innerHTML = `
  <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:18px">포캐 시뮬</b> <span style="font-size:11px;color:#666">(전설 ${BOSSES.length}종)</span><span id="pcx" style="cursor:pointer;font-size:18px">✕</span></div>
  <div style="margin:4px 0"><button id="pccopy">세이브 복사</button> <a href="https://conwater0619.github.io/pokecatch-sim/" style="font-size:12px;color:#4a6cf7">앱(웹페이지) 열기</a> <span id="pccopymsg" style="font-size:12px"></span></div>
  <div style="color:#666;font-size:11px">실제 게임 전투엔진 · 저장/통신 차단됨 · 세이브 안 바뀜</div>
  <div style="margin:8px 0;display:flex;gap:6px;flex-wrap:wrap">
    ${sel(BOSSES.map(([v, t]) => [v, t]), 'pcboss')}
    ${sel([1, 2, 3, 4, 5, 6].map(k => [k, k === 6 ? '✨ 이로치전 (엘5 다음)' : '엘리트 ' + ['I', 'II', 'III', 'IV', 'V'][k - 1]]), 'pctier')}
    ${sel([[30, '30판'], [60, '60판'], [100, '100판'], [200, '200판']], 'pcn')}
    <label><input type="checkbox" class="pclv" checked> 레벨100</label>
  </div>
  <div style="margin-bottom:6px">팀 불러오기:
    <button class="pcpre" data-k="__cur">지금 내 팀</button>
  </div>
  <datalist id="pcdl"></datalist>
  ${[0, 1, 2, 3, 4, 5].map(i => `<div style="display:flex;flex-wrap:wrap;gap:4px;margin:4px 0"><input class="pcm" list="pcdl" placeholder="${i + 1}번 (이름 입력해서 검색)" style="flex:1 1 100%;font-size:14px;min-width:0">${sel(rankOpts, 'pcr')}${sel(tasteOpts, 'pct')}<label title="추천할 때 고정" style="font-size:12px"><input type="checkbox" class="pcpin">📌</label></div>`).join('')}
  <div style="margin:6px 0;padding:8px;background:#f1f4ff;border-radius:8px"><b>자동 추천</b> <select id="pcrmode" style="font-size:12px"><option value="tier">앞으로 키울 걸 가정</option><option value="cur">지금 상태 그대로</option></select> <select id="pcrtgt" style="font-size:12px" title="이 승률만 넘으면 투자가 제일 적은 팀을 골라"><option value="0.1" selected>목표 10%↑</option><option value="0.3">30%↑</option><option value="0.5">50%↑</option><option value="0.7">70%↑</option><option value="0.9">90%↑</option></select> <select id="pcrq" style="font-size:12px"><option value="6">빠르게</option><option value="10" selected>보통</option><option value="16">꼼꼼히</option></select> <label style="font-size:12px" title="'지금 상태 그대로'일 때만: 90% 넘게 이기는 팀 중에서 제일 빨리 이기는 팀을 골라"><input type="checkbox" id="pcrfast">빨리 잡기</label> <button id="pcrec">추천 찾기</button><div style="font-size:11px;color:#666"><span id="pcrmodehelp">앞으로 키울 걸 가정: 랭크를 단계까지 올리고 Lv100, 포켓블록 안 먹인 포켓몬은 최대(+20%)로 먹였다고 치고 계산해 · 목표 승률만 넘으면 투자(주얼→포켓블록)가 제일 적은 팀을 골라</span><br>📌 팀 칸 옆 핀을 체크하면 그 포켓몬은 고정하고 나머지 자리만 찾아 · 전설 1·메가 1 규칙 적용</div><div id="pcrecmsg" style="font-size:12px"></div><div id="pcrecout"></div></div>
  <div style="margin:8px 0"><button id="pcrun" style="background:#4a6cf7;color:#fff;border:0;border-radius:6px;padding:6px 16px;font-size:14px;cursor:pointer">시뮬 돌리기</button> <span id="pcprog"></span></div>
  <div id="pcres"></div>`;
  const $ = s => box.querySelector(s), $$ = s => [...box.querySelectorAll(s)];
  $('#pcx').onclick = () => { box.style.display = 'none'; };
  $('#pccopy').onclick = async () => {
    let raw = null; try { raw = Storage.prototype.getItem.call(window.localStorage, 'gachamon-save-v1'); } catch (e) {}
    if (!raw) raw = window.__pcSaveRaw || null;
    if (!raw) { $('#pccopymsg').textContent = '세이브를 못 찾았어'; return; }
    try { await navigator.clipboard.writeText(raw); $('#pccopymsg').textContent = '✅ 복사됨 — 앱에서 [붙여넣기]'; }
    catch (e) { const ta = document.createElement('textarea'); ta.value = raw; box.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove(); $('#pccopymsg').textContent = ok ? '✅ 복사됨 — 앱에서 [붙여넣기]' : '복사가 막혔어'; }
  };
  const setTeam = labels => $$('.pcm').forEach((inp, i) => { inp.value = labels[i] || ''; });
  $$('.pcpre').forEach(b => b.onclick = () => {
    setTeam((S.team || []).map(u => own.find(m => m.uid === u)).filter(Boolean).map(label));
  });
  { const c0 = $$('.pcpre').find(b => b.dataset.k === '__cur'); if (c0) c0.click(); }  // 처음엔 지금 내 팀으로

  const isLeague = b => String(b).startsWith('L:');
  const parseBoss = v => isLeague(v) ? v : +v;
  const wbTypes = () => (window.__WB3 && window.__WB3.length === 3 ? window.__WB3 : ['fire', 'water', 'grass']);  // 아르세우스 두 번째 방패 타입 3개
  const leagueFoes = reg => {
    const keep = S.eliteLeague && S.eliteLeague[reg];
    S.eliteLeague = S.eliteLeague || {};
    S.eliteLeague[reg] = { ...(keep || {}), t: 0 };
    st.zone = null; st.battle = null; st.league = null;
    let foes = [];
    try { if (A.Adventure.startLeague(reg, 1)) foes = (st.nodes || []).filter(n => n.type === 'gym').flatMap(n => ((n.gym || {}).team || []).map(x => x[0])); } catch (e) {}
    st.league = null; st.battle = null;
    if (keep === undefined) delete S.eliteLeague[reg]; else S.eliteLeague[reg] = keep;
    return foes;
  };
  // 한 판: 1=승리, 0~0.9=패배(보스 체력을 얼마나 깎았나), null=시작 실패
  const runBattle = (B, tier) => {
    const uids = (S.team || []).slice();
    st.zone = null; st.battle = null; st.league = null;
    if (isLeague(B)) {
      const reg = B.slice(2);
      S.eliteLeague = S.eliteLeague || {};
      const keepRoadL = S.road;
      const keep = S.eliteLeague[reg];
      S.eliteLeague[reg] = { ...(keep || {}), t: tier - 1 };
      let ok = false;
      try { ok = A.Adventure.startLeague(reg, tier); } catch (e) {}
      let r = null;
      if (ok) {
        S.road = uids.slice(); S.team = uids.slice(); st.league.team = uids.slice(); G.healTeam();
        const need = (st.nodes || []).filter(n => n.type === 'gym').length || 5;
        let v = 0, done = false;
        for (let i = 0; i < 600000 && !done; i++) {
          for (const e of (A.Adventure.step() || [])) {
            if (window.__pcEv) window.__pcEv(e);
            if (e.type === 'victory') v++;
            if (e.type === 'defeat') { done = true; break; }
          }
          if (!st.league || v >= need) done = true;
        }
        r = v >= need ? 1 : v / need * 0.9;
      }
      st.league = null; st.battle = null; S.team = uids; S.road = keepRoadL;
      if (keep === undefined) delete S.eliteLeague[reg]; else S.eliteLeague[reg] = keep;
      return r;
    }
    S.elite = S.elite || {};
    S.elite[B] = { mc: { caught: true }, t: tier - 1 };
    // 게임은 보스마다 저장된 팀(eventTeams['zone:ID'])과 진행 중 팀(road)을 먼저 써서, 우리 팀으로 바꿔 넣음
    S.eventTeams = S.eventTeams || {};
    const zk = 'zone:' + B, keepZ = S.eventTeams[zk], keepRoad = S.road;
    S.eventTeams[zk] = uids.slice(); S.road = null;
    // 시간대(낮·밤)·달 모양 제한이 있는 전설도 아무 때나 계산되게, 싸우는 동안만 제한을 빼둠
    const zz0 = (() => { try { return A.LegendZones.get(B); } catch (e) { return null; } })(), keepW = {};
    if (zz0) for (const k of ['when', 'moon']) if (k in zz0) { keepW[k] = zz0[k]; try { delete zz0[k]; } catch (e) {} }
    const back = () => { if (zz0) Object.assign(zz0, keepW); if (keepZ === undefined) delete S.eventTeams[zk]; else S.eventTeams[zk] = keepZ; S.road = keepRoad; S.team = uids; };
    // 아르세우스(v0.6.40): 두 번째 방패의 타입 3개로 계속 바뀌며 싸움. 계산하는 동안만 레이드가 열리고 방패가 깨진 상태로 봄
    if (B === 493 && A.WorldBoss) {
      const s0 = (() => { try { return A.WorldBoss.state(); } catch (e) { return null; } })() || {}, now = Date.now();
      const fk = { ...s0, n: s0.n || 1, phase: 'capture', fallAt: now - 1, captureEnd: now + 864e5, second: { ...(s0.second || {}), types: wbTypes(), fallAt: now - 1 } };
      Object.assign(S.elite[B], { ed: fk.n, r: { t: tier - 1, ats: {} } });
      window.__WBF = fk;
    }
    try {
    if (!A.Adventure.startZone(B, tier)) return null;
    let frac = 0, chk = false;
    for (let i = 0; i < 200000; i++) {
      if (!chk && st.battle && st.battle.allies) { chk = true; try { const al = st.battle.allies; window.__pcDrop = window.__pcDrop || {}; uids.filter(u => !al.includes(u)).forEach(u => { window.__pcDrop[u] = 1; }); } catch (e) {} }
      for (const e of (A.Adventure.step() || [])) {
        if (window.__pcEv) window.__pcEv(e);
        if (e.type === 'meter') { window.__pcMs = (i + 1) * 1120;  // 빨리감기 기준 한 동작 1.12초
           const d = (e.rows || []).reduce((a, r) => a + (r.dealt || 0), 0); frac = e.bossHp ? Math.min(1, d / e.bossHp) : 0; }
        if (e.type === 'fled') return frac * 0.9;
        if (e.type === 'victory') return 1;
      }
    }
    return 0;
    } finally { back(); window.__WBF = null; }
  };
  const battle = (B, tier) => { const r = runBattle(B, tier); return r === null ? null : r === 1; };

  const MOBILE = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (window.innerWidth || 1000) < 700;
  const ROOT = box;
  // ===== 👑 아르세우스 두 번째 방패 타입 고르기 =====
  (() => {
    const bs = ROOT.querySelector('.pcboss') || ROOT.querySelector('#boss'); if (!bs || !A.WorldBoss || !A.WorldBoss.trio) return;
    const KT = { normal: '노말', fire: '불꽃', water: '물', grass: '풀', electric: '전기', ice: '얼음', fighting: '격투', poison: '독', ground: '땅', flying: '비행', psychic: '에스퍼', bug: '벌레', rock: '바위', ghost: '고스트', dragon: '드래곤', dark: '악', steel: '강철', fairy: '페어리' };
    window.__WB3 = window.__WB3 || ['fire', 'water', 'grass'];
    const w = document.createElement('div'); w.id = 'wb3'; w.style.cssText = 'display:none;margin:6px 0;padding:6px 8px;background:#fdf4ff;border-radius:8px;font-size:13px';
    w.innerHTML = `<b>👑 두 번째 방패 타입 3개</b> ${[0, 1, 2].map(i => `<select class="wb3t" data-i="${i}" style="font-size:13px">${Object.entries(KT).map(([k, v]) => `<option value="${k}"${window.__WB3[i] === k ? ' selected' : ''}>${v}</option>`).join('')}</select>`).join(' ')}
      <div style="font-size:11px;color:#666;margin-top:4px">레이드에서 두 번째 방패가 나오면 그 타입 세 개를 골라 줘. 엘리트랑 이로치전의 아르세우스는 체력이 3분의 1씩 줄 때마다 이 세 타입으로 바뀌고, 순서는 매번 무작위야. 회차마다 게임이 난이도를 따로 조정하면 실제 승률은 조금 다를 수 있어.</div>`;
    (bs.closest('div') || bs).after(w);
    const show = () => { w.style.display = String(bs.value) === '493' ? '' : 'none'; };
    w.querySelectorAll('.wb3t').forEach(s => s.onchange = () => { window.__WB3 = [...w.querySelectorAll('.wb3t')].map(x => x.value); bs.dispatchEvent(new Event('change', { bubbles: true })); });
    bs.addEventListener('change', show); show();
  })();
  // ===== 자동 추천 =====
  const REC = (() => {
    const q = s => [...ROOT.querySelectorAll(s)];
    const LZ = A.LegendZones;
    const isLeg = id => { const d = G.DEX[id] || {}; return !!(d.legendary || d.mythical) || G.tierIndex(id) >= 3; };
    const isMega = id => !!(G.DEX[id] || {}).mega;
    const best = new Map();  // 종마다 제일 좋은 개체 1마리 (세이브 다시 읽으면 포켓몬 객체가 바뀌니 매번 새로 만듦)
    const rebuildBest = () => {
      best.clear();
      for (const m of [...own, ...GUESTS]) {
        const o = JSON.parse(BASE.get(m.uid) || JSON.stringify(m));
        const k = (o.rank || 0) * 1000 + (o.shiny ? 500 : 0) + o.level;
        const cur = best.get(o.id);
        if (!cur || k > cur.k) best.set(o.id, { m, k });
      }
      // 같은 종을 R3 이상으로 2마리 키웠으면(일반·이로치 등) 둘째도 후보로 — 한 팀엔 하나만 들어가지만, 지금 그대로 모드처럼 레벨 차이로 둘째가 더 나을 때가 있음
      const firsts = new Set([...best.values()].map(x => x.m)), sec = new Map();
      for (const m of own) {
        if (firsts.has(m)) continue;
        const o = JSON.parse(BASE.get(m.uid) || JSON.stringify(m)); if ((o.rank || 0) < 3) continue;
        const k = (o.rank || 0) * 1000 + (o.shiny ? 500 : 0) + o.level, c = sec.get(o.id);
        if (!c || k > c.k) sec.set(o.id, { m, k });
      }
      for (const [id, v] of sec) best.set(id + '#2', v);
    };
    rebuildBest();
    const prep = (m, tier, rankMode) => {
      const o = JSON.parse(BASE.get(m.uid));
      for (const k of Object.keys(m)) delete m[k];
      Object.assign(m, o);
      if (m.level < 100) { m.level = 100; m.xp = 0; }  // 레벨은 항상 100으로 계산
      if (rankMode !== 'tier') return;  // 지금 랭크·블록 그대로
      const ov = MINOV && MINOV.get(m.uid) || {};
      if (ov.rank !== false && (m.rank || 0) < Math.min(5, tier)) m.rank = Math.min(5, tier);
      if (ov.taste !== false && !m.taste) { const s = G.statsOf(m); m.taste = s.atk >= s.spa ? TASTE.phys : TASTE.spec; }
    };
    let MINOV = null;  // 최소 투자 계산용: uid → {rank,taste,level} 중 false면 그 투자는 안 한 걸로
    const unprep = m => { const o = JSON.parse(BASE.get(m.uid)); for (const k of Object.keys(m)) delete m[k]; Object.assign(m, o); };
    const fight = (B, tier) => runBattle(B, tier);
    const ok = team => team.filter(m => isLeg(m.id)).length <= 1 && team.filter(m => isMega(m.id)).length <= 1 && apartOk(team);
    const key = team => team.map(m => m.uid).sort().join(',');

    const costParts = (team, tier) => { let g = 0, l = 0, t = 0; for (const m of team) { const o = JSON.parse(BASE.get(m.uid)); for (let r = (o.rank || 0) + 1; r <= Math.min(5, tier); r++) g += r; if (!o.taste) t++; } return { g, l, t }; };
    const costOf = (team, tier) => { const c = costParts(team, tier); return c.g * 100 + c.l * 10 + c.t; };
    return async (BOSS, tier, rankMode, Q, fixed, say, tgt) => {
      rebuildBest();
      const useCost = rankMode === 'tier' && tgt != null;
      const NC = Math.max(30, Q * 4), NF = NC * 2;  // NC: 목표 넘었는지 확인하는 판수, NF: 마지막에 새로 돌리는 판수
      // 짧은 판수(6~16판)에서 운으로 목표를 넘은 팀을 통과로 치지 않게, NC판 이상 돌린 결과로만 '목표 넘음' 인정
      const okR = r => useCost && !r.cut && r.n >= NC && r.w / r.n >= tgt - 1e-9;
      // 목표 못 넘은 팀끼리는 '이긴 판 수'를 먼저 봄 (진행도만 보면 매번 95% 깎고 지는 팀이 40% 이기는 팀보다 높게 나옴)
      // 빨리 잡기: 90% 넘게 이기는 팀끼리는 '한 번 이기는 데 걸리는 시간'이 짧은 팀을 먼저
      const fast = !useCost && !isLeague(BOSS) && !!(ROOT.querySelector('#pcrfast') || {}).checked;
      const val = r => fast && r.t > 0 && r.w / r.n >= 0.9 ? 1.2 + 1 / (1 + r.t / 3e4) : r.w / r.n + 0.2 * r.sc;
      const better = (a, b) => { const A1 = okR(a), B1 = okR(b); if (A1 && B1) { const ca = costOf(a.team, tier), cb = costOf(b.team, tier); return ca < cb || (ca === cb && val(a) > val(b) + 1e-9); } if (A1 !== B1) return A1; return val(a) > val(b) + 1e-9; };
      const cmp = (a, b) => better(a, b) ? -1 : better(b, a) ? 1 : 0;
      let foes;
      if (isLeague(BOSS)) foes = leagueFoes(BOSS.slice(2)).map(id => ({ id, level: 100, boss: false }));
      else { let fid = BOSS; try { fid = LZ.eliteFoe(LZ.get(BOSS)) || BOSS; } catch (e) {} foes = [{ id: fid, level: 100, boss: true }]; }
      if (!foes.length) return { err: '상대 정보를 못 읽었어' };
      // 1) 후보: 상성·화력 점수(게임 자체 계산) 상위 + 게임 공략 추천 + 고정
      const scored = [];
      for (const { m } of best.values()) {
        if (window.__pcExcl && window.__pcExcl.has(m.uid) && !fixed.includes(m)) continue;  // 사용자가 뺀 포켓몬
        prep(m, tier, rankMode);
        let v = 0; for (const foe of foes) { try { v += A.Adventure.counterValue(m, foe) || 0; } catch (e) {} } v /= foes.length;
        unprep(m);
        let v0 = 0; if (useCost) { for (const foe of foes) { try { v0 += A.Adventure.counterValue(m, foe) || 0; } catch (e) {} } }  // 지금 키운 그대로의 점수 (투자 적은 팀 찾기용)
        scored.push({ m, v, v0 });
      }
      scored.sort((a, b) => b.v - a.v);
      let tipArr = isLeague(BOSS) ? [] : ((LZ.get(BOSS) || {}).tips || []); if (!tipArr.length && !isLeague(BOSS)) { try { tipArr = (LZ.eliteTips(BOSS) || []).map(x => typeof x === 'object' ? x.id : x); } catch (e) {} }
      const tips = new Set(tipArr.filter(x => typeof x === 'number'));
      const pool = [];
      const addP = m => { if (m && !pool.includes(m)) pool.push(m); };
      fixed.forEach(addP);
      scored.filter(x => isGuest(x.m)).forEach(x => addP(x.m));  // 빌린 포켓몬은 꼭 후보로
      scored.filter(x => tips.has(x.m.id)).forEach(x => addP(x.m));
      let supList = [];
      // 상태이상 요원: 상성 점수엔 안 잡히지만 실전에서 도움 되는 애들 (독·화상·마비·수면 50%↑ 기술, 그 보스한테 걸리는 것만)
      try {
        const ST = A.STATUS;
        if (ST && ST.effectOf) {
          const sup = [];
          for (const x of scored) {
            let ln = []; try { ln = G.learnOf({ id: x.m.id, level: 100 }) || []; } catch (e) {}
            let best = 0;
            for (const [lv, mk] of ln) {
              if (lv > 100) continue;
              const ef = ST.effectOf(mk); if (!ef || !['poison', 'burn', 'paralysis', 'sleep'].includes(ef.status) || ef.chance < 50) continue;
              if (!foes.some(f => { try { return ST.canGet({ id: f.id }, ef.status); } catch (e) { return true; } })) continue;
              best = Math.max(best, ef.chance);
            }
            if (best) sup.push(x);
          }
          sup.slice(0, isLeague(BOSS) ? 3 : 6).forEach(x => addP(x.m));
          supList = sup.slice(0, 6).map(x => x.m);
        }
      } catch (e) {}
      const PMAX = (isLeague(BOSS) ? 16 : 22) + (Q >= 16 ? 8 : 0);
      for (const x of scored) { if (pool.length >= PMAX) break; addP(x.m); }
      const cheap = useCost ? scored.slice().sort((x, y) => y.v0 - x.v0) : [];
      cheap.slice(0, 10).forEach(x => addP(x.m));  // 이미 키워 둔 애들도 꼭 후보로
      if (useCost) cheap.filter(x => isMega(x.m.id)).slice(0, 2).forEach(x => addP(x.m));
      const outBox = pool.filter(m => !S.mons.includes(m));
      outBox.forEach(m => S.mons.push(m));
      const origTeam = S.team;
      const cache = new Map();
      let evals = 0;
      const evalTeam = async (team, n, ordered, beat) => {
        const k = (ordered ? team.map(m => m.uid).join(',') + '|o' : key(team)) + '|' + n;
        if (cache.has(k)) return cache.get(k);
        let cut = false;
        team.forEach(m => prep(m, tier, rankMode));
        S.team = team.map(m => m.uid);
        let sc = 0, w = 0, ms = 0;
        let done = 0;
        for (let b = 0; b < n; b++) {
          G.healTeam(); team.forEach(m => prep(m, tier, rankMode)); const r = fight(BOSS, tier); if (r === null) { sc = -1; break; } sc += r; if (r === 1) w++; ms += window.__pcMs || 0; done++;  // 진 판에 쓴 시간도 셈
          // 남은 판을 다 이겨도 지금 최고를 못 넘으면 그만 (가지치기)
          if (beat != null && (fast && (w + (n - done)) / n >= 0.9 ? 0 : (w + (n - done)) / n + 0.2 * (sc + (n - done)) / n <= beat)) { cut = true; break; }
        }
        team.forEach(unprep);
        const res = cut ? { team: team.slice(), sc: (sc + (n - done)) / n - 1e-6, w: Math.round(w * n / Math.max(1, done)), n, cut: true } : { team: team.slice(), sc: sc / n, w, n, t: w ? ms / w : 0 };
        cache.set(k, res);
        evals++;
        if (evals % 2 === 0) await new Promise(r => setTimeout(r, 0));
        return res;
      };
      try {
        // 2) 시작 팀: 고정 + 점수 순 (전설·메가 1마리 규칙)
        const deep = Q >= 16;   // 꼼꼼히: 두 군데서 출발 + 좋아 보이면 판수 늘려 재확인 + 최종 후보 5개
        const startFrom = seeds => { const t0 = fixed.slice(0, 6); for (const m of seeds) { if (t0.length >= 6) break; if (!pool.includes(m) || t0.includes(m)) continue; if (ok([...t0, m])) t0.push(m); } for (const x of scored) { if (t0.length >= 6) break; if (!pool.includes(x.m) || t0.includes(x.m)) continue; if (ok([...t0, x.m])) t0.push(x.m); } return t0; };
        const climb = async start => {
          let team = start;
          let cur = await evalTeam(team, Q);
          if (cur.sc < 0) return null;
          if (useCost && cur.w / cur.n >= tgt - 1e-9) cur = await evalTeam(team, NC);
          // 3) 한 칸씩 바꿔보기
          for (let pass = 0; pass < (isLeague(BOSS) ? 2 : deep ? 4 : 3); pass++) {
            let improved = false;
            for (let i = 0; i < team.length; i++) {
              if (fixed.includes(team[i])) continue;
              for (const c of pool) {
                if (window.__pcStop) break;
                if (team.includes(c)) continue;
                const t2 = team.slice(); t2[i] = c;
                if (!ok(t2)) continue;
                const okC = okR(cur);
                if (okC && costOf(t2, tier) > costOf(team, tier)) continue;  // 이미 목표 넘었으면 더 싸거나 같은 값에 더 센 팀만
                let r = await evalTeam(t2, Q, false, okC ? tgt : val(cur));
                if (useCost && !r.cut && r.w / r.n >= tgt - 1e-9) r = await evalTeam(t2, NC);  // 목표 넘은 것 같으면 더 돌려서 진짜인지 확인
                if (!r.cut && better(r, cur)) {
                  // 운으로 튄 건지 판수를 두 배로 늘려 두 팀 다시 비교 (꼼꼼히·보통)
                  if (Q >= 10 && !okR(r) && r.n < NC) { const r2 = await evalTeam(t2, Q * 2), c2 = await evalTeam(team, Q * 2); if (!better(r2, c2)) continue; r = { ...r }; }
                  team = t2; cur = r; improved = true;
                }
                say(okR(cur) ? `🔍 조합 ${evals}개 확인… 목표 넘는 팀 중 최소 투자 찾는 중 (지금 ${Math.round(cur.w / cur.n * 100)}%)` : `🔍 조합 ${evals}개 확인… 지금 최고 ${Math.round(cur.w / cur.n * 100)}%`);
              }
            }
            if (!improved || window.__pcStop) break;
          }
          return cur;
        };
        const c1 = await climb(startFrom([]));
        if (!c1) return { err: '전투 시작 실패' };
        if (useCost && !window.__pcStop) { say('🔍 이미 키워 둔 포켓몬 위주로 한 번 더 찾는 중…'); const st0 = startFrom(cheap.map(x => x.m)), r0 = await evalTeam(st0, Q); if (r0.w > 0 || r0.sc > 0.7) await climb(st0); }  // 근처도 못 가는 팀이면 건너뜀
        if (deep && !window.__pcStop && supList.length) { say('🔍 상태이상 요원을 넣고 한 번 더 찾는 중…'); await climb(startFrom(supList.slice(0, 2))); }
        // 전설·메가는 한 마리씩만이라 한 칸씩 바꾸기로는 잘 안 넘어감 → 지금 최고 팀에서 전설·메가를 상위 4마리씩 짝지어 바꿔 보고, 제일 나은 데서 다시 출발
        if (deep && !window.__pcStop) {
          const bestR = [...cache.values()].filter(r => !r.cut).sort(cmp)[0];
          if (bestR) {
            const T = bestR.team, li = T.findIndex(m => isLeg(m.id)), mi = T.findIndex(m => isMega(m.id));
            const inPool = f => scored.map(x => x.m).filter(m => pool.includes(m) && f(m.id)).slice(0, 4);
            const Ls = li >= 0 && !fixed.includes(T[li]) ? inPool(isLeg) : [null], Ms = mi >= 0 && !fixed.includes(T[mi]) ? inPool(isMega) : [null];
            let seed = null, seedR = null, k2 = 0;
            for (const L of Ls) for (const M of Ms) {
              if (window.__pcStop) break;
              const t2 = T.slice(); if (L) t2[li] = L; if (M) t2[mi] = M;
              if (key(t2) === key(T) || !ok(t2)) continue;
              say(`🔍 전설·메가 바꿔보는 중… (${++k2})`);
              const r = await evalTeam(t2, Q);
              if (!seedR || better(r, seedR)) { seed = t2; seedR = r; }
            }
            if (seed) await climb(seed);
          }
        }
        // 4) 상위 후보를 더 많이 돌려서 확정 (짧은 판수에선 운으로 튄 팀이 섞이니, 2배 판수 결과가 있으면 그걸로 줄 세움)
        const byKey = new Map();
        for (const r of cache.values()) { if (r.cut) continue; const k = key(r.team); const o = byKey.get(k); if (!o || r.n > o.n) byKey.set(k, r); }
        const tops = [...byKey.values()].sort(cmp);
        const uniq = tops.slice(0, deep ? 5 : 3);
        const finals = [];
        for (const r of uniq) { if (window.__pcStop) { finals.push(r); continue; } say(`✔ 최종 확인 중 (${finals.length + 1}/${uniq.length})…`); finals.push(await evalTeam(r.team, NF)); }
        // 최종 순서: 목표 넘은 팀(투자 적은 순) → 그다음은 승률 높은 순 (진행도는 동점일 때만)
        finals.sort((a, b) => { const A1 = okR(a), B1 = okR(b); if (A1 !== B1) return A1 ? -1 : 1; if (A1 && B1) return cmp(a, b); if (fast) return val(b) - val(a); const d = b.w / b.n - a.w / a.n; return Math.abs(d) > 1e-9 ? d : b.sc - a.sc; });
        // 빨리 잡기: 약한 애의 차례가 오히려 시간을 잡아먹을 수 있어서, 한 마리씩 빼 보고 3% 넘게 빨라지면 그 팀으로 (보스 체력은 인원이랑 상관없음)
        if (fast && finals[0] && finals[0].t > 0) {
          const f0 = finals[0]; let cur = f0;
          for (let go = true; go && cur.team.length > 4 && !window.__pcStop;) {
            go = false; let b = null;
            for (const m of cur.team) { if (fixed.includes(m)) continue; say(`⏱ ${cur.team.length - 1}마리로 줄여 보는 중…`); const r = await evalTeam(cur.team.filter(x => x !== m), NF, false, 1.2); if (!r.cut && r.w / r.n >= 0.95 && r.t > 0 && r.t < cur.t * 0.97 && (!b || r.t < b.t)) b = r; }
            if (b) { cur = b; go = true; }
          }
          if (cur !== f0) finals.unshift(cur);
        }
        // (출전 순서는 게임이 알아서 정해서 결과에 영향 없음: 레이드는 6마리가 한꺼번에 나오고, 리그는 게임이 상대에 맞춰 내보냄)
        // 6) 최소 투자: 비싼 투자부터 하나씩 빼보고, 승률이 목표 이상이면 안 해도 되는 걸로
        const minInvOf = async res0 => {
          const team = res0.team, full = res0.w / res0.n;
          const target = useCost && full >= tgt - 0.05 ? Math.min(tgt, full) : (full >= 0.9 ? 0.9 : Math.max(0, full - 0.05));
          const ups = [];
          team.forEach(m => {
            const o = JSON.parse(BASE.get(m.uid));
            if ((o.rank || 0) < Math.min(5, tier)) { let g = 0; for (let r = (o.rank || 0) + 1; r <= Math.min(5, tier); r++) g += r; ups.push({ m, o, k: 'rank', w: 100 + g, g }); }
            if (!o.taste) ups.push({ m, o, k: 'taste', w: 1 });
          });
          ups.sort((a, b) => b.w - a.w);
          const N2 = Math.max(20, Q * 3);
          const tryRate = async (n, early) => {
            MINOV = new Map(); for (const u of ups) if (u.off) { const x = MINOV.get(u.m.uid) || {}; x[u.k] = false; MINOV.set(u.m.uid, x); }
            S.team = team.map(m => m.uid); let w = 0, d = 0;
            for (let b = 0; b < n; b++) {
              G.healTeam(); team.forEach(m => prep(m, tier, rankMode)); const r = fight(BOSS, tier); d++; if (r === 1) w++;
              if (early && (d - w) > n * (1 - target) + 1e-9) break;
              if (b % 3 === 2) await new Promise(r2 => setTimeout(r2, 0));
            }
            team.forEach(unprep); MINOV = null; return w / n;
          };
          for (let i = 0; i < ups.length; i++) {
            if (window.__pcStop) break;
            ups[i].off = true;
            say(`💰 최소 투자 찾는 중… (${i + 1}/${ups.length})`);
            if (await tryRate(N2, true) < target) ups[i].off = false;
          }
          let rate = await tryRate(NF, false);
          // 새로 돌려보니 목표에 못 미치면, 마지막에 뺀 투자부터 다시 넣음 (운 좋게 통과한 것 되돌리기)
          for (let k = ups.length - 1; k >= 0 && rate < target - 0.03 && !window.__pcStop; k--) { if (!ups[k].off) continue; ups[k].off = false; say('💰 최소 투자 다시 확인 중…'); rate = await tryRate(NF, false); }
          if (!ups.some(u => u.off)) rate = full;
          const need = ups.filter(u => !u.off);
          const cost = need.reduce((a, u) => a + (u.k === 'rank' ? u.g * 100 : u.k === 'level' ? 10 : 1), 0);
          return { ups, rate, full, target, cost };
        };
        if (rankMode === 'tier' && !window.__pcStop) {
          for (const f of finals) { if (window.__pcStop) break; if (useCost && f !== finals[0] && f.w / f.n < tgt - 0.05) continue; f.minInv = await minInvOf(f); }  // 목표 못 넘은 후보는 최소 투자 계산 생략
          const mc = f => !f.minInv ? 1e12 : f.minInv.rate >= f.minInv.target - 0.07 ? f.minInv.cost : 1e9 + f.minInv.cost;
          const ok2 = f => !!f.minInv && f.minInv.rate >= f.minInv.target - 0.07;
          finals.sort((a, b) => { const A1 = ok2(a), B1 = ok2(b); if (A1 !== B1) return A1 ? -1 : 1; if (A1 && B1) return (mc(a) - mc(b)) || (b.sc - a.sc); const d = b.w / b.n - a.w / a.n; return Math.abs(d) > 1e-9 ? d : b.sc - a.sc; });
        }
        // 그 밖에 짧게 확인한 조합 중 승률 높은 것 (최종 확인은 안 함)
        const fk = new Set(finals.map(r => key(r.team)));
        const extras = []; const seen2 = new Set();
        for (const r of [...cache.values()].filter(r => !r.cut && r.n === Q).sort((a, b) => (b.w / b.n - a.w / a.n) || (b.sc - a.sc))) { const k2 = key(r.team); if (fk.has(k2) || seen2.has(k2)) continue; seen2.add(k2); extras.push(r); if (extras.length >= 5) break; }
        return { finals, evals, extras };
      } finally {
        S.team = origTeam; st.zone = null; st.battle = null;
        pool.forEach(unprep);
        outBox.forEach(m => { const j = S.mons.indexOf(m); if (j >= 0) S.mons.splice(j, 1); });
      }
    };
  })();
  const recUI = () => {
    const q = s => ROOT.querySelector(s), qa = s => [...ROOT.querySelectorAll(s)];
    let recBusy = false;
    const HELP = { tier: '앞으로 키울 걸 가정: 랭크를 단계까지 올리고 Lv100, 포켓블록 안 먹인 포켓몬은 최대(+20%)로 먹였다고 치고 계산해 · 목표 승률만 넘으면 투자(주얼→포켓블록)가 제일 적은 팀을 골라', cur: '지금 상태 그대로: 지금 랭크·포켓블록 그대로 계산해 · 레벨은 항상 100으로 쳐' };
    q('#pcrmode').onchange = () => { const h = q('#pcrmodehelp'); if (h) h.textContent = HELP[q('#pcrmode').value]; };
    q('#pcrec').onclick = async () => {
      if (recBusy) return;
      const BOSS = parseBoss(q('.pcboss,#boss').value), tier = +q('.pctier,#tier').value;
      const rankMode = q('#pcrmode').value, Q = +q('#pcrq').value;
      const fixed = qa('.pcm').map((inp, i) => qa('.pcpin')[i].checked ? byLabel.get(inp.value.trim()) : null).filter(Boolean);
      recBusy = true; q('#pcrec').disabled = true; window.__pcStop = false;
      const out = q('#pcrecout'); out.innerHTML = '';
      const say = t => { q('#pcrecmsg').textContent = t; };
      say('⏳ 후보 고르는 중…');
      if (!isLeague(BOSS)) { try { history.replaceState(null, '', location.pathname + '?megaraid=' + BOSS); } catch (e) {} }
      if (typeof BOSS_NOW !== 'undefined') BOSS_NOW = BOSS;
      let res;
      try { res = await REC(BOSS, tier, rankMode, Q, fixed, say, rankMode === 'tier' ? +((q('#pcrtgt') || {}).value || 0.1) : null); } catch (e) { res = { err: String(e).slice(0, 80) }; }
      recBusy = false; q('#pcrec').disabled = false;
      if (res.err) { say('❌ ' + res.err); return; }
      say(window.__pcStop ? `⏹ 중지함 — 지금까지 ${res.evals}개 중 최고 결과` : `✅ 조합 ${res.evals}개 확인 완료`);
      const lowLv = team => { const l = team.map(m => JSON.parse(BASE.get(m.uid))).filter(o => o.level < 100); return l.length ? `<div style="font-size:12px;color:#6b7280;margin-top:3px">📈 Lv100으로 계산했어 — 아직 덜 큰 애: ${l.map(o => `${nm(o.id)}${o.shiny ? '★' : ''} Lv${o.level}`).join(', ')}</div>` : ''; };
      const miHtml = mi => {
        const need = mi.ups.filter(u => !u.off), skip = mi.ups.filter(u => u.off);
        const lab = u => `${nm(u.o.id)}${u.o.shiny ? '★' : ''} ${u.k === 'rank' ? `R${u.o.rank || 0}→R${Math.min(5, tier)}` : u.k === 'level' ? `Lv${u.o.level}→100` : '포켓블록'}`;
        const gems = need.filter(u => u.k === 'rank').reduce((a, u) => a + u.g, 0), lv = need.filter(u => u.k === 'level').length, tt = need.filter(u => u.k === 'taste').length;
        return `<div style="margin-top:4px;padding:5px 8px;background:#fffbea;border:1px solid #f3e3a1;border-radius:8px;font-size:12px">
          💰 <b>최소 투자: ${need.length ? [gems ? `주얼 ${gems}개` : '', lv ? `레벨업 ${lv}마리` : '', tt ? `포켓블록 ${tt}마리` : ''].filter(Boolean).join(' · ') : '투자 없이 지금 그대로'}</b> → 승률 <b>${Math.round(mi.rate * 100)}%</b> <span style="color:#666">${mi.ups.some(u => u.off) ? (mi.full > mi.rate + 0.03 ? `(다 키우면 ${Math.round(mi.full * 100)}%)` : '(다 키워도 비슷해)') : '(전부 키운 상태)'}</span>
          ${need.length ? `<br>할 것: ${need.map(lab).join(', ')}` : ''}${skip.length ? `<br><span style="color:#16a34a">안 해도 됨: ${skip.map(lab).join(', ')}</span>` : ''}</div>`;
      };
      out.innerHTML = res.finals.map((r, i) => {
        const names = r.team.map((m, k) => { const o = JSON.parse(BASE.get(m.uid)); return `${nm(o.id)}${o.shiny ? '★' : ''}<span class="pcex" data-u="${m.uid}" title="이 포켓몬 빼고 다시 찾기" style="cursor:pointer;color:#c00;font-size:11px;padding:0 3px">✕</span>`; }).join(' · ');
        const pct = Math.round(r.w / r.n * 100);
        return `<div style="border-top:1px solid #ddd;padding:6px 0"><b style="font-size:16px;color:${pct >= 80 ? '#16a34a' : pct >= 40 ? '#d97706' : '#dc2626'}">${pct}%</b> <span style="color:#666;font-size:12px">(${r.w}/${r.n}${r.t > 0 ? ` · 한 번 이기는 데 약 ${(r.t / 1000).toFixed(0)}초` : ''})</span> <button data-i="${i}" class="pcuse">이 팀 넣기</button>${r.ordered ? ` <span style="font-size:11px;color:#4a6cf7">${r.moved ? '🔀 출전 순서 바꿈' : '🔀 순서 확인: 이 순서가 최선'}</span>` : ''}<br><span style="font-size:13px">${names}</span>${r.minInv ? miHtml(r.minInv) : ''}${lowLv(r.team)}</div>`;
      }).join('');
      window.__pcExcl = window.__pcExcl || new Set();
      const exLine = () => { const ids = [...window.__pcExcl]; return ids.length ? `<div style="font-size:12px;margin-top:4px">🚫 뺀 포켓몬: ${ids.map(u => { const o = JSON.parse(BASE.get(u) || '{}'); return `${nm(o.id)}${o.shiny ? '★' : ''}`; }).join(', ')} <button class="pcexclr" style="font-size:11px">다시 넣기</button></div>` : `<div style="font-size:11px;color:#888;margin-top:4px">이름 옆 ✕를 누르면 그 포켓몬을 빼고 다시 찾아 (다른 조합 보기)</div>`; };
      if (res.extras && res.extras.length) out.insertAdjacentHTML('beforeend', `<div style="margin-top:6px;font-size:12px;color:#444"><b>그 밖에 짧게 돌려본 조합</b> <span style="color:#888">(각 ${res.extras[0].n}판이라 오차 큼 · 투자 가정 같음)</span>${res.extras.map(r => `<div>${Math.round(r.w / r.n * 100)}% · ${r.team.map(m => { const o = JSON.parse(BASE.get(m.uid)); return nm(o.id) + (o.shiny ? '★' : ''); }).join(' · ')}</div>`).join('')}</div>`);
      out.insertAdjacentHTML('beforeend', exLine());
      out.querySelectorAll('.pcex').forEach(x => x.onclick = () => { window.__pcExcl.add(x.dataset.u); q('#pcrec').click(); });
      const clr = out.querySelector('.pcexclr'); if (clr) clr.onclick = () => { window.__pcExcl.clear(); clr.parentElement.remove(); };
      qa('.pcuse').forEach(b => b.onclick = () => {
        const r = res.finals[+b.dataset.i];
        const ins = qa('.pcm'), rs = qa('.pcr'), ts = qa('.pct'), ps = qa('.pcpin');
        ins.forEach((inp, i) => {
          const m = r.team[i];
          inp.value = m ? label(m) : '';
          ps[i].checked = false;
          if (!m) return;
          const o = JSON.parse(BASE.get(m.uid));
          const need = k => !r.minInv || r.minInv.ups.some(u => u.m === m && u.k === k && !u.off);
          rs[i].value = rankMode === 'tier' && (o.rank || 0) < Math.min(5, tier) && need('rank') ? String(Math.min(5, tier)) : '';
          ts[i].value = '';
          if (rankMode === 'tier' && !o.taste && need('taste')) { const s = G.statsOf(o); ts[i].value = s.atk >= s.spa ? 'phys' : 'spec'; }
        });
        const lvc = q('.pclv'); if (lvc) lvc.checked = true;
      });
    };
  };
  recUI();
  if (MOBILE) { try { $('.pcn').value = '30'; ROOT.querySelector('#pcrq').value = '6'; } catch (e) {} }
  const DLID = 'pcdl';
  // ===== 🤝 친구한테 빌린 포켓몬 가정 (v0.6.30) — 팀당 1마리, 전설 불가. 직접 입력용. 실제 친구 목록은 loadFriends =====
  (() => {
    const rowsG = [...ROOT.querySelectorAll('.pcm')]; const last = rowsG[rowsG.length - 1]; if (!last) return;
    const isLegG = id => { const d = G.DEX[id] || {}; return !!(d.legendary || d.mythical) || G.tierIndex(id) >= 3; };
    const byName = new Map(); for (const [id, d] of Object.entries(G.DEX)) if (d && d.name && d.stats && !isLegG(+id) && !byName.has(d.name)) byName.set(d.name, +id);
    const w = document.createElement('div'); w.id = 'pcguest';
    w.style.cssText = 'margin:6px 0;padding:6px 8px;background:#fdf4ff;border:1px solid #f0abfc;border-radius:8px;font-size:12px';
    w.innerHTML = `<b>🤝 친구한테 빌린 포켓몬</b> <span style="color:#666">추가하면 팀 칸 목록·자동 추천·지하 추천에 같이 나와 (팀당 1마리, 전설은 못 빌려)</span>
      <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;align-items:center"><input id="pggname" list="pggdl" placeholder="이름 (예: 로파파)" style="flex:1 1 130px;min-width:0;font-size:13px"><label><input type="checkbox" id="pggsh" checked>이로치</label>
      <select id="pggr" style="font-size:12px">${[5, 4, 3, 2, 1, 0].map(r => `<option value="${r}">R${r}</option>`).join('')}</select>
      <select id="pggt" style="font-size:12px"><option value="auto">블록 +20% (자동)</option><option value="phys">물리 +20%</option><option value="spec">특수 +20%</option><option value="none">블록 없음</option></select>
      <button id="pggadd">추가</button></div><datalist id="pggdl">${[...byName.keys()].map(n => `<option value="${n}">`).join('')}</datalist><div id="pgglist" style="margin-top:3px"></div>`;
    last.parentElement.after(w);
    const q = s => w.querySelector(s); let seq = 0;
    const draw = m => { q('#pgglist').innerHTML = (m ? `<span style="color:#b45309">${m}</span> ` : '') + GUESTS.map(g => `<span style="white-space:nowrap;margin-right:8px">${label(g)} <span data-u="${g.uid}" class="pggx" style="cursor:pointer;color:#c00">✕</span></span>`).join('');
      w.querySelectorAll('.pggx').forEach(x => x.onclick = () => { const i = GUESTS.findIndex(g => g.uid === x.dataset.u); if (i < 0) return; const g = GUESTS[i], lb = label(g); GUESTS.splice(i, 1); byLabel.delete(lb); BASE.delete(g.uid); ROOT.querySelectorAll('input[list]').forEach(inp => { if (inp.value.trim() === lb) inp.value = ''; }); guestSync(); draw(); }); };
    q('#pggadd').onclick = () => {
      const id = byName.get(q('#pggname').value.trim()); if (!id) { draw('❌ 목록에서 이름을 골라줘 (전설은 못 빌려)'); return; }
      const g = { uid: 'pcguest-' + (++seq) + '-g' + String(seq).padStart(3, '0'), id, level: 100, xp: 0, shiny: q('#pggsh').checked, rank: +q('#pggr').value, reg: 'kanto', caughtAt: 1 };
      const same = own.find(m => m.id === id); if (same && same.reg) g.reg = same.reg;
      const t = q('#pggt').value; if (t !== 'none') { let k = t; if (t === 'auto') { const s = G.statsOf(g); k = s.atk >= s.spa ? 'phys' : 'spec'; } g.taste = JSON.parse(JSON.stringify(TASTE[k])); }
      GUESTS.push(g); guestSync(); q('#pggname').value = ''; draw();
    };
  })();
  // ===== 지하 탐사 =====
  (() => {
    const U = A.Underground, C = A.CONFIG.UNDERGROUND || {};
    if (!U || !U.simulate) return;
    const THEMES = C.THEMES || [];
    const TK = { flooded: '침수', volcanic: '화산', crystal: '수정', dark: '어둠', ancient: '고대', galleries: '갱도', lush: '수풀', industrial: '공업', frozen: '빙결', ossuary: '유골', hideout: '아지트', meteor: '운석' };
    window.__ugRecs = () => { try { return JSON.parse(localStorage.getItem('pcsim-ugbest') || '{}') || {}; } catch (e) { return {}; } };
    window.__ugLogRecs = sv => {
      const R = window.__ugRecs(); let ch = false;
      for (const [key, v] of Object.entries(((sv && sv.under) || {}).log || {})) for (const t of (v && v.t) || []) {
        if (!(t[0] > ((R[key] || {}).floors || 0)) || !(t[3] || []).length) continue;
        R[key] = { floors: t[0], uids: t[3].map(x => x[0]), names: t[3].map(x => { const o = (sv.mons || []).find(m => m.uid === x[0]); return nm(x[1]) + (x[2] ? '★' : '') + ' R' + (o ? o.rank || 0 : 5); }), from: t[1] || 1, at: t[2] || Date.now(), lent: {} }; ch = true;
      }
      if (ch && window.__pcSetOwn) { window.__pcSetOwn('pcsim-ugbest', JSON.stringify(R)); if (window.__ugDrawRecs) window.__ugDrawRecs(); }
    };
    window.__ugNote = slots => {
      const R = window.__ugRecs(); let ch = false;
      for (const x of slots || []) {
        const r = x && x.res; if (!r || !r.floors) continue;
        const key = (x.theme && (x.theme.key || x.theme)) || x.key; if (!key) continue;
        const uids = (x.team || (x.mons || []).map(m => m && m.uid)).filter(Boolean); if (!uids.length) continue;
        const names = (x.mons || []).map(m => m && m.id ? nm(m.id) + (m.shiny ? '★' : '') + ' R' + (m.rank || 0) : '?');
        // 빌린 포켓몬은 내 박스에 없으니 능력치를 기록에 같이 남겨 둠
        const lent = {}; for (const m of x.mons || []) if (m && m.uid && (m.lent || /^f:/.test(m.uid))) lent[m.uid] = { id: m.id, level: m.level, rank: m.rank || 0, shiny: !!m.shiny, sb: m.sb, taste: m.taste, name: (m.lent && m.lent.name) || '' };
        if (!R[key] || r.floors > R[key].floors) { R[key] = { floors: r.floors, uids, names, from: x.from || 1, at: x.start || Date.now(), lent }; ch = true; }
        else if (r.floors === R[key].floors && !R[key].lent && Object.keys(lent).length && uids.every(u => R[key].uids.includes(u))) { R[key].lent = lent; ch = true; }
      }
      if (ch && window.__pcSetOwn) { window.__pcSetOwn('pcsim-ugbest', JSON.stringify(R)); if (window.__ugDrawRecs) window.__ugDrawRecs(); }
    };
    // 기록 속 포켓몬 찾기: 내 박스 → 지금 친구가 빌려주는 목록 → 기록에 남긴 능력치 → 이름·랭크로 추정
    const recMon = (r, i) => {
      const u = r.uids[i], me = own.find(x => x.uid === u); if (me) return { m: me };
      if (!FRIENDS.length) { try { loadFriends(); } catch (e) {} }
      const f = FRIENDS.find(x => x.frKey === u || x.uid === u); if (f) return { m: f };
      if (!/^(f:|pcguest-)/.test(String(u))) return { m: null };
      let d = r.lent && r.lent[u], est = false;
      if (!d) { const t = /^(.*?)(★?) R(\d)$/.exec(r.names[i] || ''); const id = t && +Object.keys(G.DEX).find(k => nm(+k) === t[1]); if (!id) return { m: null }; d = { id, level: 100, rank: +t[3], shiny: !!t[2], sb: 10 }; est = true; }
      const g = { uid: 'pcguest-r:' + u, id: d.id, level: d.level || 100, xp: 0, shiny: !!d.shiny, rank: d.rank || 0, reg: 'kanto', caughtAt: 1, frName: d.name || '친구' };
      if (d.sb != null) g.sb = d.sb; if (d.taste) g.taste = d.taste;
      if (est) { const s = G.statsOf(g); g.taste = JSON.parse(JSON.stringify(TASTE[s.atk >= s.spa ? 'phys' : 'spec'])); }
      BASE.set(g.uid, JSON.stringify(g)); byLabel.set(label(g), g); return { m: g, est };
    };
    const TY = { normal: '노말', fire: '불꽃', water: '물', grass: '풀', electric: '전기', ice: '얼음', fighting: '격투', poison: '독', ground: '땅', flying: '비행', psychic: '에스퍼', bug: '벌레', rock: '바위', ghost: '고스트', dragon: '드래곤', dark: '악', steel: '강철', fairy: '페어리' };
    const q = s => ROOT.querySelector(s), qa = s => [...ROOT.querySelectorAll(s)];
    let starts = [1]; try { starts = U.starts() || [1]; } catch (e) {}
    const slotTh = []; for (let i = 0; i < 4; i++) { try { const t = U.theme(i); if (t) slotTh.push(t.key); } catch (e) {} }
    const thOpts = [
      ...slotTh.map((k, i) => [k, `${i + 1}번 칸 오늘 테마: ${TK[k] || k}`]),
      ...THEMES.map(t => [t.key, `${TK[t.key] || t.key} (${t.types.map(x => TY[x] || x).join('·')})`]),
    ];
    window.__ugRefreshTh = () => {  // 세이브 다시 읽으면 '오늘 테마'도 새로
      const sel = ROOT.querySelector('#ugth'); if (!sel) return;
      const cur = sel.selectedIndex, st2 = []; for (let i = 0; i < 4; i++) { try { const t = U.theme(i); if (t) st2.push(t.key); } catch (e) {} }
      const opts = [...st2.map((k, i) => [k, `${i + 1}번 칸 오늘 테마: ${TK[k] || k}`]), ...THEMES.map(t => [t.key, `${TK[t.key] || t.key} (${t.types.map(x => TY[x] || x).join('·')})`])];
      sel.innerHTML = opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join(''); sel.selectedIndex = Math.min(Math.max(0, cur), opts.length - 1);
    };
    const wrap = document.createElement('div');
    wrap.id = 'secUG'; wrap.style.cssText = 'margin-top:12px;padding:8px;background:#effaf1;border-radius:8px';
    wrap.innerHTML = `<b>지하 탐사 시뮬</b>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0">
        <select id="ugth">${thOpts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>
        <select id="ugst">${starts.map(s => `<option value="${s}"${s === 100 ? ' selected' : ''}>${s}층 시작</option>`).join('')}</select>
        <select id="ugn"><option value="3">3번</option><option value="5" selected>5번</option><option value="10">10번</option></select>
      </div>
      ${[0, 1, 2].map(i => `<div style="display:flex;gap:4px;margin:4px 0"><input class="ugm" list="${DLID}" placeholder="${i + 1}번" style="flex:1;font-size:14px;min-width:0"><label title="추천할 때 고정" style="font-size:12px"><input type="checkbox" class="ugpin">📌</label></div>`).join('')}
      <label style="font-size:12px"><input type="checkbox" id="ugskip" checked> 오늘 이미 지하 간 포켓몬·탐사 중·방금 4칸으로 짠 포켓몬은 추천에서 빼기</label>
      <div style="margin:6px 0"><button id="ugrun">시뮬 돌리기</button> <button id="ugrec">추천 찾기</button> <span id="ugmsg" style="font-size:12px"></span></div>
      <div id="ugout"></div>
      <div style="font-size:11px;color:#666">지금 랭크 그대로 · Lv100으로 계산 · 결과는 도달 층 평균(최저~최고)</div><i id="ugend"></i>`;
    (ROOT === document ? document.getElementById('stepSim') : ROOT).appendChild(wrap);
    const clone = m => { const o = JSON.parse(BASE.get(m.uid) || JSON.stringify(m)); if (window.__pc100 && o.level < 100) { o.level = 100; o.xp = 0; } return o; };
    const isMega = id => !!(G.DEX[id] || {}).mega;
    // 오늘 이미 보낸 포켓몬: 이 브라우저의 최신 세이브(시뮬 켠 뒤에 보낸 것까지) + 지금 탐사 중인 칸 + 방금 짠 4칸 계획
    const usedToday = () => {
      const out = {};
      try {
        let sv = S; try { const raw = localStorage.getItem('gachamon-save-v1'); if (raw) { const j = JSON.parse(raw); if (j && j.under) sv = j; } } catch (e) {}
        const u = sv.under || {}; const day = U.dayKey ? U.dayKey() : u.day;
        if (u.day === day) Object.assign(out, u.used || {});
        for (const sl of (u.slots || [])) for (const m of (sl && sl.mons) || []) if (m && m.uid) out[m.uid] = 1;
        const fl = sv.fl || {}; if (fl.day === day) for (const k of Object.keys(fl.used || {})) out[k] = 1;  // 동행·레이드 등에서 오늘 빌려 쓴 친구 포켓몬
      } catch (e) {}
      for (const uid of (window.__ugPlanned || [])) out[uid] = 1;
      return out;
    };
    // 🚫 아껴 둘 포켓몬: 이 브라우저에 따로 저장 (게임 세이브는 안 건드림)
    const EXKEY = 'pcsim-ugskip';
    let exMem = null; try { exMem = JSON.parse(localStorage.getItem(EXKEY) || '[]'); } catch (e) {} if (!Array.isArray(exMem)) exMem = [];
    const exList = () => exMem.slice();
    const exSave = a => { exMem = [...new Set(a)]; try { if (window.__pcSetOwn) window.__pcSetOwn(EXKEY, JSON.stringify(exMem)); } catch (e) {} };
    const exMap = () => Object.fromEntries([...exList(), ...(window.__ugSkip || [])].map(u => [u, 1]));
    // 같은 주사위 묶음(시드)으로 모든 조합을 비교 — 운 차이가 빠지고 팀 실력 차이만 남음 (게임 simulate의 4번째 인자 = 주사위 키)
    const UGSEED = i => 'pcsim|ug|' + i;
    const strong = m => { const o = clone(m), d = G.DEX[o.id] || {}; return (o.rank || 0) * 1000 + Object.values(d.stats || {}).reduce((x, y) => x + y, 0) + o.level; };
    const runMany = async (mons, key, start, n, off = 0) => {
      const th = U.themeOf(key), fl = [];
      for (let i = 0; i < n; i++) {
        if (window.__pcStop && fl.length) break;
        let r = null; try { r = await U.simulate(mons.map(clone), th, start, UGSEED(off + i)); } catch (e) {}
        fl.push(r && r.floors ? r.floors : 0);
        await new Promise(res => setTimeout(res, 0));
      }
      const avg = fl.reduce((a, b) => a + b, 0) / fl.length;
      return { avg, min: Math.min(...fl), max: Math.max(...fl), fl };
    };
    // 🏁 결선: 상위 후보들을 새 주사위로 점점 많이 돌려서(30판 → 남은 팀 100판) 운 좋은 팀이 뽑히는 걸 막음. 다 같은 주사위라 팀끼리 공평함
    const FINAL = [[30, 3], [100, 3]];
    const finalRound = async (list, key, start, tick, stages = FINAL) => {
      let L = list.map(v => ({ ...v, fl: [] }));
      const sc = v => v.fl.reduce((a, b) => a + b, 0) / (v.fl.length || 1) + (v.add || 0);
      for (const [n, keep] of stages) {
        for (let i = 0; i < L.length; i++) {
          if (window.__pcStop) return null;
          tick(n, i + 1, L.length);
          const v = L[i]; while (v.fl.length < n) { if (window.__pcStop) return null; const r = await runMany(v.t, key, start, Math.min(10, n - v.fl.length), 2000 + v.fl.length); v.fl.push(...r.fl); }
        }
        L.sort((a, b) => sc(b) - sc(a));
        L = L.filter((v, i) => i < keep || v.must);
      }
      return L.map(v => ({ ...v, avg: v.fl.reduce((a, b) => a + b, 0) / v.fl.length, min: Math.min(...v.fl), max: Math.max(...v.fl), n: v.fl.length })).sort((a, b) => sc(b) - sc(a));
    };
    const show = (mons, r, key, start) => {
      const div = document.createElement('div');
      div.style.cssText = 'border-top:1px solid #cde5d2;padding:6px 0';
      const names = mons.map(m => { const o = clone(m); return `${nm(o.id)}${o.shiny ? '★' : ''} R${o.rank || 0}`; }).join(' · ');
      div.innerHTML = `<b style="font-size:16px">${Math.round(r.avg)}층</b> <span style="color:#666;font-size:12px">(${r.min}~${r.max}) · ${TK[key] || key} · ${start}층 시작</span><br><span style="font-size:13px">${names}</span>`;
      return div;
    };
    let busy = false;
    q('#ugrun').onclick = async () => {
      if (busy) return;
      const ins = qa('.ugm').map(x => x.value.trim()).filter(Boolean);
      const mons = ins.map(v => byLabel.get(v));
      if (!mons.length || mons.some(m => !m)) { q('#ugmsg').textContent = '❌ 목록에서 골라줘'; return; }
      busy = true; window.__pcStop = false; q('#ugmsg').textContent = '⏳ 계산 중…';
      const key = q('#ugth').value, start = +q('#ugst').value, n = +q('#ugn').value;
      const r = await runMany(mons, key, start, n);
      q('#ugout').prepend(show(mons, r, key, start));
      q('#ugmsg').textContent = '✅ 완료'; busy = false;
    };
    q('#ugrec').onclick = async () => {
      if (busy) return;
      busy = true; window.__pcStop = false;
      const key = q('#ugth').value, start = +q('#ugst').value;
      const th = U.themeOf(key);
      const say = t => { q('#ugmsg').textContent = t; };
      say('⏳ 후보 고르는 중…');
      const fixed = qa('.ugm').map((x, i) => qa('.ugpin')[i].checked ? byLabel.get(x.value.trim()) : null).filter(Boolean);
      const skip = { ...(q('#ugskip').checked ? usedToday() : {}), ...exMap() };
      // 테마 타입 대표 포켓몬 상대로 게임 자체 화력 점수 계산
      const reps = [];
      for (const ty of th.types || []) {
        const c = Object.values(G.DEX).filter(d => d && d.types && d.types[0] === ty && !d.legendary && !d.mythical && !d.mega && d.stats)
          .sort((a, b) => Object.values(b.stats).reduce((x, y) => x + y, 0) - Object.values(a.stats).reduce((x, y) => x + y, 0)).slice(0, 2);
        reps.push(...c.map(d => d.id));
      }
      const best = new Map();
      for (const m of [...own, ...GUESTS]) {
        if (skip[m.uid]) continue;
        const o = clone(m), k = (o.rank || 0) * 1000 + (o.shiny ? 500 : 0) + o.level;
        const cur = best.get(o.id); if (!cur || k > cur.k) best.set(o.id, { m, k });
      }
      const scored = [];
      for (const { m } of best.values()) {
        let v = 0; for (const id of reps) { try { v += A.Adventure.counterValue(clone(m), { id, level: 100, boss: false }) || 0; } catch (e) {} }
        scored.push({ m, v });
      }
      scored.sort((a, b) => b.v - a.v);
      const pool = [...fixed]; GUESTS.forEach(g => { if (!pool.includes(g)) pool.push(g); });
      for (const x of scored) { if (pool.length >= 12 + fixed.length) break; if (!pool.includes(x.m)) pool.push(x.m); }
      { let k = 0; for (const x of scored.slice().sort((a, b) => strong(b.m) - strong(a.m))) { if (k >= 4) break; if (!pool.includes(x.m)) { pool.push(x.m); k++; } } }  // 상성 점수 밖의 단단한 고랭크도 후보로
      const ok = t => t.filter(m => isMega(m.id)).length <= 1 && apartOk(t);
      const cache = new Map(); let evals = 0;
      const key2 = t => t.map(m => m.uid).sort().join(',');
      const ev = async (t, n) => { const k = key2(t) + '|' + n; if (cache.has(k)) return cache.get(k); const r = await runMany(t, key, start, n); const res = { t: t.slice(), ...r, n }; cache.set(k, res); evals++; return res; };
      let team = fixed.slice(0, 3);
      for (const x of scored) { if (team.length >= 3) break; if (pool.includes(x.m) && !team.includes(x.m) && ok([...team, x.m])) team.push(x.m); }
      let cur = await ev(team, 3);
      { // 🏆 기록 팀이 있으면 그것도 돌려보고 더 나으면 거기서 출발
        const rec = window.__ugRecs()[key];
        const rm = rec && !fixed.length ? rec.uids.map(u => own.find(x => x.uid === u)).filter(m => m && !skip[m.uid]) : [];
        if (rm.length === 3 && ok(rm)) { rm.forEach(m => { if (!pool.includes(m)) pool.push(m); }); const rr = await ev(rm, 3); if (rr.avg > cur.avg) { team = rm; cur = rr; } }
      }
      for (let pass = 0; pass < 2; pass++) {
        let imp = false;
        for (let i = 0; i < team.length; i++) {
          if (fixed.includes(team[i])) continue;
          for (const c of pool) {
            if (window.__pcStop) break;
            if (team.includes(c)) continue;
            const t2 = team.slice(); t2[i] = c; if (!ok(t2)) continue;
            const r = await ev(t2, 3);
            if (r.avg > cur.avg) { team = t2; cur = r; imp = true; }
            say(`🔍 조합 ${evals}개 확인… 지금 최고 평균 ${Math.round(cur.avg)}층`);
          }
        }
        if (!imp || window.__pcStop) break;
      }
      const tops = [...cache.values()].filter(r => r.n === 3).sort((a, b) => b.avg - a.avg);
      const uniq = [], seen = new Set();
      for (const r of tops) { const k = key2(r.t); if (seen.has(k)) continue; seen.add(k); uniq.push(r); if (uniq.length >= 6) break; }
      if (!uniq.some(r => key2(r.t) === key2(cur.t))) uniq.push(cur);
      const finals = (await finalRound(uniq, key, start, (n, i, all) => say(`🏁 결선 ${n}판씩 확인 중 (${i}/${all})…`))) || uniq.slice(0, 3);
      const out = q('#ugout');
      finals.slice().reverse().forEach((r, ri) => {
        const d = show(r.t, r, key, start);
        const b = document.createElement('button'); b.textContent = '이 팀 넣기';
        b.onclick = () => { qa('.ugm').forEach((x, i) => { x.value = r.t[i] ? label(r.t[i]) : ''; qa('.ugpin')[i].checked = false; }); };
        d.appendChild(b); out.prepend(d);
      });
      say(window.__pcStop ? `⏹ 중지함 — 지금까지 ${evals}개 중 최고 결과` : `✅ 조합 ${evals}개 확인 완료 (추천 3개)`);
      busy = false;
    };
    // ===== 오늘 4칸 한 번에 짜기 + 시작층 추천 =====
    {
      const GW = [1, 3, 9, 27, 81];  // 원석 가치 (아래 등급 3개 = 위 등급 1개)
      const GN = ['일반', '고급', '레어', '전설', '슈프림'];
      // 도달층별 시작층 보상표: 아주 센 가상 팀(Lv150 전설 3마리)으로 시작층마다 36번씩(테마 12개 골고루) 400층까지 돌린 평균 (2026-12-31, 게임 v0.6.40: 나무열매 빠지고 원석·사탕 늘어난 뒤)
      // [돈(천원), 일반, 고급, 레어, 전설, 슈프림 원석 개수] — 시작층 S에서 출발해 N층에서 끝났을 때
      const UGT = {"1":{"50":[34,1.2,0.6,0.1,0,0],"75":[65,1.6,1,0.2,0,0],"100":[107,2,1.9,0.8,0.1,0],"125":[158,2.2,2.3,1.4,0.3,0],"150":[212,2.6,2.5,1.9,0.5,0],"175":[275,2.7,3.1,2.4,1,0],"200":[340,2.8,3.4,2.9,1.5,0.08],"225":[404,3.1,3.8,3.5,1.8,0.17],"250":[469,3.3,4.5,4,2.2,0.22],"275":[534,3.3,5.1,4.4,2.6,0.31],"300":[598,3.6,5.8,5.3,2.8,0.39],"325":[662,3.8,6.2,5.9,3.1,0.42],"350":[726,3.9,6.5,6.6,3.7,0.5],"375":[790,4.1,7.2,7.2,3.9,0.58],"400":[854,4.4,7.7,7.8,4.4,0.69]},"25":{"50":[23,0.8,0.4,0,0,0],"75":[55,1.3,0.9,0.1,0,0],"100":[97,1.5,1.4,0.6,0,0],"125":[149,1.7,1.9,1.2,0.1,0],"150":[202,2.1,2.6,1.8,0.6,0],"175":[267,2.3,3.1,2.1,0.9,0.06],"200":[330,2.5,3.5,2.5,1.2,0.08],"225":[394,2.7,4,3.3,1.5,0.11],"250":[457,2.9,4.6,4,2.1,0.11],"275":[521,3.1,5.2,4.6,2.6,0.17],"300":[587,3.3,5.8,5.2,2.9,0.31],"325":[651,3.4,6.3,5.7,3.1,0.33],"350":[716,3.7,6.7,6.2,3.3,0.42],"375":[779,3.8,7,6.9,3.8,0.5],"400":[845,4,7.6,7.4,4.2,0.64]},"50":{"75":[35,0.3,0.8,0.3,0,0],"100":[79,0.8,1.4,0.7,0.1,0],"125":[134,1,2,1.1,0.1,0],"150":[189,1.1,2.5,2,0.5,0],"175":[257,1.1,2.9,2.4,0.9,0],"200":[325,1.2,3.6,3.2,1.3,0.03],"225":[393,1.3,4.2,3.7,1.7,0.06],"250":[461,1.5,4.5,4.2,2.1,0.06],"275":[528,1.6,4.8,4.5,2.5,0.11],"300":[596,1.8,5.3,5.2,2.8,0.22],"325":[663,2,5.8,5.9,3.3,0.25],"350":[730,2.3,6.5,6.5,3.8,0.39],"375":[798,2.5,6.9,7.2,4.1,0.42],"400":[866,2.7,7.3,8,4.4,0.44]},"75":{"100":[47,0.4,1,0.4,0,0],"125":[106,0.6,1.4,0.8,0.1,0],"150":[165,0.8,2.2,1.3,0.3,0],"175":[236,0.9,2.8,1.8,0.7,0],"200":[306,1.1,3.5,2.4,1,0],"225":[376,1.3,4.1,3.2,1.4,0.11],"250":[447,1.5,4.6,3.7,1.8,0.17],"275":[518,1.7,5,4.3,2.3,0.28],"300":[588,1.8,5.7,5.5,2.6,0.47],"325":[658,2,6.3,6.1,2.9,0.53],"350":[730,2.1,6.8,6.5,3.4,0.67],"375":[800,2.2,7.3,6.9,4,0.72],"400":[871,2.5,7.8,7.6,4.5,0.83]},"100":{"125":[63,0.2,0.7,0.8,0.3,0],"150":[125,0.3,1.4,1.5,0.6,0],"175":[198,0.6,2,2.5,1.1,0],"200":[272,0.8,2.5,3.4,1.7,0.08],"225":[346,0.8,3.1,3.8,2.1,0.14],"250":[421,1.1,3.7,4.3,2.4,0.19],"275":[495,1.3,4.1,5,2.9,0.25],"300":[569,1.7,4.9,5.7,3.4,0.31],"325":[643,1.8,5.2,6.3,3.9,0.47],"350":[718,2.2,5.7,6.9,4.5,0.5],"375":[792,2.4,6.3,7.5,4.9,0.67],"400":[868,2.5,6.9,8.1,5.5,0.75]},"150":{"175":[87,0.2,0.7,0.8,0.1,0],"200":[171,0.4,1.4,1.6,0.7,0],"225":[254,0.5,1.8,2.4,1.3,0.03],"250":[338,0.7,2.4,3.1,1.9,0.08],"275":[421,0.9,2.9,3.8,2.5,0.19],"300":[505,1.2,3.7,4.5,3.1,0.25],"325":[587,1.4,4.2,5.2,3.6,0.31],"350":[671,1.6,5.2,5.9,4.1,0.44],"375":[755,1.7,5.7,6.6,4.7,0.5],"400":[839,1.8,6.5,7.6,5.3,0.53]}};
      const bucket = f => Math.max(100, Math.min(400, Math.round(f / 25) * 25));
      const recStart = f => (f >= 200 ? 100 : 1);
      const tabRow = (st0, f) => { const r = (UGT[st0] || {})[bucket(f)]; return r ? { money: r[0] * 1000, geo: r.slice(1) } : null; };
      const box = document.createElement('div');
      box.style.cssText = 'margin:8px 0;padding:6px;border:1px dashed #9fd3ab;border-radius:8px';
      box.innerHTML = `<b>🗺 지하 칸 한 번에 짜기</b> <span style="font-size:11px;color:#666">짤 칸만 체크해 (탐사 중인 칸은 자동으로 빠져) — 칸마다 겹치지 않게 3마리씩 고르고, 시작층까지 추천해</span>
        <div id="ug4slots" style="font-size:13px;margin:4px 0"></div>
        <div style="margin:4px 0"><select id="ug4goal" title="무엇을 많이 받게 짤지"><option value="sup" selected>지존 원석 먼저</option><option value="all">전체 보상</option></select> <select id="ug4q"><option value="8">빠르게</option><option value="11" selected>보통</option><option value="14">꼼꼼히</option></select> <select id="ug4n" title="시작층 추천 방법"><option value="0" selected>시작층: 평균표로 추천 (빠름)</option><option value="10">내 팀으로 시작층마다 10번</option><option value="20">내 팀으로 20번</option></select> <label style="font-size:12px;white-space:nowrap"><input type="checkbox" id="ug4fr" checked> 🤝 친구 포켓몬도 넣기</label> <label style="font-size:12px;white-space:nowrap"><input type="number" id="ug4min" value="310" min="0" max="1000" style="width:58px">층 못 넘으면 보류</label> <select id="ug4v" title="다 짠 팀을 새 주사위로 몇 번 돌려서 확인할지"><option value="8">확인 8번</option><option value="30" selected>확인 30번</option><option value="100">확인 100번 (정밀)</option></select> <button id="ug4run">체크한 칸 짜기</button> <button id="ug4res" title="12개 테마를 다 돌려 봐서 5분쯤 걸려. 이 탭을 보고 있어야 빨라">🎒 누구를 아껴 둘까</button> <button id="ug4tab">도달층별 시작층 표</button> <span id="ug4msg" style="font-size:12px"></span></div>
        <details id="ug4cond" style="font-size:12px;margin:4px 0"><summary>⚙️ 조건 · 🚫 아껴 둘 포켓몬 <span id="ug4exn"></span></summary>
          <div style="margin:4px 0"><label><input type="checkbox" id="ug4noleg"> 내 전설·환상 빼기</label> <label><input type="checkbox" id="ug4shiny"> 내 이로치만</label> <label>내 랭크 <select id="ug4minr"><option value="0">상관없음</option><option value="1">R1 이상</option><option value="3">R3 이상</option><option value="5">R5만</option></select></label></div>
          <div style="display:flex;gap:4px"><input id="ug4exin" list="${DLID}" placeholder="아껴 둘 포켓몬 고르기" style="flex:1;min-width:0;font-size:14px"><button id="ug4exadd">빼 두기</button></div>
          <div id="ug4exl" style="margin-top:4px"></div></details>
        <div id="ug4out"></div>`;
      q('#ugend').before(box);
      box.insertAdjacentHTML('beforebegin', `<details id="ugty" style="margin-top:8px;background:#f1f8f3;border-radius:12px;padding:8px 11px;margin-bottom:6px;font-size:12px"><summary style="font-size:13px;font-weight:700">⛏ 지하 테마별로 넣으면 좋은 타입</summary><table style="width:100%;border-collapse:collapse;margin-top:6px">${[['침수', '강철·얼음·비행', '에스퍼·고스트'], ['화산', '물·땅·풀', '불꽃·강철·독'], ['수정', '불꽃·비행·페어리', '독'], ['어둠', '강철·독·얼음', '풀·노말·고스트'], ['고대', '페어리·비행·얼음', '독·격투'], ['갱도', '얼음·바위', '풀·불꽃'], ['수풀', '불꽃·비행·강철', '고스트·땅·노말'], ['공업', '강철·땅·독', '페어리·물·벌레'], ['빙결', '얼음·물·전기', '악·고스트'], ['유골', '얼음·악·물', '고스트·에스퍼·비행'], ['아지트', '비행·불꽃·페어리', '고스트·풀·악'], ['운석', '페어리·비행·물', '독·강철']].map(([t, g, b]) => `<tr style="border-top:1px solid #dbe9df"><td style="padding:3px 6px 3px 0;font-weight:700">${t}</td><td style="color:#15803d">${g}</td><td style="color:#b91c1c">${b}</td></tr>`).join('')}</table><div style="color:#666;margin-top:5px;line-height:1.5">초록은 팀에 한 마리 있으면 더 깊이 가는 타입, 빨강은 덜 가는 타입이야. 센 포켓몬 30여 마리로 테마마다 400팀씩 돌려서, 포켓몬 자체가 센 건 빼고 타입 몫만 계산했어. 셋을 같은 타입으로 맞추지 말고 초록에서 서로 다른 타입을 섞는 게 좋아.</div></details>`);
      const drawEx = () => {
        const L = exList(); q('#ug4exn').textContent = L.length ? `(${L.length}마리 빼는 중)` : '';
        q('#ug4exl').innerHTML = L.length ? L.map(u => { const m = own.find(x => x.uid === u) || FRIENDS.find(x => x.uid === u); const t = m ? (o => nm(o.id) + (o.shiny ? '★' : '') + ' R' + (o.rank || 0) + (m.frName ? ' 🤝' : ''))(clone(m)) : (/^pcguest-/.test(u) ? '친구 포켓몬' : '지금 박스에 없는 포켓몬'); return `<button class="ug4exx" data-u="${String(u).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')}" style="font-size:11px;margin:1px">${t} ✕</button>`; }).join('') + ' <button id="ug4exclr" style="font-size:11px">전부 풀기</button>' : '<span style="color:#666">빼 둔 포켓몬이 없어. 결과에 나온 포켓몬 옆 🚫를 눌러도 돼</span>';
        qa('.ug4exx').forEach(b => b.onclick = () => { exSave(exList().filter(x => x !== b.dataset.u)); drawEx(); });
        const c = q('#ug4exclr'); if (c) c.onclick = () => { exSave([]); drawEx(); };
      };
      q('#ug4exadd').onclick = () => { const m = byLabel.get(q('#ug4exin').value.trim()); if (!m) { q('#ug4msg').textContent = '❌ 목록에서 골라줘'; return; } exSave([...exList(), m.uid]); q('#ug4exin').value = ''; q('#ug4msg').textContent = ''; drawEx(); };
      try { loadFriends(); } catch (e) {}
      drawEx();
      const repsOf = key => {
        const th = U.themeOf(key), reps = [];
        for (const ty of th.types || []) {
          const c = Object.values(G.DEX).filter(d => d && d.types && d.types[0] === ty && !d.legendary && !d.mythical && !d.mega && d.stats)
            .sort((a, b) => Object.values(b.stats).reduce((x, y) => x + y, 0) - Object.values(a.stats).reduce((x, y) => x + y, 0)).slice(0, 2);
          reps.push(...c.map(d => d.id));
        }
        return reps;
      };
      // 칸 상태: 이 브라우저 최신 세이브에서 칸마다 다음 테마·탐사 중 여부 읽기
      const freshSlots = () => {
        let sv = S; try { const raw = localStorage.getItem('gachamon-save-v1'); if (raw) { const j = JSON.parse(raw); if (j && j.under) sv = j; } } catch (e) {}
        const u = sv.under || {}, now = Date.now(), out = [];
        for (let i = 0; i < 4; i++) {
          let key = u.next && u.next[i]; if (!key) { try { key = U.theme(i).key; } catch (e) {} }
          const run = (u.slots || []).find((x, k) => x && ((x.bay ?? k) === i));
          out.push({ i, key, busy: !!run && (!run.end || run.end > now), done: !!run && run.end && run.end <= now, end: run && run.end });
        }
        return out;
      };
      const hhmm = t => { const d = new Date(t); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
      const drawSlots = () => {
        const fs = freshSlots();
        q('#ug4slots').innerHTML = fs.map(x => `<label style="margin-right:8px;white-space:nowrap"><input type="checkbox" class="ug4c" data-i="${x.i}" data-k="${x.key || ''}" ${x.busy || !x.key ? '' : 'checked'}> ${x.i + 1}번 ${TK[x.key] || x.key || '?'}${x.busy ? ` <span style="color:#b45309;font-size:11px">(탐사 중${x.end ? ' ~' + hhmm(x.end) : ''})</span>` : ''}${x.done ? ' <span style="color:#16a34a;font-size:11px">(끝남·보상 받기 전)</span>' : ''}</label>`).join('') + ` <button id="ug4re" style="font-size:11px">칸 상태 새로고침</button>`;
        q('#ug4re').onclick = drawSlots;
      };
      drawSlots();
      const drawPlanned = () => {
        let el = q('#ug4pl'); if (!el) { el = document.createElement('div'); el.id = 'ug4pl'; el.style.cssText = 'font-size:11px;color:#666;margin:2px 0'; q('#ug4slots').after(el); }
        const ids = window.__ugPlanned || [];
        el.innerHTML = ids.length ? `🚫 오늘 짠 팀이라 빼고 짜는 포켓몬 ${ids.length}마리: ${ids.map(u => { const m = own.find(x => x.uid === u) || FRIENDS.find(x => x.uid === u); if (!m) return ''; const o = clone(m); return nm(o.id) + (o.shiny ? '★' : '') + (m.frName ? '🤝' : ''); }).filter(Boolean).join(', ')} <button id="ug4plclr" style="font-size:11px">목록 비우기</button>` : '';
        const c = q('#ug4plclr'); if (c) c.onclick = () => { window.__ugPlanned = []; drawPlanned(); };
      };
      drawPlanned();
      // ===== 🔮 탐사 중인 칸 결과 미리 보기 (보낼 때 결과가 이미 정해져 세이브에 들어 있음) =====
      {
        const box2 = document.createElement('div');
        box2.style.cssText = 'margin:8px 0;padding:6px 8px;border:1px solid #c7d2fe;border-radius:8px;background:#eef2ff;font-size:13px';
        box2.innerHTML = `<b>🔮 탐사 중인 칸 결과</b> <button id="ugpvbtn" style="font-size:11px">새로 읽기</button><div id="ugpv" style="margin-top:4px"></div><div style="font-size:11px;color:#666">게임은 탐사를 보낼 때 몇 층까지 가는지·뭘 줍는지 미리 정해서 세이브에 넣어 둬. 그걸 읽어서 보여주는 거라 실제 결과랑 같아 (게임에서 저장된 뒤 기준)</div>`;
        const anc = q('#ug4slots').parentElement;
        anc.parentElement.insertBefore(box2, anc);
        const GN = ['일반', '고급', '레어', '전설', '슈프림'];
        const nmU = u => { const o = typeof u === 'object' && u ? u : (S.mons.find(x => x.uid === u) || own.find(x => x.uid === u) || {}); return o.id ? nm(o.id) + (o.shiny ? '★' : '') : '?'; };
        const drawPv = () => {
          let sv = S; try { const raw = localStorage.getItem('gachamon-save-v1'); if (raw) { let j = JSON.parse(raw); if (j && !j.mons && A.SaveWire && A.SaveWire.unpack) j = A.SaveWire.unpack(j); if (j && j.under) sv = j; } } catch (e) {}
          const sl = ((sv.under || {}).slots || []).map((x, k) => x && { ...x, bay: x.bay ?? k }).filter(Boolean);
          const now = Date.now();
          try { window.__ugNote(sl); } catch (e) {}
          try { window.__ugLogRecs(sv); } catch (e) {}
          if (!sl.length) { q('#ugpv').innerHTML = '<span style="color:#666">지금 탐사 중인 칸이 없어</span>'; return; }
          const KO = { 'rare-candy': '이상한사탕', 'exp-candy-big': '큰경험치사탕', 'exp-candy-xl': '경험치사탕XL', 'exp-candy-m': '경험치사탕M', 'exp-candy-s': '경험치사탕S', shards: '조각', fossil: '화석', plate: '플레이트' };
          q('#ugpv').innerHTML = sl.sort((a, b) => a.bay - b.bay).map(x => {
            const key = (x.theme && (x.theme.key || x.theme)) || x.key || '';
            const team = (x.mons || x.team || []).map(nmU).join(' · ');
            const r = x.res;
            if (!r) return `<div style="margin:4px 0"><b>${x.bay + 1}번 ${TK[key] || key}</b> · ${team}<br><span style="color:#b45309">결과 정보가 세이브에 없어</span></div>`;
            let cur = null; try { cur = U.progress(x, now); } catch (e) {}
            const from = x.from || x.startFloor || 1;
            const geo = [0, 0, 0, 0, 0], items = {}; let money = 0;
            for (const fl of r.loot || []) for (const it of fl || []) {
              if (it.k === 'money') money += it.n || 0;
              else if (it.k === 'geode') { const t2 = +(it.t ?? it.tier ?? it.g ?? 0); geo[t2] = (geo[t2] || 0) + (it.n || 1); }
              else { const id = it.id || it.k; items[id] = (items[id] || 0) + (it.n || 1); }
            }
            const done = x.end && x.end <= now;
            const it2 = Object.entries(items).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => `${KO[k] || k} ${n}`).join(', ');
            return `<div style="margin:6px 0;border-top:1px solid #dbe1fb;padding-top:4px"><b>${x.bay + 1}번 ${TK[key] || key}</b> <span style="color:#666">${from}층 시작 · ${team}</span><br>
              🏁 최종 <b style="font-size:15px">${r.floors}층</b>${done ? ' <span style="color:#16a34a">(끝남)</span>' : x.end ? ` · ${hhmm(x.end)} 끝` : ''}${cur && !done && cur.floor != null ? ` · 지금 ${cur.floor}층` : ''}<br>
              💰 ${Math.round(money).toLocaleString('ko-KR')}원 · 원석 ${geo.map((n, i) => n ? `${GN[i]} ${n}` : '').filter(Boolean).join(' / ') || '없음'}${it2 ? `<br>🎒 ${it2}` : ''}</div>`;
          }).join('');
        };
        q('#ugpvbtn').onclick = drawPv;
        try { drawPv(); } catch (e) { q('#ugpv').textContent = '❌ ' + String(e).slice(0, 80); }
      }
      // ===== 🏆 테마별 최고 기록 팀 (실제로 보낸 탐사 결과에서 자동으로 모음) =====
      {
        const box3 = document.createElement('div');
        box3.style.cssText = 'margin:8px 0;padding:6px 8px;border:1px solid #fde68a;border-radius:8px;background:#fffbeb;font-size:13px';
        box3.innerHTML = `<b>🏆 테마별 최고 기록 팀</b> <span style="font-size:11px;color:#666">실제로 보낸 탐사(결과가 정해진 것)에서 자동으로 모아. 자동 추천·4칸 짜기는 이 팀을 출발점으로 넣어서 비교해</span><div id="ugrecs" style="margin-top:4px"></div>`;
        const anc2 = q('#ugpv').parentElement; anc2.parentElement.insertBefore(box3, anc2.nextSibling);
        window.__ugDrawRecs = () => {
          const R = window.__ugRecs(); const ks = Object.keys(R).sort((a, b) => R[b].floors - R[a].floors);
          q('#ugrecs').innerHTML = ks.length ? ks.map(k => { const r = R[k]; const d = new Date(r.at || 0); return `<div style="margin:3px 0"><b>${TK[k] || k} ${r.floors}층</b> <span style="color:#666;font-size:12px">(${r.from || 1}층 시작 · ${d.getMonth() + 1}/${d.getDate()})</span> ${r.names.join(' · ')} <button class="ugrecuse" data-k="${k}" style="font-size:11px">팀 넣기</button></div>`; }).join('') : '<span style="color:#666">아직 모은 기록이 없어. 탐사를 보내고 시뮬을 열어두면(또는 위 \'새로 읽기\') 자동으로 저장돼</span>';
          ROOT.querySelectorAll('.ugrecuse').forEach(b => b.onclick = () => {
            const r = window.__ugRecs()[b.dataset.k]; if (!r) return;
            const ins = qa('.ugm'), miss = [], est = []; r.uids.forEach((u, i) => { if (!ins[i]) return; const z = recMon(r, i); ins[i].value = z.m ? label(z.m) : ''; if (!z.m) miss.push(r.names[i]); else { if (byLabel.get(label(z.m)) !== z.m) byLabel.set(label(z.m), z.m); if (z.est) est.push(r.names[i]); } });
            const mg = q('#ugmsg'); if (mg) mg.textContent = miss.length ? `⚠️ ${miss.join(', ')}: 지금 박스에 없어서 못 넣었어` : est.length ? `✅ 팀을 넣었어 (${est.join(', ')}: 빌린 포켓몬이라 포록·도감 보너스는 추정)` : '✅ 팀을 넣었어 — 시뮬 돌리기를 눌러 줘';
            const th = q('#ugth'); if (th) { const o = [...th.options].find(o2 => o2.value === b.dataset.k); if (o) th.value = o.value; }
          });
        };
        window.__ugDrawRecs();
      }
      const lootSum = r => {
        let money = 0; const geo = [0, 0, 0, 0, 0];
        for (const fl of (r && r.loot) || []) for (const x of fl) { if (x.k === 'money') money += x.n || 0; else if (x.k === 'geode') { const t = +(x.t ?? x.tier ?? x.g ?? 0); geo[t] = (geo[t] || 0) + (x.n || 1); } }
        return { money, geo, gv: geo.reduce((a, n, i) => a + n * GW[i], 0) };
      };
      const runLoot = async (mons, key, start, n) => {
        const th = U.themeOf(key), out = [];
        for (let i = 0; i < n; i++) {
          if (window.__pcStop && out.length) break;
          let r = null; try { r = await U.simulate(mons.map(clone), th, start, UGSEED(i)); } catch (e) {}
          out.push({ floors: (r && r.floors) || 0, ...lootSum(r) });
          await new Promise(res => setTimeout(res, 0));
        }
        const avg = f => out.reduce((a, x) => a + f(x), 0) / out.length;
        return { floors: avg(x => x.floors), money: avg(x => x.money), gv: avg(x => x.gv), geo: [0, 1, 2, 3, 4].map(i => avg(x => x.geo[i])), n: out.length };
      };
      // 그 동굴에 나오는 상대(야생 + 10층마다 나오는 수호)와 비중 — 게임 규칙 그대로
      const foeC = {};
      const foesOf = key => {
        if (foeC[key]) return foeC[key];
        const th = U.themeOf(key), regs = (A.STORY.REGIONS || []).filter(r => r.dex && !r.follows && G.regionDone(r.key)), top = Math.max(151, ...regs.map(r => r.dex[1])), ev = A.EVOLUTIONS || {};
        const wild = Object.values(G.DEX).filter(d => d.id <= top && !d.legendary && !d.mythical && !d.baby && !d.unique && d.types.some(t => (th.types || []).includes(t)) && !(ev[d.id] || []).some(e => e.to <= top && G.DEX[e.to])).map(d => d.id);
        let guard = []; try { guard = U.guardsOf(key) || []; } catch (e) {}
        return foeC[key] = [...wild.map(id => [id, 0.6 / wild.length]), ...guard.map(id => [id, 0.4 / guard.length])];
      };
      // ===== 🙏 친구한테 부탁하면 좋은 포켓몬: 짠 팀에서 한 자리를 '빌린 R5 이로치'로 바꿨을 때 얼마나 더 가는지 =====
      const askRegOk = id => { try { const F2 = A.FORMS, b = F2 && F2.isMega && F2.isMega(id) ? F2.baseOf(id) : id, r = G.regionOfDex(b); return !!r && G.regionDone(r); } catch (e) { return false; } };
      const askPool = () => {
        const ev = A.EVOLUTIONS || {}, quest = new Set((A.CONFIG.ONLINE_TRADE || {}).QUEST || []), seen = new Set(), out = [];
        for (const d of Object.values(G.DEX)) {
          const b = d.mega ? (d.base ?? (A.FORMS && A.FORMS.baseOf ? A.FORMS.baseOf(d.id) : null)) : null, bd = b != null ? G.DEX[b] || {} : {};
          if (!d.stats || d.legendary || d.mythical || d.unique || d.baby || d.id === 132 || bd.legendary || bd.mythical || (G.isLegend && G.isLegend(d.id)) || quest.has(d.id)) continue;
          if ((ev[d.id] || []).some(e => G.DEX[e.to] && askRegOk(e.to)) || !askRegOk(d.id)) continue;
          const k = nm(d.id) + '|' + d.types.join(); if (seen.has(k)) continue; seen.add(k);  // 모습만 다른 폼은 하나만
          out.push({ uid: 'pcguest-ask:' + d.id, id: d.id, level: 100, xp: 0, shiny: true, rank: 5, sb: 10, reg: 'kanto', caughtAt: 1 });
        }
        return out;
      };
      const askBest = async (p, say) => {
        const foes = foesOf(p.key), val = m => { const o = clone(m); return foes.map(([id]) => { try { return Math.max(1e-6, A.Adventure.counterValue(o, { id, level: 100, boss: false }) || 0); } catch (e) { return 1e-6; } }); };
        const okT = t => t.filter(m => isMega(m.id)).length <= 1 && apartOk(t);
        const pool = askPool(), rows = [];
        for (let i = 0; i < pool.length; i++) { rows.push({ m: pool[i], v: val(pool[i]) }); if (i % 12 === 11) { say(`🙏 후보 ${i + 1}/${pool.length} 상성 보는 중…`); await new Promise(r => setTimeout(r, 0)); } }
        const tv = p.team.map(val), norm = foes.map((_, f) => { const s = rows.map(r => r.v[f]).sort((a, b) => b - a).slice(0, 10); return s.reduce((a, b) => a + b, 0) / s.length || 1; });
        const g0 = p.team.findIndex(m => isGuest(m)), slots = g0 >= 0 ? [g0] : [0, 1, 2], opts = [];
        for (const r of rows) for (const s of slots) {
          const t = p.team.slice(); t[s] = r.m; if (!okT(t)) continue;
          let v = 0; for (let f = 0; f < foes.length; f++) { const a = [0, 1, 2].map(k => (k === s ? r.v[f] : tv[k][f]) / norm[f]); v += foes[f][1] * Math.log(Math.max(0.05, Math.max(...a) * 0.7 + (a[0] + a[1] + a[2]) * 0.3)); }
          opts.push({ m: r.m, s, t, v });
        }
        opts.sort((a, b) => b.v - a.v);
        const cnt = {}, pre = []; for (const o of opts) { if (pre.length >= 24) break; if ((cnt[o.m.id] || 0) >= 2) continue; cnt[o.m.id] = (cnt[o.m.id] || 0) + 1; pre.push(o); }
        for (let i = 0; i < pre.length; i++) { if (window.__pcStop) break; say(`🙏 ${i + 1}/${pre.length} 미리 돌려 보는 중…`); pre[i].a = (await runMany(pre[i].t, p.key, p.chk.st, 4, 300)).avg; }
        const one = {}, fin = []; for (const o of pre.filter(x => x.a != null).sort((a, b) => b.a - a.a)) { if (fin.length >= 6) break; if (one[o.m.id]) continue; one[o.m.id] = 1; fin.push(o); }
        // 지금 팀이랑 같은 주사위 30번으로 겨룸
        const base = (await runMany(p.team, p.key, p.chk.st, 30, 1000)), goal = p.chk.goal, pr = r => goal ? r.fl.filter(f => f >= goal).length / r.fl.length : 0;
        for (let i = 0; i < fin.length; i++) { if (window.__pcStop) break; say(`🙏 상위 ${i + 1}/${fin.length} 확인 중 (30번)…`); const r = await runMany(fin[i].t, p.key, p.chk.st, 30, 1000); fin[i].avg = r.avg; fin[i].p = pr(r); }
        return { base: base.avg, bp: pr(base), goal, list: fin.filter(x => x.avg != null).sort((a, b) => b.avg - a.avg) };
      };
      let busy4 = false;
      q('#ug4tab').onclick = () => {
        const sts = [1, 25, 50, 75, 100, 150], rows = [];
        for (let N = 100; N <= 400; N += 25) {
          const cells = sts.map(st0 => { const r = (UGT[st0] || {})[N]; if (!r) return '<td style="color:#ccc">-</td>'; const gv = r.slice(1).reduce((a, n, k) => a + n * GW[k], 0); return `<td style="${st0 === recStart(N) ? 'background:#e9fbe9;font-weight:700' : ''}">${Math.round(gv)}<br><span style="font-size:10px;color:#888">${r[0]}천원</span></td>`; }).join('');
          rows.push(`<tr><td><b>${N}층</b></td>${cells}</tr>`);
        }
        q('#ug4out').innerHTML = `<div style="font-size:12px;margin:4px 0"><b>도달층별 시작층 보상</b> — 숫자는 원석 가치(일반1·고급3·레어9·전설27·슈프림81), 아래는 돈. 초록 = 추천</div>
          <table style="width:100%;font-size:11px;border-collapse:collapse;text-align:center"><tr style="color:#666"><td>도달</td>${sts.map(x => `<td>${x}층 시작</td>`).join('')}</tr>${rows.join('')}</table>
          <div style="font-size:11px;color:#666;margin-top:4px">아주 센 가상 팀으로 시작층마다 36번씩 400층까지 돌린 평균 (v0.6.40 기준) · 차이가 10% 안쪽이면 운 차이 수준 · 200층 미만은 1층 시작, 200층 이상은 100층 시작이 원석이 제일 많아 · 100층 시작은 도는 층이 적어서 더 빨리 끝나기도 해</div>`;
      };
      q('#ug4run').onclick = async () => {
        if (busy4 || busy) return;
        const TH = [...ROOT.querySelectorAll('.ug4c')].filter(c => c.checked && c.dataset.k).map(c => ({ key: c.dataset.k, i: +c.dataset.i }));
        if (!TH.length) { q('#ug4msg').textContent = '❌ 짤 칸을 하나 이상 체크해줘'; return; }
        busy4 = true; window.__pcStop = false;
        const say = t => { q('#ug4msg').textContent = t; };
        const PN = +q('#ug4q').value;
        const dk = (() => { try { return U.dayKey(); } catch (e) { return ''; } })();
        if (window.__ugPlannedDay !== dk) { window.__ugPlanned = []; window.__ugPlannedDay = dk; }
        const skip = { ...(q('#ugskip').checked ? usedToday() : {}), ...exMap() };
        const best = new Map();
        const noLeg = q('#ug4noleg').checked, shOnly = q('#ug4shiny').checked, minR = +q('#ug4minr').value || 0;
        const condOk = m => { if (isGuest(m)) return true; const o = clone(m), d = G.DEX[o.id] || {}, b = d.base != null && G.DEX[d.base] || {}; return !(noLeg && (d.legendary || d.mythical || b.legendary || b.mythical || G.tierIndex(o.id) >= 3 && !d.mega)) && !(shOnly && !o.shiny) && (o.rank || 0) >= minR; };
        for (const m of [...own, ...GUESTS]) { if (skip[m.uid] || !condOk(m)) continue; const o = clone(m), k = (o.rank || 0) * 1000 + (o.shiny ? 500 : 0) + o.level; const c = best.get(o.id); if (!c || k > c.k) best.set(o.id, { m, k }); }
        // 칸마다 팀이 따로라서, 같은 종을 R3 이상으로 2마리 키웠으면(일반·이로치) 둘 다 다른 칸에 쓸 수 있게 둘째도 후보로
        { const firsts = new Set([...best.values()].map(x => x.m)), sec = new Map();
          for (const m of own) { if (skip[m.uid] || firsts.has(m) || !condOk(m)) continue; const o = clone(m); if ((o.rank || 0) < 3) continue; const k = (o.rank || 0) * 1000 + (o.shiny ? 500 : 0) + o.level, c = sec.get(o.id); if (!c || k > c.k) sec.set(o.id, { m, k }); }
          for (const [id, v] of sec) best.set(id + '#2', v); }
        // 친구 포켓몬: 오늘 이미 빌린 건 빼고, 같은 종은 센 순서로 2마리까지만 후보로
        let frTxt = '';
        if (q('#ug4fr').checked) {
          const inf = loadFriends(), per = {}, perF = {}; let sentF = {}; try { sentF = usedToday(); } catch (e) {}
          // 게임 규칙: 친구 한 명한테서 하루 3마리까지, 그 지방 리그를 깨야 빌릴 수 있음
          const pidOf = k => String(k).split(':').slice(0, 2).join(':'); for (const k of Object.keys(sentF)) if (k.startsWith('f:')) perF[pidOf(k)] = (perF[pidOf(k)] || 0) + 1;
          const regOk = id => { try { const F2 = A.FORMS, b = F2 && F2.isMega && F2.isMega(id) ? F2.baseOf(id) : id, r = G.regionOfDex(b); return !!r && G.regionDone(r); } catch (e) { return true; } };
          for (const g of FRIENDS.slice().sort((a, b) => (b.rank || 0) - (a.rank || 0) || (b.frB || 0) - (a.frB || 0) || (b.taste ? 1 : 0) - (a.taste ? 1 : 0) || b.level - a.level)) { if (sentF[g.frKey] || sentF[g.uid] || skip[g.uid] || skip[g.frKey] || !regOk(g.id) || (perF[pidOf(g.frKey)] || 0) >= 3 || (per[g.id] || 0) >= 2) continue; perF[pidOf(g.frKey)] = (perF[pidOf(g.frKey)] || 0) + 1; if ((per[g.id] = (per[g.id] || 0) + 1) > 2) continue; best.set(g.uid, { m: g, k: 0 }); }
          frTxt = inf.n ? `🤝 친구 ${inf.people}명의 포켓몬 ${inf.n}마리 중 지금 빌릴 수 있는 ${[...best.values()].filter(x => x.m.frKey).length}마리까지 넣어서 골랐어${inf.at ? ` (목록: ${hhmm(inf.at)} 기준)` : ''}` : '🤝 친구 목록이 이 브라우저에 없어서 내 포켓몬만으로 짰어 (게임을 한 번 켜면 생겨)';
        }
        const cands = [...best.values()].map(x => x.m);
        // 테마별 화력 점수
        const scoredBy = {};
        for (const key of [...new Set(TH.map(x => x.key))]) {
          const reps = repsOf(key);
          scoredBy[key] = cands.map(m => { let v = 0; for (const id of reps) { try { v += A.Adventure.counterValue(clone(m), { id, level: 100, boss: false }) || 0; } catch (e) {} } return { m, v }; }).sort((a, b) => b.v - a.v);
        }
        const taken = new Set(), plans = [];
        const ok = t => t.filter(m => isMega(m.id)).length <= 1 && apartOk(t);
        let evals = 0;
        try {
          const built = [];
          // 지존 원석 먼저: 150층부터 나오고 깊을수록 잘 나옴(250층부터 최고). 시작층 보상(150층 ×1.3)은 원석 개수에도 붙고, 친구 보너스는 원석엔 안 붙음
          const supG = (q('#ug4goal') || {}).value === 'sup', UL = (A.CONFIG.UNDERGROUND || {}).LOOT || {}, supW = (UL.BANDS || []).map((_, b) => { const I = UL.ITEMS || [], g4 = I.find(i => i.kind === 'geode' && i.tier === 4) || { w: [] }, a = I.reduce((x, i) => x + (i.w[b] || 0), 0) || 1, c = I.filter(i => i.guard).reduce((x, i) => x + ((i.g || i.w)[b] || 0), 0) || 1; return [(g4.w[b] || 0) / a * (UL.WALL_ROLLS || 0), ((g4.g || g4.w)[b] || 0) / c * (UL.GUARD_ROLLS || 0)]; });
          const supC = {}; const supOf = (F, st0) => { const k = st0 || 1, CU = A.CONFIG.UNDERGROUND, arr = supC[k] || (supC[k] = [0]); const ft = (+(CU.START_BONUS || {})[k] || 1) * (+CU.LOOT_MULT || 1); for (let x = arr.length; x <= Math.ceil(F) + 1; x++) { let b = 0; (UL.BANDS || []).forEach((v, i) => { if (x >= v) b = i; }); arr.push(arr[x - 1] + (x < k ? 0 : ft * ((supW[b] || [0, 0])[0] + (x % (CU.GUARD_EVERY || 10) ? 0 : (supW[b] || [0, 0])[1])))); } const lo = Math.floor(F); return arr[lo] + (arr[lo + 1] - arr[lo]) * (F - lo); };
          const gvSup = F => supOf(Math.max(0, F), starts.includes(150) && F >= 200 ? 150 : 100) * 1000 + F / 1000;
          const gvF = f => { if (supG) return gvSup(f); const st0 = starts.filter(x => x <= recStart(f)).pop() || 1; const t = tabRow(st0, f); return (t ? t.geo.reduce((a, n, k) => a + n * GW[k], 0) : 0) + f / 1000; };
          // 1) 칸마다 따로 (다른 칸은 신경 안 쓰고) 좋은 팀을 찾으면서, 돌려본 팀을 전부 모아 둠
          const caches = {}, pools = {};
          // 실제로 보낼 시작층으로 계산 (보통 100층 시작 · 그 팀이 200층도 못 가면 1층)
          const stK = {}; const ST = key => stK[key] || (supG && starts.includes(150) ? 150 : 100);
          // 지존 원석 먼저일 때도 층 차이가 작으면(팀당 3~5층, 하루 지존 0.1개쯤) 친구 낀 팀을 고름: 돈·조각·아이템 보너스와 친구 포인트를 받으니까
          const frAdd = t => supG ? (t.some(m => m.frKey) ? 3 + 15 * t.reduce((a, m) => Math.max(a, m.frB || 0), 0) : 0) : t.reduce((a, m) => Math.max(a, m.frB || 0), 0) * 100;  // 친구 보너스 1%는 약 1층 값어치로 침 (1층 더 가면 보상이 0.45%쯤 늘지만, 원석에는 보너스가 안 붙어서 절반으로)
          const evK = async (key, t) => { const c = caches[key]; const k = t.map(m => m.uid).sort().join(','); if (c.has(k)) return c.get(k); const r = await runMany(t, key, ST(key), 3); const v = { t: t.slice(), avg: r.avg + frAdd(t) }; c.set(k, v); evals++; return v; };
          // 3번만 돌리면 운 좋은 팀이 뽑히기 쉬워서, 이긴 것 같을 때는 새 주사위로 더 돌려 다시 겨룸
          const deepK = async (key, v) => { if (v.deep == null) { const r = await runMany(v.t, key, ST(key), 9, 100); v.deep = (v.avg * 3 + (r.avg + frAdd(v.t)) * 9) / 12; } return v.deep; };
          const beats = async (key, r, cur) => { if (!(r.avg > cur.avg)) return false; return await deepK(key, r) > await deepK(key, cur); };
          for (const { key, i } of TH) {
            if (window.__pcStop) break;
            caches[key] = caches[key] || new Map();
            const pool = scoredBy[key].map(x => x.m).filter(m => !m.frKey).slice(0, PN);
            scoredBy[key].map(x => x.m).filter(m => m.frKey).slice(0, Math.ceil(PN / 2)).forEach(m => pool.push(m));
            GUESTS.forEach(g => { if (!pool.includes(g)) pool.push(g); });
            { let k = 0; for (const m of cands.filter(m => !m.frKey).sort((a, b) => strong(b) - strong(a))) { if (k >= 4) break; if (!pool.includes(m)) { pool.push(m); k++; } } }  // 상성 점수 밖의 단단한 고랭크도 후보로
            const rec = window.__ugRecs()[key]; const rm = rec ? rec.uids.map(u => own.find(x => x.uid === u) || cands.find(x => x.frKey === u)).filter(m => m && !skip[m.uid] && condOk(m)) : [];
            rm.forEach(m => { if (!pool.includes(m)) pool.push(m); });
            // 순위표에서 이 테마를 잘 가는 애들도 후보로 (상성 점수만 보면 칠색조·디아루가처럼 오래 버티는 애가 빠짐)
            { const RF = window.__RKF || {}, fl = m => (RF[clone(m).id] || {})[key] || 0, so = cands.slice().sort((a, b) => fl(b) - fl(a)), put = (L, n) => L.slice(0, n).forEach(m => { if (fl(m) && !pool.includes(m)) pool.push(m); }); put(so.filter(m => !m.frKey), 6); put(so.filter(m => m.frKey), 4); }
            pools[key] = pool;
            // 게임이 테마별로 기억하는 예전 팀들(깊이 간 순서)도 출발점으로: 오늘 쓸 수 있는 애들로만 된 팀
            const past = []; try { let mine = []; try { mine = (JSON.parse(localStorage.getItem('pcsim-uglog') || '{}')[key] || []).map(x => [x.f, x.s, x.at, x.t]); } catch (e) {} const sk = new Set(), all = [...((((S.under || {}).log || {})[key] || {}).t || []), ...mine].sort((a, b) => b[0] - a[0]).filter(t => { const k = (t[3] || []).map(x => x[0]).sort().join(); return sk.has(k) ? false : sk.add(k); }); for (const t of all.slice(0, 14)) { const tm = (t[3] || []).map(x => own.find(o => o.uid === x[0]) || cands.find(c => c.frKey === x[0])).filter(m => m && !skip[m.uid] && condOk(m)); tm.forEach(m => { if (!pool.includes(m)) pool.push(m); }); if (tm.length === 3 && ok(tm)) past.push(tm); } } catch (e) {}
            let team = []; for (const m of pool) { if (team.length >= 3) break; if (ok([...team, m])) team.push(m); }
            let cur = await evK(key, team);
            if (cur.avg < 200) { stK[key] = 1; caches[key] = new Map(); cur = await evK(key, team); }
            if (rm.length === 3 && ok(rm)) { const r = await evK(key, rm); if (await beats(key, r, cur)) { team = rm; cur = r; } }
            for (const tm of past) { if (window.__pcStop) break; const r = await evK(key, tm); if (await beats(key, r, cur)) { team = tm.slice(); cur = r; } }
            const climb = async () => {
            for (let pass = 0, imp = true; pass < 2 && imp; pass++) { imp = false;  // 바뀐 게 있으면 한 바퀴 더
              for (let s = 0; s < team.length; s++) for (const c of pool) {
                if (window.__pcStop) break;
                if (team.includes(c)) continue;
                const t2 = team.slice(); t2[s] = c; if (!ok(t2)) continue;
                const r = await evK(key, t2); if (await beats(key, r, cur)) { team = t2; cur = r; imp = true; }
                say(`🔍 ${i + 1}번 칸 ${TK[key] || key} · 조합 ${evals}개… 최고 ${Math.round(cur.avg)}층`);
              } }
            };
            await climb();
          }
          // 2) 칸마다 모은 팀 중에서 포켓몬이 안 겹치게 하나씩 골라, 원석 가치 합이 제일 큰 조합 (칸 순서 상관없이 전체로)
          for (const { key, i } of TH) for (const v of [...(caches[key] || new Map()).values()].sort((a, b) => b.avg - a.avg).slice(0, 10)) { if (window.__pcStop) break; say(`🎯 ${i + 1}번 칸 ${TK[key] || key} · 상위 팀 다시 확인 중…`); await deepK(key, v); }
          const lists = TH.map(({ key }) => [...(caches[key] || new Map()).values()].map(v => ({ t: v.t, avg: v.deep ?? v.avg - 8 })).sort((a, b) => b.avg - a.avg).slice(0, 60));
          let bestC = null;
          if (lists.length && lists.every(l => l.length)) {
            const ub = lists.map(l => gvF(l[0].avg));
            const pick = [], used = new Set(); let steps = 0;
            const dfs = (d, sum) => {
              if (++steps > 300000) return;
              if (d === lists.length) { if (!bestC || sum > bestC.sum) bestC = { sum, pick: pick.slice() }; return; }
              let rest = 0; for (let k = d + 1; k < lists.length; k++) rest += ub[k];
              for (const x of lists[d]) {
                const g = gvF(x.avg);
                if (bestC && sum + g + rest <= bestC.sum) break;
                if (x.t.some(m => used.has(m.uid))) continue;
                x.t.forEach(m => used.add(m.uid)); pick.push(x);
                dfs(d + 1, sum + g);
                pick.pop(); x.t.forEach(m => used.delete(m.uid));
              }
            };
            dfs(0, 0);
          }
          if (bestC) TH.forEach(({ key, i }, d) => built.push({ key, i, team: bestC.pick[d].t.slice() }));
          else { const used = new Set(); TH.forEach(({ key, i }, d) => { const x = (lists[d] || []).find(x => !x.t.some(m => used.has(m.uid))); if (x) { x.t.forEach(m => used.add(m.uid)); built.push({ key, i, team: x.t.slice() }); } }); }
          // 3) 고른 조합에서 칸마다 남는 후보로 한 마리씩 바꿔 보며 다듬기 (다른 칸이랑 안 겹치게)
          for (const b of built) {
            if (window.__pcStop) break;
            const others = new Set(built.filter(x => x !== b).flatMap(x => x.team.map(m => m.uid)));
            let cur = await evK(b.key, b.team);
            for (let s = 0; s < b.team.length; s++) for (const c of pools[b.key] || []) {
              if (window.__pcStop) break;
              if (b.team.includes(c) || others.has(c.uid)) continue;
              const t2 = b.team.slice(); t2[s] = c; if (!ok(t2)) continue;
              const r = await evK(b.key, t2); if (await beats(b.key, r, cur)) { b.team = t2; cur = r; }
              say(`🧩 ${b.i + 1}번 칸 ${TK[b.key] || b.key} 다듬는 중… (조합 ${evals}개)`);
            }
          }
          // 팀을 다른 칸(테마)에 넣는 게 나은지: 팀×칸 전부 돌려보고 원석 가치 합이 제일 큰 배치로
          let finalPairs = built.map(b => ({ ...b, moved: false }));
          if (built.length > 1 && !window.__pcStop) {
            const gvAt = f => { if (supG) return gvSup(f); const st0 = starts.filter(x => x <= recStart(f)).pop() || 1; const t = tabRow(st0, f); return (t ? t.geo.reduce((a, n, k) => a + n * GW[k], 0) : 0) + f / 1000; };
            const val = built.map(() => []), reachM = built.map(() => []);
            for (let t = 0; t < built.length; t++) for (let s2 = 0; s2 < built.length; s2++) {
              if (window.__pcStop) break;
              if (t === s2) { const r = await runMany(built[t].team, built[s2].key, ST(built[s2].key), 3); reachM[t][s2] = r.avg; val[t][s2] = gvAt(r.avg); continue; }
              say(`🔄 팀 ${t + 1}을 ${built[s2].i + 1}번 칸(${TK[built[s2].key] || built[s2].key})에 넣어보는 중…`);
              const r = await runMany(built[t].team, built[s2].key, ST(built[s2].key), 3); reachM[t][s2] = r.avg; val[t][s2] = gvAt(r.avg);
            }
            if (!window.__pcStop) {
              const perms = a => a.length <= 1 ? [a] : a.flatMap((x, k) => perms([...a.slice(0, k), ...a.slice(k + 1)]).map(r => [x, ...r]));
              let best = null;
              for (const pm of perms([...built.keys()])) { const v = pm.reduce((sum, t, s2) => sum + val[t][s2], 0); if (!best || v > best.v + 1e-9) best = { v, pm }; }
              finalPairs = best.pm.map((t, s2) => ({ key: built[s2].key, i: built[s2].i, team: built[t].team, moved: t !== s2 }));
            }
          }
          // 칸끼리 포켓몬 1:1 맞바꾸기 — 앞 칸이 센 애를 먼저 가져가서 다른 칸이 크게 손해 보는 경우를 잡음 (원석 가치 합 기준, 같은 주사위 묶음)
          if (finalPairs.length > 1 && !window.__pcStop) {
            const gv2 = f => { if (supG) return gvSup(f); const st0 = starts.filter(x => x <= recStart(f)).pop() || 1; const t = tabRow(st0, f); return (t ? t.geo.reduce((a, n, k) => a + n * GW[k], 0) : 0) + f / 1000; };
            const sc = new Map();
            const evS = async (t, key) => { const k = key + '|' + t.map(m => m.uid).sort().join(','); if (!sc.has(k)) { sc.set(k, (await runMany(t, key, ST(key), 3)).avg); evals++; } return sc.get(k); };
            const cur = []; for (const p of finalPairs) cur.push(await evS(p.team, p.key));
            for (let pass = 0, imp = true; pass < 2 && imp && !window.__pcStop; pass++) { imp = false;
              for (let a = 0; a < finalPairs.length; a++) for (let b = a + 1; b < finalPairs.length; b++) for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) {
                if (window.__pcStop) break;
                const P1 = finalPairs[a], P2 = finalPairs[b]; if (!P1.team[x] || !P2.team[y]) continue;
                const ta = P1.team.slice(), tb = P2.team.slice(); [ta[x], tb[y]] = [tb[y], ta[x]];
                if (!ok(ta) || !ok(tb)) continue;
                say(`🔁 ${P1.i + 1}번↔${P2.i + 1}번 칸 포켓몬 맞바꿔 보는 중… (조합 ${evals}개)`);
                const fa = await evS(ta, P1.key), fb = await evS(tb, P2.key);
                if (gv2(fa) + gv2(fb) > gv2(cur[a]) + gv2(cur[b]) + 1e-9) { finalPairs[a] = { ...P1, team: ta }; finalPairs[b] = { ...P2, team: tb }; cur[a] = fa; cur[b] = fb; imp = true; }
              } }
          }
          // 🏁 결선: 칸마다 (지금 고른 팀 + 상위 팀들)을 100판까지 돌려 보고, 안 겹치게 고르는 걸 정확한 평균으로 다시 함
          const finR = finalPairs.map(() => null);
          if (!window.__pcStop && !window.__ugNoFinal) {
            const kOf = t => t.map(m => m.uid).sort().join(',');
            const gvI = f => { if (supG) return gvSup(f); const st0 = starts.filter(x => x <= recStart(f)).pop() || 1, g = x => { const t = tabRow(st0, x); return t ? t.geo.reduce((a, n, k) => a + n * GW[k], 0) : 0; }, lo = Math.floor(f / 25) * 25, w = (f - lo) / 25; return g(lo) * (1 - w) + g(lo + 25) * w + f / 1000; };
            const R = [];
            for (let d = 0; d < finalPairs.length; d++) {
              const P = finalPairs[d], others = new Set(finalPairs.filter((_, k) => k !== d).flatMap(x => x.team.map(m => m.uid)));
              const all = [...(caches[P.key] || new Map()).values()].map(v => ({ t: v.t, a: v.deep ?? v.avg - 8 })).sort((a, b) => b.a - a.a);
              const L = [{ t: P.team, must: true, add: frAdd(P.team) }], sk = new Set([kOf(P.team)]);
              const put = (src, n) => { for (const v of src) { if (n <= 0) break; const k = kOf(v.t); if (sk.has(k)) continue; sk.add(k); L.push({ t: v.t, add: frAdd(v.t) }); n--; } };
              put(all.filter(v => !v.t.some(m => others.has(m.uid))), 3); put(all, 3);
              const r = await finalRound(L, P.key, ST(P.key), (n, i, c) => say(`🏁 ${P.i + 1}번 칸 ${TK[P.key] || P.key} · 결선 ${n}판씩 (${i}/${c})…`));
              if (!r) break; R.push(r);
            }
            if (R.length === finalPairs.length) {
              let bst = null; const pick = [], used = new Set();
              const go = (d, sum) => { if (d === R.length) { if (!bst || sum > bst.sum + 1e-9) bst = { sum, pick: pick.slice() }; return; }
                for (const x of R[d]) { if (x.t.some(m => used.has(m.uid))) continue; x.t.forEach(m => used.add(m.uid)); pick.push(x); go(d + 1, sum + gvI(x.avg + (x.add || 0))); pick.pop(); x.t.forEach(m => used.delete(m.uid)); } };
              go(0, 0);
              if (bst) bst.pick.forEach((x, d) => { if (kOf(x.t) !== kOf(finalPairs[d].team)) finalPairs[d] = { ...finalPairs[d], team: x.t.slice() }; finR[d] = { avg: x.avg, fl: x.fl }; });
            }
          }
          for (const [fd, { key, i, team, moved }] of finalPairs.entries()) {
            if (window.__pcStop) break;
            // 시작층별 보상 비교
            const per = [];
            const NR = +((q('#ug4n') || {}).value || 0);
            // 팀 고를 때 쓴 주사위(0~2번) 말고 새 주사위로 확인해야 운 좋은 팀이 부풀려지지 않음
            const VN = +q('#ug4v').value || 8;
            say(`📏 ${i + 1}번 칸 ${TK[key] || key} · 도달층 확인 (${VN}번)…`);
            const reach = finR[fd] || await runMany(team, key, ST(key), VN, 1000);
            const goal = +(q('#ug4min').value || 0), sf = reach.fl.slice().sort((a, b) => a - b), at4 = p => sf[Math.min(sf.length - 1, Math.max(0, Math.round((sf.length - 1) * p)))];
            const chk = { n: sf.length, avg: reach.avg, lo: at4(0.1), hi: at4(0.9), goal, p: goal ? sf.filter(f => f >= goal).length / sf.length : 1, st: ST(key) };
            if (!NR) {
              for (const st0 of starts) { if (st0 >= reach.avg - 10) continue; const t = tabRow(st0, reach.avg); if (t) per.push({ start: st0, floors: reach.avg, money: t.money, geo: t.geo, gv: t.geo.reduce((a, n, k) => a + n * GW[k], 0), table: true }); }
              const want = supG && ST(key) === 150 && reach.avg >= 200 ? 150 : starts.filter(x => x <= recStart(reach.avg)).pop() || 1;
              const bestG = per.find(x => x.start === want) || per[0];
              const bestM = per.slice().sort((a, b) => b.money - a.money)[0] || per[0];
              plans.push({ key, i, team, per, bestG, bestM, reach: reach.avg, moved, chk, sup: reach.fl.reduce((a, x) => a + supOf(x, (bestG || {}).start), 0) / reach.fl.length });
              continue;
            }
            for (const st0 of starts) {
              if (window.__pcStop) break;
              say(`💰 ${i + 1}번 칸 ${TK[key] || key} · ${st0}층 시작 보상 계산 (${(q('#ug4n') || {}).value || 5}번씩)…`);
              per.push({ start: st0, ...(await runLoot(team, key, st0, +((q('#ug4n') || {}).value || 5))) });
            }
            const okStarts = per.filter(p => p.floors > p.start + 10);
            const bestG = okStarts.slice().sort((a, b) => (b.gv - a.gv) || (b.money - a.money))[0] || per[0];
            const bestM = okStarts.slice().sort((a, b) => b.money - a.money)[0] || per[0];
            plans.push({ key, i, team, per, bestG, bestM, moved, chk });
          }
        } finally { busy4 = false; }
        plans.sort((a, b) => a.i - b.i);
        window.__ugPlanned = [...new Set([...(window.__ugPlanned || []), ...plans.flatMap(p => p.team.map(m => m.uid))])];  // 오늘 짠 팀은 계속 빼고 짬
        drawPlanned();
        const geoTxt = g => g.map((n, k) => n >= 0.05 ? `${GN[k]} ${n.toFixed(1)}` : '').filter(Boolean).join(' · ') || '없음';
        const esc4 = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
        q('#ug4out').innerHTML = (frTxt ? `<div style="font-size:12px;color:#a21caf">${frTxt}</div>` : '') + plans.map((p, pi) => `<div style="border-top:1px solid #cde5d2;padding:6px 0">
          <b>${p.i + 1}번 칸 · ${TK[p.key] || p.key}</b>${p.moved ? ' <span style="font-size:11px;color:#7c3aed">🔄 다른 칸용으로 짠 팀이 여기서 더 나아서 바꿈</span>' : ''} → <b style="color:#15803d">${p.bestG.start}층에서 시작</b> <span style="font-size:12px;color:#666">(평균 ${Math.round(p.bestG.floors)}층 도달)</span> <button class="ug4use" data-i="${pi}">넣기</button> <button class="ug4ask" data-i="${pi}">🙏 빌리면 좋은 포켓몬</button><div class="ug4asko" data-i="${pi}"></div>
          <span style="font-size:13px">${p.team.map(m => { const o = clone(m); return `${nm(o.id)}${o.shiny ? '★' : ''} R${o.rank || 0}${m.frName ? ` <span style="color:#a21caf;font-size:12px">🤝${esc4(m.frName)}</span>` : ''}<button class="ug4no" data-u="${esc4(m.uid)}" title="아껴 두기 — 다음에 짤 때 빼기" style="font-size:10px;padding:0 3px;margin-left:2px">🚫</button>`; }).join(' · ')}</span>
          <br><span style="font-size:12px;color:#444">🎲 새로 ${p.chk.n}번 돌려 보니 평균 ${Math.round(p.chk.avg)}층 · 보통 ${p.chk.lo}~${p.chk.hi}층${p.chk.goal ? ` · <b style="color:${p.chk.p >= 0.5 ? '#15803d' : '#dc2626'}">${p.chk.goal}층까지 갈 확률 ${Math.round(p.chk.p * 100)}%</b>` : ''} <span style="color:#888">(${p.chk.st}층 시작)</span> · 💎 지존 원석 기대 <b>${p.sup == null ? '-' : p.sup.toFixed(2)}개</b></span>${p.chk.goal && p.chk.p < 0.5 ? `<br><b style="color:#dc2626;font-size:12px">⏸ ${p.chk.goal}층을 못 넘을 때가 더 많아 — 보내지 말고 아껴 둬</b>` : ''}
          <table style="width:100%;font-size:11px;border-collapse:collapse;margin-top:3px"><tr style="color:#666"><td>시작</td><td>도달</td><td>원석 (평균 개수)</td><td>돈</td></tr>${p.reach ? `<tr><td colspan="4" style="color:#888">평균표 기준 (내 팀 도달 ${Math.round(p.reach)}층 ≈ ${bucket(p.reach)}층 줄)</td></tr>` : ''}
          ${p.per.map(x => `<tr style="${x === p.bestG ? 'background:#e9fbe9;font-weight:700' : ''}"><td>${x.start}층</td><td>${Math.round(x.floors)}</td><td>${geoTxt(x.geo)}</td><td>${Math.round(x.money / 1e4)}만${x === p.bestM ? ' 💰' : ''}</td></tr>`).join('')}</table></div>`).join('')
          + `<div style="font-size:11px;color:#666;margin-top:4px">📏 평균표 규칙: 도달 200층 미만이면 1층 시작, 200층 이상이면 100층 시작 (전체 보상으로는 150층 시작이 손해). 💎 '지존 원석 먼저'로 짜면 150층 시작 — 시작층 보상 ×1.3이 원석 개수에도 붙어서 지존·전설은 이쪽이 더 많이 나오고, 대신 낮은 등급 원석과 돈이 줄어. 층이 거의 같으면(3~5층 차이) 친구 낀 팀을 골라 · 초록 줄 = 원석 가치(아래 등급 3개 = 위 등급 1개로 환산)가 제일 큰 시작층 · 💰 = 돈이 제일 많은 시작층 · 시작층마다 고른 횟수만큼 돌린 평균이야 (5번이면 슈프림 원석 하나에 순위가 바뀔 수 있어서 20번 추천) · 시작층은 그 층 기록이 있어야 고를 수 있어</div>`;
        qa('.ug4ask').forEach(b => b.onclick = async () => {
          if (busy4 || busy) return; busy4 = true; window.__pcStop = false; b.disabled = true;
          const p = plans[+b.dataset.i], box5 = qa('.ug4asko')[+b.dataset.i], nmR = m => { const o = clone(m); return nm(o.id) + (o.shiny ? '★' : ''); };
          try {
            const r = await askBest(p, t => { box5.textContent = t; }), L = r.list.filter(x => x.avg >= r.base + 3), pc = x => r.goal ? ` · ${r.goal}층 확률 ${Math.round(x * 100)}%` : '';
            box5.innerHTML = `<div style="font-size:12px;background:#fdf4ff;border-radius:6px;padding:4px 6px;margin:3px 0"><b>🙏 친구한테 부탁하면 좋은 포켓몬</b> <span style="color:#666">(지금 팀 ${Math.round(r.base)}층${pc(r.bp)})</span>`
              + (L.length ? L.map((x, k) => `<div>${k + 1}. <b>${nm(x.m.id)}</b> → ${Math.round(x.avg)}층 <b style="color:#15803d">+${Math.round(x.avg - r.base)}</b>${pc(x.p)} <span style="color:#666">(${nmR(p.team[x.s])} 대신)</span></div>`).join('') : '<div>빌려서 확실히 나아지는 포켓몬이 없어. 지금 팀이 제일 좋아</div>')
              + `<div style="color:#888;font-size:11px">Lv100 · R5 · 이로치 · 포록 없음으로 가정했어. 지하에선 빌린 이로치도 내 도감 보너스를 받아서 그대로 계산했어. 랭크가 낮으면 훨씬 덜 가 · 빌리기는 팀당 1마리, 전설 불가</div></div>`;
          } catch (e) { box5.textContent = '❌ ' + String(e).slice(0, 80); }
          busy4 = false; b.disabled = false;
        });
        qa('.ug4no').forEach(b => b.onclick = () => { exSave([...exList(), b.dataset.u]); drawEx(); b.disabled = true; b.textContent = '빼 둠'; });
        qa('.ug4use').forEach(b => b.onclick = () => {
          const p = plans[+b.dataset.i];
          qa('.ugm').forEach((x, k) => { x.value = p.team[k] ? label(p.team[k]) : ''; qa('.ugpin')[k].checked = false; });
          const ths = q('#ugth'); if (ths) ths.value = p.key;
          const sts = q('#ugst'); if (sts) sts.value = String(p.bestG.start);
        });
        say(window.__pcStop ? '⏹ 중지 — 거기까지 짠 결과' : `✅ ${plans.length}칸 완료 (조합 ${evals}개 확인)`);
      };
      // ===== 🎒 누구를 아껴 둘까: 12개 테마마다 제일 좋은 팀을 찾고, 지금 칸보다 다음에 나올 테마에서 더 필요한 포켓몬을 골라 줌 =====
      q('#ug4res').onclick = async () => {
        if (busy4 || busy) return;
        busy4 = true; window.__pcStop = false;
        const say = t => { q('#ug4msg').textContent = t; }, out = q('#ug4out');
        const ok = t => t.filter(m => isMega(m.id)).length <= 1 && apartOk(t), t2n = m => { const o = clone(m); return nm(o.id) + (o.shiny ? '★' : ''); };
        try {
          const slots = freshSlots(), checked = new Set([...ROOT.querySelectorAll('.ug4c')].filter(c => c.checked).map(c => +c.dataset.i));
          const now = new Set(slots.filter(x => x.key && (checked.has(x.i) || x.busy)).map(x => x.key)), parked = new Set(slots.filter(x => x.key && !checked.has(x.i) && !x.busy).map(x => x.key).filter(k => !now.has(k)));
          let sv = S; try { const raw = localStorage.getItem('gachamon-save-v1'); if (raw) { const j = JSON.parse(raw); if (j && j.under) sv = j; } } catch (e) {}
          // 오늘 횟수를 다 썼으면 내일(갱신 뒤) 기준으로
          const uc = A.CONFIG.UNDERGROUND, u0 = sv.under || {}, max = uc.PER_DAY + (uc.PER_BOUGHT || []).slice(0, u0.extra || 0).reduce((x, y) => x + y, 0);
          let left = max; try { if (u0.day === U.dayKey()) left = Math.max(0, max - (u0.sent || 0)); } catch (e) {}
          const tmr = left <= 0; if (tmr) left = max;
          const draws = Math.max(0, left - now.size);  // 지금 칸을 보내고 나서 더 보낼 수 있는 횟수 = 새 테마를 볼 기회
          const skip = tmr ? {} : usedToday(), best = new Map();
          for (const m of own) { if (skip[m.uid]) continue; const o = clone(m), k = (o.rank || 0) * 1000 + (o.shiny ? 500 : 0) + o.level, c = best.get(o.id); if (!c || k > c.k) best.set(o.id, { m, k }); }
          const cands = [...best.values()].map(x => x.m), PN = +q('#ug4q').value, byStr = cands.slice().sort((a, b) => strong(b) - strong(a));
          if (cands.length < 3) { say('❌ 오늘 더 보낼 수 있는 포켓몬이 모자라'); return; }
          const keys = THEMES.map(t => t.key).filter(k => !parked.has(k)), R = {};
          for (let ti = 0; ti < keys.length; ti++) {
            if (window.__pcStop) break;
            const key = keys[ti], reps = repsOf(key), cache = new Map();
            const sc = cands.map(m => { let v = 0; for (const id of reps) { try { v += A.Adventure.counterValue(clone(m), { id, level: 100, boss: false }) || 0; } catch (e) {} } return { m, v }; }).sort((a, b) => b.v - a.v);
            const pool = sc.slice(0, PN).map(x => x.m); for (const m of byStr) { if (pool.length >= PN + 5) break; if (!pool.includes(m)) pool.push(m); }
            const rec = window.__ugRecs()[key], rm = rec ? rec.uids.map(u => cands.find(x => x.uid === u)).filter(Boolean) : []; rm.forEach(m => { if (!pool.includes(m)) pool.push(m); });
            const ev = async t => { const k = t.map(m => m.uid).sort().join(','); if (!cache.has(k)) cache.set(k, { t: t.slice(), avg: (await runMany(t, key, 100, 3)).avg }); return cache.get(k); };
            const deep = async v => { if (v.d == null) v.d = (await runMany(v.t, key, 100, 14, 2000)).avg; return v.d; };
            // block에 든 포켓몬 없이 제일 좋은 팀
            const solve = async (block, from, passes) => {
              const P = pool.filter(m => m !== block); let team = from.filter(m => m !== block);
              for (const m of P) { if (team.length >= 3) break; if (!team.includes(m) && ok([...team, m])) team.push(m); }
              let cur = await ev(team);
              for (let p = 0, imp = true; p < passes && imp; p++) { imp = false; for (let s = 0; s < team.length; s++) for (const c of P) { if (window.__pcStop) break; if (team.includes(c)) continue; const t = team.slice(); t[s] = c; if (!ok(t)) continue; const r = await ev(t); if (r.avg > cur.avg) { team = t; cur = r; imp = true; } } }
              const top = [...cache.values()].filter(v => !v.t.includes(block)).sort((a, b) => b.avg - a.avg).slice(0, 4);
              let b0 = null; for (const v of top) { if (window.__pcStop && b0) break; const d = await deep(v); if (!b0 || d > b0.d) b0 = v; }
              return b0;
            };
            say(`🎒 테마 ${ti + 1}/${keys.length} ${TK[key] || key} · 제일 좋은 팀 찾는 중…`);
            const b1 = await solve(null, rm.length === 3 && ok(rm) ? rm : [], 2), need = [];
            for (const m of b1.t) { if (window.__pcStop) break; say(`🎒 테마 ${ti + 1}/${keys.length} ${TK[key] || key} · ${t2n(m)} 없을 때…`); const b2 = await solve(m, b1.t, 1); need.push({ m, g: Math.max(0, b1.d - b2.d) }); }
            R[key] = { t: b1.t, d: b1.d, need };
          }
          const done = keys.filter(k => R[k]), later = done.filter(k => !now.has(k)), P = later.length ? 1 - Math.pow(1 - 1 / later.length, draws) : 0;
          // 지금 칸에 쓰면 얻는 층 vs (나올 확률 × 그 테마에서 얻는 층)
          const all = new Map(); for (const k of done) for (const n of R[k].need) { const r = all.get(n.m.uid) || { m: n.m, now: { g: 0 }, lat: { g: 0 }, ls: [] }, side = now.has(k) ? 'now' : 'lat'; if (n.g > r[side].g) r[side] = { g: n.g, k }; if (side === 'lat') r.ls.push(n.g); all.set(n.m.uid, r); }
          const keep = [...all.values()].map(r => ({ ...r, w: r.ls.sort((a, b) => b - a).reduce((x, g, i) => x + g * P * Math.pow(1 - P, i), 0) }))  // 필요한 테마가 여러 개면 그중 나오는 제일 좋은 데 쓴다고 보고
            .filter(r => r.lat.g >= 8 && r.w > r.now.g + 3).sort((a, b) => b.w - a.w).slice(0, 9);
          const use = [...all.values()].filter(r => r.now.g >= 5 && !keep.some(x => x.m === r.m)).sort((a, b) => b.now.g - a.now.g);
          const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), had = exMap();
          out.innerHTML = `<div style="border-top:1px solid #cde5d2;padding:6px 0;font-size:13px"><b>🎒 아껴 두면 좋은 포켓몬</b> <span style="font-size:12px;color:#666">(${tmr ? '오늘은 다 보내서 내일 기준 · ' : ''}남은 탐사 ${left}번 · 지금 칸 다음에 특정 테마가 나올 확률 약 ${Math.round(P * 100)}%)</span>`
            + (keep.length ? keep.map(r => `<div style="margin:3px 0"><b>${esc(t2n(r.m))}</b> → <b style="color:#15803d">${TK[r.lat.k] || r.lat.k}</b>에서 +${Math.round(r.lat.g)}층${r.now.k ? ` <span style="color:#666">(지금 ${TK[r.now.k] || r.now.k}에선 +${Math.round(r.now.g)}층)</span>` : ''} <button class="ug4kp" data-u="${esc(r.m.uid)}"${had[r.m.uid] ? ' disabled' : ''}>${had[r.m.uid] ? '빼 둠' : '빼 두기'}</button></div>`).join('') : '<div>따로 아껴 둘 포켓몬은 없어. 지금 칸에 다 써도 돼</div>')
            + (use.length ? `<div style="margin-top:6px"><b>👍 지금 칸에 쓰면 좋은 포켓몬</b><br>${use.map(r => `${esc(t2n(r.m))} <span style="color:#666">(${TK[r.now.k] || r.now.k} +${Math.round(r.now.g)}층)</span>`).join(' · ')}</div>` : '')
            + `<div style="margin-top:6px"><b>테마별 제일 좋은 팀</b> <span style="font-size:11px;color:#666">(테마마다 따로 짠 거라 서로 겹칠 수 있어 · 100층 시작)</span></div>`
            + done.slice().sort((a, b) => R[b].d - R[a].d).map(k => `<div style="font-size:12px;margin:2px 0">${now.has(k) ? '📍' : ''}<b>${TK[k] || k} ${Math.round(R[k].d)}층</b> · ${R[k].need.length ? R[k].need.map(n => `${esc(t2n(n.m))}<span style="color:#888"> +${Math.round(n.g)}</span>`).join(' · ') : R[k].t.map(m => esc(t2n(m))).join(' · ')}</div>`).join('')
            + `<div style="font-size:11px;color:#666;margin-top:4px">+층 = 그 포켓몬이 없을 때 제일 좋은 팀보다 얼마나 더 가는지 · 📍 = 지금 체크한 칸 · 체크를 뺀 칸의 테마는 세워 둔 걸로 보고 계산에서 빼 · 내 포켓몬만으로 계산했고 운 때문에 5층 안팎은 바뀔 수 있어 · 빼 두면 '체크한 칸 짜기'에서 빠져. 그 테마가 나오면 조건 칸에서 다시 넣어 줘</div></div>`;
          qa('.ug4kp').forEach(b => b.onclick = () => { exSave([...exList(), b.dataset.u]); drawEx(); b.disabled = true; b.textContent = '빼 둠'; });
          say(window.__pcStop ? '⏹ 중지 — 거기까지 본 결과' : `✅ 테마 ${done.length}개 확인 완료`);
        } catch (e) { say('❌ ' + String(e).slice(0, 80)); } finally { busy4 = false; }
      };
    }
  })();
  // ===== 사탕공장 · 포켓블록 보스 =====
  (() => {
    const CR = A.CandyRun, BB = A.BlocBoss;
    if (!CR && !BB) return;
    const TYK = { normal: '노말', fire: '불꽃', water: '물', grass: '풀', electric: '전기', ice: '얼음', fighting: '격투', poison: '독', ground: '땅', flying: '비행', psychic: '에스퍼', bug: '벌레', rock: '바위', ghost: '고스트', dragon: '드래곤', dark: '악', steel: '강철', fairy: '페어리' };
    const FLV = { atk: '매운맛(공격)', def: '신맛(방어)', spa: '떫은맛(특공)', spd: '쓴맛(특방)', spe: '단맛(스피드)' };
    const q = s => ROOT.querySelector(s), qa = s => [...ROOT.querySelectorAll(s)];
    const host = ROOT === document ? document.getElementById('stepSim') : ROOT;
    let dayf = {}; try { dayf = JSON.parse(Storage.prototype.getItem.call(window.localStorage, 'pokecatch.dayfile') || '{}') || {}; } catch (e) {}
    const clone = m => { const o = JSON.parse(BASE.get(m.uid) || JSON.stringify(m)); if (window.__pc100 && o.level < 100) { o.level = 100; o.xp = 0; } return o; };
    const pickMons = cls => { const v = qa(cls).map(x => x.value.trim()).filter(Boolean); const ms = v.map(x => byLabel.get(x)); return ms.some(m => !m) ? null : ms; };
    const slotHtml = (cls, n) => Array.from({ length: n }, (_, i) => `<input class="${cls}" list="${DLID}" placeholder="${i + 1}번" style="width:100%;font-size:14px;margin:2px 0">`).join('');
    const fill = (cls, uids) => qa(cls).forEach((x, i) => { const m = own.find(o => o.uid === uids[i]); x.value = m ? label(m) : ''; });

    // --- 사탕공장 ---
    if (CR) {
      const types = (CR.TYPES && CR.TYPES.length ? CR.TYPES : Object.keys(TYK));
      let starts = [1]; try { starts = CR.starts() || [1]; } catch (e) {}
      const todayT = dayf.candy && dayf.candy.type;
      const w = document.createElement('div');
      w.id = 'secCD'; w.style.cssText = 'margin-top:12px;padding:8px;background:#fff7e6;border-radius:8px';
      w.innerHTML = `<b>사탕공장 시뮬</b>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0">
          <select id="cdty">${types.map(t => `<option value="${t}" ${t === todayT ? 'selected' : ''}>${TYK[t] || t} 테마${t === todayT ? ` (${dayf.candy.day} 기준)` : ''}</option>`).join('')}</select>
          <select id="cdst">${starts.map(s => `<option value="${s}">${s}층 시작</option>`).join('')}</select>
          <select id="cdn"><option value="3">3번</option><option value="5" selected>5번</option><option value="10">10번</option></select>
        </div>
        ${slotHtml('cdm', 6)}
        <div style="margin:6px 0"><button id="cdcur">지난번 사탕공장 팀</button> <button id="cdrun">시뮬 돌리기</button> <span id="cdmsg" style="font-size:12px"></span></div>
        <div style="font-size:11px;color:#666">지금 랭크 그대로 · Lv100으로 계산 · 결과는 도달 층 평균(최저~최고)</div><div id="cdout"></div>`;
      host.appendChild(w);
      q('#cdcur').onclick = () => fill('.cdm', (S.eventTeams && S.eventTeams.candy) || (S.candy && S.candy.last && S.candy.last.team) || []);
      let busy = false;
      q('#cdrun').onclick = async () => {
        if (busy) return;
        const mons = pickMons('.cdm');
        if (!mons || !mons.length) { q('#cdmsg').textContent = '❌ 목록에서 골라줘'; return; }
        busy = true; q('#cdmsg').textContent = '⏳ 계산 중…';
        const type = q('#cdty').value, from = +q('#cdst').value, n = +q('#cdn').value;
        const added = mons.filter(m => !S.mons.includes(m)); added.forEach(m => S.mons.push(m));
        const keepET = S.eventTeams && S.eventTeams.candy, keepC = JSON.stringify(S.candy || {});
        const fl = []; let err = '';
        window.__pcStop = false;
        for (let r = 0; r < n; r++) {
          if (window.__pcStop && fl.length) break;
          mons.forEach(m => { const o = clone(m); for (const k of Object.keys(m)) delete m[k]; Object.assign(m, o); });
          window.__CT = type;
          S.eventTeams = S.eventTeams || {}; S.eventTeams.candy = mons.map(m => m.uid);
          S.candy = { ...JSON.parse(keepC), played: null, runs: 0, run: null };
          st.tower = null; st.zone = null; st.league = null; st.battle = null;
          let floor = 0;
          try {
            if (!A.Adventure.startTower(true, 'candy', from)) { err = '시작 실패 (게임 업데이트 확인 필요)'; break; }
            for (let i = 0; i < 1500000; i++) {
              let end = false;
              for (const e of (A.Adventure.step() || [])) if (e.type === 'towerEnd') { floor = e.floor; end = true; }
              if (end || !st.tower) break;
            }
          } catch (e) { err = String(e).slice(0, 60); break; }
          fl.push(floor);
          q('#cdmsg').textContent = `⏳ ${r + 1}/${n}번…`;
          await new Promise(res => setTimeout(res, 0));
        }
        S.candy = JSON.parse(keepC); if (S.eventTeams) S.eventTeams.candy = keepET; st.tower = null; window.__CT = null;
        added.forEach(m => { const j = S.mons.indexOf(m); if (j >= 0) S.mons.splice(j, 1); });
        mons.forEach(m => { const o = clone(m); for (const k of Object.keys(m)) delete m[k]; Object.assign(m, o); });
        busy = false;
        if (!fl.length) { q('#cdmsg').textContent = '❌ ' + err; return; }
        q('#cdmsg').textContent = err ? '⚠ ' + err : '✅ 완료';
        const avg = fl.reduce((a, b) => a + b, 0) / fl.length;
        const d = document.createElement('div'); d.style.cssText = 'border-top:1px solid #f0dcb4;padding:6px 0';
        d.innerHTML = `<b style="font-size:16px">${Math.round(avg)}층</b> <span style="color:#666;font-size:12px">(${Math.min(...fl)}~${Math.max(...fl)}) · ${TYK[type] || type} · ${from}층 시작</span><br><span style="font-size:13px">${mons.map(m => { const o = clone(m); return `${nm(o.id)}${o.shiny ? '★' : ''} R${o.rank || 0}`; }).join(' · ')}</span>`;
        q('#cdout').prepend(d);
      };
    }

    // --- 포켓블록 보스 ---
    if (BB && BB.plan) {
      const BC = Object.values(A.CONFIG).find(v => v && Array.isArray(v.BOSSES) && v.STEPS) || {};
      const bosses = BC.BOSSES || [143, 217, 463, 631, 317, 89, 518, 321, 71, 450, 306, 604, 473, 297, 214, 279];
      const tb = dayf.bloc || {};
      const w = document.createElement('div');
      w.id = 'secBL'; w.style.cssText = 'margin-top:12px;padding:8px;background:#fbeff6;border-radius:8px';
      w.innerHTML = `<b>포켓블록 보스 시뮬</b>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0">
          <select id="blb">${bosses.map(b => `<option value="${b}" ${+b === +tb.boss ? 'selected' : ''}>${nm(b)}${+b === +tb.boss ? ` (${tb.day} 보스)` : ''}</option>`).join('')}</select>
          <select id="blt">${Object.keys(FLV).map(k => `<option value="${k}" ${k === tb.taste ? 'selected' : ''}>${FLV[k]}</option>`).join('')}</select>
          <select id="bld">${(() => { let dk = ''; try { dk = BB.dayKey(); } catch (e) {} return dk ? `<option value="today" selected>오늘 실제 결과 (${dk})</option>` : ''; })()}<option value="wd">평일</option><option value="we">주말</option></select>
        </div>
        ${slotHtml('blm', 10)}
        <div style="margin:6px 0"><button id="blcur">지난번 블록보스 팀</button> <button id="blrun">시뮬 돌리기</button> <span id="blmsg" style="font-size:12px"></span></div>
        <div style="font-size:11px;color:#666">지금 랭크·레벨·맛 그대로 · 순서대로 출전(앞 3마리 생존 보너스) · 평일/주말은 날짜 10개 평균 · <b>오늘 실제 결과</b>는 게임이 오늘 날짜·팀(순서까지)으로 정하는 결과를 그대로 계산해서 실제와 똑같아 (오늘 몇 번째 도전인지까지 반영)</div><div id="blout"></div>`;
      host.appendChild(w);
      q('#blcur').onclick = () => fill('.blm', (S.eventTeams && S.eventTeams[BB.TEAM_KEY || 'bloc']) || (S.bloc && S.bloc.last && S.bloc.last.team) || []);
      const dates = we => { const out = []; const d = new Date(2027, 0, 4); while (out.length < 10) { const w2 = d.getDay(); if ((w2 === 0 || w2 === 6) === we) out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`); d.setDate(d.getDate() + 1); } return out; };
      q('#blrun').onclick = async () => {
        const mons = pickMons('.blm');
        if (!mons || !mons.length) { q('#blmsg').textContent = '❌ 목록에서 골라줘'; return; }
        const boss = +q('#blb').value, taste = q('#blt').value, we = q('#bld').value === 'we';
        q('#blmsg').textContent = '⏳ 계산 중…';
        await new Promise(res => setTimeout(res, 0));
        const res = [];
        for (const day of (q('#bld').value === 'today' ? [BB.dayKey()] : dates(we))) {
          try { const r = BB.plan(mons.map(clone), { day, boss, taste }); res.push(r); } catch (e) { q('#blmsg').textContent = '❌ ' + String(e).slice(0, 60); return; }
        }
        const avg = f => res.reduce((a, r) => a + (+r[f] || 0), 0) / res.length;
        q('#blmsg').textContent = '✅ 완료';
        const d = document.createElement('div'); d.style.cssText = 'border-top:1px solid #ecc8dc;padding:6px 0';
        d.innerHTML = `<b style="font-size:16px">${avg('step').toFixed(1)}단계</b> <span style="color:#666;font-size:12px">(${Math.min(...res.map(r => r.step))}~${Math.max(...res.map(r => r.step))}) · 블록 ${avg('got').toFixed(1)}개 · 무지개 ${avg('rb').toFixed(1)}개 · ${nm(boss)} · ${FLV[taste]} · ${we ? '주말' : '평일'}</span><br><span style="font-size:13px">${mons.map(m => { const o = clone(m); return `${nm(o.id)}${o.shiny ? '★' : ''} R${o.rank || 0}`; }).join(' · ')}</span>`;
        q('#blout').prepend(d);
      };
    }
  })();

  // ===== 사탕공장 · 포켓블록 보스 자동 추천 =====
  (() => {
    const CR = A.CandyRun, BB = A.BlocBoss;
    const q = s => ROOT.querySelector(s), qa = s => [...ROOT.querySelectorAll(s)];
    const clone = m => { const o = JSON.parse(BASE.get(m.uid) || JSON.stringify(m)); if (window.__pc100 && o.level < 100) { o.level = 100; o.xp = 0; } return o; };
    const reset = m => { const o = clone(m); for (const k of Object.keys(m)) delete m[k]; Object.assign(m, o); };
    const isMega = id => !!(G.DEX[id] || {}).mega;
    const bestCopies = filter => {
      const best = new Map();
      for (const m of own) {
        if (filter && !filter(m)) continue;
        const o = clone(m), k = (o.rank || 0) * 1000 + (o.shiny ? 500 : 0) + o.level;
        const c = best.get(o.id); if (!c || k > c.k) best.set(o.id, { m, k });
      }
      return [...best.values()].map(x => x.m);
    };
    const score = (mons, foes) => mons.map(m => {
      let v = 0; for (const f of foes) { try { v += A.Adventure.counterValue(clone(m), f) || 0; } catch (e) {} }
      return { m, v };
    }).sort((a, b) => b.v - a.v);
    // 교체 후보 고를 때: 레벨 낮은 애도 Lv100·포켓블록 해줬다고 치고 점수 매김 (실제 교체 평가도 그 가정이라)
    const score100 = (mons, foes) => mons.map(m => {
      const o = clone(m); if (o.level < 100) o.level = 100;
      if (!o.taste) { try { const s = G.statsOf(o); o.taste = TASTE[s.atk >= s.spa ? 'phys' : 'spec']; } catch (e) {} }
      let v = 0; for (const f of foes) { try { v += A.Adventure.counterValue(JSON.parse(JSON.stringify(o)), f) || 0; } catch (e) {} }
      return { m, v };
    }).sort((a, b) => b.v - a.v);
    const repsOf = types => {
      const out = [];
      for (const ty of types) {
        const c = Object.values(G.DEX).filter(d => d && d.types && d.types[0] === ty && !d.legendary && !d.mythical && !d.mega && d.stats)
          .sort((a, b) => Object.values(b.stats).reduce((x, y) => x + y, 0) - Object.values(a.stats).reduce((x, y) => x + y, 0)).slice(0, 3);
        out.push(...c.map(d => ({ id: d.id, level: 100, boss: false })));
      }
      return out;
    };
    // 공통: 한 칸씩 바꿔가며 점수 올리기
    const climb = async (team, pool, size, evalFn, say, passes) => {
      const cache = new Map(); let evals = 0;
      const ev = async t => { const k = t.map(m => m.uid).join(','); if (cache.has(k)) return cache.get(k); const r = await evalFn(t); cache.set(k, r); evals++; if (evals % 3 === 0) await new Promise(res => setTimeout(res, 0)); return r; };
      let cur = await ev(team);
      for (let p = 0; p < passes; p++) {
        let imp = false;
        for (let i = 0; i < team.length; i++) {
          for (const c of pool) {
            if (window.__pcStop) break;
            if (team.includes(c)) continue;
            const t2 = team.slice(); t2[i] = c;
            if (t2.filter(m => isMega(m.id)).length > 1 || !apartOk(t2)) continue;
            const r = await ev(t2);
            if (r.sc > cur.sc + 1e-9) { team = t2; cur = r; imp = true; }
            say(evals, cur);
          }
        }
        if (!imp || window.__pcStop) break;
      }
      return { team, cur, cache, evals, ev };
    };
    const addBtn = (afterSel, id, text) => { const b = document.createElement('button'); b.id = id; b.textContent = text; q(afterSel).after(' ', b); return b; };
    const showRec = (outSel, items, fillCls, fmt) => {
      const out = q(outSel);
      items.slice().reverse().forEach(r => {
        const d = document.createElement('div'); d.style.cssText = 'border-top:1px dashed #bbb;padding:6px 0';
        d.innerHTML = `<span style="font-size:11px;color:#4a6cf7">추천</span> ${fmt(r)}<br><span style="font-size:13px">${r.team.map((m, k) => { const o = clone(m); return `${k + 1}.${nm(o.id)}${o.shiny ? '★' : ''} R${o.rank || 0}`; }).join(' · ')}</span> `;
        const b = document.createElement('button'); b.textContent = '이 팀 넣기';
        b.onclick = () => qa(fillCls).forEach((x, i) => { x.value = r.team[i] ? label(r.team[i]) : ''; });
        d.appendChild(b); out.prepend(d);
      });
    };

    // --- 사탕공장 추천 ---
    if (CR && q('#cdrun')) {
      const btn = addBtn('#cdrun', 'cdrec', '추천 찾기');
      let busy = false;
      const runOnce = (mons, type, from) => {
        const keepET = S.eventTeams && S.eventTeams.candy, keepC = JSON.stringify(S.candy || {});
        mons.forEach(reset);
        window.__CT = type; S.eventTeams = S.eventTeams || {}; S.eventTeams.candy = mons.map(m => m.uid);
        S.candy = { ...JSON.parse(keepC), played: null, runs: 0, run: null };
        st.tower = null; st.zone = null; st.league = null; st.battle = null;
        let floor = 0;
        try {
          if (A.Adventure.startTower(true, 'candy', from)) {
            for (let i = 0; i < 1500000; i++) {
              let end = false;
              for (const e of (A.Adventure.step() || [])) if (e.type === 'towerEnd') { floor = e.floor; end = true; }
              if (end || !st.tower) break;
            }
          }
        } catch (e) {}
        S.candy = JSON.parse(keepC); if (S.eventTeams) S.eventTeams.candy = keepET; st.tower = null; window.__CT = null;
        mons.forEach(reset);
        return floor;
      };
      btn.onclick = async () => {
        if (busy) return; busy = true; window.__pcStop = false;
        const type = q('#cdty').value, from = +q('#cdst').value;
        const say = t => { q('#cdmsg').textContent = t; };
        say('⏳ 후보 고르는 중…');
        const allowed = m => { try { return CR.allowed ? CR.allowed(m) : true; } catch (e) { return true; } };
        const cands = bestCopies(allowed);
        const sc = score(cands, repsOf([type]));
        const pool = sc.slice(0, 14).map(x => x.m);
        const added = pool.filter(m => !S.mons.includes(m)); added.forEach(m => S.mons.push(m));
        const evalFn = async t => { const f1 = runOnce(t, type, from); await new Promise(r => setTimeout(r, 0)); const f2 = runOnce(t, type, from); return { team: t.slice(), sc: (f1 + f2) / 2 }; };
        let team = []; for (const x of sc) { if (team.length >= 6) break; if (pool.includes(x.m) && !(isMega(x.m.id) && team.some(m => isMega(m.id))) && apartOk([...team, x.m])) team.push(x.m); }
        const res = await climb(team, pool, 6, evalFn, (n, c) => say(`🔍 조합 ${n}개 확인… 지금 최고 ${Math.round(c.sc)}층`), 2);
        const tops = [...res.cache.values()].sort((a, b) => b.sc - a.sc);
        const uniq = [], seen = new Set();
        for (const r of tops) { const k = r.team.map(m => m.uid).sort().join(','); if (seen.has(k)) continue; seen.add(k); uniq.push(r); if (uniq.length >= 3) break; }
        const finals = [];
        for (const r of uniq) { if (window.__pcStop) { finals.push({ team: r.team, avg: r.sc, min: Math.round(r.sc), max: Math.round(r.sc) }); continue; } say(`✔ 최종 확인 중 (${finals.length + 1}/${uniq.length})…`); const fl = []; for (let i = 0; i < 5; i++) { fl.push(runOnce(r.team, type, from)); await new Promise(x => setTimeout(x, 0)); } finals.push({ team: r.team, avg: fl.reduce((a, b) => a + b, 0) / fl.length, min: Math.min(...fl), max: Math.max(...fl) }); }
        finals.sort((a, b) => b.avg - a.avg);
        added.forEach(m => { const j = S.mons.indexOf(m); if (j >= 0) S.mons.splice(j, 1); });
        showRec('#cdout', finals, '.cdm', r => `<b style="font-size:16px">${Math.round(r.avg)}층</b> <span style="color:#666;font-size:12px">(${r.min}~${r.max})</span>`);
        say(`✅ 조합 ${res.evals}개 확인 완료 (추천 3개)`);
        busy = false;
      };
    }

    // --- 포켓블록 보스 추천 ---
    if (BB && BB.plan && q('#blrun')) {
      const btn = addBtn('#blrun', 'blrec', '추천 찾기');
      let busy = false;
      const dates = (we, n) => { const out = []; const d = new Date(2027, 0, 4); while (out.length < n) { const w2 = d.getDay(); if ((w2 === 0 || w2 === 6) === we) out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`); d.setDate(d.getDate() + 1); } return out; };
      btn.onclick = async () => {
        if (busy) return; busy = true; window.__pcStop = false;
        const boss = +q('#blb').value, taste = q('#blt').value, we = q('#bld').value === 'we';
        const say = t => { q('#blmsg').textContent = t; };
        say('⏳ 후보 고르는 중…');
        await new Promise(r => setTimeout(r, 0));
        const plan = (t, days) => { let s = 0, got = 0, rb = 0, mn = 99, mx = 0; for (const day of days) { let r; try { r = BB.plan(t.map(clone), { day, boss, taste }); } catch (e) { r = { step: 0, pct: 0, got: 0, rb: 0 }; } s += (r.step || 0) + Math.min(0.99, r.pct || 0); got += r.got || 0; rb += r.rb || 0; mn = Math.min(mn, r.step || 0); mx = Math.max(mx, r.step || 0); } const n = days.length; return { team: t.slice(), sc: s / n, got: got / n, rb: rb / n, min: mn, max: mx }; };
        const isToday = q('#bld').value === 'today';
        const D3 = isToday ? [BB.dayKey()] : dates(we, 3), D10 = isToday ? [BB.dayKey()] : dates(we, 10);
        const sc = score(bestCopies(), [{ id: boss, level: 100, boss: true }]);
        const pool = sc.slice(0, 40).map(x => x.m);  // 계산이 빨라서 넓게 (방어 역할 애들은 상성 점수가 낮게 나옴)
        let team = []; for (const x of sc) { if (team.length >= 10) break; if (!(isMega(x.m.id) && team.some(m => isMega(m.id))) && apartOk([...team, x.m])) team.push(x.m); }
        const res = await climb(team, pool, 10, async t => plan(t, D10), (n, c) => say(`🔍 조합 ${n}개 확인… 지금 최고 ${c.sc.toFixed(1)}단계`), 3);  // 3일로 비교하면 날 운으로 틀린 팀을 고름 → 10일
        // 순서(앞 3마리 보너스) 맞추기
        say('🔀 출전 순서 맞추는 중…');
        let bt = res.team.slice(), br = plan(bt, D10);
        for (let i = 0; i < bt.length; i++) for (let j = i + 1; j < bt.length; j++) { const t2 = bt.slice(); [t2[i], t2[j]] = [t2[j], t2[i]]; const r = plan(t2, D10); if (r.sc > br.sc + 1e-9) { bt = t2; br = r; } }
        const tops = [...res.cache.values()].sort((a, b) => b.sc - a.sc);
        const cand = [bt, ...tops.map(r => r.team)];
        const uniq = [], seen = new Set();
        for (const t of cand) { const k = t.map(m => m.uid).sort().join(','); if (seen.has(k)) continue; seen.add(k); uniq.push(t); if (uniq.length >= 3) break; }
        const finals = uniq.map(t => plan(t, D10)).sort((a, b) => b.sc - a.sc);
        showRec('#blout', finals, '.blm', r => `<b style="font-size:16px">${Math.floor(r.sc)}단계</b> <span style="color:#666;font-size:12px">(${r.min}~${r.max}) · 블록 ${r.got.toFixed(1)}개 · 무지개 ${r.rb.toFixed(1)}개</span>`);
        say(`✅ 조합 ${res.evals}개 확인 완료 (추천 3개, 순서까지 맞춤)`);
        busy = false;
      };
    }
    // ===== 뭘 더 키우면? (사탕공장·포켓블록 보스) — 지금 팀 강화 + 멤버 교체까지 =====
    {
      const U = A.Underground;
      const gemCost = (o, to) => { let g = 0; for (let r = (o.rank || 0) + 1; r <= to; r++) g += r; return g; };
      const applyMods = (mons, mods) => mons.forEach(m => { reset(m); const md = mods && mods.get(m.uid); if (!md) return; if (md.rank != null) m.rank = md.rank; if (md.level) m.level = md.level; if (md.taste) { const s = G.statsOf(m); m.taste = TASTE[s.atk >= s.spa ? 'phys' : 'spec']; } });
      // 한 마리에 해볼 투자 목록
      const upsOf = o => {
        const out = [];
        if ((o.rank || 0) < 5) out.push({ k: 'r1', what: `R${o.rank || 0}→R${(o.rank || 0) + 1}`, mod: { rank: (o.rank || 0) + 1 }, g: gemCost(o, (o.rank || 0) + 1) });
        if ((o.rank || 0) < 4) out.push({ k: 'r5', what: `R${o.rank || 0}→R5`, mod: { rank: 5 }, g: gemCost(o, 5) });
        const up = o.taste && o.taste.up ? Math.max(+o.taste.up.atk || 0, +o.taste.up.spa || 0) : 0;
        if (up < 25) out.push({ k: 't', what: o.taste ? '포켓블록 최대로' : '포켓블록 +20%', mod: { taste: true }, g: 0 });
        if (o.level < 100) out.push({ k: 'l', what: `Lv${o.level}→100`, mod: { level: 100 }, g: 0 });
        return out;
      };
      const cheapMod = o => ({ level: o.level < 100 ? 100 : null, taste: !(o.taste && o.taste.up && Math.max(+o.taste.up.atk || 0, +o.taste.up.spa || 0) >= 25) });
      const box = (afterSel, id) => { const b = document.createElement('button'); b.id = id; b.textContent = '🔎 뭘 더 키우면?'; q(afterSel).after(' ', b); const o = document.createElement('div'); o.id = id + 'out'; b.parentElement.after(o); return { b, o }; };
      const render = (out, base, unit, res, fmt) => {
        res.sort((a, b) => b.v - a.v);
        const allN = res.length; res = res.filter(x => x.v - base > 0.05);  // 오르는 것만
        out.innerHTML = `<div style="margin:6px 0;padding:6px 8px;border:1px solid #dfe3ee;border-radius:8px;font-size:13px"><b>뭘 더 키우면?</b> <span style="font-size:12px;color:#666">지금 ${fmt(base)}</span>
          ${res.length ? '' : `<div style="margin:4px 0">😶 한 가지만 바꿔서 오르는 건 없어 (${allN}가지 확인)</div>`}${res.slice(0, 14).map(x => { const d = x.v - base; return `<div style="margin:4px 0">${x.swap ? '🔁' : '⬆'} ${x.label} → <b>${fmt(x.v)}</b> <span style="color:${d > 0.05 ? '#16a34a' : d < -0.05 ? '#dc2626' : '#666'}">(${d > 0 ? '+' : ''}${unit === '층' ? Math.round(d) : d.toFixed(1)}${unit})</span>${x.cost ? ` <span style="font-size:11px;color:#888">${x.cost}</span>` : ''}</div>`; }).join('')}
          <div style="font-size:11px;color:#666">⬆ = 지금 팀원 강화 · 🔁 = 팀원 교체 (들어오는 포켓몬은 Lv100·포켓블록까지 해줬다고 치고, 랭크는 지금 그대로) · 한 가지씩만 바꿨을 때 · 운 차이 있음</div></div>`;
      };
      const runInvest = async ({ ins, out, evalFn, sayEl, poolOf, unit, fmt, maxTeam }) => {
        const mons = ins().map(x => byLabel.get(x.value.trim())).filter(Boolean);
        if (!mons.length) { sayEl.textContent = '❌ 팀 칸을 채워줘'; return; }
        window.__pcStop = false;
        const say = t => { sayEl.textContent = t; };
        const added = []; const addM = m => { if (!S.mons.includes(m)) { S.mons.push(m); added.push(m); } };
        mons.forEach(addM);
        const res = [];
        try {
          say('⏳ 지금 팀 계산 중…');
          const base = await evalFn(mons, null);
          // 1) 팀원 강화
          const ups = []; mons.forEach(m => upsOf(clone(m)).forEach(u => ups.push({ m, u })));
          let k = 0;
          for (const { m, u } of ups) {
            if (window.__pcStop) break;
            k++; say(`⬆ 강화 ${k}/${ups.length} 계산 중…`);
            const v = await evalFn(mons, new Map([[m.uid, u.mod]]));
            const o = clone(m);
            res.push({ label: `${nm(o.id)}${o.shiny ? '★' : ''} ${u.what}`, v, cost: u.g ? `주얼 ${u.g}개` : '' });
          }
          // 2) 멤버 교체: 후보마다 제일 좋은 자리 하나
          const pool = poolOf(mons).slice(0, 8);
          let c = 0;
          for (const cand of pool) {
            if (window.__pcStop) break;
            c++; addM(cand);
            const co = clone(cand), mod = new Map([[cand.uid, cheapMod(co)]]);
            let best = null;
            const slots = mons.length < maxTeam ? [-1, ...mons.keys()] : [...mons.keys()];
            for (const i of slots) {
              if (window.__pcStop) break;
              say(`🔁 교체 후보 ${c}/${pool.length} (${nm(co.id)}) 계산 중…`);
              const t2 = mons.slice(); if (i < 0) t2.push(cand); else t2[i] = cand;
              if (t2.filter(m => isMega(m.id)).length > 1 || !apartOk(t2)) continue;
              const v = await evalFn(t2, mod);
              if (!best || v > best.v) best = { v, i };
            }
            if (best) {
              const out2 = best.i < 0 ? null : clone(mons[best.i]);
              const need = [co.level < 100 ? `Lv${co.level}→100` : '', mod.get(cand.uid).taste ? '포켓블록' : ''].filter(Boolean).join('·');
              res.push({ swap: true, label: `${out2 ? `${nm(out2.id)}${out2.shiny ? '★' : ''} 빼고 ` : '빈 칸에 '}<b>${nm(co.id)}${co.shiny ? '★' : ''} R${co.rank || 0}</b> 넣기`, v: best.v, cost: need ? `(${need} 가정)` : '' });
            }
          }
          render(out, base, unit, res, fmt);
          say(window.__pcStop ? '⏹ 중지 — 거기까지 결과' : '✅ 완료');
        } finally {
          mons.forEach(reset); added.forEach(m => { reset(m); const j = S.mons.indexOf(m); if (j >= 0) S.mons.splice(j, 1); });
        }
      };
      // 사탕공장
      if (CR && q('#cdrun')) {
        const { b, o } = box('#cdrec', 'cdinv');
        const runMod = (mons, type, from, mods) => {
          const keepET = S.eventTeams && S.eventTeams.candy, keepC = JSON.stringify(S.candy || {});
          applyMods(mons, mods);
          window.__CT = type; S.eventTeams = S.eventTeams || {}; S.eventTeams.candy = mons.map(m => m.uid);
          S.candy = { ...JSON.parse(keepC), played: null, runs: 0, run: null };
          st.tower = null; st.zone = null; st.league = null; st.battle = null;
          let floor = 0;
          try { if (A.Adventure.startTower(true, 'candy', from)) { for (let i = 0; i < 1500000; i++) { let end = false; for (const e of (A.Adventure.step() || [])) if (e.type === 'towerEnd') { floor = e.floor; end = true; } if (end || !st.tower) break; } } } catch (e) {}
          S.candy = JSON.parse(keepC); if (S.eventTeams) S.eventTeams.candy = keepET; st.tower = null; window.__CT = null;
          mons.forEach(reset);
          return floor;
        };
        let busy2 = false;
        b.onclick = async () => {
          if (busy2) return; busy2 = true;
          try {
            const type = q('#cdty').value, from = +q('#cdst').value;
            const allowed = m => { try { return CR.allowed ? CR.allowed(m) : true; } catch (e) { return true; } };
            await runInvest({
              ins: () => qa('.cdm'), out: o, sayEl: q('#cdmsg'), unit: '층', maxTeam: 6, fmt: v => `${Math.round(v)}층`,
              evalFn: async (t, mods) => { const a1 = runMod(t, type, from, mods); await new Promise(r => setTimeout(r, 0)); const a2 = runMod(t, type, from, mods); await new Promise(r => setTimeout(r, 0)); return (a1 + a2) / 2; },
              poolOf: team => score100(bestCopies(allowed), repsOf([type])).map(x => x.m).filter(m => !team.some(t => t.id === m.id)),
            });
          } finally { busy2 = false; }
        };
      }
      // 포켓블록 보스
      if (BB && BB.plan && q('#blrun')) {
        const { b, o } = box('#blrec', 'blinv');
        const days = we => { const out = []; const d = new Date(2027, 0, 4); while (out.length < 6) { const w2 = d.getDay(); if ((w2 === 0 || w2 === 6) === we) out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`); d.setDate(d.getDate() + 1); } return out; };
        let busy3 = false;
        b.onclick = async () => {
          if (busy3) return; busy3 = true;
          try {
            const boss = +q('#blb').value, taste = q('#blt').value, D = q('#bld').value === 'today' ? [BB.dayKey()] : days(q('#bld').value === 'we');
            await runInvest({
              ins: () => qa('.blm'), out: o, sayEl: q('#blmsg'), unit: '단계', maxTeam: 10, fmt: v => `${v.toFixed(1)}단계`,
              evalFn: async (t, mods) => { let s2 = 0; for (const day of D) { const ms = t.map(m => { const x = clone(m); const md = mods && mods.get(m.uid); if (md) { if (md.rank != null) x.rank = md.rank; if (md.level) x.level = md.level; if (md.taste) { const s = G.statsOf(x); x.taste = TASTE[s.atk >= s.spa ? 'phys' : 'spec']; } } return x; }); let r; try { r = BB.plan(ms, { day, boss, taste }); } catch (e) { r = { step: 0, pct: 0 }; } s2 += (r.step || 0) + Math.min(0.99, r.pct || 0); } await new Promise(r => setTimeout(r, 0)); return s2 / D.length; },
              poolOf: team => score100(bestCopies(), [{ id: boss, level: 100, boss: true }]).map(x => x.m).filter(m => !team.some(t => t.id === m.id)),
            });
          } finally { busy3 = false; }
        };
      }
    }
  })();
  // ===== 기술 잠금 (칸마다) =====
  (() => {
    const q = s => ROOT.querySelector(s), qa = s => [...ROOT.querySelectorAll(s)];
    window.__pcBan = window.__pcBan || {};
    const TYK = { normal: '노말', fire: '불꽃', water: '물', grass: '풀', electric: '전기', ice: '얼음', fighting: '격투', poison: '독', ground: '땅', flying: '비행', psychic: '에스퍼', bug: '벌레', rock: '바위', ghost: '고스트', dragon: '드래곤', dark: '악', steel: '강철', fairy: '페어리' };
    const pop = document.createElement('div');
    pop.style.cssText = 'display:none;margin:4px 0 8px;padding:8px;border:1px solid #c9d2f5;border-radius:8px;background:#f8f9ff;font-size:13px';
    const ins = qa('.pcm');
    ins.forEach((inp, i) => {
      const b = document.createElement('button');
      b.className = 'pcmv'; b.textContent = '기술'; b.title = '이 칸 포켓몬의 기술 잠금';
      const row = inp.parentElement; row.appendChild(b);
      inp.addEventListener('change', () => { delete window.__pcBan[i]; b.textContent = '기술'; });
      b.onclick = () => {
        const m = byLabel.get(inp.value.trim());
        if (!m) { pop.style.display = 'block'; row.after(pop); pop.textContent = '먼저 포켓몬을 골라줘'; return; }
        if (pop.style.display === 'block' && pop.dataset.i === String(i)) { pop.style.display = 'none'; return; }
        const o = JSON.parse(BASE.get(m.uid) || JSON.stringify(m));
        const lv = (q('.pclv') || q('#lv100'))?.checked ? 100 : o.level;
        let list = []; try { list = [...new Set(G.learnOf(o).filter(x => x[0] <= lv).map(x => x[1]))]; } catch (e) {}
        list = list.filter(k => A.MOVES[k]).sort((a, b2) => (A.MOVES[b2].power || 0) - (A.MOVES[a].power || 0));
        const ov = window.__pcBan[i] && window.__pcBan[i].uid === m.uid ? window.__pcBan[i].ban : null;
        const cur = new Set(ov || o.ban || []);
        pop.dataset.i = String(i);
        pop.innerHTML = `<b>${nm(o.id)} 기술 잠금</b> <span style="font-size:11px;color:#666">체크한 기술은 안 써 · 처음엔 게임에 설정한 잠금 그대로</span>
          <div style="display:flex;flex-wrap:wrap;gap:2px 10px;margin:6px 0">${list.map(k => { const mv = A.MOVES[k]; return `<label style="white-space:nowrap"><input type="checkbox" value="${k}" ${cur.has(k) ? 'checked' : ''}> ${mv.name} <span style="color:#888;font-size:11px">${TYK[mv.type] || mv.type} ${mv.cat === 'spec' ? '특수' : mv.cat === 'phys' ? '물리' : '변화'}${mv.power ? ' ' + mv.power : ''}</span></label>`; }).join('')}</div>
          <button class="pcmvok">적용</button> <button class="pcmvreset">게임 설정대로</button>`;
        row.after(pop); pop.style.display = 'block';
        pop.querySelector('.pcmvok').onclick = () => {
          window.__pcBan[i] = { uid: m.uid, ban: [...pop.querySelectorAll('input:checked')].map(x => x.value) };
          b.textContent = `기술 🔒${window.__pcBan[i].ban.length}`; pop.style.display = 'none';
        };
        pop.querySelector('.pcmvreset').onclick = () => { delete window.__pcBan[i]; b.textContent = '기술'; pop.style.display = 'none'; };
      };
    });
  })();

  // ===== 투자 효과 분석 =====
  (() => {
    const q = s => ROOT.querySelector(s), qa = s => [...ROOT.querySelectorAll(s)];
    const U = A.Underground;
    const TYK = { normal: '노말', fire: '불꽃', water: '물', grass: '풀', electric: '전기', ice: '얼음', fighting: '격투', poison: '독', ground: '땅', flying: '비행', psychic: '에스퍼', bug: '벌레', rock: '바위', ghost: '고스트', dragon: '드래곤', dark: '악', steel: '강철', fairy: '페어리' };
    const TIERN = ['일반', '고급', '레어', '전설', '슈프림'];
    const gemLabel = k => { const [t, g] = String(k).split(':'); return `${TYK[t] || t} ${TIERN[+g] || g}`; };
    const runBtn = q('#pcrun') || q('#run');
    if (!runBtn) return;
    const btn = document.createElement('button');
    btn.id = 'pcinvbtn'; btn.textContent = '🔎 누구를 키우면 오를까?';
    runBtn.after(' ', btn);
    const out = document.createElement('div'); out.id = 'pcinv';
    (q('#pcres') || q('#results')).before(out);
    let busy = false;
    btn.onclick = async () => {
      if (busy) return;
      const bossSel = q('.pcboss') || q('#boss'), tierSel = q('.pctier') || q('#tier'), nSel = q('.pcn') || q('#runs'), lvc = q('.pclv') || q('#lv100');
      const BOSS = parseBoss(bossSel.value), tier = +tierSel.value, N = MOBILE ? Math.min(20, +nSel.value) : Math.max(30, +nSel.value), lv = lvc.checked;
      const rows = qa('.pcm').map((inp, i) => ({ si: i, raw: inp.value.trim(), m: byLabel.get(inp.value.trim()), r: qa('.pcr')[i].value, t: qa('.pct')[i].value })).filter(x => x.raw);
      if (!rows.length || rows.some(x => !x.m)) { out.innerHTML = '<p>❌ 팀 칸을 목록에서 채워줘</p>'; return; }
      busy = true; btn.disabled = true; window.__pcStop = false;
      if (!isLeague(BOSS)) { try { history.replaceState(null, '', location.pathname + '?megaraid=' + BOSS); } catch (e) {} }
      if (typeof BOSS_NOW !== 'undefined') BOSS_NOW = BOSS;
      const mons = rows.map(x => x.m);
      const added = mons.filter(m => !S.mons.includes(m)); added.forEach(m => S.mons.push(m));
      const snap = mons.map(m => BASE.get(m.uid) || JSON.stringify(m));
      const origTeam = S.team;
      const eff = i => { const o = JSON.parse(snap[i]); const x = rows[i]; return { rank: x.r !== '' ? +x.r : (o.rank || 0), taste: x.t === 'none' ? null : (x.t ? TASTE[x.t] : o.taste || null), level: lv ? Math.max(100, o.level) : o.level, o }; };
      const apply = ov => mons.forEach((m, i) => {
        const o = JSON.parse(snap[i]); for (const k of Object.keys(m)) delete m[k]; Object.assign(m, o);
        const e = eff(i); m.rank = e.rank; if (e.taste) m.taste = e.taste; else delete m.taste; m.level = e.level;
        { const x = rows[i]; const bo = window.__pcBan && window.__pcBan[x.si]; if (bo && bo.uid === m.uid) m.ban = bo.ban.slice(); }
        if (ov && ov.i === i) { if (ov.rank != null) m.rank = ov.rank; if (ov.taste) m.taste = TASTE[ov.taste]; if (ov.level) m.level = ov.level; }
      });
      const rate = async ov => {
        S.team = mons.map(m => m.uid); let w = 0, sc = 0;
        for (let b = 0; b < N; b++) { apply(ov); G.healTeam(); const r = runBattle(BOSS, tier) || 0; sc += r; if (r === 1) w++; if (b % 5 === 4) await new Promise(r => setTimeout(r, 0)); }
        return { w: w / N, sc: sc / N };
      };
      const say = t => { out.innerHTML = `<p style="font-size:12px">${t}</p>`; };
      say('⏳ 지금 승률 계산 중…');
      const base0 = await rate(null), base = base0.w;
      const vars = [];
      mons.forEach((m, i) => {
        const e = eff(i);
        if (e.rank < 5) vars.push({ i, rank: e.rank + 1, what: `R${e.rank}→R${e.rank + 1}`, kind: 'rank', from: e.rank });
        if (e.rank + 1 < Math.min(5, tier)) vars.push({ i, rank: Math.min(5, tier), what: `R${e.rank}→R${Math.min(5, tier)}`, kind: 'rank', from: e.rank });
        { const s = G.statsOf({ ...e.o, level: 100, taste: undefined }); const k = s.atk >= s.spa ? 'phys' : 'spec', stat = k === 'phys' ? 'atk' : 'spa';
          const up = e.taste && e.taste.up ? (+e.taste.up[stat] || 0) : 0;
          if (!e.taste) vars.push({ i, taste: k, what: `포켓블록 ${k === 'phys' ? '물리' : '특수'} +20% (안 먹인 상태에서)`, kind: 'taste' });
          else if (up < 25) vars.push({ i, taste: k, what: `포켓블록 ${k === 'phys' ? '물리' : '특수'} 최대로 (지금은 덜 먹임)`, kind: 'taste' }); }
        if (e.level < 100) vars.push({ i, level: 100, what: `Lv${e.level}→Lv100`, kind: 'level' });
      });
      const res = [];
      for (let k = 0; k < vars.length; k++) {
        if (window.__pcStop) break;
        say(`⏳ 경우 ${k + 1}/${vars.length} 계산 중… (지금 승률 ${Math.round(base * 100)}%)`);
        const rr = await rate(vars[k]); res.push({ ...vars[k], p: rr.w, sc: rr.sc });
      }
      apply(null); mons.forEach((m, i) => { const o = JSON.parse(snap[i]); for (const k of Object.keys(m)) delete m[k]; Object.assign(m, o); });
      S.team = origTeam; st.zone = null; st.battle = null; st.league = null;
      added.forEach(m => { const j = S.mons.indexOf(m); if (j >= 0) S.mons.splice(j, 1); });
      res.sort((a, b) => (b.p - a.p) || (b.sc - a.sc));
      const prog = x => Math.round(Math.min(1, x / 0.9) * 100);
      const cost = v => {
        if (v.kind !== 'rank' || !U || !U.rankOf) return '';
        try {
          const o = JSON.parse(snap[v.i]);
          let need = 0; for (let r = v.from + 1; r <= v.rank; r++) need += r;
          const info = U.rankOf({ ...o, rank: v.from });
          const kinds = (info.kinds || []).map(k => `${gemLabel(k.key)} ${k.have}개`).join(' / ');
          return ` · 주얼 ${need}개 필요 (보유: ${kinds})`;
        } catch (e) { return ''; }
      };
      const shown = res.filter(v => v.p > base + 1e-9 || (Math.abs(v.p - base) < 1e-9 && v.sc > base0.sc + 0.005));
      out.innerHTML = `<div style="margin:8px 0;padding:8px;border:1px solid #dfe3ee;border-radius:8px">
        <b>투자 효과</b> <span style="font-size:12px;color:#666">지금 승률 ${Math.round(base * 100)}% · 평균 진행도 ${prog(base0.sc)}% · 각 ${N}판 · 한 마리씩만 바꿨을 때</span>
        ${shown.length ? '' : '<div style="font-size:13px;margin:6px 0">😶 한 마리만 바꿔서 승률이 오르는 투자는 없어 (팀 구성을 바꿔야 할 수도)</div>'}${shown.map(v => { const o = JSON.parse(snap[v.i]); const d = Math.round((v.p - base) * 100); const p = Math.round(v.p * 100); const g = Math.round((v.sc - base0.sc) * 100);
          return `<div style="margin:6px 0"><div style="font-size:13px"><b>${nm(o.id)}${o.shiny ? '★' : ''}</b> ${v.what} → 승률 <b>${p}%</b> <span style="color:${d > 0 ? '#16a34a' : d < 0 ? '#dc2626' : '#666'}">(${d > 0 ? '+' : ''}${d}%p)</span> · 진행도 ${g > 0 ? '+' : ''}${g}<span style="font-size:11px;color:#666">${cost(v)}</span></div>
          <div style="height:6px;background:#eef1fb;border-radius:3px"><div style="height:6px;width:${Math.max(p, 2)}%;background:${d > 0 ? '#4a6cf7' : g > 0 ? '#9fb0f5' : '#c7cbe0'};border-radius:3px"></div></div></div>`; }).join('')}
        <div style="font-size:11px;color:#666">진행도 = 이기기 전까지 보스(리그는 상대)를 얼마나 몰아붙였는지. 승률이 둘 다 0%일 때 어느 쪽이 더 가까운지 비교용 · ±5%p 정도는 운 차이일 수 있어.</div></div>`;
      busy = false; btn.disabled = false;
    };
  })();

  // ===== 기술 잠금 추천 =====
  (() => {
    const q = s => ROOT.querySelector(s), qa = s => [...ROOT.querySelectorAll(s)];
    const invBtn = q('#pcinvbtn'); if (!invBtn) return;
    const btn = document.createElement('button');
    btn.id = 'pcbanbtn'; btn.textContent = '🔒 기술 잠금 추천';
    invBtn.after(' ', btn);
    const out = document.createElement('div'); out.id = 'pcbanrec';
    (q('#pcinv') || q('#pcres') || q('#results')).before(out);
    const mvName = k => (A.MOVES[k] && A.MOVES[k].name) || k;
    let busy = false;
    btn.onclick = async () => {
      if (busy) return;
      const bossSel = q('.pcboss') || q('#boss'), tierSel = q('.pctier') || q('#tier'), nSel = q('.pcn') || q('#runs'), lvc = q('.pclv') || q('#lv100');
      const BOSS = parseBoss(bossSel.value), tier = +tierSel.value, N = MOBILE ? Math.min(20, +nSel.value) : Math.max(30, +nSel.value), lv = lvc.checked;
      const rows = qa('.pcm').map((inp, i) => ({ si: i, raw: inp.value.trim(), m: byLabel.get(inp.value.trim()), r: qa('.pcr')[i].value, t: qa('.pct')[i].value })).filter(x => x.raw);
      if (!rows.length || rows.some(x => !x.m)) { out.innerHTML = '<p>❌ 팀 칸을 목록에서 채워줘</p>'; return; }
      busy = true; btn.disabled = true; window.__pcStop = false;
      if (!isLeague(BOSS)) { try { history.replaceState(null, '', location.pathname + '?megaraid=' + BOSS); } catch (e) {} }
      if (typeof BOSS_NOW !== 'undefined') BOSS_NOW = BOSS;
      const mons = rows.map(x => x.m);
      const added = mons.filter(m => !S.mons.includes(m)); added.forEach(m => S.mons.push(m));
      const snap = mons.map(m => BASE.get(m.uid) || JSON.stringify(m));
      const origTeam = S.team;
      const curBan = i => { const bo = window.__pcBan && window.__pcBan[rows[i].si]; const o = JSON.parse(snap[i]); return (bo && bo.uid === mons[i].uid) ? bo.ban.slice() : (o.ban || []).slice(); };
      const apply = ov => mons.forEach((m, i) => {
        const o = JSON.parse(snap[i]); for (const k of Object.keys(m)) delete m[k]; Object.assign(m, o);
        const x = rows[i];
        m.rank = x.r !== '' ? +x.r : (o.rank || 0);
        const tt = x.t === 'none' ? null : (x.t ? TASTE[x.t] : o.taste || null); if (tt) m.taste = tt; else delete m.taste;
        m.level = lv ? Math.max(100, o.level) : o.level;
        m.ban = ov && ov.i === i ? ov.ban.slice() : curBan(i);
      });
      // 판마다 어떤 기술을 썼는지 셈
      const rate = async (ov, track) => {
        S.team = mons.map(m => m.uid); let w = 0, sc = 0;
        const used = mons.map(() => ({}));
        if (track) window.__pcEv = e => { if (e.type === 'attack' && e.move) { const j = mons.findIndex(m => m.uid === e.uid); const k = e.move.key; if (j >= 0 && k) used[j][k] = (used[j][k] || 0) + 1; } };
        try {
          for (let b = 0; b < N; b++) { if (window.__pcStop) break; apply(ov); G.healTeam(); const r = runBattle(BOSS, tier) || 0; sc += r; if (r === 1) w++; if (b % 5 === 4) await new Promise(r => setTimeout(r, 0)); }
        } finally { window.__pcEv = null; }
        return { w: w / N, sc: sc / N, used };
      };
      const say = t => { out.innerHTML = `<p style="font-size:12px">${t}</p>`; };
      say('⏳ 지금 승률이랑 쓰는 기술 확인 중…');
      const base = await rate(null, true);
      const vars = [];
      mons.forEach((m, i) => {
        const cb = curBan(i);
        const top = Object.entries(base.used[i]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
        for (const k of top) vars.push({ i, ban: [...cb, k], what: `<b>${mvName(k)}</b> 잠금`, used: top });
        if (top.length >= 2) vars.push({ i, ban: [...cb, ...top], what: `<b>${mvName(top[0])}</b>·<b>${mvName(top[1])}</b> 둘 다 잠금`, used: top });
        if (cb.length) vars.push({ i, ban: [], what: `지금 잠금 전부 풀기 (${cb.map(mvName).join(', ')})`, used: top });
      });
      const res = [];
      for (let k = 0; k < vars.length; k++) {
        if (window.__pcStop) break;
        say(`⏳ 경우 ${k + 1}/${vars.length} 계산 중… (지금 승률 ${Math.round(base.w * 100)}%)`);
        const rr = await rate(vars[k], true);
        const nu = Object.entries(rr.used[vars[k].i]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => mvName(x[0]));
        res.push({ ...vars[k], p: rr.w, sc: rr.sc, now: nu });
      }
      mons.forEach((m, i) => { const o = JSON.parse(snap[i]); for (const k of Object.keys(m)) delete m[k]; Object.assign(m, o); });
      S.team = origTeam; st.zone = null; st.battle = null; st.league = null;
      added.forEach(m => { const j = S.mons.indexOf(m); if (j >= 0) S.mons.splice(j, 1); });
      res.sort((a, b) => (b.p - a.p) || (b.sc - a.sc));
      const usedLine = mons.map((m, i) => { const o = JSON.parse(snap[i]); const t = Object.entries(base.used[i]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => mvName(x[0])); return `${nm(o.id)}${o.shiny ? '★' : ''}: ${t.join(', ') || '-'}`; }).join(' · ');
      const good = res.filter(v => v.p - base.w >= 0.07 || (v.p === base.w && v.sc - base.sc >= 0.05));
      out.innerHTML = `<div style="margin:8px 0;padding:8px;border:1px solid #dfe3ee;border-radius:8px">
        <b>기술 잠금 추천</b> <span style="font-size:12px;color:#666">지금 승률 ${Math.round(base.w * 100)}% · 각 ${N}판 · 한 마리씩만 바꿨을 때</span>
        <div style="font-size:11px;color:#666;margin:4px 0">지금 주로 쓰는 기술 → ${usedLine}</div>
        <div style="font-size:13px;margin:4px 0">${good.length ? `👉 추천: ${good.slice(0, 3).map(v => `${nm(JSON.parse(snap[v.i]).id)} ${v.what.replace(/<[^>]+>/g, '')}`).join(' / ')}` : '👉 잠가서 확실히 좋아지는 건 없어. 게임이 고르는 기술 그대로 쓰면 돼.'}</div>
        ${res.map(v => { const o = JSON.parse(snap[v.i]); const d = Math.round((v.p - base.w) * 100); const p = Math.round(v.p * 100);
          return `<div style="margin:6px 0"><div style="font-size:13px"><b>${nm(o.id)}${o.shiny ? '★' : ''}</b> ${v.what} → 승률 <b>${p}%</b> <span style="color:${d > 0 ? '#16a34a' : d < 0 ? '#dc2626' : '#666'}">(${d > 0 ? '+' : ''}${d}%p)</span> · 진행도 ${Math.round((v.sc - base.sc) * 100) > 0 ? '+' : ''}${Math.round((v.sc - base.sc) * 100)} <span style="font-size:11px;color:#666">대신 쓴 기술: ${v.now.join(', ') || '-'}</span> <button class="pcbanuse" data-i="${v.i}" data-b="${v.ban.join(',')}" style="font-size:11px;padding:1px 6px">이걸로 설정</button></div>
          <div style="height:6px;background:#eef1fb;border-radius:3px"><div style="height:6px;width:${Math.max(p, 2)}%;background:${d > 0 ? '#4a6cf7' : '#c7cbe0'};border-radius:3px"></div></div></div>`; }).join('')}
        <div style="font-size:11px;color:#666">진행도 = 보스를 얼마나 몰아붙였는지(승률이 0%끼리일 때 비교용) · ±5%p 정도는 운 차이일 수 있어 · [이걸로 설정]을 누르면 그 칸의 기술 잠금에 바로 들어가 (게임 안 잠금은 직접 바꿔줘).</div></div>`;
      out.querySelectorAll('.pcbanuse').forEach(b2 => b2.onclick = () => {
        const i = +b2.dataset.i; const si = rows[i].si; const ban = b2.dataset.b ? b2.dataset.b.split(',') : [];
        window.__pcBan = window.__pcBan || {}; window.__pcBan[si] = { uid: mons[i].uid, ban };
        const mb = qa('.pcmv')[si]; if (mb) mb.textContent = ban.length ? `기술 🔒${ban.length}` : '기술';
        b2.textContent = '✓ 설정됨';
      });
      busy = false; btn.disabled = false;
    };
  })();

  // 다른 보스·단계로 바꾸거나 새로 돌리면 이전 분석 결과 지우기
  (() => {
    const q = s => ROOT.querySelector(s);
    const clear = () => ['#pcinv', '#pcbanrec'].forEach(id => { const e = q(id); if (e) e.innerHTML = ''; });
    [q('#pcrec'), q('#pcrun') || q('#run')].forEach(b => b && b.addEventListener('click', clear));
    [q('.pcboss') || q('#boss'), q('.pctier') || q('#tier')].forEach(s => s && s.addEventListener('change', clear));
    const rc = q('#pcrecout'); const bs = q('.pcboss') || q('#boss'), ts = q('.pctier') || q('#tier');
    [bs, ts].forEach(s => s && s.addEventListener('change', () => { if (rc) rc.innerHTML = ''; const m = q('#pcrecmsg'); if (m) m.textContent = ''; }));
  })();

  // ===== 게임코너 슬롯 (고정 난수 예측) =====
  (() => {
    const q = s => ROOT.querySelector(s);
    const host = ROOT === document ? document.getElementById('stepSim') : ROOT;
    if (!G.fixedRoll) return;
    const REELS = ['seven berry psy koki pika bar magneti berry psy koki seven pika magneti berry koki psy bar pika magneti berry', 'bar psy seven koki berry magneti pika koki psy bar berry magneti seven pika koki psy berry magneti pika koki', 'koki seven psy berry magneti pika bar koki psy berry magneti psy pika koki bar berry magneti psy pika koki'].map(x => x.split(' '));
    const LE = REELS[0].length;
    const PAY = { seven: 220, bar: 66, pika: 15, magneti: 12, psy: 10, koki: 8, berry: 6 };
    const SYM = { seven: '7', bar: 'BAR', pika: '피카츄', magneti: '코일', psy: '고라파덕', koki: '콘치', berry: '열매' };
    const LINES = [[1, 1, 1], [0, 0, 0], [2, 2, 2], [0, 1, 2], [2, 1, 0]];
    const NL = { 1: 1, 2: 3, 3: 5 };
    const BETS = [1, 5, 10, 50, 100, 250];
    const md = (a, n) => ((a % n) + n) % n;
    const spin = (key, n, ua) => {
      const st = [0, 1, 2].map(r => Math.min(LE - 1, Math.floor(G.fixedRoll('slot', key + ':' + n, r) * LE)));
      const g = st.map((p, r) => [0, 1, 2].map(t => REELS[r][md(p + t, LE)]));
      let tot = 0, big = '';
      for (const L of LINES.slice(0, NL[ua])) {
        const x = L.map((t, k) => g[k][t]);
        if (x[0] === x[1] && x[1] === x[2]) { tot += PAY[x[0]]; if (PAY[x[0]] > (PAY[big] || 0)) big = x[0]; }
        else if (x[0] === 'berry' && x[1] === 'berry') tot += 2;
        else if (x[0] === 'koki' && x[1] === 'koki') tot += 1;
      }
      return { tot, big };
    };
    const readSave = () => {
      try {
        const raw = localStorage.getItem('gachamon-save-v1');
        if (raw) { const j = JSON.parse(raw); const sv = A.SaveWire && A.SaveWire.unpack ? A.SaveWire.unpack(j) : j; if (sv && sv.casino) return sv; }
      } catch (e) {}
      return S;
    };
    const fmt = n => Math.round(n).toLocaleString('ko-KR');
    const w = document.createElement('div');
    w.id = 'secSL'; w.style.cssText = 'margin-top:12px;padding:8px;background:#fff7e6;border-radius:8px';
    w.innerHTML = `<b>게임코너 슬롯 계산기</b>
      <div style="font-size:12px;color:#555;margin:4px 0">슬롯 결과는 <b>배율마다</b> 정해진 순서대로 나와 (고정 난수). 그래서 다음에 뭐가 나올지 미리 계산할 수 있어. 한 판 값은 2,500원 × 배율이야.</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0">
        <label style="font-size:12px">목표 코인 <input id="slgoal" type="number" min="0" step="100" value="5000" style="width:80px"></label>
        <label style="font-size:12px">쓸 돈 최대 <input id="slbud" type="number" min="0" step="1000000" style="width:110px" placeholder="비우면 가진 돈"></label>
        <label style="font-size:12px">미리보기 <select id="sllook"><option>200</option><option selected>500</option><option>1000</option></select>판</label>
        <button id="slrun">계산</button></div>
      <div id="slbets" style="display:flex;gap:4px 10px;flex-wrap:wrap;align-items:center;margin:6px 0;font-size:13px"><b style="font-size:12px">쓸 배율</b>${BETS.map(b => `<label style="display:inline-flex;align-items:center;gap:3px;padding:4px 0"><input type="checkbox" class="slbet" value="${b}"${(window.__slOff || []).includes(b) ? '' : ' checked'}> ×${b}</label>`).join('')}<button id="slall" style="font-size:12px">전부 켜기</button></div>
      <div id="sltot"></div>
      <div id="slout" style="font-size:13px"></div>
      <div style="font-size:11px;color:#666;margin-top:6px">[계산]을 누를 때마다 이 브라우저의 최신 세이브를 다시 읽어 (새로고침 필요 없음). 다른 기기에서 돌렸으면 그 기기 세이브가 넘어온 뒤에 계산해 · 앱은 세이브를 다시 붙여넣기. 중간에 다른 배율로 한 판이라도 돌리면 그 배율의 순서만 한 칸 넘어가.</div>`;
    host.appendChild(w);
    // 지금까지 슬롯에 쓴 돈·번 코인 (게임이 세이브에 적어 두는 누적 기록)
    const total = sv => {
      const n = (sv.casino && sv.casino.n) || {}, sq = n.sq || {}, spent = +n.spent || 0, won = +n.won || 0, spins = +n.spins || 0;
      if (!spins) { q('#sltot').innerHTML = '<div style="font-size:12px;color:#666;margin:6px 0">아직 슬롯을 돌린 기록이 없어.</div>'; return; }
      const big = m => m >= 1e8 ? `${(m / 1e8).toFixed(2)}억` : m >= 1e4 ? `${fmt(m / 1e4)}만` : fmt(m);
      const rows = BETS.map(b => [b, Math.floor(+sq[`${b}x3`] || 0)]).filter(x => x[1]);
      q('#sltot').innerHTML = `<div style="background:#fff;border:1px solid #f1dfb8;border-radius:8px;padding:8px 10px;margin:6px 0;font-size:13px"><b>💸 지금까지 슬롯에 쓴 돈</b><div style="font-size:20px;font-weight:800;color:#dc2626">${fmt(spent)}원</div>
        <div>${fmt(spins)}판 · 받은 코인 <b>${fmt(won)}</b>개${won ? ` · 코인 1개에 평균 <b>${fmt(spent / won)}원</b>` : ''}</div>
        ${rows.length ? `<details style="margin-top:4px"><summary style="font-size:12px">배율별로 보기</summary><div style="font-size:12px;color:#444">${rows.map(([b, c]) => `×${b}: ${fmt(c)}판 · ${big(c * 2500 * b)}원`).join('<br>')}<br><span style="color:#888">순번 기록이 생기기 전에 돌린 판은 배율별엔 안 들어가</span></div></details>` : ''}</div>`;
    };
    const betsOn = () => [...w.querySelectorAll('.slbet')].filter(c => c.checked).map(c => +c.value);
    const betChange = () => { const on = betsOn(); window.__slOff = BETS.filter(b => !on.includes(b)); if (q('#slout').innerHTML) q('#slrun').click(); };
    w.querySelectorAll('.slbet').forEach(c => { c.onchange = betChange; });
    try { total(readSave()); } catch (e) {}
    q('#slall').onclick = () => { w.querySelectorAll('.slbet').forEach(c => { c.checked = true; }); betChange(); };
    q('#slrun').onclick = () => {
      const USE = betsOn();
      if (!USE.length) { q('#slout').innerHTML = '<div style="color:#dc2626">배율을 하나 이상 체크해 줘.</div>'; return; }
      const sv = readSave(); total(sv);
      const sq = (sv.casino && sv.casino.n && sv.casino.n.sq) || {};
      const money = +sv.money || 0;
      const coins = (() => { try { return (sv.items && (sv.items.coin || sv.items['coin'])) || G.itemCount('coin'); } catch (e) { return 0; } })();
      const goal = Math.max(0, +q('#slgoal').value || 0);
      const budget = q('#slbud').value ? +q('#slbud').value : money;
      const LOOK = +q('#sllook').value;
      // 조합마다 앞으로 LOOK판 결과
      const seqs = [];
      for (const ua of [3]) for (const bet of USE) {  // 게임엔 줄 수 고르는 버튼이 없어서 항상 5줄
        const key = `${bet}x${ua}`, n0 = Math.max(0, Math.floor(+sq[key] || 0));
        const r = []; for (let k = 0; k < LOOK; k++) r.push(spin(key, n0 + k, ua));
        seqs.push({ key, bet, ua, n0, r, pos: 0 });
      }
      // 욕심쟁이 계획: 돈 대비 코인이 가장 좋은 구간부터
      let left = budget, got = 0; const plan = [];
      for (let guard = 0; guard < 200 && got < goal; guard++) {
        let best = null;
        for (const s of seqs) {
          const maxLen = Math.min(LOOK - s.pos, Math.floor(left / (2500 * s.bet)));
          let cum = 0;
          for (let k = 1; k <= maxLen; k++) {
            cum += s.r[s.pos + k - 1].tot;
            const e = cum / k;
            if (cum > 0 && (!best || e > best.e + 1e-9)) best = { s, k, e, cum };
          }
        }
        if (!best) break;
        let { s, k, cum } = best;
        if (got + cum * s.bet >= goal) { let c2 = 0; for (let j = 1; j <= k; j++) { c2 += s.r[s.pos + j - 1].tot; if (got + c2 * s.bet >= goal) { k = j; cum = c2; break; } } }
        const cost = 2500 * s.bet * k, gain = cum * s.bet;
        const bigs = s.r.slice(s.pos, s.pos + k).map((x, i) => x.big === 'seven' || x.big === 'bar' ? `${i + 1}판째 ${SYM[x.big]}` : '').filter(Boolean);
        plan.push({ s, from: s.pos, k, cost, gain, e: cum / k, bigs });
        s.pos += k; left -= cost; got += gain;
      }
      const avg5 = (() => { let t = 0; for (let a = 0; a < LE; a++) for (let b = 0; b < LE; b++) for (let c = 0; c < LE; c++) { const g = [a, b, c].map((p, r) => [0, 1, 2].map(x => REELS[r][md(p + x, LE)])); for (const L of LINES) { const x = L.map((tt, kk) => g[kk][tt]); if (x[0] === x[1] && x[1] === x[2]) t += PAY[x[0]]; else if (x[0] === 'berry' && x[1] === 'berry') t += 2; else if (x[0] === 'koki' && x[1] === 'koki') t += 1; } } return t / LE ** 3; })();
      const per = e => `${(e / 2.5).toFixed(2)}코인/1천원`;
      const totCost = plan.reduce((a, p) => a + p.cost, 0);
      const next = seqs.filter(s => s.ua === 3).map(s => {
        const i7 = s.r.findIndex(x => x.big === 'seven'), ib = s.r.findIndex(x => x.big === 'bar');
        const first10 = s.r.slice(0, 10).map(x => x.tot ? `<b>${x.tot}</b>` : '·').join(' ');
        return `<tr><td>×${s.bet}</td><td style="text-align:right">${s.n0}</td><td>${i7 >= 0 ? `${i7 + 1}판째 (+${fmt(220 * s.bet)})` : '-'}</td><td>${ib >= 0 ? `${ib + 1}판째` : '-'}</td><td style="font-size:11px">${first10}</td></tr>`;
      }).join('');
      q('#slout').innerHTML = `
        <div style="margin:4px 0">돈 <b>${fmt(money)}</b>원 · 코인 <b>${fmt(coins)}</b> · 그냥 아무렇게나 돌리면 평균 ${per(avg5)}</div>
        <div style="margin:8px 0 4px;font-weight:700;color:#b45309">🎯 코인 ${fmt(goal)}개 모으는 제일 싼 순서${USE.length < BETS.length ? ` <span style="font-weight:400;font-size:11px;color:#666">(${USE.map(b => '×' + b).join(' ')}만 써서)</span>` : ''}</div>
        ${plan.length ? plan.map((p, i) => `<div style="border-top:1px solid #f1dfb8;padding:5px 0"><b>${i + 1}.</b> 배율 <b>×${p.s.bet}</b>로 <b>${p.k}판</b> 돌리기 <span style="color:#666;font-size:12px">(${p.s.n0 + p.from + 1}~${p.s.n0 + p.from + p.k}번째)</span><br><span style="font-size:12px">돈 -${fmt(p.cost)} → 코인 +${fmt(p.gain)} · ${per(p.e)}${p.bigs.length ? ` · 🎰 ${p.bigs.slice(0, 3).join(', ')}` : ''}</span></div>`).join('')
          + `<div style="border-top:2px solid #f1dfb8;padding:5px 0"><b>합계</b> 돈 -${fmt(totCost)} → 코인 +${fmt(got)} (${per(got / Math.max(1, totCost) * 2500)})${got < goal ? ` · ⚠ 미리보기 ${LOOK}판 안에선 목표까지 못 가. 미리보기를 늘리거나 돈을 더 써야 해` : ''}</div>`
          : '<div>돈이 부족하거나 고른 배율로는 미리보기 안에 코인이 나오는 판이 없어.</div>'}
        <div style="font-size:11px;color:#666">순서대로만 돌리면 돼. 같은 배율 안에선 앞 판을 건너뛸 수 없어서, 대박 앞에 있는 꽝 판 값까지 계산에 들어가 있어.</div>
        <div style="margin:10px 0 4px;font-weight:700">배율별 다음 대박</div>
        <table style="width:100%;font-size:12px;border-collapse:collapse"><tr style="color:#666"><td>배율</td><td style="text-align:right">지금까지</td><td>다음 777</td><td>다음 BAR</td><td>다음 10판 (배율 곱하기 전 코인)</td></tr>${next}</table>`;
    };
  })();

  // ===== 배틀타워 =====
  (() => {
    const q = s => ROOT.querySelector(s);
    const host = ROOT === document ? document.getElementById('stepSim') : ROOT;
    const T = A.Tower; if (!T || !A.Adventure.startTower) return;
    const w = document.createElement('div');
    w.id = 'secTW'; w.style.cssText = 'margin-top:12px;padding:8px;background:#f0fdf4;border-radius:8px';
    w.innerHTML = `<b>배틀타워: 몇 층까지 갈까</b>
      <div style="font-size:12px;color:#555;margin:4px 0">배틀타워는 팀을 고르는 게 아니라, 가진 포켓몬 전부(박스·키우미집·지하, 종류마다 제일 센 한 마리)가 센 순서대로 나가. HP는 층이 바뀌어도 안 차. 층 구성은 주마다 정해져 있어서, 내 포켓몬 그대로 끝까지 돌려서 몇 층에서 끝나는지 봐.</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0">
        <select id="twwk"><option value="0">이번 주</option><option value="1">다음 주 (미리보기)</option></select>
        <select id="twn"><option value="1">1번</option><option value="3" selected>3번</option><option value="5">5번</option></select>
        <button id="twrun">돌려보기</button><span id="twmsg" style="font-size:12px"></span></div>
      <div id="twout" style="font-size:13px"></div>`;
    host.appendChild(w);
    let busy = false;
    q('#twrun').onclick = async () => {
      if (busy) return; busy = true; window.__pcStop = false;
      const shift = +q('#twwk').value * 7 * 864e5, N = +q('#twn').value;
      const say = t => { q('#twmsg', '#cymsg').textContent = t; };
      const keep = JSON.stringify(S.tower || {});
      const real = JSON.parse(keep);
      const dn = Date.now; if (shift) Date.now = () => dn() + shift;
      const res = []; let roster = [], lastLog = null;
      try {
        for (let r = 0; r < N; r++) {
          if (window.__pcStop) break;
          S.tower = JSON.parse(keep); S.tower.run = null;
          st.zone = null; st.battle = null; st.league = null; st.tower = null;
          if (!A.Adventure.startTower(true, 'tower')) { say('❌ 타워를 시작 못 했어 (아직 안 열렸을 수도)'); break; }
          if (!roster.length) roster = (S.tower.run.mons || []).slice(0, 12);
          let end = null, floor = 1, i = 0;
          while (!end && i < 5e6) {
            for (const e of (A.Adventure.step() || [])) { if (e.type === 'towerEnd') { end = e; break; } }
            i++;
            if (i % 1500 === 0) {
              floor = (S.tower.run && S.tower.run.floor) || floor;
              say(`⏳ ${r + 1}/${N}번째 · ${floor}층…`);
              await new Promise(r2 => setTimeout(r2, 0));
              if (window.__pcStop) break;
            }
          }
          if (end) res.push(end.floor);
        }
      } finally {
        Date.now = dn; st.tower = null; st.battle = null; st.zone = null; S.tower = JSON.parse(keep);
      }
      busy = false;
      if (!res.length) { if (!q('#twmsg').textContent.startsWith('❌')) say('중지했어'); return; }
      say('✅ 완료');
      const mn = Math.min(...res), mx = Math.max(...res), av = res.reduce((a, b) => a + b, 0) / res.length;
      const wk = T.weekKey ? (() => { const d0 = Date.now; if (shift) Date.now = () => d0() + shift; const k = T.weekKey(); Date.now = d0; return k; })() : '';
      const best = real.best || {}, thisWk = best.week === wk;
      let th = ''; try { const f = T.floorOf(Math.round(av), wk); th = (f.theme || []).map(x => ({ normal: '노말', fire: '불꽃', water: '물', grass: '풀', electric: '전기', ice: '얼음', fighting: '격투', poison: '독', ground: '땅', flying: '비행', psychic: '에스퍼', bug: '벌레', rock: '바위', ghost: '고스트', dragon: '드래곤', dark: '악', steel: '강철', fairy: '페어리' })[x] || x).join('·'); } catch (e) {}
      q('#twout').innerHTML = `<div style="margin:4px 0">📅 ${wk} 주 · <b style="font-size:16px;color:#15803d">${mn === mx ? mn : `${mn}~${mx}`}층</b> <span style="color:#666">(평균 ${av.toFixed(1)}층 · ${res.length}번: ${res.join(', ')})</span></div>
        <div style="font-size:12px">${thisWk ? `이번 주 실제 최고 기록: <b>${best.floor}층</b>${mx > best.floor ? ` → 지금 다시 도전하면 <b>${mn > best.floor ? '확실히' : '아마'}</b> 기록 갱신` : ''}` : (best.floor ? `지난 최고 기록: ${best.floor}층 (${best.week} 주)` : '')}${th ? ` · 그 근처 층 타입: ${th}` : ''}</div>
        <div style="font-size:12px;color:#555;margin-top:4px">먼저 나가는 포켓몬 (센 순): ${roster.map(m => `${nm(m.id)}${m.shiny ? '★' : ''}`).join(' · ')}</div>
        <div style="font-size:11px;color:#666;margin-top:4px">한 번 돌릴 때마다 결과가 조금씩 달라 (급소·명중 운). 타워 기록은 시작할 때 포켓몬 상태로 정해져서, 그 뒤에 잡거나 키운 포켓몬은 다음 도전부터 반영돼.</div>`;
    };
  })();

  // ===== 오늘 (매일 아침 8시 초기화되는 것들) =====
  (() => {
    const q = s => ROOT.querySelector(s);
    const host = ROOT === document ? document.getElementById('stepSim') : ROOT;
    const DAYURL = ((A.CONFIG && A.CONFIG.DAY_FILE && A.CONFIG.DAY_FILE.URL) || 'https://qglircqqrtgdvxawisoz.supabase.co/storage/v1/object/public/day/');
    const RK = { kanto: '관동', johto: '성도', hoenn: '호연', sinnoh: '신오', unova: '하나', kalos: '칼로스' };
    const TY = { normal: '노말', fire: '불꽃', water: '물', grass: '풀', electric: '전기', ice: '얼음', fighting: '격투', poison: '독', ground: '땅', flying: '비행', psychic: '에스퍼', bug: '벌레', rock: '바위', ghost: '고스트', dragon: '드래곤', dark: '악', steel: '강철', fairy: '페어리' };
    const TASTEK = { atk: '매운맛(공격)', def: '신맛(방어)', spa: '떫은맛(특공)', spd: '쓴맛(특방)', spe: '단맛(스피드)' };
    const UTK = { flooded: '침수', volcanic: '화산', crystal: '수정', dark: '어둠', ancient: '고대', galleries: '갱도', lush: '수풀', industrial: '공업', frozen: '빙결', ossuary: '유골', hideout: '아지트', meteor: '운석' };
    const w = document.createElement('div');
    w.id = 'secDY'; w.style.cssText = 'margin-top:12px;padding:8px;background:#fff8f0;border-radius:8px';
    w.innerHTML = `<b>📅 오늘 할 것</b> <span id="dyclk" style="font-size:12px;color:#666"></span> <button id="dyref" style="font-size:12px">새로고침</button>
      <div id="dyout" style="font-size:13px;margin-top:4px">불러오는 중…</div>
      <div style="font-size:11px;color:#666;margin-top:6px">게임이 쓰는 '오늘 파일'(서버 공개 파일)이랑 이 브라우저의 최신 세이브를 읽어서 보여줘 · 1분마다 저절로 갱신, 아침 8시(파리 자정)에 날이 바뀌면 새로 받아와 · ✅ = 오늘 이미 함</div>`;
    host.appendChild(w);
    const getFetch = () => { try { const f = document.createElement('iframe'); f.style.display = 'none'; document.body.appendChild(f); return f.contentWindow.fetch.bind(f.contentWindow); } catch (e) { return window.fetch; } };
    const F = getFetch();
    // 게임 날짜 = 파리 시간 기준
    const parisDay = (t = Date.now()) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(t)).map(x => [x.type, x.value])); return `${p.year}-${p.month}-${p.day}`; };
    const msToReset = () => { const now = Date.now(); const d0 = parisDay(now); let lo = now, hi = now + 26 * 3600e3; while (hi - lo > 60e3) { const mid = (lo + hi) / 2; if (parisDay(mid) === d0) lo = mid; else hi = mid; } return hi - now; };
    const hm = ms => { const m = Math.max(0, Math.round(ms / 60e3)); return `${Math.floor(m / 60)}시간 ${m % 60}분`; };
    let cache = { day: null, data: null };
    let synced = false;
    const loadDay = async day => {
      if (cache.day === day && cache.data) return cache.data;
      try { const r = await F(DAYURL + day + '.json', { cache: 'no-cache' }); if (r.ok) { const j = await r.json(); if (j && j.day === day) { cache = { day, data: j }; return j; } } } catch (e) {}
      try { const j = JSON.parse(localStorage.getItem('pokecatch.dayfile')); if (j && j.day === day) { cache = { day, data: j }; return j; } } catch (e) {}
      return null;
    };
    const readSave = () => { try { const raw = localStorage.getItem('gachamon-save-v1'); if (raw) { const j = JSON.parse(raw); if (j && j.mons) return j; } } catch (e) {} return S; };
    const nmS = id => (G.DEX[id] && G.DEX[id].name) || ('#' + id);
    const render = async () => {
      const day = parisDay();
      q('#dyclk').textContent = `· 게임 날짜 ${day} · 초기화까지 ${hm(msToReset())}`;
      const j = await loadDay(day), sv = readSave();
      const parts = [];
      // 일일 레이드
      if (j && j.raids && j.raids.days && j.raids.days[day]) {
        const today = j.raids.days[day], done = (sv.raids && sv.raids.done) || {};
        const shinySeen = sv.seenShiny || {};
        parts.push(`<div style="margin:6px 0 2px;font-weight:700">⚔ 일일 레이드</div>` + Object.entries(today).map(([reg, id]) => {
          const did = done[`${reg}|${day}`];
          const own = (sv.mons || []).filter(m => m.id === id);
          const sh = shinySeen[id] || own.some(m => m.shiny);
          return `<div>${did ? '✅' : '⬜'} ${RK[reg] || reg}: <b>${nmS(id)}</b> <span style="font-size:11px;color:#888">${sh ? '이로치 있음' : '<b style="color:#d97706">이로치 없음</b>'}${own.length ? '' : ' · 미보유'}</span></div>`;
        }).join(''));
      } else parts.push('<div style="color:#999">일일 레이드 정보를 못 받았어 (게임을 한 번 켜면 생겨)</div>');
      // 사탕공장 · 포켓블록 보스
      if (j && j.candy && j.candy.day === day) {
        const c = sv.candy || {}; const runs = c.played === day ? (c.runs || 1) : (c.last && c.last.day === day ? 1 : 0);
        let per = 1; try { per = A.CandyRun.perDay() || 1; } catch (e) {}
        parts.push(`<div style="margin-top:6px">${runs >= per ? '✅' : '⬜'} 🍬 사탕공장: <b>${TY[j.candy.type] || j.candy.type} 테마</b> <span style="font-size:11px;color:#888">오늘 ${runs}/${per}번 · 최고 ${c.best || '-'}층</span></div>`);
      }
      if (j && j.bloc && j.bloc.day === day) {
        const b = sv.bloc || {}; const runs = b.played === day ? (b.runs || 1) : (b.last && b.last.day === day ? 1 : 0);
        let per = 1; try { per = A.BlocBoss.perDay() || 1; } catch (e) {}
        parts.push(`<div>${runs >= per ? '✅' : '⬜'} 🎯 포켓블록 보스: <b>${nmS(j.bloc.boss)}</b> · ${TASTEK[j.bloc.taste] || j.bloc.taste} <span style="font-size:11px;color:#888">오늘 ${runs}/${per}번</span></div>`);
      }
      // 지하
      try {
        const U = A.Underground, ths = [0, 1, 2, 3].map(i => { try { return U.theme(i).key; } catch (e) { return null; } }).filter(Boolean);
        const u = sv.under || {}; const used = u.day === day ? Object.keys(u.used || {}).length : 0;
        parts.push(`<div style="margin-top:6px">⛏ 지하 테마: <b>${ths.map(k => UTK[k] || k).join(' · ')}</b> <span style="font-size:11px;color:#888">오늘 보낸 포켓몬 ${used}마리</span></div>`);
      } catch (e) {}
      // 사파리
      try { const st = A.Adventure.safariType(); if (st) parts.push(`<div>🌿 사파리 오늘 타입: <b>${TY[st] || st}</b></div>`); } catch (e) {}
      // 이번 주
      if (j && j.mega && j.mega.boss) {
        const dow = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', weekday: 'short' }).format(new Date());
        parts.push(`<div style="margin:8px 0 2px;font-weight:700">📆 이번 주</div><div>💎 전설 메가레이드: <b>${nmS(j.mega.boss)}</b> <span style="font-size:11px;color:#888">${dow === 'Tue' ? '<b style="color:#16a34a">오늘(화요일) 열림</b>' : '화요일에만 열려'}</span></div>` + (j.megaNext && j.megaNext.boss ? `<div>➡ 다음 주(${j.megaNext.week}~) 메가레이드: <b>${nmS(j.megaNext.boss)}</b></div>` : ''));
      }
      try {
        const tw = sv.tower || {}, wk = A.Tower.weekKey();
        parts.push(`<div>🗼 배틀타워: 이번 주 최고 <b>${tw.best && tw.best.week === wk ? tw.best.floor + '층' : '아직 안 함'}</b></div>`);
      } catch (e) {}
      // 지금 열린 시간 제한 전설
      try {
        const LZ = A.LegendZones, open = [], shut = [];
        for (const z of [...(LZ.ZONES || []), ...(LZ.ROAM_ZONES || [])]) {
          if (!(z.when || z.moon) || z.noElite) continue;
          let o = false; try { o = LZ.eliteOpen(z); } catch (e) {}
          (o ? open : shut).push(nmS(z.forms ? z.forms[0] : z.id) + (o ? '' : ` <span style="font-size:11px;color:#999">(${(() => { try { return LZ.whenText(z); } catch (e) { return ''; } })()})</span>`));
        }
        if (open.length || shut.length) parts.push(`<div style="margin:8px 0 2px;font-weight:700">🌗 시간 조건 전설 엘리트</div><div>지금 열림: ${open.join(', ') || '없음'}</div><div style="font-size:12px;color:#888">닫힘: ${shut.join(', ') || '없음'}</div>`);
      } catch (e) {}
      q('#dyout').innerHTML = parts.join('');
      // 사탕공장·포록보스 칸 기본값을 오늘 것으로 (한 번만)
      if (j && !synced) {
        synced = true;
        const set = (sel, v) => { const el = ROOT.querySelector(sel); if (el && v != null && [...el.options].some(o => o.value === String(v))) el.value = String(v); };
        if (j.candy && j.candy.day === day) set('#cdty', j.candy.type);
        if (j.bloc && j.bloc.day === day) { set('#blb', j.bloc.boss); set('#blt', j.bloc.taste); }
      }
    };
    q('#dyref').onclick = () => { cache = { day: null, data: null }; render(); };
    render();
    setInterval(() => { if (document.body.contains(w)) render(); }, 60e3);
  })();

  // ===== 세이브 자동 연동 (같은 브라우저의 게임 탭이 저장하면 다시 읽기) =====
  (() => {
    const q = s => ROOT.querySelector(s);
    // 이 브라우저의 게임 세이브가 언제 저장됐는지 — 다른 기기(폰 등)에서 한 건 이 브라우저에서 게임을 열어야 들어옴
    const ageTxt = j => { const t = +(j && j.updatedAt) || 0; if (!t) return ''; const m = Math.round((Date.now() - t) / 60000); const d = new Date(t); const at = `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
      return m > 60 ? ` · <b style="color:#b45309">⚠ 게임 마지막 저장 ${at} (${m >= 1440 ? Math.floor(m / 1440) + '일' : Math.floor(m / 60) + '시간'} 전) — 폰 등 다른 기기에서 했으면 [📱 폰 데이터 불러오기]를 눌러줘</b>` : ` · 게임 저장 ${at}`; };
    const ageTxt0 = () => { try { return ageTxt(JSON.parse(localStorage.getItem('gachamon-save-v1'))); } catch (e) { return ''; } };
    const bar = document.createElement('div');
    bar.id = 'pcsync'; bar.style.cssText = 'font-size:12px;margin:4px 0;padding:4px 6px;border-radius:6px;background:#f1f5f9';
    bar.innerHTML = `<span id="pcsyncmsg">💾 세이브: 시뮬 켤 때 읽음${ageTxt0()}</span> <button id="pcsyncbtn" style="font-size:11px">지금 다시 읽기</button> <button id="pcsyncgame" style="font-size:11px" title="게임을 새 탭으로 열어서 폰(다른 기기) 저장데이터를 이 브라우저로 가져와">📱 폰 데이터 불러오기</button> <label style="font-size:11px"><input type="checkbox" id="pcsyncauto" checked> 게임에서 저장되면 자동으로</label>`;
    const head = q('#pccopy'); (head ? head.parentElement : ROOT.firstElementChild).after(bar);
    const busy = () => [...ROOT.querySelectorAll('[id$="msg"],#pcprog')].some(e => /⏳|🔍|💰|📏|🔄|⬆|🔁|✔ 최종/.test(e.textContent || ''));
    const hhmm = () => { const d = new Date(); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`; };
    const reload = () => {
      let j = null;
      try { const raw = localStorage.getItem('gachamon-save-v1'); if (raw) { j = JSON.parse(raw); if (j && !j.mons && A.SaveWire && A.SaveWire.unpack) j = A.SaveWire.unpack(j); } } catch (e) {}
      if (!j || !j.mons) { q('#pcsyncmsg').textContent = '❌ 세이브를 못 읽었어'; return false; }
      for (const [k, v] of Object.entries(j)) S[k] = v;           // 게임 상태를 최신 세이브로 (없는 키는 그대로 둠)
      const fresh = G.ownedMons().filter(m => G.DEX[m.id]);
      BASE.clear(); for (const m of G.ownedMons()) BASE.set(m.uid, JSON.stringify(m));
      own.length = 0; own.push(...fresh);
      sorted.length = 0; sorted.push(...[...own].sort((a, b) => (b.rank || 0) - (a.rank || 0) || (b.shiny ? 1 : 0) - (a.shiny ? 1 : 0) || b.level - a.level));
      // 칸에 들어 있던 포켓몬은 uid로 다시 맞춤
      const keep = [...ROOT.querySelectorAll('input[list]')].map(inp => { const m = byLabel.get(inp.value.trim()); return [inp, m && m.uid]; });
      byLabel.clear(); LBL.clear(); LBU.clear(); for (const m of own) byLabel.set(label(m), m); guestSync();
      guestSync();
      for (const [inp, uid] of keep) { if (!uid) continue; const m = own.find(x => x.uid === uid) || GUESTS.find(x => x.uid === uid); inp.value = m ? label(m) : ''; }
      q('#pcsyncmsg').innerHTML = `💾 세이브: ${hhmm()}에 다시 읽음 (포켓몬 ${own.length}마리)` + ageTxt(j);
      try { window.__ugRefreshTh && window.__ugRefreshTh(); } catch (e) {}
      return true;
    };
    q('#pcsyncbtn').onclick = () => { if (busy()) { q('#pcsyncmsg').textContent = '⚠ 계산 중엔 못 읽어. 끝나고 눌러줘'; return; } reload(); };
    // 📱 폰 데이터 불러오기 — 게임을 새 탭으로 열기만 함. 저장 선택은 사용자가 직접, 시뮬은 세이브에 안 씀
    let gameWin = null, gameWatch = null;
    q('#pcsyncgame').onclick = () => {
      const before = localStorage.getItem('gachamon-save-v1');
      gameWin = window.__pcOpenGame ? window.__pcOpenGame(location.origin + '/', 'pcsim-game') : null;
      if (!gameWin) { q('#pcsyncmsg').textContent = '❌ 새 탭이 막혔어. 팝업 허용하거나 게임을 직접 열어줘'; return; }
      q('#pcsyncmsg').innerHTML = '🎮 게임 탭을 열었어 — <b>"게임 2개를 찾았어" 창이 뜨면 "다른 기기 또는 브라우저" 쪽(최근 것)을 남기고</b>, 게임이 뜨면 그 탭을 닫아줘. 닫으면 여기서 자동으로 다시 읽어';
      clearInterval(gameWatch);
      gameWatch = setInterval(() => {
        if (!gameWin || !gameWin.closed) return;
        clearInterval(gameWatch); gameWin = null;
        const now = localStorage.getItem('gachamon-save-v1');
        const go = () => { if (busy()) { q('#pcsyncmsg').textContent = '💾 게임 탭 닫힘 — 계산 끝나면 읽을게'; setTimeout(go, 5000); return; } if (reload() && now === before) q('#pcsyncmsg').innerHTML += ' · <span style="color:#b45309">세이브가 안 바뀌었어 (이미 최신이었거나 이 브라우저 쪽을 남겼어)</span>'; };
        go();
      }, 1500);
    };
    let pending = null;
    window.addEventListener('storage', e => {
      if (e.key !== 'gachamon-save-v1') return;
      if (!q('#pcsyncauto').checked) { q('#pcsyncmsg').textContent = '💾 게임에서 새로 저장됨 — [지금 다시 읽기]를 눌러줘'; return; }
      clearTimeout(pending);
      const tryIt = () => { if (busy()) { q('#pcsyncmsg').textContent = '💾 새 세이브 있음 — 계산 끝나면 읽을게'; pending = setTimeout(tryIt, 5000); return; } reload(); };
      pending = setTimeout(tryIt, 3000);
    });
  })();

  // ===== 🎲 순번 (야생 이로치 조우 · 보스 포획 · 메가스톤 · 슈프림 원석) — 세이브만 읽음 =====
  (() => {
    const host = ROOT === document ? document.getElementById('stepSim') : ROOT;
    if (!host || host.querySelector('#secSQ')) return;
    const readSv = () => {
      try { const raw = localStorage.getItem('gachamon-save-v1'); if (raw) { let j = JSON.parse(raw); if (j && !j.mons && A.SaveWire && A.SaveWire.unpack) j = A.SaveWire.unpack(j); if (j && j.trainer) return j; } } catch (e) {}
      return S;
    };
    const B = [24348, 41597, 15337, 49222];
    const H = g => { let a = 1779033703 ^ (B[0] << 16 | B[1]), b = 3144134277 ^ (B[2] << 16 | B[3]); for (let i = 0; i < g.length; i++) { const c = g.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)) / 9007199254740992; };
    const w = document.createElement('div');
    w.id = 'secSQ'; w.style.cssText = 'margin-top:12px;padding:8px;background:#f5f3ff;border-radius:8px';
    w.innerHTML = `<b>🎲 순번표</b> <button id="sqrun" style="font-size:12px">다시 계산</button> <span id="sqmsg" style="font-size:12px;color:#666"></span>
      <div style="font-size:11px;color:#666;margin:4px 0">게임은 계정마다 정해진 순서(고정 난수)로 이로치·알·보스 포획·메가스톤을 정해. 그래서 앞으로 몇 번째에 나오는지 미리 알 수 있어. 숫자는 전부 "지금부터 N번째"야 (다음이 1번째). 세이브만 읽고 아무것도 안 바꿔.</div>
      <div id="sqout" style="font-size:13px"></div>`;
    host.appendChild(w);
    const q = s => ROOT.querySelector(s);
    const own2 = id => { const sv = readSv(), L = [...(sv.mons || []), ...(((sv.pension || {}).mons) || []).map(x => x.mon)].filter(m => m && m.id === id); return L.sort((a, b2) => (b2.rank || 0) - (a.rank || 0))[0] || null; };
    const run = () => {
      const sv = readSv(), T = sv.trainer || {}, M = sv.mega || {};
      const F = (g, k, d = 0) => H(`${T.since ?? ''}:${T.id ?? ''}|${g}|${k}|${d}`);
      const cnt = (o, k) => { const v = o && o[k]; return Array.isArray(v) ? (+v[0] || 0) + (+v[1] || 0) : 0; };
      const own = k => [cnt(M.g, k) > 0 ? 1 : 0, cnt(M.s, k) > 0 ? 1 : 0];
      const L = 5000, row = (a, b) => `<tr><td style="padding:2px 6px 2px 0;white-space:nowrap">${a}</td><td>${b}</td></tr>`, tbl = r => `<table style="border-collapse:collapse;font-size:12px">${r.join('')}</table>`;
      let h = '';
      // 1) 야생 이로치 조우
      const wn = Number.isFinite(sv.wildN) ? sv.wildN : Math.max(0, Math.floor(+(sv.stats && sv.stats.battles) || 0));
      const wl = [];
      for (let k = wn; k < wn + 60000 && wl.length < 12; k++) {
        const r = F('wild', k); if (r >= 1 / 512) continue;
        let need = 0; for (let d = 0; d < 4; d++) need = Math.max(need, F('wildcatch', k, d));
        const cond = r < 1 / 2048 ? '<b style="color:#16a34a">어디서든</b>' : r < 1 / 1024 ? '도감 완성 지방 <b>또는</b> 스타열매' : '도감 완성 지방 <b>+</b> 스타열매';
        wl.push(row(`<b>${(k - wn + 1).toLocaleString()}번째</b> <span style="color:#888">(${(k + 1).toLocaleString()})</span>`, `${cond} · 포획 ${Math.round(Math.pow(need, 4) * 1000) / 10}%`));
      }
      h += `<div style="margin:8px 0 4px;font-weight:700">✨ 야생 이로치 조우 <span style="font-weight:400;font-size:11px;color:#666">지금까지 야생 배틀 ${wn.toLocaleString()}회 · 시간당 약 165~195회</span></div>${tbl(wl)}
        <div style="font-size:11px;color:#666;margin:2px 0 6px">기본 1/2048 · 그 지방 도감을 다 채웠으면 2배 · 스타열매 2배. 포획률은 그 이상으로 던지면 잡히는 값이야 (괄호는 누적 배틀 번호)</div>`;
      // 1.2) 알 이로치·뾰족귀 피츄 — 알을 낳을 때마다 laid가 1씩 오르고, 그 번호의 숫자가 합격선보다 작으면 이로치
      {
        const PC = (A.CONFIG || {}).PENSION || {}, ps = sv.pension || {}, eggs = Array.isArray(ps.eggs) ? ps.eggs : [];
        const laid = Number.isFinite(ps.laid) ? ps.laid : (+(sv.stats && sv.stats.hatched) || 0) + eggs.length;
        const sup = (ps.mons || []).filter(x => x && x.sup && x.mon), dit = sup.map(x => x.mon).find(m => m.id === 132), lift = sup.some(x => x.mon.id === 494) ? 1 : 0;
        const tab = (PC.SUPPORTS && PC.SUPPORTS.eggs && PC.SUPPORTS.eggs.v) || [1], mul = dit && dit.shiny ? tab[Math.min(tab.length - 1, (+dit.rank || 0) + lift)] || 1 : 1;
        const n1 = (PC.SHINY_RATE || 1 / 512) * mul, p1 = (PC.SHINY_PARENT_RATE || 1 / 16) * mul, bm = PC.SHINY_BERRY_MULT || 2, SPK = PC.SPIKY_PICHU, spOwn = !SPK || (sv.dex && sv.dex[SPK.form]);
        const el = [];
        for (let k = laid; k < laid + 1500 && el.length < 14; k++) {
          const v = F('egg', k), spk = !spOwn && F('egg', k, 2) < SPK.rate; if (v >= p1 * bm && !spk) continue;
          const c = v < n1 ? '<b style="color:#16a34a">아무 부모나</b>' : v < Math.min(n1 * bm, p1) ? '이로치 부모 <b>또는</b> 루베열매' : v < p1 ? '<b>이로치 부모</b>' : v < p1 * bm ? '이로치 부모 <b>+</b> 루베열매' : '';
          const r = F('egg', k, 1), slot = [2, 3, 4].map(n => Math.floor(r * n) + 1).join(' · ');
          el.push(row(`<b>${(k - laid + 1).toLocaleString()}번째</b> <span style="color:#888">(${(k + 1).toLocaleString()})</span>`, `${c}${spk ? `${c ? '<br>' : ''}🌟 <b style="color:#b45309">뾰족귀 피츄</b> · 부모가 피카츄나 라이츄` : ''} <span style="color:#888;font-size:11px">뽑히는 부모 칸 ${slot}</span>`));
        }
        const inn = eggs.filter(e => Number.isInteger(e.k)).map(e => { const rt = x => (x.sp ? (+x.sp === 2 ? PC.SHINY_PARENT_RATE || 1 / 16 : PC.SHINY_PARENT_RATE_OLD || .1) : PC.SHINY_RATE || 1 / 512) * (x.bx ? bm : 1) * (x.sd || 1); return `${nm(e.id)} ${F('egg', e.k) < rt(e) ? '✨<b>이로치</b>' : '일반'}${e.two && Number.isInteger(e.two.k) ? ` (쌍둥이 ${F('egg', e.two.k) < rt({ ...e, bx: e.two.bx }) ? '✨<b>이로치</b>' : '일반'})` : ''}`; });
        h += `<div style="margin:8px 0 4px;font-weight:700">🥚 알 이로치 <span style="font-weight:400;font-size:11px;color:#666">지금까지 낳은 알 ${laid.toLocaleString()}개${mul > 1 ? ` · 메타몽★ ×${mul}` : ''}</span></div>${inn.length ? `<div style="background:#fff;border-radius:8px;padding:6px 8px;font-size:12px;margin-bottom:4px">부화 중: ${inn.join(', ')}</div>` : ''}${tbl(el)}
        <div style="font-size:11px;color:#666;margin:2px 0 6px">"N번째로 <b>낳는</b> 알"이야. 부모랑 루베열매는 알을 낳는 순간에 맞춰져 있어야 해. 부모를 여럿 넣으면 그중 하나가 뽑히는데, "뽑히는 부모 칸 1 · 2 · 3"은 부모가 2 · 3 · 4마리일 때 몇 번째 애가 뽑히는지야. 쌍둥이가 나오면 번호를 하나 더 써. 메타몽을 바꾸면 결과가 달라져.</div>`;
      }
      // 1.3) 지라치 소원 · 화석 — 소원은 빈 횟수(v0.6.41부터 wish.n, 그전엔 prep.wishes), 화석·선물 교환 포켓몬은 fossilN으로 정해짐
      {
        const W1 = (A.CONFIG || {}).WISH, W = W1 || (((A.CONFIG || {}).PENSION || {}).SUPPORTS || {}).wish;
        if (W && W.gifts && W.rare) {
          const NMW = { money: n => `돈 ${(n / 1e4).toLocaleString()}만`, 'rare-candy': n => `이상한사탕 ${n}개`, 'exp-candy-big': n => `경험사탕 빅 ${n}개`, geode: n => `<b>${['흔한', '조금 드문', '드문', '전설', '지존'][Math.min(4, n)]} 원석</b>`, hatch: () => '알 즉시 부화', 'belue-berry': n => `루베열매 ${n}개`, 'starf-berry': n => `스타열매 ${n}개`, 'golden-razz-berry': n => `금색라즈열매 ${n}개`, 'berry-sitrus': n => `자뭉열매 ${n}개`, levels: n => `맡긴 애들 레벨 +${n}`, egg: () => '✨<b style="color:#16a34a">이로치 알</b>' };
          const made = Math.max(0, Math.floor(+(sv.wish || {}).n || 0), Math.floor(+((sv.pension || {}).prep || {}).wishes || 0)), ji = own2(385);
          const seq = M => { const L = Object.entries(W.gifts).filter(([, g]) => g.w[M] > 0), sum = f => L.reduce((a, [k, g]) => a + (W.rare.includes(k) === f ? g.w[M] : 0), 0), q2 = (100 - sum(true)) / (sum(false) || 1), T = L.map(([k, g]) => [k, g.n[M], W.rare.includes(k) ? g.w[M] : g.w[M] * q2]), tot = T.reduce((a, x) => a + x[2], 0), o = []; for (let p = made + 1; p <= made + 15; p++) { let r = F('wish', p) * tot; const f = T.find(x => (r -= x[2]) < 0) || T[0]; o.push((NMW[f[0]] || (n => `${f[0]} ${n}`))(f[1])); } return o; };
          const rk = ji ? Math.min(5, +ji.rank || 0) : 0, a = seq(rk), b = seq(5);
          h += `<div style="margin:8px 0 4px;font-weight:700">🌠 지라치 소원 <span style="font-weight:400;font-size:11px;color:#666">${W1 ? '하루에 1번, 지라치 정보 창에서 빌 수 있어' : `키우미집 도우미로 넣으면 ${W.v}시간마다 1번`} · 지금까지 ${made}번 빌었어${ji ? '' : ' · 지라치 없음'}</span></div>
          <details><summary style="font-size:12px">앞으로 15번 보기</summary><table style="border-collapse:collapse;font-size:12px;width:100%"><tr style="color:#666;font-size:11px"><td></td>${rk < 5 ? `<td>${rk}랭 (지금)</td>` : ''}<td>5랭${rk === 5 ? ' (지금)' : '이면'}</td></tr>${b.map((x, i) => `<tr style="border-top:1px solid #eee9fb"><td style="padding:3px 6px 3px 0;white-space:nowrap"><b>${i + 1}번째</b></td>${rk < 5 ? `<td style="padding:3px 6px 3px 0">${a[i]}</td>` : ''}<td>${x}</td></tr>`).join('')}</table></details>
          <div style="font-size:11px;color:#666;margin:2px 0 6px">랭크가 바뀌면 같은 번호라도 받는 게 달라져.${W1 ? ' 랭크를 올린 날엔 올리고 나서 비는 게 좋아.' : ' 소원을 빌면 다음 소원까지 도우미 자리에서 못 빼.'}</div>`;
        }
        const fn = Math.max(0, Math.floor(+sv.fossilN || 0)), fl = []; for (let k = fn; k < fn + 30000 && fl.length < 4; k++) { const v = F('fossil', k); if (v < 1 / 1024) fl.push(row(`<b>${(k - fn + 1).toLocaleString()}번째</b>`, v < 1 / 2048 ? '<b style="color:#16a34a">어디서든</b>' : '그 지방 도감을 다 채웠을 때')); }
        h += `<div style="margin:8px 0 4px;font-weight:700">🦴 화석·선물 교환 이로치 <span style="font-weight:400;font-size:11px;color:#666">지금까지 ${fn.toLocaleString()}마리 (지하에서 나온 화석 포켓몬도 포함)</span></div>${fl.length ? tbl(fl) : '가까운 시일엔 없어'}`;
      }
      // 1.5) 보스 포획 (v0.6.40부터 고정) — 볼을 던질 때마다 bossN이 1씩 오르고, 그 번호로 성공이 정해짐. 이로치·첫 포획이 같은 번호를 씀
      {
        const bn = Math.max(0, Math.floor(+sv.bossN || 0)), list = [], C = A.CONFIG || {}, P1 = (C.LEGENDARY_CAPTURE_RATE || 3) / 255, P2 = P1 * 1.5, P0 = 0.01;
        for (let k = bn + 1; k <= bn + 5000 && list.length < 20; k++) {
          let need = 0; for (let d = 0; d < 4; d++) need = Math.max(need, F('bosscatch', k, d));
          need = Math.pow(need, 4); if (need < P2) list.push([k - bn, k, need]);
        }
        const hm = (n, sec) => { const m = Math.max(1, Math.round(n * sec / 60)); return m < 60 ? `${m}분` : `${Math.round(m / 6) / 10}시간`; };
        const td = (t, c) => `<td style="padding:3px 4px;text-align:center;border-top:1px solid #e9e5fb;${c || ''}">${t}</td>`, ok = '<b style="color:#16a34a">✅</b>', no = '<span style="color:#cbd5e1">–</span>';
        const fs = list.find(x => x[2] < P0), ff = list[0];
        h += `<div style="margin:8px 0 4px;font-weight:700">⚔ 보스 포획 <span style="font-weight:400;font-size:11px;color:#666">지금까지 볼 ${bn.toLocaleString()}개 (포획이 있는 보스를 이길 때마다 1개)</span></div>
        <div style="background:#fff;border-radius:8px;padding:6px 8px;font-size:12px;margin-bottom:4px">다음 이로치 <b>${fs ? `${fs[0].toLocaleString()}번째` : '없음'}</b> · 다음 첫 포획 <b>${ff ? `${ff[0].toLocaleString()}번째${ff[2] >= P1 ? ' (열매 필요)' : ''}` : '없음'}</b></div>
        <table style="border-collapse:collapse;font-size:12px;width:100%"><tr style="color:#666;font-size:11px"><th style="text-align:left;font-weight:600">몇 번째</th><th style="font-weight:600">✨ 이로치<br>1%</th><th style="font-weight:600">첫 포획<br>${(P1 * 100).toFixed(1)}%</th><th style="font-weight:600">첫 포획<br>+열매</th><th style="font-weight:600">시간<br>첫포획~이로치</th></tr>${list.map(([a, k, p]) => `<tr style="${p < P0 ? '' : 'background:#fff7ed'}">${td(`<b>${a.toLocaleString()}번째</b> <span style="color:#888;font-size:11px">(${k.toLocaleString()}번)</span>`, 'text-align:left;white-space:nowrap')}${td(p < P0 ? ok : no)}${td(p < P1 ? ok : no)}${td(ok)}${td(`${hm(a, 24)}~${hm(a, 51)}`, 'color:#666;font-size:11px;white-space:nowrap')}</tr>`).join('')}</table>
        <div style="font-size:11px;color:#666;margin:4px 0 6px">이로치랑 첫 포획은 <b>번호를 같이 써</b>. 번호 하나는 한 번만 쓰고, 지나간 번호는 다시 안 와. 열매는 포획 열매(금색라즈). 시간은 첫 포획 한 판 24초, 이로치전 51초로 계산. 주황 줄은 <b>첫 포획만</b> 되는 번호야 — 그 번호 바로 앞까지 이로치전을 돌리다가 그 판만 첫 포획으로 바꾸면 이로치 쪽 손해가 없어.<br>1% 줄에는 메가 전설·아르세우스 포획도 들어가. 레이드·돌아다니는 전설도 번호를 하나씩 써. 야생 이로치 순번이랑은 따로고, 지거나 포획이 없는 엘리트 I~V는 번호가 안 올라가. 같은 전설을 250번 넘게 놓치면 첫 포획 확률이 판마다 0.1%씩 올라서 잡히는 번호가 더 많아져. 위 표엔 이게 안 들어가 있으니 아래에서 따로 봐.</div>
        <div id="sqpt" style="background:#fff;border-radius:8px;padding:8px;font-size:12px;margin:4px 0 6px"></div>`;
      }
      // 2) 메가 레이드
      const RAIDS = [['slowbronite', '야도란'], ['gyaradosite', '갸라도스'], ['absolite', '앱솔'], ['abomasite', '눈설왕'], ['pidgeotite', '피죤투'], ['manectite', '썬더볼트'], ['altarianite', '파비코리'], ['glalitite', '얼음귀신'], ['sharpedonite', '샤크니아'], ['lucarionite', '루카리오', 1, 1]];
      const r1 = [];
      for (const [k, name, alw, gem] of RAIDS) {
        const n = Math.max(0, Math.floor(+(M.r && M.r[k]) || 0)), o = own(k), g = gem ?? 0.03; let nn = '', ss = '';
        if (o[0] && o[1]) continue;
        if (!o[0]) for (let i = n; i < n + L; i++) { const sh = alw || F('mraid:' + k, i, 0) < 0.1; if (F('mraid:' + k, i, 1) < g && !sh) { nn = i - n + 1; break; } }
        if (!o[1]) for (let i = n; i < n + L; i++) { const sh = alw || F('mraid:' + k, i, 0) < 0.1; if (sh && F('mraid:' + k, i, 1) < g) { ss = i - n + 1; break; } }
        r1.push(row(name, [o[0] ? '' : `일반 ${nn}번째`, o[1] ? '' : `이로치 ${ss}번째`].filter(Boolean).join(' · ')));
      }
      h += `<div style="margin:8px 0 4px;font-weight:700">💎 메가 레이드 (N번째 승리)</div>${r1.length ? tbl(r1) : '전부 보유'}<div style="font-size:11px;color:#666;margin:2px 0 6px">12/15부터 레이드 이로치 스톤에 천장이 생겨서, 천장이 먼저 오면 더 빨리 나올 수 있어</div>`;
      // 3) 야생 메가스톤
      const DROPS = [[['venusaurite'], 'venusaurite', .01, '이상해꽃'], [['charizardite-x', 'charizardite-y'], 'charizardite', .01, '리자몽'], [['blastoisinite'], 'blastoisinite', .01, '거북왕'], [['beedrillite'], 'beedrillite', .01, '독침붕'], [['pinsirite'], 'pinsirite', .03, '쁘사이저'], [['scizorite'], 'scizorite', .03, '핫삼'], [['heracronite'], 'heracronite', .03, '헤라크로스'], [['houndoominite'], 'houndoominite', .015, '헬가'], [['tyranitarite'], 'tyranitarite', .03, '마기라스'], [['sceptilite'], 'sceptilite', .01, '나무킹'], [['blazikenite'], 'blazikenite', .01, '번치코'], [['swampertite'], 'swampertite', .01, '대짱이'], [['mawilite'], 'mawilite', .03, '입치트'], [['aggronite'], 'aggronite', .01, '보스로라'], [['lopunnite'], 'lopunnite', .01, '이어롭']];
      const r2 = [];
      for (const [gems, tag, rate, name] of DROPS) {
        const n = Math.max(0, Math.floor(+(M.n && M.n[tag]) || 0)), st = {}; for (const g of gems) st[g] = own(g);
        const left = () => gems.filter(g => !(st[g][0] && st[g][1])); const seq = [];
        for (let i = n; i < n + L && left().length && seq.length < 4; i++) { if (F('gem:' + tag, i, 0) >= rate) continue; const J = left(), y = J[Math.min(J.length - 1, Math.floor(F('gem:' + tag, i, 1) * J.length))]; const sh = st[y][0] ? 1 : st[y][1] ? 0 : (F('gem:' + tag, i, 2) < 0.1 ? 1 : 0); st[y][sh] = 1; seq.push(`${i - n + 1}번째 ${gems.length > 1 ? (y.endsWith('x') ? 'X ' : 'Y ') : ''}${sh ? '<b>이로치</b>' : '일반'}`); }
        if (seq.length) r2.push(row(name, seq.join(' → ')));
      }
      h += `<div style="margin:8px 0 4px;font-weight:700">🪨 야생 메가스톤 (그 계열을 N번째로 쓰러뜨릴 때 · 포획은 안 셈)</div>${r2.length ? tbl(r2) : '전부 보유'}`;
      // 4) 특정 장소
      const SP = [['gengarite', '팬텀'], ['ampharosite', '전룡'], ['medichamite', '요가램'], ['cameruptite', '폭타'], ['banettite', '다크펫'], ['galladite', '엘레이드']];
      const r3 = [];
      for (const [k, name] of SP) { const n = Math.max(0, Math.floor(+(M.q && M.q[k]) || 0)), st = [...own(k)], seq = []; for (let i = n; i < n + L && !(st[0] && st[1]); i++) { if (F('spot:' + k, i, 0) >= 0.01) continue; const sh = st[0] ? 1 : st[1] ? 0 : (F('spot:' + k, i, 1) < 0.1 ? 1 : 0); st[sh] = 1; seq.push(`${i - n + 1}번째 ${sh ? '<b>이로치</b>' : '일반'}`); } if (seq.length) r3.push(row(name, seq.join(' → '))); }
      h += `<div style="margin:8px 0 4px;font-weight:700">📍 특정 장소 메가스톤 (그 포켓몬을 파티에 넣고 N번째로 들어갈 때 · 15배틀 간격)</div>${r3.length ? tbl(r3) : '전부 보유'}`;
      // 5) 슈프림 원석
      { const KEYS = [['aerodactylite', '프테라'], ['steelixite', '강철톤'], ['sablenite', '깜까미']], st = Object.fromEntries(KEYS.map(([k]) => [k, own(k)])), n = +(sv.under && sv.under.opened && sv.under.opened[4]) || 0, seq = [];
        for (let i = n; i < n + L && seq.length < 6; i++) { const J = KEYS.filter(([k]) => !(st[k][0] && st[k][1])); if (!J.length) break; if (F('geode4', i, 20) >= 0.1) continue; const [y, yn] = J[Math.min(J.length - 1, Math.floor(F('geode4', i, 21) * J.length))], sh = st[y][0] ? 1 : st[y][1] ? 0 : (F('geode4', i, 22) < 0.1 ? 1 : 0); st[y][sh] = 1; seq.push(`${i - n + 1}번째 ${yn} ${sh ? '<b>이로치</b>' : '일반'}`); }
        h += `<div style="margin:8px 0 4px;font-weight:700">⛏ 지하 슈프림 원석 (N번째로 깔 때)</div>${seq.join(' → ') || '전부 보유'}`; }
      q('#sqout').innerHTML = h;
      // 첫 포획 계산기: 놓친 판수 보너스(250판부터 판마다 +0.1%)까지 넣어서, 지금부터 이 전설만 잡으면 몇 판째에 잡히는지
      try {
        const C = A.CONFIG || {}, PT = C.LEGEND_PITY || null, P1 = (C.LEGENDARY_CAPTURE_RATE || 3) / 255, bn = Math.max(0, Math.floor(+sv.bossN || 0)), box = q('#sqpt');
        const Z = (A.LegendZones || {}).ZONES, zs = (Array.isArray(Z) ? Z : Object.values(Z || {})).filter(z => z && G.DEX[z.id] && !z.mega && !z.wb && !((sv.dex || {})[z.id] || {}).caught);
        const tr = id => Math.max(0, Math.floor(+((sv.legTries || {})[id]) || 0)), esc = t => String(t).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
        box.innerHTML = `<b>🎯 첫 포획이 몇 판째인지</b> <span style="color:#666;font-size:11px">놓친 판수 보너스까지 넣은 계산</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0;align-items:center"><select id="sqpz">${zs.map(z => `<option value="${z.id}">${esc(G.DEX[z.id].name)}</option>`).join('')}<option value="">직접 입력</option></select>
          <label>놓친 판 <input id="sqpn" type="number" min="0" style="width:64px"></label> <label>그 전에 다른 보스로 쓸 번호 <input id="sqpk" type="number" min="0" value="0" style="width:64px"></label></div><div id="sqpo" style="line-height:1.7"></div>`;
        const num = id => Math.max(0, Math.min(99999, Math.floor(+q(id).value || 0)));
        const calc = () => {
          const t = num('#sqpn'), sk = num('#sqpk'), find = buff => { for (let k = 1; k <= 5000; k++) { const n = bn + sk + k, rate = (P1 + (PT ? Math.max(0, t + k - 1 - PT.FROM + 1) * PT.STEP : 0)) * buff; let r = 0; for (let d = 0; d < 4; d++) r = Math.max(r, F('bosscatch', n, d)); if (r < Math.pow(rate, 0.25)) return [k, n, rate]; } return null; };
          const line = (nm2, x) => x ? `<div>${nm2}: <b>${x[0].toLocaleString()}판째</b> <span style="color:#666">(${x[1].toLocaleString()}번 · 그때 포획률 ${(x[2] * 100).toFixed(1)}%)</span></div>` : `<div>${nm2}: 5,000판 안에 없어</div>`;
          const a = find(1), b = find(1.5); q('#sqpo').innerHTML = line('열매 없이', a) + line('포획 열매 먹고', b) + (b && b[0] > 1 ? `<div style="color:#666;font-size:11px">샌드백으로 쓸 거면 ${(b[0] - 1).toLocaleString()}판까지는 안 잡혀.</div>` : b ? '<div style="color:#b91c1c;font-size:11px">열매를 먹었으면 바로 다음 판에 잡혀.</div>' : '');
        };
        const pick = () => { const v = q('#sqpz').value; q('#sqpn').value = v ? tr(v) : 0; calc(); };
        q('#sqpz').onchange = pick; q('#sqpn').oninput = q('#sqpk').oninput = calc; pick();
      } catch (e) { const b = q('#sqpt'); if (b) b.textContent = '❌ ' + String(e).slice(0, 80); }
      const d = new Date(); q('#sqmsg').textContent = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')} 세이브 기준`;
    };
    q('#sqrun').onclick = run;
    try { run(); } catch (e) { q('#sqout').textContent = '❌ ' + String(e).slice(0, 80); }
  })();

  // ===== 교환: 마켓 분위기 시간표 + 이로치 교환 성사 확률 =====
  (() => {
    const host = ROOT === document ? document.getElementById('stepSim') : ROOT;
    const WT = A.WorldTrade, W = A.CONFIG && A.CONFIG.WORLD_TRADE;
    if (!host || host.querySelector('#secMK') || !WT || !WT.moodLevel || !WT.shinyDemand || !W || !W.SHINY_TICK) return;
    const q = s => ROOT.querySelector(s), HR = 36e5;
    const MOOD = [['조용', '#e5e7eb', '#6b7280'], ['보통', '#eef2ff', '#4b5563'], ['북적', '#fde68a', '#92400e'], ['러시', '#fca5a5', '#991b1b']];
    const w = document.createElement('div');
    w.id = 'secMK'; w.style.cssText = 'margin-top:12px;padding:8px;background:#fffbeb;border-radius:8px';
    w.innerHTML = `<b>🔁 교환 · 마켓 분위기</b> <button id="mkre" style="font-size:12px">새로고침</button>
      <div style="font-size:11px;color:#666;margin:4px 0">분위기는 1시간마다 바뀌고 모두에게 똑같아. 북적·러시일수록 네 이로치 제안을 더 자주 살펴봐.</div>
      <div id="mktime" style="font-size:13px"></div>
      <div style="margin:12px 0 4px;font-weight:700">🧮 교환 계산기 <span style="font-weight:400;font-size:11px;color:#666">전 지방 이로치 보너스 골고루 채우기</span></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><button id="mkplan" style="font-weight:700">지금 분위기로 계산</button>
        <select id="mkmin"><option value="0.6">성사 60% 이상만</option><option value="0.4" selected>성사 40% 이상만</option><option value="0.15">성사 15% 이상도</option></select>
        <label style="font-size:12px"><input type="checkbox" id="mkone" checked> 한 마리뿐인 이로치도 쓰기</label></div>
      <div id="mkplanout" style="font-size:13px;margin-top:6px"></div>
      <div style="margin:14px 0 4px;font-weight:700">✨ 이로치 교환 성사 확률</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><select id="mkside"><option value="give">내가 줄 포켓몬 고르기</option><option value="want">받고 싶은 포켓몬 고르기</option></select>
        <select id="mkmon" style="flex:1;min-width:0"></select><select id="mkwhen"></select></div>
      <div id="mkout" style="font-size:13px;margin-top:6px"></div>
      <div style="font-size:11px;color:#666;margin-top:6px">3시간 걸어뒀을 때 누가 받아갈 확률이야. 게임의 교환 공식 그대로 계산해. 내 포켓몬은 랭크 안 올린 이로치(전설·메가 제외)만, 받을 건 아직 없는 이로치 중 같은 희귀도만 나와.</div>`;
    host.appendChild(w);
    const REGS = ['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos'], TN = ['흔함', '조금 드묾', '드묾'];
    const tier = id => G.tierIndex(id), okT = id => { try { return G.shinyTradeOk ? G.shinyTradeOk(id) !== false : true; } catch (e) { return true; } };
    const at = (a, k) => (Array.isArray(a) ? a[k] : a) || 0;
    // 게임 공식: 첫 추첨까지 대기 → 일정 간격으로 추첨, 확률은 점점 줄고 최저 확률 밑으로는 안 내려감. 분위기는 추첨 속도만 바꿈
    const chance = (m, want, t0) => {
      const k = WT.shinyDemand(m, want), gap = at(W.SHINY_TICK, k); if (!gap) return 0;
      const d = WT.delayMin(m, want), p0 = at(W.SHINY_TICK_FIRST, k), pm = at(W.SHINY_TICK_P, k), dec = W.SHINY_TICK_DECAY || 0, tg = at(W.SHINY_TARGET, k) || 1 / 0, aft = W.SHINY_AFTER ?? 1, end = (W.SHINY_LIFE || 180) - 5, J = W.JITTER || 0;
      if (at(W.SHINY_SURE, k)) return 1;
      let tot = 0; const js = [-1, -0.5, 0, 0.5, 1];
      for (const j of js) {
        let s = 0, miss = 1;
        for (let y = 0; y < 1000; y++) {
          s += (y === 0 && d != null ? Math.max(at(W.SHINY_MIN, k), d * (at(W.SHINY_SLOW, k) || 1)) * (1 + j * J) : gap) / (WT.speed(t0 + s * 6e4) || 1);
          if (s > end) break;
          miss *= 1 - Math.min(1, Math.max(pm, p0 * Math.pow(dec, y)) * (s > tg ? aft : 1));
        }
        tot += 1 - miss;
      }
      return tot / js.length;
    };
    const hh = t => { const d = new Date(t), n = new Date(); const dd = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date(n).setHours(0, 0, 0, 0)) / 864e5); return `${dd === 0 ? '오늘' : dd === 1 ? '내일' : `${d.getMonth() + 1}/${d.getDate()}`} ${d.getHours()}시`; };
    const next = (lv, from) => { for (let t = from; t < from + 24 * 30 * HR; t += HR) if (WT.moodLevel(t + 6e4) >= lv) return t; return 0; };
    const drawTime = () => {
      const h0 = Math.floor(Date.now() / HR) * HR, days = {};
      for (let i = 0; i < 48; i++) { const t = h0 + i * HR, d = new Date(t), key = hh(t).split(' ')[0]; if (!/오늘|내일/.test(key)) break; const l = WT.moodLevel(t + 6e4); (days[key] = days[key] || []).push([d.getHours(), l, i === 0]); }
      const good = []; for (let i = 0, t = h0; i < 30; i++, t += HR) if (WT.moodLevel(t + 6e4) >= 2) { const last = good[good.length - 1]; if (last && last[1] === t) last[1] = t + HR; else good.push([t, t + HR]); }
      const nr = next(3, h0), now = MOOD[WT.moodLevel(h0 + 6e4)] || MOOD[1];
      q('#mktime').innerHTML = `<div style="margin:4px 0">지금 <b style="background:${now[1]};color:${now[2]};border-radius:6px;padding:1px 8px">${now[0]}</b> · 👉 걸기 좋은 시간: <b>${good.length ? good.slice(0, 5).map(([a, b]) => `${hh(a)}~${new Date(b).getHours()}시`).join(', ') : '30시간 안에는 없음'}</b></div>
        <div style="font-size:12px;color:#666">다음 러시: ${nr ? hh(nr) : '30일 안에 없음'}</div>` +
        Object.entries(days).map(([k, a]) => `<div style="margin-top:6px"><span style="font-size:12px;font-weight:700">${k}</span><div style="display:grid;grid-template-columns:repeat(8,1fr);gap:3px;margin-top:2px">${a.map(([h, l, n]) => `<div style="background:${MOOD[l][1]};color:${MOOD[l][2]};border-radius:6px;text-align:center;font-size:11px;padding:3px 0;${n ? 'outline:2px solid #4a6cf7' : ''}">${h}시<br><b>${MOOD[l][0]}</b></div>`).join('')}</div></div>`).join('');
      const b = next(2, h0), sel = q('#mkwhen'), cur = sel.selectedIndex, o = [[Date.now(), '지금 걸면']];
      if (b && b > h0) o.push([b + 6e4, `${hh(b)} (${MOOD[WT.moodLevel(b + 6e4)][0]})`]);
      if (nr && nr > h0 && nr !== b) o.push([nr + 6e4, `${hh(nr)} (러시)`]);
      sel.innerHTML = o.map(([v, t]) => `<option value="${v}">${t}</option>`).join(''); sel.selectedIndex = Math.min(Math.max(0, cur), o.length - 1);
    };
    const gives = () => { const best = new Map(); for (const m of S.mons) { if (!m.shiny || (m.rank || 0) > 0 || !G.DEX[m.id] || G.DEX[m.id].mega || G.DEX[m.id].legendary || G.DEX[m.id].mythical || !(tier(m.id) <= 2) || !okT(m.id)) continue; const c = best.get(m.id); if (!c || m.level < c.level) best.set(m.id, m); } return [...best.values()].sort((a, b) => tier(a.id) - tier(b.id) || WT.monScore(b) - WT.monScore(a)); };
    const wants = () => { const s = new Set(); for (const r of REGS) { try { for (const id of G.shinyDex(r).ids) if (!G.shinyGot(id) && tier(id) <= 2 && okT(id) && !G.DEX[id].legendary && !G.DEX[id].mythical) s.add(id); } catch (e) {} } return [...s].sort((a, b) => tier(a) - tier(b) || a - b); };
    const fill = () => {
      const give = q('#mkside').value === 'give', sel = q('#mkmon'), cur = sel.value, L = give ? gives().map(m => [m.uid, tier(m.id), `${nm(m.id)}★ L${m.level}`]) : wants().map(id => [id, tier(id), nm(id)]);
      sel.innerHTML = L.length ? [0, 1, 2].map(t => { const a = L.filter(x => x[1] === t); return a.length ? `<optgroup label="${TN[t]}">${a.map(x => `<option value="${x[0]}">${x[2]}</option>`).join('')}</optgroup>` : ''; }).join('') : '<option value="">없음</option>';
      if (L.some(x => String(x[0]) === cur)) sel.value = cur;
      calc();
    };
    const calc = () => {
      const give = q('#mkside').value === 'give', v = q('#mkmon').value, t0 = Math.max(Date.now(), +q('#mkwhen').value || 0), out = q('#mkout');
      if (!v) { out.textContent = ''; return; }
      let rows = [];
      if (give) { const m = S.mons.find(x => x.uid === v); if (!m) { out.textContent = ''; return; } rows = wants().filter(id => tier(id) === tier(m.id)).map(id => [nm(id), chance(m, id, t0)]); }
      else { const id = +v; rows = gives().filter(m => tier(m.id) === tier(id)).map(m => [nm(m.id) + '★', chance(m, id, t0)]); }
      const G4 = [['✅ 확정 (2시간 안에)', r => r >= 0.995, '#15803d'], ['🟡 해볼 만함 (40% 이상)', r => r >= 0.4 && r < 0.995, '#a16207'], ['🟠 낮음', r => r > 0.005 && r < 0.4, '#c2410c'], ['❌ 안 됨 (0%)', r => r <= 0.005, '#9ca3af']];
      out.innerHTML = `<div style="font-size:12px;color:#666;margin-bottom:4px">${give ? '이 포켓몬을 주고 받을 수 있는 이로치' : '이 이로치를 받으려면 줄 만한 내 포켓몬 (확정이면 아래쪽일수록 덜 아까워)'}</div>` + (rows.length ? G4.map(([t, f, c]) => { const a = rows.filter(r => f(r[1])); if (!a.length) return ''; if (c !== '#15803d') a.sort((x, y) => y[1] - x[1]); return `<div style="margin:6px 0"><b style="color:${c}">${t}</b> <span style="color:#888;font-size:11px">${a.length}마리</span><br>${a.map(r => c === '#a16207' || c === '#c2410c' ? `${r[0]} <b>${Math.round(r[1] * 100)}%</b>` : r[0]).join(' · ')}</div>`; }).join('') : '<div>같은 희귀도에 해당하는 포켓몬이 없어</div>');
    };
    // ===== 교환 계산기: 보너스가 낮은 지방부터 골고루 채우는 교환 짝 =====
    // 이로치 도감 보너스는 등록 기록으로 세서, 교환으로 보내도 줄지 않음 (받은 순간 등록)
    const RN = { kanto: '관동', johto: '성도', hoenn: '호연', sinnoh: '신오', unova: '하나', kalos: '칼로스' };
    const NOSH = new Set(((A.CONFIG.ONLINE_TRADE || {}).NO_SHINY || []).map(Number));
    const planCalc = () => {
      const now = Date.now(), minP = +q('#mkmin').value, useOne = q('#mkone').checked, EVO = A.EVOLUTIONS || {};
      const base = id => { try { return A.FORMS && A.FORMS.baseOf ? (A.FORMS.baseOf(id) ?? id) : id; } catch (e) { return id; } };
      const reg = {}, need = new Map();
      for (const r of REGS) { try { const d = G.shinyDex(r); if (!d || !d.ids || !d.ids.length) continue; reg[r] = { r, n: d.ids.filter(id => G.shinyGot(id)).length, all: d.ids.length, steps: d.steps || 10, per: d.per || 0.02 }; for (const id of d.ids) if (!G.shinyGot(id)) need.set(id, r); } catch (e) {} }
      const stepOf = x => Math.min(x.steps, Math.floor(x.n * x.steps / x.all)), leftOf = x => { const s = stepOf(x); return s >= x.steps ? 0 : Math.ceil((s + 1) * x.all / x.steps) - x.n; };
      // 걸어 둔 교환, 팀·즐겨찾기·랭크·포록 먹인 포켓몬은 내보내지 않음
      const busy = new Set([...(S.team || []), ...((S.teamSets && S.teamSets.list) || []).flatMap(t => t || []), ...Object.values(S.eventTeams || {}).flatMap(t => t || [])]);
      const posted = [S.tradeOut, ...(S.worldOuts || [])].filter(Boolean), asked = new Set(posted.flatMap(o => [o.want, o.want_id, o.wantId, o.wants]).flat().map(Number).filter(Boolean));
      const mine = [...S.mons, ...((S.pension && S.pension.mons) || []).map(x => x.mon)].filter(m => m && m.shiny), cnt = {}, raw = {};  // cnt: 전부, raw: 랭크 안 올린 것만 (교환·진화는 이것만 씀)
      for (const m of mine) { cnt[m.id] = (cnt[m.id] || 0) + 1; if (!(m.rank > 0)) raw[m.id] = (raw[m.id] || 0) + 1; }
      // 가진 이로치를 진화시키면 채워지는 칸은 교환 대상에서 뺌
      const evo = [], evoSet = new Set(), prev = {}, keep = {};
      for (const [f, a] of Object.entries(EVO)) for (const e of a) if (prev[e.to] == null) prev[e.to] = +f;
      for (const id of need.keys()) for (let c = id, p = prev[id], i = 0; p != null && i < 3; c = p, p = prev[p], i++) if (raw[p]) { evoSet.add(id); evo.push([p, id]); (keep[p] = keep[p] || new Set()).add(c); break; }  // 가장 가까운 전 단계
      const canGive = m => { if (busy.has(m.uid) || m.fav || (m.rank || 0) > 0 || m.taste || NOSH.has(+m.id)) return false; const d = G.DEX[m.id]; if (!d || d.mega || d.legendary || d.mythical || !(tier(m.id) <= 2) || !okT(m.id)) return false; try { if (G.tradeBlock && G.tradeBlock(m)) return false; } catch (e) {} return true; };
      const own = { ...cnt }, spare = () => Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, v - (keep[k] ? keep[k].size : 0)])), left = spare(), usedG = new Set(), usedW = new Set();
      const gv = S.mons.filter(m => m.shiny && canGive(m)), wantAll = [...need.keys()].filter(id => !evoSet.has(id) && !asked.has(id) && tier(id) <= 2 && okT(id) && !NOSH.has(id));
      // 받아서 진화까지 시키면 채워지는 칸 수
      const worth = (id, d = 0) => (need.has(id) && !usedW.has(id) && !evoSet.has(id) ? 1 : 0) + (d < 3 ? Math.max(0, ...(EVO[id] || []).map(e => worth(+e.to, d + 1))) : 0);
      const path = id => { const o = []; let c = id; for (let i = 0; i < 3 && c; i++) { const b = (EVO[c] || []).map(e => [worth(+e.to, 1), +e.to]).sort((a, z) => z[0] - a[0])[0]; if (!b || !b[0]) break; c = b[1]; if (need.has(c) && !evoSet.has(c) && !usedW.has(c)) o.push(c); } return o; };
      const memo = new Map(), pr = (m, id) => { const k = m.id + '|' + m.level + '|' + id; let v = memo.get(k); if (v === undefined) { try { v = chance(m, id, now); } catch (e) { v = 0; } memo.set(k, v); } return v; };
      const cost = m => (own[m.id] > 1 ? 0 : 1000) + (m.level || 1) + WT.monScore(m);  // 겹치는 것 → 레벨 낮은 것 → 인기 낮은 것 순으로 아낌없이
      const bestGive = id => { let b = null; for (const m of gv) { if (usedG.has(m.uid) || tier(m.id) !== tier(id) || base(m.id) === base(id) || left[m.id] < 1 || (!useOne && own[m.id] < 2)) continue; const p = pr(m, id); if (p < minP) continue; const pb = Math.round(p * 20), c = cost(m); if (!b || pb > b.pb || (pb === b.pb && c < b.c)) b = { m, p, pb, c }; } return b; };
      // 하루에 등급별로 받을 수 있는 이로치 수 (이미 걸어 둔 것 빼고)
      const capOf = t => { const s = gv.find(m => tier(m.id) === t); if (!s || !WT.shinyLeft) return 1 / 0; try { const v = WT.shinyLeft(s.id); return Number.isFinite(v) ? Math.max(0, v - posted.filter(o => o.mon && o.mon.shiny && tier(o.mon.id) === t).length) : 1 / 0; } catch (e) { return 1 / 0; } };
      const caps = [0, 1, 2].map(capOf);
      const pick = (tiers, sim) => {
        const order = Object.values(sim).filter(x => stepOf(x) < x.steps).sort((a, z) => stepOf(a) - stepOf(z) || leftOf(a) - leftOf(z) || a.n / a.all - z.n / z.all);
        for (const x of order) {
          let b = null;
          for (const id of wantAll) { if (usedW.has(id) || need.get(id) !== x.r || !tiers.includes(tier(id))) continue; const g = bestGive(id); if (!g) continue; const w = worth(id), sc = w * g.p; if (!b || sc > b.sc + 1e-6 || (sc > b.sc - 1e-6 && g.c < b.g.c)) b = { id, g, w, sc }; }
          if (b) {
            const ev = path(b.id); usedG.add(b.g.m.uid); usedW.add(b.id); ev.forEach(i => usedW.add(i));
            const one = own[b.g.m.id] < 2; left[b.g.m.id]--; own[b.g.m.id]--;
            for (const i of [b.id, ...ev]) { const s = sim[need.get(i)]; if (s) s.n++; }
            // 앞으로 12시간 안에 분위기가 더 좋은 때가 있으면 같이 알려줌
            let bt = 0, bp = b.g.p; const h0 = Math.floor(now / HR) * HR; for (let i = 1; i <= 12; i++) { const p = chance(b.g.m, b.id, h0 + i * HR + 6e4); if (p > bp + 0.1) { bp = p; bt = h0 + i * HR; } }
            return { ...b, r: x.r, ev, one, bt, bp };
          }
        }
        return null;
      };
      const simNew = () => Object.fromEntries(Object.entries(reg).map(([k, v]) => [k, { ...v }]));
      const run = (tiers, n, capped) => { const sim = simNew(), out = [], c = caps.slice(); for (let i = 0; i < n; i++) { const p = pick(capped ? tiers.filter(t => c[t] > 0) : tiers, sim); if (!p) break; c[tier(p.id)]--; out.push(p); } return out; };
      const reset = () => { usedG.clear(); usedW.clear(); Object.assign(left, spare()); Object.assign(own, cnt); };
      const slots = Math.max(0, (W.SHINY_OFFERS || W.OFFERS || 3) - posted.length);
      const top = run([0, 1, 2], W.SHINY_OFFERS || W.OFFERS || 3, true); reset();
      const per = [0, 1, 2].map(t => { const o = run([t], 6); reset(); return o; });
      return { reg: Object.values(reg).map(x => ({ ...x, step: stepOf(x), left: leftOf(x) })), top, per, caps, evo, need, slots, gives: gv.length, wants: wantAll };
    };
    const planDraw = () => {
      const out = q('#mkplanout'); let P; try { P = planCalc(); } catch (e) { out.textContent = '❌ ' + String(e).slice(0, 100); return; }
      const lv = WT.moodLevel(Date.now()), md = MOOD[lv] || MOOD[1], d = new Date(), pc = p => Math.round(p * 100) + '%';
      const row = x => `<div style="border-top:1px solid #f3e8c0;padding:5px 0"><b>${nm(x.g.m.id)}★</b> <span style="font-size:11px;color:#888">L${x.g.m.level}${x.one ? ' · 한 마리뿐' : ' · 겹침'}</span> → <b style="color:#4338ca">${nm(x.id)}★</b> <span style="font-size:11px;color:#666">${RN[x.r]}</span> <b style="color:${x.g.p >= 0.995 ? '#15803d' : x.g.p >= 0.4 ? '#a16207' : '#c2410c'}">${pc(x.g.p)}</b>${x.ev.length ? `<br><span style="font-size:11px;color:#15803d">받아서 ${x.ev.map(i => nm(i)).join(' → ')}까지 진화하면 ${1 + x.ev.length}칸</span>` : ''}${x.bt ? `<br><span style="font-size:11px;color:#92400e">⏰ ${hh(x.bt)}에 걸면 ${pc(x.bp)}</span>` : ''}</div>`;
      const regs = P.reg.slice().sort((a, b) => a.step - b.step || a.left - b.left);
      out.innerHTML = `<div style="font-size:12px;color:#666">${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')} 계산 · 분위기 <b style="background:${md[1]};color:${md[2]};border-radius:6px;padding:0 6px">${md[0]}</b></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:6px 0">${regs.map((x, i) => `<div style="background:#fff;border:1px solid ${i ? '#eee' : '#f59e0b'};border-radius:8px;padding:4px 6px;font-size:12px"><b>${RN[x.r]}</b> +${Math.round(x.step * x.per * 100)}%<br><span style="color:#666;font-size:11px">${x.n}/${x.all}${x.left ? ` · 다음까지 ${x.left}` : ' · 최대'}</span></div>`).join('')}</div>
        <div style="background:#fff;border:2px solid #4a6cf7;border-radius:8px;padding:6px 8px;margin:8px 0"><b>👉 먼저 걸 ${P.top.length || 3}마리</b>${P.slots < P.top.length ? ` <span style="font-size:11px;color:#c2410c">지금 빈 자리 ${P.slots}칸</span>` : ''}${P.top.length ? P.top.map(row).join('') : '<div>조건에 맞는 교환이 없어. 성사 확률 기준을 낮춰 봐.</div>'}</div>` +
        [0, 1, 2].map(t => { const no = regs.filter(x => x.left && !P.wants.some(id => tier(id) === t && P.need.get(id) === x.r)).map(x => RN[x.r]); return `<div style="margin-top:8px"><b>${TN[t]}</b> <span style="font-size:11px;color:#888">남은 칸 ${P.wants.filter(id => tier(id) === t).length}${Number.isFinite(P.caps[t]) ? ` · 오늘 ${P.caps[t]}번 더 가능` : ''}</span>${P.per[t].length ? P.per[t].map(row).join('') : '<div style="color:#888">맞는 교환이 없어</div>'}${no.length ? `<div style="font-size:11px;color:#888">교환으로 채울 칸 없음: ${no.join(', ')}</div>` : ''}</div>`; }).join('') +
        (P.evo.length ? `<details style="margin-top:8px"><summary><b>🌱 교환 말고 진화로 채울 칸 ${P.evo.length}</b></summary><div style="font-size:12px">${REGS.map(r => { const a = P.evo.filter(([, to]) => P.need.get(to) === r); return a.length ? `<div style="margin-top:4px"><b>${RN[r]}</b> ${a.map(([f, to]) => `${nm(f)}★→${nm(to)}`).join(' · ')}</div>` : ''; }).join('')}</div></details>` : '') +
        `<div style="font-size:11px;color:#666;margin-top:6px">보너스가 제일 낮은 지방부터, 같으면 다음 단계까지 적게 남은 지방부터 채워. 이로치 도감 보너스는 한 번 등록되면 교환으로 보내도 안 줄어. 팀·즐겨찾기·랭크 올린 것·포록 먹인 것·키우미집에 있는 것, 진화시켜서 칸을 채울 것은 내보내지 않아.</div>`;
    };
    q('#mkplan').onclick = () => { q('#mkplanout').textContent = '⏳ 계산 중…'; setTimeout(planDraw, 30); };
    q('#mkmin').onchange = q('#mkone').onchange = () => { if (q('#mkplanout').innerHTML) planDraw(); };
    const refresh = () => { try { drawTime(); fill(); } catch (e) { q('#mkout').textContent = '❌ ' + String(e).slice(0, 80); } };
    q('#mkre').onclick = refresh; q('#mkside').onchange = fill; q('#mkmon').onchange = calc; q('#mkwhen').onchange = calc;
    window.__mkRefresh = refresh; refresh();
  })();

  // ===== 🍡 포록 추천 =====
  (() => {
    const host = ROOT === document ? document.getElementById('stepSim') : ROOT, TS = A.TASTES;
    if (!host || host.querySelector('#secPR') || !A.Adventure || !A.Adventure.counterValue) return;
    const q = x => ROOT.querySelector(x);
    const K = ['atk', 'def', 'spa', 'spd', 'spe'], KN = { atk: '공격', def: '방어', spa: '특공', spd: '특방', spe: '스피드' }, FV = { atk: '매운맛', def: '신맛', spa: '떫은맛', spd: '쓴맛', spe: '단맛' };
    const half = TS && TS.finv ? TS.finv(((A.CONFIG.TASTES || {}).CAP || 0.2) / 2) : 9;
    const w = document.createElement('div');
    w.id = 'secPR'; w.style.cssText = 'margin-top:12px;padding:8px;background:#fff1f7;border-radius:8px';
    w.innerHTML = `<b>🍡 포록 추천</b> <span style="font-size:11px;color:#666">뭘 올리고 뭘 내릴지 전투력으로 줄 세워</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"><input id="prmon" list="${(document.getElementById('pcdl') || document.getElementById('mons') || {}).id || 'pcdl'}" placeholder="포켓몬 고르기" style="flex:1 1 100%;min-width:0;font-size:14px">
        <select id="prfoe"><option value="all">일반 + 보스</option><option value="wild">일반 포켓몬 상대</option><option value="boss">전설 보스 상대</option></select>
        <button id="prrun" style="font-weight:700">계산</button> <span id="prmsg" style="font-size:12px;align-self:center"></span></div>
      <div id="prrb" style="margin-top:10px;padding:9px 10px;border:1px solid #f4cfe2;border-radius:12px;background:#fffafd" hidden></div>
      <div id="prout" style="font-size:13px"></div>
      <div style="font-size:11px;color:#666;margin-top:6px">전투력 = 쓰러질 때까지 상대를 총 얼마나 때리는지(게임이 팀 추천에 쓰는 점수). 최종 진화 포켓몬과 전설을 전부 상대해 본 평균이고, 지금 상태가 100이야. 누가 먼저 때리는지(스피드)는 이 점수에 안 들어가서, '실제 전투로 확인'을 눌러 보는 게 정확해 · 포록은 두 능력까지 올릴 수 있고 합쳐서 +20%, 싫어하는 맛은 -20%</div>`;
    host.appendChild(w);
    const base = m => { const o = JSON.parse(BASE.get(m.uid) || JSON.stringify(m)); o.level = 100; o.xp = 0; o.hp = null; return o; };
    const cp = o => JSON.parse(JSON.stringify(o)), wt = () => new Promise(r => setTimeout(r, 0));
    const tName = t => { if (!t || !t.h) return '포록 없음'; const u = K.filter(k => t.up && t.up[k] > 0).sort((a, b) => t.up[b] - t.up[a]); return (u.length ? u.map(k => KN[k]).join('+') + '↑ ' : '') + KN[t.h] + '↓'; };
    // 후보: 싫어하는 맛 5가지 × (한 능력 +20% 또는 두 능력 +10%씩)
    const plans = () => { const o = []; for (const h of K) { const r = K.filter(k => k !== h); for (const a of r) o.push({ h, up: { [a]: 25 }, sw: {}, n: 0 }); for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) o.push({ h, up: { [r[i]]: half, [r[j]]: half }, sw: {}, n: 0 }); } return o; };
    const foesOf = kind => {
      const EV = A.EVOLUTIONS || {}, all = Object.values(G.DEX).filter(d => d.stats && !d.mega && !d.unique && !d.baby && !(A.FORMS && A.FORMS.isForm && A.FORMS.isForm(d.id)));
      const wild = all.filter(d => !d.legendary && !d.mythical && !(EV[d.id] || []).some(e => G.DEX[e.to])).map(d => ({ id: d.id, level: 100, boss: false })), boss = all.filter(d => d.legendary || d.mythical).map(d => ({ id: d.id, level: 100, boss: true }));
      const g = []; if (kind !== 'boss') g.push(wild); if (kind !== 'wild') g.push(boss); return g;
    };
    // 지금 상태에서 그 능력만 계속 먹이면 몇 개 더 필요한지 (게임의 먹이기 규칙 그대로)
    const need = (t, k) => { if (!TS || !TS.feed || !t || !t.h || t.h === k) return null; let c = cp(t), n = 0; while (n < 80) { if ((c.up[k] || 0) >= 24.999) return n; const r = TS.feed(c, k); if (!r || !r.t) return r && r.no === 'max' ? n : null; c = r.t; n++; } return null; };
    // 🌈 무지개 포록: 포켓몬마다 먹인 개수(td)로 결과가 정해져 있음 — 게임의 뽑기 함수(TASTES.draw)를 그 번호로 그대로 돌림
    if (TS && TS.draw && G.fixedRoll) {
      const box = q('#prrb'), opt = (sel) => K.map(k => `<option value="${k}"${k === sel ? ' selected' : ''}>${KN[k]}</option>`).join(''); let last = '';
      const top = t => K.filter(k => t && t.up && t.up[k] > 0).sort((a, b) => t.up[b] - t.up[a])[0];
      const paintRb = (up, dn) => {
        const m = byLabel.get(q('#prmon').value.trim()); if (!m || isGuest(m)) { box.hidden = true; last = ''; return; }
        const o = JSON.parse(BASE.get(m.uid) || JSON.stringify(m)), st = (G.DEX[o.id] || {}).stats || {}, td = Math.max(0, Math.floor(+o.td || 0)), phys = (st.atk || 0) >= (st.spa || 0);
        up = up || (phys ? 'atk' : 'spa'); dn = dn || (phys ? 'spa' : 'atk'); last = m.uid;
        let t = o.taste || null, both = 0, hate = null; const seq = [];
        for (let n = 1; n <= 300 && !(both && seq.length >= 8); n++) { let i = 0; t = TS.draw(t, () => G.fixedRoll('taste', `${o.uid}:${td + n - 1}`, i++)); const a = top(t); if (seq.length < 8) seq.push([n, a, t.h]); if (t.h === dn && !hate) hate = [n, need(t, up)]; if (t.h === dn && a === up && !both) both = n; }
        const now = o.taste && o.taste.h === dn ? need(o.taste, up) : null, stock = +((S.items || {})['mystery-candy']) || 0;
        box.hidden = false; box.innerHTML = `<b>🌈 무지개 포록 순서</b> <span style="font-size:11px;color:#666">지금까지 ${td}개 먹음 · 가진 것 ${stock}개</span>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0;font-size:12px">올릴 능력 <select id="prup">${opt(up)}</select> 내릴 능력 <select id="prdn">${opt(dn)}</select></div>
          ${up === dn ? '<div>올릴 능력이랑 내릴 능력은 달라야 해.</div>' : `<div style="font-size:13px;line-height:1.7">${now != null ? `지금도 내릴 능력은 맞아 → ${FV[up]} 포록 <b>${now}개</b>면 +20%<br>` : ''}${hate ? `<b>${hate[0]}개째</b>에 내릴 능력이 맞아${hate[1] != null ? ` → 그다음 ${FV[up]} 포록 <b>${hate[1]}개</b>면 +20%` : ''}<br>` : ''}${both ? `<b style="color:#16a34a">${both}개째</b>에 올릴 능력까지 둘 다 맞아` : '300개 안에는 둘 다 맞는 게 없어'}</div>`}
          <details style="margin-top:4px"><summary style="font-size:12px">앞으로 8개 결과</summary><div style="font-size:12px;line-height:1.7">${seq.map(([n, a, h]) => `${n}개째: ${KN[a] || '-'}↑ ${KN[h]}↓`).join('<br>')}</div></details>
          <div style="font-size:11px;color:#666;margin-top:4px">무지개 포록은 먹일 때마다 맛이 통째로 새로 뽑혀. 순서는 포켓몬마다 정해져 있어서, 다른 애한테 먹여도 얘 순서는 안 바뀌어.</div>`;
        const ch = () => paintRb(q('#prup').value, q('#prdn').value); q('#prup').onchange = ch; q('#prdn').onchange = ch;
      };
      q('#prmon').addEventListener('change', () => paintRb());
    }
    let busy = false;
    q('#prrun').onclick = async () => {
      if (busy) return; const m = byLabel.get(q('#prmon').value.trim()); if (!m) { q('#prmsg').textContent = '❌ 목록에서 골라줘'; return; }
      busy = true; window.__pcStop = false; q('#prout').innerHTML = '';
      try {
        const o = base(m), cur = o.taste || null, groups = foesOf(q('#prfoe').value);
        const list = [{ t: cur, now: true }, ...plans().map(t => ({ t }))];
        for (let i = 0; i < list.length; i++) {
          if (window.__pcStop) break;
          const x = cp(o); if (list[i].t) x.taste = cp(list[i].t); else delete x.taste;
          list[i].v = groups.map(g => { let s = 0, n = 0; for (const f of g) { let v = 0; try { v = A.Adventure.counterValue(cp(x), { ...f }) || 0; } catch (e) {} if (v > 0) { s += Math.log(v); n++; } } return s / Math.max(1, n); }).reduce((a, b) => a + b, 0) / groups.length;
          q('#prmsg').textContent = `⏳ ${i + 1}/${list.length}`; await wt();
        }
        const done = list.filter(x => x.v != null), v0 = list[0].v; done.forEach(x => { x.p = Math.exp(x.v - v0) * 100; });
        const best = done.filter(x => !x.now).sort((a, b) => b.p - a.p), keep = cur && cur.h ? best.filter(x => x.t.h === cur.h) : [];
        const row = (x, k) => { const n = x.now ? null : (cur && cur.h === x.t.h && Object.keys(x.t.up).length === 1 ? need(cur, Object.keys(x.t.up)[0]) : null); return `<tr style="${x.now ? 'background:#f3f4f6' : k === 0 ? 'background:#e9fbe9;font-weight:700' : ''}"><td>${x.now ? '지금 · ' : ''}${tName(x.t)}</td><td style="text-align:right">${x.p.toFixed(1)}</td><td style="text-align:right;color:#666;font-size:11px">${n ? `${n}개 더` : n === 0 ? '완성' : ''}</td><td class="prreal" data-k="${x.key}" style="text-align:right;font-size:12px"></td></tr>`; };
        done.forEach((x, i) => { x.key = i; });
        const tbl = (h, a) => `<div style="margin-top:6px"><b>${h}</b><table style="width:100%;border-collapse:collapse;font-size:13px">${a.map(row).join('')}</table></div>`;
        const a1 = keep.slice(0, 3), a2 = best.slice(0, 5), b = a1[0] || a2[0];
        const kv = Object.keys(b.t.up).sort((x, y) => b.t.up[y] - b.t.up[x]);
        q('#prout').innerHTML = `<div style="font-size:14px;margin:4px 0"><b>${nm(o.id)}${o.shiny ? '★' : ''} R${o.rank || 0}</b> → 올릴 것 <b style="color:#15803d">${kv.map(k => `${KN[k]}(${FV[k]})`).join(' + ')}</b>${a1.length ? '' : `, 내릴 것 <b style="color:#dc2626">${KN[b.t.h]}(${FV[b.t.h]})</b>`}</div>`
          + `<table style="width:100%;border-collapse:collapse;font-size:13px">${row(list[0], 1)}</table>`
          + (a1.length ? tbl(`지금 성격 그대로 (${KN[cur.h]}↓)`, a1) : '') + tbl(a1.length ? '성격을 바꿀 수 있다면' : '제일 좋은 조합', a2)
          + `<button id="prreal" style="margin-top:6px">🎲 실제 전투로 확인</button> <span id="prrm" style="font-size:12px;color:#666">지하 12개 테마에서 센 동료 둘이랑 같이 돌려 봐 (30초~1분)</span>`;
        q('#prmsg').textContent = '✅ 완료';
        q('#prreal').onclick = async () => {
          if (busy) return; busy = true; window.__pcStop = false;
          try {
            const U = A.Underground, isM = id => !!(G.DEX[id] || {}).mega, str = x => { const z = base(x); return (z.rank || 0) * 1000 + Object.values((G.DEX[z.id] || {}).stats || {}).reduce((s, y) => s + y, 0); };
            const mates = []; for (const x of [...own].sort((c, d) => str(d) - str(c))) { if (mates.length >= 2) break; if (x.uid === m.uid || isM(x.id) || !apartOk([m, ...mates, x])) continue; mates.push(x); }
            const test = [...new Map([list[0], ...a1.slice(0, 1), ...a2.slice(0, 3)].map(x => [x.key, x])).values()], ths = (A.CONFIG.UNDERGROUND.THEMES || []).map(t => U.themeOf(t.key)), N = 12;
            for (let i = 0; i < test.length; i++) {
              if (window.__pcStop) break; const x = cp(o); if (test[i].t) x.taste = cp(test[i].t); else delete x.taste; const fl = [];
              for (const th of ths) for (let r = 0; r < N; r++) { let z = null; try { z = await U.simulate([cp(x), ...mates.map(base)], th, 1, 'pcsim|pr|' + th.key + r); } catch (e) {} fl.push(z ? z.floors : null); if (fl.length % 6 === 0) { q('#prrm').textContent = `⏳ ${i + 1}/${test.length}번째 · ${fl.length}/${ths.length * N}`; await wt(); } }
              if (fl.length === ths.length * N && fl.every(v => v != null)) { test[i].runs = fl; test[i].fl = fl.reduce((a, b) => a + b, 0) / fl.length; }
            }
            // 같은 주사위끼리 뺀 차이와 그 오차 — 오차의 2배를 넘어야 진짜 차이로 봄
            const r0 = list[0].runs; if (r0) test.forEach(x => { if (!x.runs) return; const d = x.runs.map((v, i) => v - r0[i]), mn = d.reduce((a, b) => a + b, 0) / d.length; x.d = mn; x.se = Math.sqrt(d.reduce((a, b) => a + (b - mn) ** 2, 0) / d.length / d.length); });
            test.forEach(x => ROOT.querySelectorAll(`.prreal[data-k="${x.key}"]`).forEach(c => { if (x.fl == null) return; const sure = x.d != null && Math.abs(x.d) > 2 * x.se; c.innerHTML = `${x.fl.toFixed(0)}층${x === list[0] || x.d == null ? '' : ` <span style="color:${!sure ? '#888' : x.d > 0 ? '#16a34a' : '#dc2626'}">${x.d >= 0 ? '+' : ''}${x.d.toFixed(1)}±${(2 * x.se).toFixed(1)}${sure ? '' : ' 비슷'}</span>`}`; }));
            q('#prrm').textContent = `✅ ${mates.map(x => nm(base(x).id)).join('·')}이랑 같이 테마마다 ${N}번씩, 같은 주사위로 돌렸어. '비슷'은 운 차이 안쪽이라는 뜻`;
          } catch (e) { q('#prrm').textContent = '❌ ' + String(e).slice(0, 80); }
          busy = false;
        };
      } catch (e) { q('#prmsg').textContent = '❌ ' + String(e).slice(0, 80); }
      busy = false;
    };
  })();
  // ===== 📜 전설 포획 기록 (세이브만 읽음) =====
  (() => {
    const host = ROOT === document ? document.getElementById('stepSim') : ROOT;
    if (!host || host.querySelector('#secCR')) return;
    const q = x => ROOT.querySelector(x), C = A.CONFIG || {}, PT = C.LEGEND_PITY || { FROM: 250, STEP: .001 }, R0 = (C.LEGENDARY_CAPTURE_RATE || 3) / 255, CAP = C.CAPTURE_MAX || .6;
    const readSv = () => { try { const raw = localStorage.getItem('gachamon-save-v1'); if (raw) { let j = JSON.parse(raw); if (j && !j.mons && A.SaveWire && A.SaveWire.unpack) j = A.SaveWire.unpack(j); if (j && j.trainer) return j; } } catch (e) {} return S; };
    const w = document.createElement('div');
    w.id = 'secCR'; w.style.cssText = 'margin-top:12px;padding:8px;background:#fffbeb;border-radius:8px';
    w.innerHTML = `<b>📜 전설 포획 기록</b> <button id="crre" style="font-size:12px">새로고침</button>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0;align-items:center;font-size:12px"><label><input type="checkbox" id="crraz" checked> 금색라즈 먹고 던짐 (×1.5)</label><label><input type="checkbox" id="crsh"> 이로치만</label></div>
      <div id="crout" style="font-size:13px"></div>`;
    host.appendChild(w);
    const noBonus = id => { const d = G.DEX[id] || {}; return !!d.mega || id === 493; };
    const nm = id => String((G.DEX[id] || {}).name || ('No.' + id)).replace(/[<>&]/g, ''), pc = x => (x * 100).toFixed(x < .1 ? 2 : 1) + '%';
    const td = (a, r) => `<td style="padding:3px 8px 3px 0;${r ? 'text-align:right;white-space:nowrap' : ''}">${a}</td>`, card = (t, v, s) => `<div style="flex:1 1 90px;background:#fff;border:1px solid #fde68a;border-radius:8px;padding:6px 8px"><div style="font-size:11px;color:#92400e">${t}</div><b style="font-size:16px">${v}</b><div style="font-size:11px;color:#666">${s}</div></div>`;
    const run = () => {
      const sv = readSv(), mult = q('#crraz').checked ? 1.5 : 1, only = q('#crsh').checked;
      // n번 실패한 뒤 다음 한 번의 포획률 (천장: 250번째부터 0.1%p씩)
      const at = (n, id) => typeof id === 'object' ? (id.fix ? P1 : at(n, id.id)) : Math.min(CAP * mult, (R0 + (noBonus(id) ? 0 : Math.max(0, n - PT.FROM + 1) * PT.STEP)) * mult);
      const within = (n, k, id) => { let f = 1; for (let i = 0; i < k; i++) f *= 1 - at(n + i, id); return 1 - f; };
      const half = (n, id) => { let f = 1, k = 0; while (f > .5 && k < 5000) { f *= 1 - at(n + k, id); k++; } return k; };
      const go = Object.entries(sv.legTries || {}).map(([id, n]) => ({ id: +id, n: +n || 0 }));
      for (const [id, e] of Object.entries(sv.elite || {})) { if (!e) continue; const ef = id0 => { try { return A.LegendZones.eliteFoe(A.LegendZones.get(id0)) || id0; } catch (x) { return id0; } };
        if (e.cx && !e.cx.caught) go.push({ id: ef(+id), n: e.cx.tries || 0, sh: 1, fix: 1 }); if (e.mc && !e.mc.caught) go.push({ id: ef(+id), n: e.mc.tries || 0, fix: 1 });
        for (const [k, c] of Object.entries(e.cxf || {})) if (c && !c.caught) go.push({ id: +k, n: c.tries || 0, sh: 1, fix: 1 }); }
      for (let i = go.length - 1; i >= 0; i--) if (!(go[i].n > 0) || !G.DEX[go[i].id] || (only && !go[i].sh)) go.splice(i, 1); go.sort((a, b) => b.n - a.n);
      const all = (sv.mons || []).concat(((sv.pension || {}).mons || []).map(x => x.mon)).filter(m => m && m.tries > 0 && G.DEX[m.id] && (!only || m.shiny)).sort((a, b) => b.tries - a.tries);
      let h = '';
      if (all.length) {
        const sum = all.reduce((a, m) => a + m.tries, 0), mn = all[all.length - 1];
        h += `<div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px">${card('평균', (sum / all.length).toFixed(1) + '번', all.length + '마리 기준')}${card('제일 오래 걸림', all[0].tries + '번', nm(all[0].id))}${card('제일 빨리 잡음', mn.tries + '번', nm(mn.id))}${card('100번 넘김', all.filter(m => m.tries >= 100).length + '마리', '총 ' + sum.toLocaleString() + '번 던짐')}</div>`;
      }
      h += `<div style="font-weight:700;margin:4px 0">🎯 아직 도전 중</div>` + (go.length ? `<div style="overflow-x:auto"><table style="border-collapse:collapse;font-size:12px"><tr style="color:#666">${td('포켓몬')}${td('던진 횟수', 1)}${td('다음 포획률', 1)}${td('50번 안에', 1)}${td('반반 되려면', 1)}</tr>${go.map(x => `<tr>${td((x.sh ? '✨ ' : '') + '<b>' + nm(x.id) + '</b>')}${td(x.n + '번', 1)}${td(pc(at(x.n, x)), 1)}${td(((v) => v > .999 ? '거의 확실' : pc(v))(within(x.n, 50, x)), 1)}${td(half(x.n, x) + '번 더', 1)}</tr>`).join('')}</table></div>` : '<div style="color:#666;font-size:12px">놓친 채로 남아 있는 전설이 없어</div>');
      h += `<div style="font-weight:700;margin:10px 0 4px">✅ 잡은 기록</div>` + (all.length ? `<div style="overflow-x:auto"><table style="border-collapse:collapse;font-size:12px">${all.slice(0, 60).map((m, i) => `<tr>${td(i + 1, 1)}${td((m.shiny ? '✨ ' : '') + '<b>' + nm(m.id) + '</b>')}${td(m.tries + '번', 1)}${td(m.caughtAt ? new Date(m.caughtAt).toLocaleDateString('ko-KR') : '', 1)}</tr>`).join('')}</table></div>` : '<div style="color:#666;font-size:12px">횟수가 남은 전설이 없어</div>');
      h += `<div style="font-size:11px;color:#666;margin-top:6px">싸워서 이기고 볼을 던진 횟수야. 진 건 안 세. 기본 포획률 ${pc(R0)}이고, 전설 레이드는 ${PT.FROM}번 넘게 던지면 던질 때마다 ${pc(PT.STEP)}씩 올라가. 돌아다니는 전설은 이 보너스가 안 붙어. 이로치 전설이랑 메가 전설은 ${pc(P1)}로 고정이고 금색라즈도 안 먹혀. 교환하거나 놓아준 애는 기록에 안 남아.</div>`;
      q('#crout').innerHTML = h;
    };
    const P1 = ((C.ELITE || {}).CHROMA || {}).CATCH || .01;
    q('#crre').onclick = run; q('#crraz').onchange = run; q('#crsh').onchange = run;
    try { run(); } catch (e) { q('#crout').textContent = '❌ ' + String(e).slice(0, 80); }
  })();
  // ===== 🏇 쩔러 비교 — 게임의 '자리 비운 동안' 계산을 후보마다 똑같은 조건으로 돌림 =====
  (() => {
    const q = s => ROOT.querySelector(s), host = ROOT === document ? document.getElementById('stepSim') : ROOT, Ad = A.Adventure;
    if (!host || !Ad.simulate || !Ad.setChapter || q('#secCY')) return;
    const CH = (A.STORY && A.STORY.CHAPTERS) || [], tt = x => { try { return A.I18n.t(x); } catch (e) { return x; } };
    const RK = { kanto: '관동', johto: '성도', hoenn: '호연', sinnoh: '신오', unova: '하나', kalos: '칼로스' }, rg = i => { try { return RK[(A.STORY.regionOf(i) || {}).key] || ''; } catch (e) { return ''; } };
    const max = Math.min(CH.length - 1, (S.adv && S.adv.unlocked) || 0), opts = CH.map((c, i) => [i, c]).filter(([i, c]) => i <= max && !c.league && (c.steps || []).some(x => x.kind === 'route' && x.wild)).map(([i, c]) => [i, `${rg(i)} ${tt(c.name)}`]).reverse();
    const gh = CH.findIndex(c => /자이언트홀/.test(tt(c.name))), now0 = S.adv && S.adv.chapter, def = opts.some(o => o[0] === gh) ? gh : now0;
    const w = document.createElement('div'); w.id = 'secCY';
    w.innerHTML = `<b>🏇 쩔러 비교</b> <span style="font-size:11px;color:#666">키우는 애들은 그대로 두고 쩔러만 바꿔서 돌려봐</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0"><select id="cych">${opts.map(([i, n]) => `<option value="${i}"${i === def ? ' selected' : ''}>${n}</option>`).join('')}</select>
        <select id="cyq"><option value="1">빠르게</option><option value="2" selected>보통</option><option value="4">꼼꼼히</option></select>
        <select id="cys"><option value="xp">경험치 순</option><option value="money">돈 순</option><option value="berry">열매 순</option></select>
        <button id="cyrun">비교하기</button></div>
      <div id="cyteam" style="font-size:12px;color:#555;margin:4px 0"></div><div id="cymsg" style="font-size:12px;min-height:18px"></div><div id="cyout" style="font-size:13px"></div>
      <div style="font-size:11px;color:#666;margin-top:6px">게임의 '자리 비운 동안' 계산을 그대로 써. 켜놓고 돌릴 때랑 속도는 다를 수 있지만 조건이 똑같아서 누가 나은지는 비교돼. 경험치·돈 열매를 먹인 걸로 계산하고, 차이가 3% 안쪽이면 운 차이로 보면 돼.</div>`;
    host.appendChild(w);
    const base = m => JSON.parse(BASE.get(m.uid) || JSON.stringify(m)), full = m => base(m).level >= 100;
    const team = () => { const t = (S.team || []).map(u => own.find(m => m.uid === u)).filter(Boolean), c = t.filter(full).sort((a, b) => (base(b).rank || 0) - (base(a).rank || 0))[0] || null; return { cur: c, train: t.filter(m => m !== c).slice(0, 5) }; };
    const drawT = () => { const t = team(); q('#cyteam').innerHTML = `키우는 애들: ${t.train.map(m => { const o = base(m); return `${nm(o.id)}${o.shiny ? '★' : ''} Lv.${o.level}`; }).join(', ') || '없음'}${t.cur ? `<br>지금 쩔러: <b>${nm(t.cur.id)}${base(t.cur).shiny ? '★' : ''}</b>` : ''}`; };
    drawT();
    const snap = () => ({ s: JSON.stringify(S), mons: S.mons.slice(), mj: new Map(S.mons.map(m => [m, JSON.stringify(m)])) });
    const back = sn => { const o = JSON.parse(sn.s); for (const k of Object.keys(S)) if (!(k in o)) delete S[k];
      for (const [k, v] of Object.entries(o)) { if (k === 'mons') continue; const c = S[k]; if (c && typeof c === 'object' && !Array.isArray(c) && v && typeof v === 'object' && !Array.isArray(v)) { for (const kk of Object.keys(c)) delete c[kk]; Object.assign(c, v); } else if (Array.isArray(c) && Array.isArray(v)) { c.length = 0; c.push(...v); } else S[k] = v; }
      S.mons.length = 0; S.mons.push(...sn.mons); for (const [m, j] of sn.mj) { const x = JSON.parse(j); for (const kk of Object.keys(m)) delete m[kk]; Object.assign(m, x); } st.zone = null; st.battle = null; st.league = null; st.tower = null; st.event = null; };
    const cum = m => { let x = m.xp || 0; for (let l = 1; l < m.level; l++) x += G.xpForNext(l, m) || 0; return x; };
    // 한 후보를 H시간 돌림. 세이브·시각·주사위 씨앗(seed)이 같아서 후보끼리 조건이 같음
    const one = (ch, mem, H, seed) => {
      const sn = snap(), r = { xp: 0, money: 0, berry: 0, battles: 0, lose: 0, h: 0 };
      try {
        const u = mem.map(m => m.uid); st.zone = null; st.battle = null; st.league = null; st.tower = null; st.event = null; S.road = null; S.team = u.slice();
        if (!Ad.setChapter(ch)) return null; S.road = null; S.team = u.slice(); if (S.adv) { S.adv.loops = [ch]; S.adv.paused = false; } S.buffs = S.buffs || {}; for (const [f, k] of [['xp', 'pinap-berry'], ['money', 'lansat-berry']]) S.buffs[f] = { key: k, until: 9e15 };
        const ms = mem.map(m => S.mons.find(x => x.uid === m.uid)), x0 = ms.map(cum); window.__pcDice = seed;
        const s = Ad.simulate(H * 3600e3); if (s && s.steps > 50) { r.h = H; r.battles = s.battles || 0; r.lose = s.defeats || 0; r.money = s.money || 0; for (const [k, n] of (s.itemList || [])) if (/berry/.test(k)) r.berry += n; }
        r.xp = ms.reduce((a, m, i) => a + (full(mem[i]) ? 0 : cum(m) - x0[i]), 0);
      } catch (e) { r.err = String(e).slice(0, 80); } finally { window.__pcDice = 0; back(sn); }
      return r;
    };
    let busy = false, rows = [], cur = null;
    const show = () => { const k = q('#cys').value, L = rows.filter(r => r.h > 0).sort((a, b) => b[k] / b.h - a[k] / a.h); if (!L.length) return; const best = L[0][k] / L[0].h || 1, f = n => n >= 1e8 ? (n / 1e8).toFixed(2) + '억' : n >= 1e4 ? Math.round(n / 1e4).toLocaleString() + '만' : Math.round(n).toLocaleString();
      q('#cyout').innerHTML = L.slice(0, 10).map((r, i) => { const o = base(r.m), me = r.m === cur; return `<div style="display:flex;gap:8px;align-items:center;padding:7px 8px;border-radius:12px;margin:5px 0;background:${me ? '#fff4d6' : '#f6f7fd'}"><b style="width:20px;text-align:center;color:#6a7090">${i + 1}</b><div style="flex:1;min-width:0"><b>${nm(o.id)}${o.shiny ? '★' : ''}</b> <span style="font-size:11px;color:#666">${o.rank ? o.rank + '랭' : ''}${me ? ' · 지금 쩔러' : ''}</span><div style="font-size:11px;color:#555">1시간에 경험치 ${f(r.xp / r.h)} · 돈 ${f(r.money / r.h)} · 열매 ${(r.berry / r.h).toFixed(0)}개 · 배틀 ${Math.round(r.battles / r.h)}${r.lose ? ` · <span style="color:#d92d2d">전멸 ${r.lose}번</span>` : ''}</div></div><b style="color:#5566f5">${Math.round(r[k] / r.h / best * 100)}%</b></div>`; }).join('') + (L.length > 10 ? `<div style="font-size:11px;color:#888">11등 아래 ${L.length - 10}마리는 생략</div>` : ''); };
    q('#cys').onchange = show;
    q('#cyrun').onclick = async () => {
      if (busy) return; const say = t => { q('#cymsg').textContent = t; }, T = team(), ch = +q('#cych').value, Q = +q('#cyq').value; drawT();
      if (!T.train.length) { say('❌ 지금 팀에 키우는 애가 없어'); return; }
      busy = true; window.__pcStop = false; rows = []; cur = T.cur; q('#cyout').innerHTML = '';
      try {
        const pw = m => { const s = G.statsOf(base(m)); return Math.max(s.atk, s.spa) * 2 + s.spe + (s.def + s.spd + (s.hp || 0)) / 3; };
        const seen = new Set(), all = own.filter(m => inBox(m) && full(m) && !T.train.includes(m) && apartOk([m, ...T.train])).sort((a, b) => pw(b) - pw(a)).filter(m => { const o = base(m), k = o.id + (o.shiny ? 's' : '') + (o.rank || 0); if (seen.has(k)) return false; seen.add(k); return true; });
        const C = all.slice(0, 10 + Q * 6); if (cur && !C.includes(cur)) C.push(cur); if (!C.length) { say('❌ 100레벨 후보가 없어'); return; }
        if (!window.__pcAwayOK) { say('❌ 게임이 바뀌어서 이 계산을 못 해'); return; } let i = 0;
        for (const m of C) { if (window.__pcStop) break; say(`⏳ 후보 훑는 중 ${++i}/${C.length} · ${nm(m.id)}`); await new Promise(r => setTimeout(r, 0)); const r = one(ch, [m, ...T.train], 1, 1e6); if (!r) { say('❌ 아직 못 가는 곳이야'); return; } rows.push({ m, ...r }); }
        const top = [...new Set(['xp', 'money', 'berry'].flatMap(k => [...rows].sort((a, b) => b[k] - a[k]).slice(0, 2 + Q)))]; const c = rows.find(r => r.m === cur); if (c && !top.includes(c)) top.push(c); i = 0; rows = top;
        for (const r of top) { if (window.__pcStop) break; say(`⏳ 자세히 보는 중 ${++i}/${top.length} · ${nm(r.m.id)}`); await new Promise(z => setTimeout(z, 0)); for (let n = 1; n <= Q; n++) { const x = one(ch, [r.m, ...T.train], 2, 1e6 + n * 7919); if (x) for (const k of ['xp', 'money', 'berry', 'battles', 'lose', 'h']) r[k] += x[k]; } }
        say(window.__pcStop ? '⏹ 멈춤 (여기까지 결과)' : '✅ 완료'); show();
      } catch (e) { say('❌ ' + String(e).slice(0, 80)); } finally { busy = false; }
    };
  })();

  // ===== 🏡 키우미집 도우미 — 게임 설정표를 그대로 읽어서 하루치로 바꿔 보여줌 =====
  (() => {
    const q = s => ROOT.querySelector(s), host = ROOT === document ? document.getElementById('stepSim') : ROOT, C = ((A.CONFIG || {}).PENSION) || {}, U = C.SUPPORTS;
    if (!host || !U || q('#secHP')) return;
    const own = () => [...(S.mons || []), ...(((S.pension || {}).mons) || []).map(x => x.mon)].filter(Boolean), nmH = id => { try { return A.Game.DEX[id].name; } catch (e) { return '?'; } };
    const d1 = x => x >= 10 ? Math.round(x).toLocaleString() : String(Math.round(x * 10) / 10), tm = m => m >= 1440 ? `${d1(m / 1440)}일` : m >= 60 ? `${d1(m / 60)}시간` : `${m}분`, pc = x => `+${Math.round(x * 100)}%`;
    const SZ = { s: 'S', m: 'M', l: 'L', xl: 'XL', big: '특대' }, IT = { 'berry-oran': '오랭열매', 'berry-pecha': '복슝열매', 'berry-sitrus': '자뭉열매' };
    const K = [
      ['money', '💰 돈', v => `${d1(v * 24 / 1e4)}만`, '하루에 버는 돈'],
      ['sweet', '🍬 이상한사탕', v => `${d1(24 / v)}개`, '하루에 가져오는 개수'],
      ['candy', '🍭 경험사탕', (v, r) => `${SZ[(U.candy.size || [])[r]] || ''} ${d1(1440 / v)}개`, '하루에 가져오는 개수'],
      ['geode', '💎 원석', v => `${d1(24 / v)}개`, '하루에 가져오는 개수'],
      ['find', '🫐 아무 열매', (v, r) => `${d1(1440 / v)}개${(U.find.shiny || [])[r] ? `<br>루베 ${d1(1440 / v * U.find.shiny[r] / 100)}개` : ''}`, '하루에 가져오는 알 열매 개수'],
      ['xp', '📈 맡긴 애들 경험치', pc, '늘어나는 양'],
      ['typexp', '📈 타입별 경험치', pc, '정해진 타입만 늘어나'],
      ['juice', '🥤 열매 효과', pc, `열매를 먹일 때 늘어나는 양. ${U.juice ? `${U.juice.every}분마다 1번분, 최대 ${U.juice.max}번 모아 둠` : ''}`],
      ['eggs', '✨ 이로치 메타몽', v => `×${v}`, '이로치 알 확률. 색이 다른 메타몽만 돼'],
      ['hatch', '🥚 부화 시간', (v, r) => `${tm(v)}${U.hatch.two ? `<br>쌍둥이 ${U.hatch.two[r]}%` : ''}`, '부화 시간이랑 쌍둥이 확률'],
      ['level', '🐣 아기 레벨', v => `Lv.${v}`, '알에서 나올 때 레벨'],
    ].filter(k => U[k[0]] && Array.isArray(U[k[0]].v));
    const w = document.createElement('div'); w.id = 'secHP';
    const mine = ids => { const L = own().filter(m => ids.includes(m.id)).sort((a, b) => (b.rank || 0) - (a.rank || 0) || b.level - a.level)[0]; return L; };
    const th = '<tr style="color:#666;font-size:11px"><th style="text-align:left">도우미</th>' + [0, 1, 2, 3, 4, 5, 6].map(r => `<th${r === 6 ? ' style="color:#c2410c"' : ''}>${r}랭</th>`).join('') + '</tr>';
    const draw = () => {
      const row = (t, sub, v, f, m, r0) => `<tr style="border-top:1px solid #eee"><td style="padding:4px 6px 4px 0;text-align:left;min-width:108px;word-break:keep-all"><b>${t}</b><div style="font-size:11px;color:#666">${sub}</div></td>${[0, 1, 2, 3, 4, 5, 6].map(r => `<td style="padding:4px 4px;text-align:center;white-space:nowrap;${m && r === r0 ? 'background:#e9fbe9;font-weight:700' : ''}">${v[r] == null ? '-' : f(v[r], r)}</td>`).join('')}</tr>`;
      const cell = k => { const u = U[k[0]], m = k[0] === 'eggs' ? own().filter(x => u.mons.includes(x.id) && x.shiny).sort((a, b) => (b.rank || 0) - (a.rank || 0))[0] : mine(u.mons), r0 = m ? Math.min(5, m.rank || 0) : 0; return row(k[1], `${k[3]} · ${m ? `<b style="color:#15803d">${nmH(m.id)}${m.shiny ? '★' : ''} ${r0}랭</b>` : '없음'}`, u.v, k[2], m, r0); };
      // 타입별 경험치는 포켓몬마다 맡는 타입이 달라서 한 줄씩 보여 줌
      const TYN = { normal: '노말', fire: '불꽃', water: '물', grass: '풀', electric: '전기', ice: '얼음', fighting: '격투', poison: '독', ground: '땅', flying: '비행', psychic: '에스퍼', bug: '벌레', rock: '바위', ghost: '고스트', dragon: '드래곤', dark: '악', steel: '강철', fairy: '페어리' };
      const tyRows = () => U.typexp.mons.map(id => { const m = mine([id]), r0 = m ? Math.min(5, m.rank || 0) : 0; return row('📈 ' + (U.typexp.of[id] || []).map(t => TYN[t] || t).join('·'), `경험치 도우미 · ${m ? `<b style="color:#15803d">${nmH(id)}${m.shiny ? '★' : ''} ${r0}랭</b>` : `${nmH(id)} 없음`}`, U.typexp.v, pc, m, r0); }).join('');
      let se = '';
      if (U.seek && U.seek.of) { const by = {}; for (const [id, b] of Object.entries(U.seek.of)) (by[b] = by[b] || []).push(+id); se = Object.entries(by).map(([b, ids]) => { const v = U.seek.v[b]; if (!v) return ''; const m = mine(ids), r0 = m ? Math.min(5, m.rank || 0) : 0; let n = ''; try { n = A.UI.itemName(b); } catch (e) {} return row(IT[b] || n || b, ids.map(nmH).join(', ') + (m ? ` · <b style="color:#15803d">${nmH(m.id)}${m.shiny ? '★' : ''} ${r0}랭</b>` : ' · 없음'), v, x => `${d1(1440 / x)}개`, m, r0); }).join(''); }
      // 💎 원석 등급: 처음 두 번은 랭크별 확률, 그다음은 정해진 확률로 한 단계씩 올라감 (게임 계산식 그대로)
      let ge = ''; if (U.geode && U.geode.up) { const MX = (() => { try { return A.Mega && A.Mega.open && A.Mega.open() ? 4 : 3; } catch (e) { return 3; } })(), GNm = ['흔함', '조금 드묾', '드묾', '전설', '지존'], dist = r => { const c = [U.geode.up[r], U.geode.up[r], ...U.geode.top]; return [0, 1, 2, 3, 4].map(t => t > MX ? 0 : c.slice(0, t).reduce((a, b) => a * b, 1) * (t < MX ? 1 - c[t] : 1)); };
        const two = x => x >= 10 ? Math.round(x) : x >= 0.1 ? Math.round(x * 10) / 10 : Math.round(x * 100) / 100;
        ge = `<details style="margin-top:8px"><summary style="font-size:13px;font-weight:700">💎 원석 등급별 (하루 평균)</summary><table style="border-collapse:collapse;width:100%;font-size:12px">${th}${GNm.slice(0, MX + 1).map((g, t) => `<tr style="border-top:1px solid #eee"><td style="padding:4px 6px 4px 0"><b>${g}</b></td>${[0, 1, 2, 3, 4, 5, 6].map(r => `<td style="text-align:center">${U.geode.v[r] ? two(24 / U.geode.v[r] * dist(r)[t]) : '-'}</td>`).join('')}</tr>`).join('')}</table></details>`; }
      // ✨ 환상 포켓몬 도우미: 랭크가 아니라 짝으로 효과가 정해짐
      const bn = ['오랭열매', '복슝열매', '자뭉열매', '루베열매'], MY = [
        ['lift', '비크티니', '같이 둔 도우미의 랭크를 1 올려 줘. 5랭이랑 두면 위 표의 <b style="color:#c2410c">6랭</b> 칸이 돼'],
        ['copy', '뮤', '같이 둔 도우미를 한 번 더 해. 돈·사탕·원석·열매·경험치 도우미만 2배가 되고, 알 도우미(메타몽·부화·아기 레벨)랑은 안 돼'],
        ['polish', '디안시', '가져오는 원석 등급을 1단계 올려 줘 (드묾까지만). 원석 도우미랑만 같이 둘 수 있어'],
        ['spare', '쉐이미', U.spare ? `가진 열매를 알아서 먹여서 알을 빨리 낳게 해. 0랭 ${tm(U.spare.v[0])}마다 → 5랭 ${tm(U.spare.v[5])}마다, 5랭은 ${bn.slice(0, U.spare.gives[5]).join('·')}까지 써${U.spare.gives.findIndex(x => x >= 4) >= 0 ? ` (${U.spare.gives.findIndex(x => x >= 4)}랭부터는 루베열매도 먹여 버리니까 아낄 거면 조심)` : ''}` : ''],
        ['away', '세레비', U.away ? `게임을 꺼 놔도 경험치가 쌓이는 시간이 ${Math.round((C.OFFLINE_MS || 0) / 36e5)}시간 → ${Math.round((C.OFFLINE_MS || 0) / 36e5) + U.away.v}시간으로 늘어. 계속 켜 두면 효과 없음` : '']].filter(x => U[x[0]] && x[2]);
      const my = MY.length ? `<div style="margin-top:10px;font-size:13px;font-weight:700">✨ 환상 포켓몬 도우미</div>${MY.map(([k, n, t]) => { const m = mine(U[k].mons); return `<div style="border-top:1px solid #eee;padding:5px 0;font-size:12px"><b>${n}</b> ${m ? `<b style="color:#15803d">${m.shiny ? '★' : ''} ${m.rank || 0}랭 있음</b>` : '<span style="color:#888">없음</span>'}<br>${t}</div>`; }).join('')}` : '';
      const duo = `<div style="margin-top:8px;padding:7px 10px;background:#f1f8f3;border-radius:10px;font-size:12px;line-height:1.6"><b>두 칸에 같은 일을 시키면?</b> 돈·사탕·원석·열매·경험치 도우미는 서로 다른 애 둘을 두면 <b>둘 다 따로</b> 일해서 더해져. 알 도우미랑 열매 효과는 같은 효과를 두 번 못 둬.</div>`;
      q('#hpout').innerHTML = `<table style="border-collapse:collapse;width:100%;font-size:12px">${th}${K.map(k => k[0] === 'typexp' && U.typexp.of ? tyRows() : cell(k)).join('')}</table>${se ? `<details style="margin-top:8px"><summary style="font-size:13px;font-weight:700">🫐 열매별로 찾아오는 애들 (하루 개수)</summary><table style="border-collapse:collapse;width:100%;font-size:12px">${th}${se}</table></details>` : ''}${ge}${my}${duo}`;
    };
    w.innerHTML = `<b>🏡 키우미집 도우미</b> <span style="font-size:11px;color:#666">초록 칸이 네가 가진 애 중 제일 높은 랭크야</span><div id="hpout" style="margin-top:6px;overflow-x:auto"></div><div style="font-size:11px;color:#666;margin-top:4px">게임에 들어 있는 표를 하루치로 바꾼 거야. 메가진화한 애는 도우미로 못 써.${C.SUPPORTS.eggs && C.SUPPORTS.eggs.hold ? ` 알에 영향 주는 도우미는 넣고 ${C.SUPPORTS.eggs.hold}시간 동안 못 빼.` : ''}</div>`;
    host.appendChild(w); try { draw(); } catch (e) { q('#hpout').textContent = '❌ ' + String(e).slice(0, 80); }
  })();

  // ===== 🏆 전 포켓몬 순위 (지하 50 · 보스 30 · 타워 20) =====
  // 값은 실제 전투 엔진으로 미리 돌려 둔 결과. RKD.d = [id, 지하 값, 보스 값, 타워 평균층, 잘 가는 테마 3개, 못 가는 테마, 보스 전체 평균 %, 잘 잡는 1/3 평균 %, 지하 12테마 평균층, 잘 가는 4테마 평균층, 잘 잡는 보스 3마리, 12테마 층]
  (() => {
    const host = ROOT === document ? document.getElementById('stepSim') : ROOT;
    if (!host || host.querySelector('#secRK')) return;
    const RKD = /*RKD*/{"v":"v0.6.422","nb":68,"god":[311.4,34.6,83.4],"d":[[64602,260.7,23.59,78.8,[[6,308],[5,290],[1,255]],[11,226],18.1,29.1,252.2,269.1,[[64501,52.7],[645,44.0],[49201,40.6]],[246,255,239,249,229,290,308,247,255,241,241,226]],[73821,256.2,21.58,78.7,[[5,276],[1,267],[6,267]],[0,219],18.0,25.1,246.0,266.3,[[73831,45.0],[494,40.2],[146,36.0]],[219,267,262,226,237,276,267,236,264,231,228,239]],[250,263.7,21.71,76.3,[[6,301],[5,277],[10,272]],[4,210],17.3,26.2,251.1,276.2,[[648,35.7],[492,35.4],[640,34.5]],[244,210,268,260,210,277,301,261,269,217,272,224]],[64601,254.6,22.37,78.1,[[6,292],[5,284],[8,247]],[11,220],17.5,27.3,243.6,265.6,[[64201,42.6],[49201,42.2],[64501,40.7]],[228,245,230,224,243,284,292,243,247,225,241,220]],[382,243.9,17.6,78.0,[[5,266],[6,260],[1,254]],[0,209],14.5,20.7,238.0,249.8,[[73831,38.5],[146,31.4],[494,31.3]],[209,254,251,214,227,266,260,232,250,244,218,230]],[73841,246.9,19.25,77.7,[[6,276],[10,259],[5,253]],[9,211],15.3,23.2,234.7,259.0,[[640,44.5],[647,42.9],[73801,33.7]],[228,232,229,217,218,253,276,249,230,211,259,215]],[487,235.4,15.35,73.5,[[5,259],[6,246],[2,240]],[9,196],13.5,17.2,229.3,241.4,[[151,28.2],[73801,25.4],[484,24.9]],[237,239,240,202,214,259,246,232,231,196,231,226]],[484,242.8,17.2,76.7,[[6,269],[2,265],[5,263]],[4,196],14.0,20.4,231.3,254.2,[[244,31.3],[73831,28.4],[48701,27.4]],[229,234,265,206,196,263,269,235,232,220,224,203]],[244,252.8,13.6,74.7,[[6,306],[10,270],[5,264]],[9,194],11.1,16.1,239.2,266.4,[[378,27.3],[385,25.0],[649,24.8]],[236,202,255,253,215,264,306,253,213,194,270,210]],[486,243.6,13.76,73.4,[[5,266],[6,260],[8,252]],[3,199],12.9,14.6,233.2,253.9,[[484,21.7],[483,20.6],[64601,20.3]],[226,239,241,199,216,266,260,239,252,218,220,224]],[74751,235.1,18.53,77.1,[[2,255],[6,255],[7,244]],[9,194],14.9,22.2,226.7,243.6,[[483,33.3],[378,33.1],[486,32.2]],[227,232,255,216,212,232,255,244,208,194,235,209]],[74451,239.2,15.95,75.8,[[6,266],[7,259],[5,248]],[9,199],13.5,18.4,232.8,245.6,[[485,27.9],[73801,27.4],[77191,25.5]],[241,230,241,203,216,248,266,259,224,199,247,219]],[73761,241.7,16.37,76.4,[[6,283],[7,251],[5,246]],[9,182],13.3,19.5,228.7,254.7,[[486,27.9],[71502,27.3],[77191,26.9]],[234,209,242,223,209,246,283,251,235,182,246,186]],[49305,242.5,14.88,76.9,[[6,275],[5,260],[7,247]],[3,206],11.3,18.5,234.7,250.2,[[64501,30.4],[384,28.8],[48701,25.5]],[227,234,231,206,232,260,275,247,247,207,236,215]],[55501,233.3,14.93,75.1,[[6,265],[5,256],[10,237]],[9,184],11.8,18.0,223.0,243.7,[[638,38.6],[379,24.4],[49201,24.2]],[230,216,226,213,202,256,265,232,223,184,237,191]],[49310,237.5,11.59,75.5,[[6,270],[5,259],[7,239]],[11,208],10.2,12.9,228.4,246.7,[[647,26.2],[486,22.4],[64801,22.0]],[223,228,222,212,226,259,270,239,221,211,220,208]],[383,231.7,13.45,75.4,[[6,262],[5,238],[10,238]],[8,202],10.7,16.2,226.5,236.9,[[643,27.5],[644,25.9],[77191,25.0]],[209,236,230,209,212,238,262,233,202,222,238,228]],[70061,234.1,10.97,74.9,[[6,272],[0,244],[7,240]],[4,197],9.1,12.8,223.2,245.1,[[638,22.3],[49201,20.3],[492,20.0]],[244,201,231,210,197,234,272,240,220,201,225,205]],[150,234.9,13.08,74.9,[[6,261],[5,250],[10,244]],[9,188],11.3,14.8,223.7,246.2,[[71501,24.9],[484,23.4],[64801,21.9]],[209,225,225,210,207,250,261,236,232,188,244,197]],[49309,232.7,11.37,73.3,[[5,260],[6,257],[10,237]],[9,191],9.6,13.2,223.9,241.4,[[64801,25.4],[49201,23.8],[647,23.1]],[222,215,222,207,215,260,257,226,223,191,237,212]],[70941,230.1,11.85,73.8,[[6,280],[5,246],[7,242]],[9,164],11.0,12.7,214.4,245.7,[[146,22.0],[716,21.3],[49201,19.5]],[221,201,224,199,190,246,280,242,221,164,218,167]],[721,229.5,10.83,75.0,[[6,256],[5,254],[1,230]],[11,197],9.2,12.5,220.0,238.9,[[385,23.4],[244,22.5],[638,21.3]],[210,230,211,209,203,254,256,223,222,199,225,197]],[49302,233.7,12.36,75.9,[[5,259],[2,251],[8,239]],[3,200],10.3,14.4,226.7,240.7,[[73831,26.6],[647,22.9],[638,20.7]],[214,237,251,200,214,259,227,231,239,201,237,210]],[49315,234.5,14.37,75.4,[[6,263],[2,248],[7,239]],[4,201],11.9,16.8,227.9,241.2,[[48701,28.9],[151,28.1],[480,27.1]],[227,226,248,222,201,230,263,239,222,222,222,213]],[49301,235.5,11.59,72.0,[[6,274],[5,242],[2,237]],[11,186],9.4,13.8,225.5,245.5,[[638,30.7],[385,20.5],[64601,19.7]],[225,223,237,226,202,242,274,220,236,203,232,186]],[609,234.3,13.11,74.4,[[6,277],[5,244],[2,243]],[9,166],10.6,15.6,217.9,250.8,[[638,41.1],[488,20.9],[64801,20.6]],[225,194,243,206,208,244,277,214,204,166,239,194]],[49314,229.0,12.53,74.8,[[6,249],[5,242],[0,240]],[9,188],10.5,14.6,223.3,234.6,[[647,22.9],[48701,22.8],[73801,20.6]],[240,227,236,201,210,242,249,236,217,188,233,201]],[49311,230.4,12.64,74.7,[[6,255],[2,250],[0,239]],[9,185],10.4,14.9,220.5,240.4,[[251,23.2],[648,22.0],[151,21.5]],[239,232,250,201,204,229,255,226,209,185,221,197]],[49308,226.2,13.12,75.9,[[5,246],[1,237],[7,237]],[9,190],10.4,15.8,220.2,232.2,[[483,27.2],[638,26.7],[73831,26.6]],[221,237,236,208,203,246,229,237,211,190,230,194]],[70062,233.2,12.69,75.9,[[6,279],[2,243],[5,240]],[9,180],9.7,15.7,220.8,245.6,[[638,32.2],[64801,29.6],[49201,25.0]],[225,210,243,205,200,240,279,226,218,180,217,205]],[385,233.3,14.0,76.1,[[6,265],[5,246],[7,241]],[9,183],11.3,16.7,222.4,244.2,[[64601,32.1],[77191,27.3],[719,23.7]],[223,214,225,240,204,246,265,241,217,183,227,185]],[485,229.9,15.96,78.6,[[6,277],[7,238],[5,235]],[11,178],11.9,20.0,218.7,241.0,[[385,33.5],[488,28.1],[492,27.9]],[231,208,226,228,183,235,277,238,219,185,217,178]],[77191,230.2,18.34,76.7,[[6,270],[5,244],[8,238]],[9,179],13.5,23.2,217.2,243.1,[[643,42.8],[146,39.7],[64101,29.9]],[200,225,207,191,205,244,270,227,238,179,221,199]],[376,231.6,13.85,75.3,[[6,256],[5,246],[7,242]],[11,181],10.6,17.1,218.6,244.6,[[378,24.5],[77191,23.1],[648,22.0]],[216,212,215,222,190,246,256,242,212,196,235,181]],[655,218.3,11.75,72.4,[[6,281],[5,226],[2,222]],[9,155],9.8,13.7,206.3,230.2,[[638,30.3],[385,22.8],[384,18.1]],[199,187,222,196,203,226,281,211,200,155,206,190]],[73541,217.6,11.05,72.6,[[6,250],[5,236],[7,223]],[3,187],9.9,12.2,211.8,223.3,[[73801,19.8],[151,18.0],[64101,18.0]],[215,208,205,187,200,236,250,223,221,203,202,191]],[589,232.1,18.61,71.7,[[6,268],[7,246],[5,244]],[11,171],13.5,23.7,218.0,246.2,[[251,41.3],[72001,37.1],[151,33.9]],[226,209,234,211,188,244,268,246,218,171,230,171]],[70801,231.3,13.3,74.1,[[5,260],[6,248],[10,236]],[3,190],11.1,15.5,220.5,242.1,[[73831,25.8],[64801,22.1],[639,21.2]],[203,232,199,190,218,260,248,214,224,196,236,226]],[49306,231.3,12.36,75.1,[[2,258],[6,244],[5,242]],[3,194],8.7,16.0,221.8,240.8,[[486,27.7],[483,27.2],[64601,27.1]],[226,231,258,194,202,242,244,228,207,201,226,203]],[74481,228.8,12.34,76.8,[[6,262],[7,242],[5,239]],[9,177],8.8,15.8,217.3,240.3,[[486,35.6],[64601,33.4],[377,27.2]],[231,219,231,206,193,239,262,242,204,177,218,185]],[70091,223.4,11.22,75.4,[[5,250],[8,238],[1,236]],[9,187],8.9,13.5,214.5,232.4,[[73831,25.7],[64501,20.2],[721,18.9]],[196,236,214,189,208,250,236,212,238,187,214,192]],[73341,222.4,19.55,74.3,[[6,253],[5,238],[11,226]],[3,184],16.9,22.2,214.7,230.2,[[643,46.7],[484,44.3],[146,29.4]],[208,217,205,184,215,238,253,195,220,199,216,226]],[381,217.1,11.34,74.5,[[6,243],[5,231],[0,218]],[9,173],10.1,12.6,209.1,225.1,[[647,34.2],[146,19.9],[484,18.3]],[218,214,215,196,196,231,243,217,212,173,214,180]],[130,231.9,9.98,74.4,[[6,266],[5,240],[1,234]],[9,188],8.7,11.3,220.9,242.8,[[643,22.6],[647,18.8],[73801,18.7]],[214,234,205,210,214,240,266,232,219,188,216,215]],[378,234.4,14.72,75.0,[[6,271],[5,246],[8,246]],[9,199],12.2,17.3,222.2,246.6,[[381,26.3],[49201,26.1],[73801,25.2]],[206,217,215,208,225,246,271,225,246,199,207,200]],[445,222.9,11.34,77.7,[[7,241],[5,240],[6,237]],[3,188],9.8,12.9,218.4,227.4,[[485,20.5],[73801,20.1],[644,19.6]],[229,223,224,188,205,240,237,241,208,195,231,200]],[245,231.6,11.01,74.1,[[5,255],[6,244],[1,241]],[3,191],9.3,12.7,223.6,239.5,[[645,20.8],[64501,20.5],[73831,20.3]],[204,241,220,191,227,255,244,205,225,209,226,237]],[49303,225.0,11.32,75.5,[[6,239],[0,238],[1,238]],[3,197],9.1,13.5,221.0,229.0,[[647,28.7],[383,24.1],[638,19.8]],[238,238,235,197,201,225,239,226,222,206,224,202]],[144,231.5,12.06,73.5,[[5,260],[6,257],[8,237]],[3,187],9.7,14.5,222.6,240.4,[[49201,26.7],[487,23.1],[717,20.9]],[214,220,208,187,217,260,257,215,237,205,226,226]],[89,223.8,12.95,73.8,[[6,266],[5,257],[7,229]],[9,158],11.0,14.9,205.4,242.1,[[146,34.7],[64602,25.6],[484,24.9]],[220,173,219,187,180,257,266,229,202,158,209,166]],[151,216.7,7.2,74.5,[[6,244],[1,225],[5,222]],[9,183],6.1,8.3,209.8,223.7,[[638,14.6],[64601,13.9],[64801,13.4]],[211,225,211,198,199,222,244,210,210,183,220,184]],[72291,220.9,11.47,75.3,[[6,256],[5,238],[2,231]],[9,178],9.1,13.9,211.9,229.9,[[48701,22.6],[151,21.3],[49201,20.3]],[223,201,231,218,179,238,256,213,207,178,215,184]],[73031,225.8,13.79,74.0,[[5,243],[6,238],[10,237]],[9,180],10.6,17.0,214.3,237.3,[[64601,32.0],[73801,25.3],[381,23.9]],[206,204,198,210,202,243,238,231,226,180,237,197]],[289,218.4,7.43,74.6,[[6,250],[5,238],[7,223]],[9,180],6.5,8.3,210.4,226.3,[[73801,14.2],[64601,13.7],[64101,13.4]],[214,209,204,198,189,238,250,223,213,180,207,201]],[500,218.9,10.78,74.7,[[6,246],[5,239],[10,226]],[9,172],8.6,13.0,208.2,229.6,[[146,21.0],[483,20.9],[378,20.3]],[220,209,221,190,177,239,246,223,195,172,226,181]],[103,207.6,15.89,75.0,[[1,228],[6,223],[2,220]],[11,177],14.7,17.1,204.4,210.9,[[383,33.2],[639,27.6],[380,24.8]],[211,228,220,190,197,208,223,218,194,182,204,177]],[697,220.7,11.97,76.4,[[6,246],[5,239],[10,230]],[9,184],9.0,15.0,211.2,230.1,[[145,28.0],[250,26.9],[146,26.6]],[206,209,201,199,186,239,246,218,224,184,230,190]],[31,218.3,10.17,73.8,[[6,256],[5,232],[7,227]],[9,166],8.7,11.6,206.4,230.2,[[146,26.7],[77191,23.7],[716,21.1]],[200,200,210,200,194,232,256,227,204,166,209,178]],[110,215.1,8.67,72.7,[[6,252],[5,248],[7,223]],[9,152],8.4,8.9,199.9,230.4,[[146,21.8],[48701,17.4],[484,16.0]],[200,184,191,182,200,248,252,223,196,152,211,159]],[365,227.0,11.69,75.6,[[5,252],[6,247],[8,237]],[3,189],9.6,13.7,216.8,237.2,[[384,33.2],[64501,25.8],[487,25.2]],[207,230,202,189,220,252,247,201,237,201,205,209]],[473,224.0,7.95,77.5,[[6,252],[5,242],[7,220]],[2,197],7.3,8.6,215.6,232.4,[[64201,18.3],[487,16.3],[644,16.1]],[203,217,197,203,208,242,252,220,216,206,212,211]],[475,215.2,15.4,74.8,[[6,235],[7,233],[2,222]],[9,172],13.0,17.8,206.2,224.1,[[483,36.5],[484,28.3],[648,27.1]],[216,203,222,200,186,221,235,233,198,172,208,180]],[282,210.4,17.39,73.3,[[5,237],[6,216],[8,215]],[11,186],14.4,20.4,204.7,216.2,[[381,38.8],[73811,30.1],[146,29.1]],[200,214,191,188,198,237,216,207,215,191,215,186]],[555,216.2,7.55,73.5,[[6,279],[5,223],[7,220]],[9,164],6.3,8.8,205.3,227.0,[[385,16.2],[480,15.8],[649,15.2]],[206,187,214,217,168,223,279,220,196,164,211,179]],[373,226.6,8.78,74.8,[[6,255],[5,240],[0,233]],[9,178],7.7,9.8,215.8,237.4,[[640,22.1],[638,17.9],[73801,17.4]],[233,213,210,201,202,240,255,228,213,178,228,190]],[230,214.8,8.79,74.1,[[6,234],[10,225],[2,223]],[4,171],8.1,9.5,208.6,221.0,[[647,17.8],[721,17.7],[73801,17.5]],[210,220,223,195,171,221,234,209,213,194,225,189]],[74281,216.2,9.1,75.1,[[6,240],[2,235],[5,234]],[9,181],7.2,11.0,209.5,223.0,[[64601,21.8],[486,21.2],[64602,19.7]],[221,212,235,183,187,234,240,220,205,181,213,183]],[626,219.0,8.97,72.8,[[6,250],[7,231],[5,222]],[9,175],7.5,10.5,206.8,231.2,[[72001,19.0],[73801,17.9],[151,15.5]],[210,198,221,184,182,222,250,231,211,175,205,192]],[34,217.4,10.64,74.4,[[7,247],[6,238],[5,235]],[9,165],8.6,12.6,205.7,229.2,[[146,20.4],[77191,18.8],[648,18.6]],[209,200,207,205,200,235,238,247,186,165,209,168]],[563,203.6,9.4,71.6,[[6,229],[5,226],[2,222]],[3,167],8.7,10.1,198.1,209.0,[[487,18.3],[486,17.1],[71501,17.1]],[192,192,222,167,208,226,229,191,200,173,199,178]],[45,218.1,10.67,74.2,[[6,255],[0,224],[1,223]],[3,173],9.4,12.0,207.2,228.9,[[146,23.3],[492,19.9],[716,19.4]],[224,223,223,173,204,217,255,205,198,195,181,189]],[70651,221.3,8.13,74.5,[[6,259],[5,240],[7,224]],[11,189],6.9,9.4,214.2,228.4,[[647,21.0],[64601,18.6],[151,15.8]],[217,206,202,214,197,240,259,224,216,190,217,189]],[212,219.5,11.45,74.1,[[6,269],[5,231],[7,227]],[9,168],8.6,14.3,206.3,232.7,[[251,26.1],[73801,22.6],[648,20.2]],[202,197,194,208,188,231,269,227,210,168,212,170]],[720,214.0,12.53,74.1,[[6,238],[5,228],[7,225]],[9,164],9.9,15.1,206.1,221.9,[[151,27.3],[71502,26.2],[64801,25.6]],[216,199,216,222,190,228,238,225,193,164,207,175]],[70181,218.0,8.32,73.9,[[6,276],[5,225],[10,221]],[11,184],6.9,9.8,206.8,229.2,[[146,19.9],[487,16.7],[638,16.6]],[198,204,184,187,200,225,276,206,213,184,221,184]],[637,217.6,9.8,74.1,[[6,263],[2,231],[5,220]],[9,170],7.9,11.8,210.8,224.4,[[638,23.6],[492,21.5],[385,19.8]],[218,205,231,210,194,220,263,211,200,170,214,194]],[621,211.2,8.14,73.2,[[6,239],[7,226],[5,220]],[9,171],7.7,8.5,201.6,220.8,[[484,14.6],[73821,14.5],[151,14.4]],[206,196,203,188,178,220,239,226,212,171,204,176]],[64101,222.1,8.04,73.3,[[6,255],[5,236],[7,230]],[9,173],6.3,9.7,209.7,234.4,[[64801,18.0],[146,17.7],[638,14.6]],[217,201,196,194,199,236,255,230,208,173,208,200]],[464,205.9,13.1,73.8,[[5,233],[6,224],[1,220]],[9,185],10.3,15.9,205.3,206.5,[[642,28.0],[64101,25.1],[64201,23.7]],[201,220,198,188,192,233,224,212,201,185,218,192]],[488,221.6,7.86,73.6,[[6,260],[5,234],[10,221]],[9,185],6.8,8.9,211.7,231.5,[[73801,17.1],[638,14.5],[64601,14.1]],[216,217,193,190,205,234,260,212,209,185,221,198]],[217,216.6,7.31,72.8,[[6,248],[5,232],[7,223]],[9,175],6.6,8.0,204.6,228.6,[[151,15.3],[73801,15.1],[484,14.4]],[211,193,202,193,185,232,248,223,204,175,201,188]],[407,213.2,11.98,74.8,[[6,255],[7,224],[0,217]],[4,168],9.3,14.7,201.2,225.3,[[245,27.5],[647,22.9],[146,22.8]],[217,214,210,179,168,216,255,224,190,183,187,172]],[612,209.2,7.25,74.5,[[5,238],[6,235],[0,214]],[9,170],6.9,7.6,204.1,214.4,[[64601,16.3],[73801,15.5],[484,15.4]],[214,210,201,182,192,238,235,206,205,170,207,190]],[454,209.6,9.32,73.4,[[6,244],[7,229],[5,215]],[11,163],8.5,10.2,197.6,221.7,[[491,20.4],[146,19.0],[377,16.5]],[208,188,201,187,176,215,244,229,189,169,202,163]],[243,224.1,10.61,76.0,[[6,263],[5,240],[8,232]],[9,154],8.2,13.0,209.5,238.7,[[64101,24.9],[717,23.8],[245,20.3]],[217,192,230,183,191,240,263,221,232,154,225,167]],[560,211.1,10.91,73.9,[[5,237],[6,234],[2,221]],[4,176],9.1,12.7,202.2,219.9,[[491,20.3],[146,19.4],[71502,18.9]],[208,204,221,177,176,237,234,213,196,179,195,187]],[97,197.2,10.6,70.9,[[5,221],[6,221],[0,202]],[9,166],9.1,12.1,192.8,201.6,[[146,20.0],[73811,19.2],[71502,18.9]],[202,194,182,174,191,221,221,201,187,166,196,181]],[186,205.7,13.81,73.0,[[5,228],[7,222],[6,221]],[11,174],12.0,15.6,201.3,210.2,[[483,30.3],[250,28.8],[73831,24.1]],[198,210,209,184,174,228,221,222,214,182,198,174]],[257,212.7,8.6,74.9,[[6,259],[5,232],[2,220]],[9,161],6.4,10.8,201.7,223.6,[[64602,18.2],[378,17.5],[483,17.5]],[213,204,220,200,166,232,259,214,183,161,202,166]],[579,214.0,7.98,72.7,[[6,263],[5,225],[10,221]],[9,177],7.3,8.7,207.6,220.4,[[146,15.9],[648,15.6],[384,15.4]],[204,204,192,198,206,225,263,209,209,177,221,185]],[591,197.9,11.7,73.9,[[6,223],[7,221],[5,208]],[11,163],11.2,12.2,194.6,201.2,[[647,26.9],[146,21.6],[49201,20.8]],[203,207,182,182,183,208,223,221,188,170,205,163]],[136,210.1,9.17,72.8,[[6,260],[5,228],[7,215]],[9,156],7.3,11.0,198.1,222.2,[[378,28.2],[385,20.4],[492,19.4]],[206,172,214,205,186,228,260,215,176,156,189,169]],[675,217.6,10.72,74.0,[[2,244],[6,232],[7,227]],[4,171],8.9,12.6,207.0,228.1,[[491,23.2],[648,20.9],[487,19.9]],[209,208,244,192,171,226,232,227,197,192,213,172]],[398,217.9,5.75,72.2,[[6,252],[7,229],[5,224]],[9,171],5.0,6.5,204.4,231.5,[[640,20.2],[647,17.4],[64801,13.1]],[198,195,204,185,197,224,252,229,202,171,220,175]],[38,204.7,9.67,71.3,[[6,248],[7,211],[0,209]],[9,144],8.3,11.0,191.3,218.0,[[638,21.9],[64101,18.2],[144,17.7]],[209,172,207,187,176,209,248,211,173,144,186,173]],[80,213.4,9.69,73.6,[[6,233],[5,226],[1,224]],[9,178],8.4,11.0,203.8,222.9,[[64501,21.8],[245,17.3],[647,16.5]],[193,224,186,180,195,226,233,198,224,178,215,195]],[448,218.3,7.83,75.0,[[6,252],[5,230],[2,228]],[9,159],6.1,9.6,205.7,230.8,[[483,22.5],[64601,21.6],[486,17.3]],[218,206,228,206,173,230,252,226,195,159,203,172]],[47903,216.5,11.19,75.3,[[6,247],[5,231],[8,223]],[9,174],8.9,13.5,204.5,228.4,[[145,22.3],[487,21.1],[64201,21.0]],[218,213,192,175,195,231,247,199,223,174,196,191]],[481,219.2,7.41,73.1,[[6,248],[5,232],[7,225]],[11,183],6.2,8.6,210.1,228.2,[[64801,18.1],[73831,15.4],[638,14.5]],[208,212,192,206,206,232,248,225,209,187,213,183]],[338,212.5,12.89,73.2,[[6,243],[5,234],[10,220]],[9,159],11.5,14.3,198.3,226.6,[[648,29.0],[144,26.6],[488,23.7]],[182,202,197,190,179,234,243,210,190,159,220,174]],[348,214.1,9.41,72.9,[[6,261],[5,233],[2,209]],[9,170],7.9,10.9,203.1,225.2,[[146,20.2],[64601,19.3],[144,17.7]],[198,190,209,193,190,233,261,202,200,170,208,184]],[561,206.1,12.36,71.6,[[6,233],[5,224],[7,208]],[9,159],10.6,14.1,200.6,211.5,[[146,26.4],[484,22.7],[71502,20.4]],[205,206,199,194,194,224,233,208,203,159,205,179]],[450,208.4,8.69,74.5,[[6,228],[5,225],[7,216]],[3,190],7.2,10.1,205.0,211.8,[[377,19.9],[644,19.7],[639,17.1]],[199,207,206,190,192,225,228,216,195,196,209,197]],[584,222.5,9.95,74.3,[[6,265],[5,240],[8,219]],[3,190],8.1,11.8,212.3,232.7,[[487,23.0],[384,22.3],[64501,17.8]],[205,213,195,190,211,240,265,216,219,200,202,192]],[409,212.5,13.67,75.3,[[6,261],[5,224],[10,223]],[9,167],9.7,17.6,202.9,222.1,[[144,29.6],[64601,25.5],[384,22.6]],[196,193,202,212,169,224,261,209,205,167,223,174]],[472,211.4,6.14,74.7,[[6,233],[7,233],[5,225]],[11,168],5.3,7.0,204.0,218.9,[[644,23.5],[638,14.0],[77191,13.5]],[208,211,198,205,184,225,233,233,187,182,216,168]],[6,210.5,7.67,72.1,[[6,254],[10,215],[2,213]],[9,157],6.2,9.2,203.3,217.7,[[638,23.6],[492,20.1],[49201,19.9]],[205,201,213,200,196,213,254,197,208,157,215,182]],[184,207.4,8.94,72.3,[[6,226],[5,221],[10,214]],[3,175],7.6,10.3,202.1,212.8,[[484,26.4],[646,23.6],[64601,21.4]],[177,202,213,175,199,221,226,208,208,181,214,200]],[169,218.4,8.44,72.6,[[6,271],[5,240],[10,222]],[9,163],7.2,9.7,206.3,230.6,[[146,24.0],[640,22.4],[492,21.4]],[215,202,182,198,206,240,271,218,185,163,222,174]],[38602,209.2,7.36,74.1,[[6,236],[5,220],[7,216]],[9,176],5.9,8.8,203.0,215.5,[[73831,16.8],[71502,14.8],[484,14.4]],[206,205,203,181,183,220,236,216,207,176,214,189]],[317,208.5,10.86,72.7,[[6,244],[5,237],[10,212]],[9,137],9.5,12.2,193.9,223.1,[[146,29.3],[484,22.4],[64602,18.7]],[208,178,183,183,184,237,244,204,195,137,212,163]],[227,221.7,7.97,73.6,[[6,259],[5,235],[7,232]],[4,176],6.6,9.3,210.0,233.4,[[64601,18.4],[49201,17.1],[640,15.9]],[211,198,193,211,176,235,259,232,204,183,228,188]],[392,207.3,6.62,72.6,[[6,254],[2,217],[5,216]],[9,157],5.1,8.1,194.5,220.1,[[486,19.1],[64601,17.1],[638,16.1]],[203,180,217,193,163,216,254,211,185,157,196,158]],[199,207.5,10.03,73.6,[[6,230],[5,219],[10,216]],[11,170],8.5,11.5,201.0,214.0,[[151,17.7],[146,17.2],[484,16.4]],[207,213,206,191,191,219,230,190,204,176,216,170]],[154,207.0,10.53,75.1,[[0,224],[2,224],[1,223]],[11,167],8.7,12.3,199.5,214.4,[[383,20.4],[245,19.5],[484,19.3]],[224,223,224,167,186,214,207,190,191,186,215,167]],[157,204.3,5.67,72.9,[[6,259],[2,214],[5,210]],[9,145],4.9,6.4,191.7,216.9,[[385,19.6],[638,18.3],[64601,13.8]],[189,183,214,194,163,210,259,196,190,145,189,167]],[467,207.0,9.17,72.1,[[6,257],[2,214],[5,213]],[9,154],7.5,10.8,195.0,219.1,[[378,20.2],[716,20.1],[649,18.2]],[204,184,214,190,161,213,257,209,190,154,199,165]],[75311,209.5,9.18,73.0,[[6,231],[10,220],[5,218]],[9,172],7.7,10.7,202.4,216.6,[[487,22.0],[48701,18.8],[484,18.2]],[196,203,201,194,204,218,231,179,209,172,220,202]],[9,214.5,6.86,74.3,[[5,235],[6,227],[2,222]],[3,174],6.2,7.6,203.0,226.0,[[144,16.6],[73831,16.2],[151,14.9]],[190,208,222,174,186,235,227,204,220,182,197,192]],[461,213.1,10.49,73.4,[[6,238],[5,230],[7,229]],[0,190],8.3,12.7,206.6,219.5,[[381,24.1],[48701,20.9],[145,18.7]],[190,207,210,205,197,230,238,229,193,194,191,194]],[124,209.2,14.06,72.2,[[6,246],[5,225],[7,214]],[4,180],11.9,16.2,199.0,219.5,[[73801,28.7],[484,27.6],[381,25.2]],[199,197,186,181,180,225,246,214,198,182,193,188]],[73021,198.9,12.14,72.1,[[5,226],[6,222],[7,205]],[9,158],9.8,14.5,191.9,205.9,[[648,32.0],[150,25.6],[71501,25.1]],[190,185,193,175,179,226,222,205,197,158,202,171]],[474,203.6,6.35,73.2,[[6,231],[5,219],[8,209]],[9,160],6.0,6.7,195.5,211.7,[[146,18.3],[484,15.7],[648,14.3]],[207,188,198,182,182,219,231,189,209,160,201,179]],[208,215.4,9.46,73.1,[[5,241],[6,232],[10,222]],[9,171],7.7,11.2,206.9,224.0,[[644,20.1],[77191,18.4],[719,17.3]],[201,214,198,193,191,241,232,219,213,171,222,189]],[545,209.2,6.68,71.0,[[6,245],[5,216],[7,216]],[9,155],6.0,7.4,196.6,221.8,[[146,14.4],[381,12.7],[648,12.4]],[211,191,207,184,181,216,245,216,192,155,189,174]],[297,212.0,8.46,74.1,[[6,237],[7,231],[5,226]],[11,162],6.8,10.1,201.6,222.4,[[64601,24.8],[486,23.2],[483,17.5]],[209,203,215,175,182,226,237,231,190,172,218,162]],[47902,214.0,9.77,75.9,[[6,243],[5,234],[8,219]],[4,173],8.4,11.1,203.3,224.8,[[245,22.7],[721,20.8],[144,19.8]],[209,208,209,179,173,234,243,203,219,182,206,176]],[324,213.4,8.39,71.1,[[6,244],[10,237],[5,227]],[4,162],7.0,9.8,200.6,226.1,[[486,29.6],[638,22.5],[146,14.3]],[203,192,198,207,162,227,244,207,190,170,237,172]],[24,204.7,8.24,71.9,[[6,260],[5,224],[10,206]],[9,133],7.6,8.8,187.3,222.0,[[146,21.7],[716,16.9],[64602,15.8]],[182,170,185,166,174,224,260,198,191,133,206,159]],[699,208.4,11.26,74.4,[[6,257],[5,229],[8,206]],[2,175],9.4,13.1,200.8,216.0,[[146,23.8],[144,23.3],[384,23.1]],[194,203,175,182,194,229,257,188,206,198,188,195]],[618,207.7,8.15,73.6,[[5,240],[6,225],[10,217]],[9,159],7.7,8.6,202.7,212.8,[[64101,19.5],[717,18.2],[146,15.8]],[214,208,214,180,185,240,225,208,209,159,217,174]],[68101,209.6,8.3,73.2,[[6,246],[5,231],[7,214]],[9,160],6.5,10.1,194.9,224.3,[[64801,17.7],[64601,17.4],[73801,16.8]],[190,180,206,186,169,231,246,214,192,160,192,174]],[195,204.4,7.68,74.0,[[5,229],[1,220],[2,214]],[9,166],7.8,7.5,197.8,211.0,[[380,15.4],[487,15.0],[77191,14.7]],[190,220,214,186,177,229,205,204,194,166,206,182]],[701,212.0,6.3,70.8,[[6,246],[7,224],[5,218]],[3,168],5.2,7.4,198.8,225.1,[[486,19.8],[647,16.2],[640,16.0]],[206,206,184,168,180,218,246,224,188,181,212,171]],[558,205.1,7.47,73.2,[[6,258],[5,229],[10,205]],[9,160],6.5,8.5,195.5,214.6,[[64101,18.7],[144,17.6],[64601,16.0]],[196,194,183,180,170,229,258,191,197,160,205,184]],[306,212.9,13.02,75.9,[[5,234],[6,233],[7,223]],[9,161],10.1,15.9,199.3,226.5,[[144,33.7],[384,25.7],[64601,22.4]],[198,192,205,192,164,234,233,223,198,161,216,176]],[346,210.3,8.87,74.5,[[6,241],[5,238],[1,214]],[11,168],8.2,9.6,200.3,220.2,[[146,20.3],[64101,17.6],[383,16.4]],[197,214,191,180,194,238,241,201,206,174,200,168]],[323,210.0,6.65,71.7,[[6,252],[7,225],[5,217]],[9,153],6.2,7.1,196.5,223.5,[[649,14.9],[64601,14.5],[151,13.2]],[210,191,201,195,167,217,252,225,175,153,195,177]],[604,213.2,10.0,74.6,[[5,231],[6,230],[2,224]],[9,153],8.3,11.7,200.6,225.9,[[64101,26.2],[146,22.6],[717,16.3]],[211,181,224,190,185,231,230,206,218,153,210,167]],[71103,203.1,8.87,74.3,[[6,228],[5,221],[7,211]],[9,167],8.0,9.7,197.1,209.2,[[383,21.2],[245,16.5],[647,16.1]],[200,207,197,173,178,221,228,211,194,167,196,192]],[526,210.7,10.87,73.1,[[6,233],[5,228],[8,222]],[9,157],8.3,13.5,197.0,224.4,[[64101,22.7],[144,20.1],[384,19.3]],[200,192,187,186,164,228,233,204,222,157,215,175]],[521,213.4,6.5,72.7,[[6,256],[5,223],[7,217]],[9,174],5.3,7.7,203.6,223.2,[[640,19.5],[647,15.0],[49201,13.7]],[199,203,174,195,201,223,256,217,200,174,212,190]],[205,207.5,8.01,73.5,[[6,260],[5,224],[10,210]],[9,157],6.7,9.3,197.5,217.6,[[64601,19.0],[151,14.8],[251,14.8]],[200,203,198,190,167,224,260,204,188,157,210,168]],[581,210.9,5.06,71.4,[[6,236],[5,226],[1,212]],[9,174],4.4,5.7,201.3,220.4,[[647,15.9],[73831,15.5],[64501,12.9]],[209,212,212,180,188,226,236,204,204,174,194,176]],[308,213.2,6.14,72.3,[[6,239],[2,225],[7,224]],[9,169],5.4,6.9,202.0,224.4,[[64601,12.8],[64602,12.3],[64101,11.7]],[202,219,225,192,178,214,239,224,186,169,205,172]],[171,211.9,11.3,74.2,[[6,244],[5,230],[8,226]],[9,162],9.5,13.1,200.5,223.3,[[245,21.8],[146,21.2],[144,19.3]],[187,202,216,186,184,230,244,199,226,162,200,170]],[47905,211.7,8.97,76.2,[[6,235],[8,221],[5,220]],[11,173],8.0,10.0,202.1,221.4,[[383,24.8],[73831,17.3],[146,16.8]],[211,204,210,176,177,220,235,208,221,185,205,173]],[279,198.7,6.22,72.2,[[5,226],[6,220],[1,212]],[3,166],6.0,6.5,194.8,202.6,[[146,18.5],[383,15.0],[638,14.9]],[202,212,191,166,178,226,220,188,207,171,199,177]],[476,207.6,13.5,74.4,[[6,257],[5,223],[2,208]],[9,167],10.2,16.8,198.8,216.3,[[146,30.8],[384,27.6],[144,27.2]],[203,190,208,192,174,223,257,197,208,167,195,171]],[73101,210.7,8.43,74.5,[[5,245],[6,235],[8,218]],[9,145],6.9,10.0,196.8,224.5,[[64101,21.6],[245,21.1],[146,20.0]],[205,190,208,171,169,245,235,201,218,145,214,161]],[671,210.3,8.59,74.7,[[6,233],[5,227],[0,215]],[3,163],7.1,10.1,199.2,221.5,[[73801,19.1],[64602,17.3],[64801,17.0]],[215,195,196,163,196,227,233,203,210,168,190,193]],[537,201.8,9.13,75.3,[[1,219],[5,213],[6,210]],[9,168],8.0,10.3,195.6,208.0,[[483,16.8],[64501,16.7],[77191,16.2]],[195,219,207,168,180,213,210,206,206,168,191,183]],[38603,202.2,5.76,72.0,[[6,220],[5,218],[10,210]],[9,161],4.8,6.7,195.8,208.6,[[647,15.0],[64601,14.8],[71502,13.4]],[196,199,197,199,168,218,220,206,200,161,210,176]],[538,204.5,7.9,73.3,[[6,235],[5,225],[2,214]],[3,162],6.4,9.4,197.6,211.4,[[64601,18.9],[483,17.8],[64801,15.7]],[207,202,214,162,180,225,235,200,194,176,206,170]],[368,202.9,6.12,73.6,[[5,225],[6,221],[1,215]],[9,161],5.4,6.8,192.8,213.0,[[73831,12.5],[144,12.3],[151,12.3]],[177,215,181,176,194,225,221,190,208,161,195,170]],[632,209.3,5.66,72.6,[[6,248],[7,228],[5,215]],[9,161],4.7,6.6,196.9,221.7,[[64601,18.7],[648,14.5],[151,12.5]],[197,200,206,186,161,215,248,228,192,161,200,167]],[469,197.6,9.75,70.9,[[6,232],[5,207],[0,202]],[11,162],8.7,10.8,188.3,206.9,[[146,19.3],[251,17.8],[716,17.6]],[202,197,188,170,175,207,232,191,182,165,187,162]],[652,207.8,8.58,75.2,[[1,226],[6,225],[0,221]],[3,168],6.6,10.5,200.9,214.6,[[486,21.8],[377,20.2],[483,18.0]],[221,226,200,168,181,207,225,218,191,178,216,180]],[640,202.1,8.95,75.6,[[6,231],[1,212],[2,212]],[3,159],6.2,11.7,192.8,211.3,[[486,18.7],[383,18.4],[491,18.1]],[208,212,212,159,169,192,231,207,195,165,198,166]],[658,207.3,5.37,72.8,[[6,227],[2,219],[5,217]],[4,151],5.0,5.7,195.7,218.9,[[73831,12.8],[494,12.7],[648,12.7]],[190,213,219,183,151,217,227,200,198,186,188,177]],[386,212.5,5.07,71.5,[[6,235],[5,221],[7,219]],[11,178],4.5,5.7,202.6,222.4,[[71502,13.3],[647,12.8],[486,11.9]],[196,203,190,195,191,221,235,219,199,189,215,178]],[272,197.0,6.88,73.6,[[1,217],[2,213],[5,204]],[9,164],5.8,8.0,191.1,202.8,[[245,23.7],[73831,22.6],[382,18.6]],[197,217,213,167,172,204,201,198,195,164,191,174]],[660,202.4,5.17,73.4,[[6,220],[5,217],[7,207]],[11,166],5.2,5.1,194.3,210.5,[[77191,12.4],[483,12.2],[145,11.9]],[188,205,196,198,178,217,220,207,186,169,203,166]],[185,204.6,9.2,73.4,[[6,231],[5,230],[8,216]],[9,165],7.3,11.1,195.8,213.4,[[384,19.9],[64201,19.6],[64101,19.1]],[195,202,184,173,170,230,231,203,216,165,203,176]],[229,203.9,6.46,72.4,[[6,262],[2,217],[5,210]],[4,148],5.9,7.0,190.9,217.0,[[151,16.7],[487,15.4],[480,13.2]],[190,171,217,184,148,210,262,201,188,164,195,160]],[189,187.2,10.34,71.1,[[6,216],[0,194],[5,193]],[3,156],9.1,11.6,181.8,192.7,[[146,26.7],[64101,20.1],[647,19.9]],[194,191,188,156,171,193,216,186,182,159,188,157]],[492,211.4,9.74,76.0,[[6,230],[5,225],[1,220]],[3,164],8.6,10.9,201.3,221.6,[[383,23.2],[245,22.8],[73821,18.6]],[212,220,202,164,200,225,230,193,200,173,205,192]],[71102,210.6,8.42,74.4,[[6,239],[0,216],[10,216]],[9,170],7.2,9.6,200.0,221.2,[[383,20.8],[245,17.0],[73821,15.6]],[216,205,203,180,178,213,239,202,192,170,216,185]],[340,208.9,6.25,75.0,[[5,223],[6,219],[7,218]],[11,164],6.1,6.4,199.2,218.6,[[377,13.2],[485,11.9],[245,11.5]],[208,211,198,191,178,223,219,218,197,168,215,164]],[197,193.2,10.47,71.5,[[5,214],[6,210],[7,200]],[4,164],8.7,12.3,188.2,198.1,[[151,23.7],[48701,23.2],[386,22.1]],[187,186,198,175,164,214,210,200,190,167,186,182]],[326,194.9,6.87,70.6,[[6,217],[5,216],[7,210]],[11,156],6.5,7.2,189.2,200.6,[[64501,15.0],[146,14.7],[73801,12.9]],[193,196,175,184,172,216,217,210,193,162,199,156]],[127,205.4,6.24,71.5,[[5,229],[6,222],[2,217]],[9,152],4.7,7.8,195.3,215.5,[[648,15.6],[72001,14.1],[647,13.1]],[202,194,217,172,186,229,222,203,183,152,211,172]],[241,204.5,3.96,72.6,[[6,224],[5,223],[7,209]],[9,161],3.7,4.2,194.6,214.5,[[64601,12.0],[77191,10.6],[644,9.7]],[198,193,208,178,178,223,224,209,182,161,206,173]],[565,208.3,8.11,72.6,[[5,247],[1,221],[6,220]],[9,164],6.8,9.4,196.0,220.6,[[144,22.0],[250,19.7],[64601,17.1]],[186,221,175,189,169,247,220,192,204,164,213,172]],[357,205.0,6.44,72.5,[[6,234],[0,216],[5,216]],[11,165],5.9,7.0,195.6,214.4,[[146,16.8],[640,15.3],[151,12.7]],[216,209,197,168,197,216,234,190,186,168,201,165]],[713,214.8,7.89,72.6,[[6,244],[5,238],[10,216]],[3,170],6.4,9.3,203.9,225.8,[[384,21.7],[644,19.7],[64101,17.3]],[198,212,189,170,207,238,244,210,204,174,216,186]],[55,203.8,4.96,72.9,[[5,227],[6,220],[1,218]],[11,170],4.6,5.3,193.1,214.4,[[73831,13.3],[64601,11.5],[377,10.9]],[172,218,190,178,172,227,220,200,206,184,179,170]],[683,196.0,8.13,71.7,[[6,224],[5,207],[8,200]],[9,162],7.4,8.8,190.1,201.9,[[64801,18.1],[646,17.6],[487,16.5]],[184,186,192,172,197,207,224,175,200,162,198,184]],[663,205.8,5.21,70.6,[[6,238],[5,222],[7,214]],[9,142],4.2,6.2,194.5,217.1,[[49201,16.1],[638,15.1],[64601,13.2]],[197,191,201,176,198,222,238,214,172,142,207,176]],[106,196.3,5.79,72.0,[[2,221],[7,218],[6,214]],[4,148],4.4,7.2,188.1,204.4,[[647,16.7],[64602,15.1],[378,14.0]],[208,193,221,165,148,195,214,218,183,157,192,163]],[573,196.0,7.93,71.3,[[6,238],[5,220],[7,203]],[9,150],7.2,8.7,187.6,204.5,[[146,17.3],[71502,16.4],[484,15.9]],[188,183,191,177,153,220,238,203,188,150,191,171]],[99,209.2,4.64,72.5,[[7,224],[6,221],[5,220]],[3,175],4.6,4.7,198.6,219.8,[[73831,13.3],[64601,11.3],[250,11.1]],[181,215,196,175,181,220,221,224,207,178,209,177]],[344,201.2,5.67,72.5,[[6,224],[5,218],[2,206]],[11,166],5.4,5.9,195.2,207.2,[[151,15.7],[73831,13.8],[483,12.7]],[202,194,206,184,191,218,224,198,184,173,203,166]],[141,205.2,7.63,74.9,[[5,238],[10,218],[6,214]],[9,166],6.1,9.2,196.1,214.3,[[144,23.8],[250,16.3],[64601,14.6]],[182,212,196,174,172,238,214,209,203,166,218,167]],[275,198.6,7.1,73.1,[[6,225],[1,209],[0,205]],[4,153],5.9,8.3,192.1,205.2,[[487,17.3],[383,16.6],[648,13.9]],[205,209,198,170,153,201,225,202,197,187,199,159]],[35102,204.1,5.57,71.3,[[5,231],[6,225],[7,206]],[3,165],5.1,6.0,193.4,214.7,[[146,12.9],[48701,12.7],[64101,12.5]],[173,202,177,165,178,231,225,206,206,180,191,187]],[284,195.3,6.59,69.9,[[6,233],[5,209],[7,198]],[9,160],5.6,7.6,184.9,205.6,[[488,14.3],[638,13.6],[146,12.1]],[180,194,191,163,160,209,233,198,183,160,186,163]],[332,198.0,7.66,71.8,[[6,219],[0,208],[1,205]],[4,156],6.2,9.1,189.6,206.3,[[383,15.8],[487,15.2],[480,14.8]],[208,205,199,171,156,200,219,196,188,188,188,157]],[128,196.0,5.33,73.2,[[6,217],[5,215],[7,206]],[9,155],4.4,6.3,190.6,201.4,[[64601,13.5],[146,12.8],[484,12.2]],[183,190,191,178,194,215,217,206,194,155,191,171]],[342,199.9,6.82,72.2,[[5,220],[1,212],[6,211]],[4,151],6.1,7.5,193.9,205.8,[[151,15.2],[494,14.3],[381,12.4]],[183,212,201,195,151,220,211,207,202,172,196,178]],[428,198.7,4.06,70.9,[[6,229],[5,213],[7,209]],[9,157],3.5,4.6,189.0,208.3,[[64601,14.2],[73801,11.4],[648,10.9]],[197,186,196,178,162,213,229,209,187,157,185,168]],[514,196.6,4.61,71.8,[[6,245],[7,209],[2,207]],[9,140],3.7,5.5,187.2,205.9,[[64601,15.3],[638,14.6],[385,11.9]],[186,181,207,178,159,203,245,209,173,140,200,166]],[479,195.7,5.74,73.5,[[5,231],[6,215],[0,200]],[9,146],5.2,6.3,187.2,204.1,[[146,15.5],[244,12.2],[638,11.4]],[200,180,176,172,167,231,215,197,200,146,198,164]],[596,203.6,4.79,73.2,[[6,237],[5,220],[2,212]],[9,150],4.7,4.9,191.2,216.1,[[64101,15.8],[146,15.3],[638,13.4]],[197,185,212,175,161,220,237,208,197,150,196,158]],[419,196.1,4.29,71.7,[[5,218],[7,210],[10,206]],[4,166],4.1,4.5,189.8,202.4,[[647,12.0],[146,11.0],[64601,10.7]],[172,202,190,170,166,218,199,210,202,168,206,175]],[119,193.0,6.38,70.5,[[6,222],[5,210],[7,204]],[4,152],5.6,7.2,184.8,201.1,[[488,13.3],[64101,12.6],[644,10.9]],[182,198,189,168,152,210,222,204,190,160,172,172]],[516,200.9,3.72,71.7,[[1,218],[6,216],[5,215]],[4,158],3.5,3.9,193.7,208.2,[[73831,11.8],[64601,10.8],[638,10.0]],[185,218,185,182,158,215,216,208,203,179,205,170]],[432,188.3,6.68,70.3,[[6,218],[5,206],[7,200]],[9,138],6.6,6.7,177.2,199.5,[[146,20.7],[71502,15.5],[381,13.4]],[170,180,180,168,147,206,218,200,174,138,181,162]],[219,204.8,7.39,71.0,[[6,250],[5,230],[7,210]],[9,155],5.9,8.9,191.7,218.0,[[146,17.3],[64101,15.6],[144,14.4]],[183,183,185,191,161,230,250,210,188,155,203,162]],[168,197.6,5.48,71.1,[[6,230],[7,220],[0,203]],[9,140],5.0,6.0,186.6,208.6,[[146,14.8],[72001,13.5],[49201,12.5]],[203,167,196,188,144,197,230,220,188,140,200,166]],[203,200.1,3.86,71.5,[[7,221],[5,218],[6,210]],[11,156],3.7,4.0,188.0,212.1,[[647,17.0],[73801,11.9],[648,10.8]],[180,200,174,186,162,218,210,221,190,163,196,156]],[234,198.9,7.23,71.8,[[6,236],[5,214],[7,213]],[4,150],6.4,8.0,187.9,209.8,[[648,25.8],[73831,16.6],[71502,14.1]],[189,188,192,174,150,214,236,213,190,154,190,164]],[301,185.6,6.83,70.4,[[6,214],[7,198],[5,197]],[9,138],6.6,7.0,176.8,194.4,[[646,17.7],[146,16.0],[245,15.8]],[181,182,184,170,141,197,214,198,178,138,175,162]],[254,194.4,4.81,72.8,[[6,215],[1,208],[0,207]],[11,158],4.4,5.2,189.2,199.6,[[647,20.8],[383,15.3],[382,12.4]],[207,208,205,163,169,189,215,204,184,171,198,158]],[47,187.3,8.53,71.4,[[6,208],[0,207],[2,196]],[4,138],8.1,9.0,178.4,196.2,[[72001,19.9],[380,17.8],[484,15.9]],[207,174,196,152,138,192,208,190,180,152,183,168]],[523,200.6,6.09,72.8,[[6,236],[10,209],[5,205]],[9,149],5.1,7.1,188.1,213.1,[[64101,17.3],[146,12.2],[717,12.2]],[199,173,192,168,181,205,236,187,203,149,209,156]],[703,198.0,7.75,72.4,[[5,228],[6,226],[10,198]],[9,142],6.2,9.3,185.9,210.0,[[64601,17.4],[64101,16.3],[384,14.5]],[180,186,181,166,177,228,226,192,196,142,198,160]],[414,187.7,4.86,69.7,[[6,230],[5,196],[7,193]],[9,140],4.3,5.4,180.2,195.2,[[146,16.6],[488,12.3],[648,11.8]],[177,184,189,172,148,196,230,193,179,140,185,170]],[351,192.6,5.25,70.5,[[6,227],[5,207],[7,202]],[9,164],4.4,6.1,187.1,198.1,[[48701,14.4],[64501,11.2],[644,10.9]],[171,195,181,174,174,207,227,202,194,164,180,175]],[28,192.1,4.37,73.8,[[1,212],[6,203],[7,203]],[11,162],4.1,4.7,189.8,194.4,[[644,13.0],[77191,12.5],[377,9.5]],[184,212,196,193,183,201,203,203,170,173,197,162]],[512,190.2,4.0,73.1,[[6,206],[2,203],[5,202]],[4,155],3.3,4.7,183.1,197.3,[[383,14.4],[647,12.2],[64501,10.6]],[184,198,203,159,155,202,206,194,188,162,189,156]],[319,191.2,4.48,71.1,[[6,213],[5,211],[1,202]],[4,141],4.4,4.6,187.2,195.3,[[151,17.6],[245,14.4],[48701,13.2]],[191,202,196,185,141,211,213,199,194,170,176,171]],[303,194.3,6.1,71.6,[[6,222],[5,215],[10,204]],[9,146],5.0,7.2,187.5,201.1,[[64601,19.9],[73801,18.4],[646,14.2]],[184,186,187,179,186,215,222,195,183,146,204,163]],[571,189.1,4.16,72.0,[[6,209],[0,204],[7,202]],[4,138],3.7,4.6,182.8,195.3,[[64601,14.5],[648,13.5],[48701,13.1]],[204,181,185,181,138,199,209,202,189,158,176,172]],[105,195.6,4.96,71.2,[[6,223],[7,208],[1,198]],[4,163],4.9,5.0,187.5,203.7,[[644,14.7],[73831,11.5],[77191,11.3]],[191,198,181,189,163,194,223,208,175,166,198,165]],[702,191.2,6.31,72.5,[[6,214],[5,213],[8,206]],[11,153],5.5,7.1,184.7,197.7,[[64101,18.4],[646,16.3],[146,14.2]],[193,180,187,160,176,213,214,192,206,156,185,153]],[424,193.5,3.67,71.5,[[6,217],[5,206],[7,205]],[9,136],3.6,3.8,183.7,203.2,[[64601,15.4],[73801,10.6],[146,10.5]],[190,181,196,168,159,206,217,205,190,136,190,166]],[556,194.6,5.18,73.6,[[6,219],[7,209],[1,208]],[9,159],4.4,6.0,187.2,202.1,[[383,16.6],[647,12.8],[73831,9.6]],[200,208,195,160,166,197,219,209,187,159,184,162]],[400,192.7,2.91,71.1,[[6,220],[5,210],[1,196]],[4,139],3.2,2.6,182.9,202.4,[[144,11.3],[64601,10.3],[49201,8.4]],[178,196,196,171,139,210,220,194,182,158,188,162]],[413,189.1,5.67,71.8,[[6,224],[0,209],[7,198]],[9,149],4.9,6.4,182.7,195.6,[[383,17.1],[151,13.7],[71502,10.9]],[209,180,178,160,165,196,224,198,185,149,188,161]],[497,192.9,5.08,73.2,[[7,215],[5,208],[6,208]],[11,148],4.0,6.1,189.2,196.6,[[647,17.6],[245,13.3],[486,11.9]],[197,205,198,162,171,208,208,215,193,174,193,148]],[137,191.4,3.85,71.4,[[5,222],[6,211],[7,208]],[4,144],4.4,3.3,182.9,200.0,[[71502,11.7],[146,11.0],[485,10.5]],[192,178,194,167,144,222,211,208,196,146,175,162]],[277,189.5,2.09,70.0,[[6,242],[5,209],[7,195]],[9,132],2.5,1.7,180.5,198.5,[[49201,12.5],[146,11.1],[64101,10.5]],[182,180,178,167,158,209,242,195,176,132,179,166]],[327,183.1,6.4,70.3,[[6,212],[5,196],[7,194]],[9,140],5.9,6.9,173.2,193.0,[[71502,16.2],[244,16.0],[146,15.1]],[168,170,178,164,144,196,212,194,176,140,174,162]],[242,178.5,10.13,70.1,[[5,206],[6,198],[2,186]],[9,137],8.1,12.2,169.0,188.0,[[483,20.0],[381,19.4],[146,18.8]],[168,170,186,157,138,206,198,174,170,137,165,158]],[678,189.4,2.69,70.4,[[6,205],[7,205],[5,198]],[11,151],2.6,2.7,179.5,199.2,[[647,12.9],[64601,12.5],[638,10.0]],[184,192,164,160,166,198,205,205,183,153,192,151]],[587,197.2,3.98,71.3,[[6,234],[5,225],[0,202]],[9,144],2.8,5.1,184.9,209.6,[[146,15.9],[64101,12.0],[717,11.7]],[202,179,189,170,157,225,234,184,191,144,187,157]],[676,192.5,3.41,71.8,[[6,213],[5,208],[7,203]],[9,145],3.2,3.6,182.2,202.8,[[64601,14.2],[73801,11.5],[484,10.8]],[180,171,199,170,159,208,213,203,182,145,198,160]],[162,190.4,2.52,71.9,[[6,218],[5,204],[7,202]],[9,140],2.4,2.7,179.1,201.8,[[245,9.4],[644,8.9],[73801,8.8]],[171,171,185,179,150,204,218,202,177,140,195,156]],[15,187.9,4.09,69.8,[[6,229],[7,200],[5,198]],[9,130],3.7,4.5,179.0,196.9,[[146,14.0],[716,11.3],[64601,9.8]],[186,170,188,168,159,198,229,200,172,130,187,162]],[132,186.4,5.35,70.3,[[6,220],[5,208],[7,191]],[9,155],4.3,6.4,176.0,196.8,[[64601,15.7],[484,12.7],[73831,11.8]],[158,182,174,163,159,208,220,191,174,155,168,161]],[314,189.9,3.06,70.1,[[6,229],[7,198],[5,196]],[4,144],2.8,3.3,179.2,200.7,[[647,11.9],[73801,9.9],[64602,9.1]],[190,183,195,157,144,196,229,198,174,153,170,161]],[20,191.8,2.57,70.9,[[6,225],[5,208],[7,201]],[9,132],2.3,2.8,179.3,204.3,[[64601,14.7],[146,9.9],[245,7.9]],[173,171,190,180,142,208,225,201,183,132,185,162]],[51,185.4,3.2,70.8,[[7,214],[6,211],[5,197]],[4,142],2.6,3.8,174.3,196.6,[[638,9.9],[77191,9.3],[385,9.0]],[172,169,178,166,142,197,211,214,172,148,169,155]],[53,187.2,2.87,71.3,[[6,210],[7,204],[5,203]],[9,136],2.5,3.2,180.5,193.9,[[64601,13.8],[146,10.7],[486,9.7]],[183,180,194,177,141,203,210,204,188,136,188,160]],[264,192.7,2.0,70.2,[[6,229],[5,207],[7,200]],[9,137],2.0,2.0,180.3,205.0,[[64601,13.5],[146,8.9],[647,7.2]],[182,175,186,175,143,207,229,200,176,137,194,160]],[225,187.5,3.26,70.0,[[6,223],[5,201],[7,193]],[9,145],3.2,3.3,179.3,195.6,[[380,11.3],[146,10.6],[64101,10.6]],[172,187,180,166,174,201,223,193,185,145,174,152]],[202,179.1,3.61,69.5,[[6,198],[5,195],[1,190]],[9,150],3.5,3.7,173.0,185.1,[[64101,13.0],[648,12.1],[146,9.5]],[178,190,175,166,157,195,198,178,165,150,168,156]],[292,176.5,2.86,68.9,[[6,214],[5,190],[7,188]],[9,132],2.9,2.9,165.9,187.1,[[146,15.0],[648,9.7],[73821,7.9]],[152,169,172,162,137,190,214,188,167,132,162,145]],[213,181.5,2.46,69.6,[[5,207],[6,206],[1,184]],[4,144],2.4,2.5,170.8,192.3,[[646,9.0],[384,8.6],[64601,8.5]],[162,184,168,155,144,207,206,175,169,149,178,154]],[235,175.5,0.89,68.8,[[6,209],[5,192],[7,182]],[9,131],1.1,0.6,163.9,187.1,[[380,9.8],[638,6.5],[488,5.9]],[153,169,172,148,137,192,209,182,165,131,163,145]],[90025,177.7,1.85,68.4,[[6,214],[5,202],[7,182]],[9,137],2.4,1.3,168.1,187.3,[[144,10.8],[146,9.3],[716,8.5]],[167,170,174,150,138,202,214,182,175,137,163,145]],[356,198.8,7.66,71.4,[[6,242],[5,227],[2,209]],[9,156],8.8,6.5,192.2,205.5,[[64101,20.8],[642,20.7],[151,19.7]],[191,184,209,182,187,227,242,199,186,156,164,178]],[112,200.5,10.63,72.9,[[5,236],[1,218],[6,210]],[11,153],8.8,12.4,195.4,205.5,[[642,30.0],[64201,28.3],[486,27.1]],[181,218,204,191,178,236,210,200,196,176,202,153]],[608,190.7,6.7,73.5,[[6,246],[0,209],[7,205]],[9,142],6.5,6.9,186.1,195.4,[[638,27.9],[73801,18.9],[73811,17.1]],[209,180,196,177,168,197,246,205,177,142,180,155]],[42,204.3,7.21,71.5,[[6,264],[3,214],[1,212]],[9,146],6.0,8.4,194.4,214.2,[[640,22.6],[73801,22.2],[49201,21.0]],[199,212,183,214,182,199,264,204,179,146,191,159]],[680,200.2,7.67,72.6,[[5,233],[6,221],[2,210]],[9,146],6.8,8.6,191.7,208.6,[[639,25.9],[73801,23.7],[486,23.3]],[188,204,210,201,174,233,221,192,178,146,188,166]],[654,195.4,4.99,71.3,[[6,235],[2,207],[5,198]],[9,136],4.4,5.6,184.6,206.3,[[64101,16.7],[64601,15.1],[378,14.5]],[195,181,207,196,162,198,235,197,177,136,177,152]],[364,195.1,8.18,71.8,[[5,231],[6,215],[1,210]],[10,169],7.4,8.9,193.9,196.2,[[480,24.4],[151,22.5],[384,19.9]],[193,210,182,170,190,231,215,205,194,173,169,194]],[93,186.9,6.84,70.9,[[6,213],[5,206],[2,201]],[9,141],5.9,7.7,180.9,192.8,[[481,21.5],[73801,20.1],[64101,19.9]],[174,188,201,180,191,206,213,190,182,141,163,144]],[372,194.2,5.07,70.6,[[5,233],[6,224],[7,199]],[4,153],4.5,5.6,185.1,203.2,[[64601,20.8],[151,19.8],[145,16.4]],[189,189,175,180,153,233,224,199,194,156,171,158]],[375,210.6,6.72,72.5,[[6,258],[5,230],[7,212]],[9,146],5.5,7.9,196.4,224.7,[[151,24.6],[150,21.6],[488,21.1]],[208,195,198,209,198,230,258,212,174,146,179,151]],[575,189.8,8.25,72.1,[[5,213],[7,203],[3,202]],[11,144],8.1,8.4,180.2,199.3,[[146,26.8],[646,22.8],[494,21.1]],[176,194,162,202,164,213,186,203,181,166,172,144]],[256,193.0,5.18,70.2,[[6,231],[7,216],[0,204]],[9,140],4.1,6.3,183.9,202.1,[[151,17.5],[492,15.3],[648,14.9]],[204,192,191,183,160,188,231,216,176,140,181,144]],[444,196.0,5.18,73.4,[[7,222],[1,215],[6,210]],[11,150],4.2,6.1,186.0,206.0,[[151,18.9],[73801,18.4],[145,14.3]],[189,215,194,182,161,200,210,222,182,150,176,150]],[705,187.9,4.2,71.6,[[6,218],[5,203],[1,197]],[4,152],4.6,3.7,183.1,192.8,[[73801,19.0],[151,16.4],[382,16.2]],[182,197,187,183,152,203,218,195,184,158,182,156]],[159,191.6,4.51,71.6,[[5,216],[1,211],[6,204]],[9,158],4.2,4.9,187.8,195.4,[[151,19.3],[64601,16.0],[73801,13.0]],[198,211,187,191,171,216,204,180,192,158,187,159]],[634,185.6,5.79,71.7,[[6,209],[7,209],[5,204]],[9,138],5.0,6.6,182.5,188.6,[[64601,17.1],[648,16.7],[73801,15.4]],[196,190,195,189,150,204,209,209,195,138,159,158]],[67,195.3,5.25,71.8,[[7,224],[6,216],[5,213]],[9,145],5.3,5.2,186.6,204.0,[[151,24.8],[73801,20.0],[64601,16.9]],[182,199,207,172,152,213,216,224,183,145,195,152]],[690,186.5,3.95,71.8,[[6,224],[5,204],[0,200]],[9,134],5.1,2.8,176.4,196.5,[[151,18.8],[481,14.7],[73801,14.6]],[200,187,166,180,166,204,224,177,169,134,167,144]],[434,187.4,8.05,70.4,[[2,215],[6,210],[7,202]],[9,136],6.0,10.1,178.4,196.5,[[72001,23.1],[71502,22.9],[151,22.1]],[170,180,215,171,166,193,210,202,178,136,162,157]],[1,183.3,7.5,69.6,[[6,214],[7,201],[0,197]],[11,133],7.0,8.0,178.8,187.8,[[146,31.1],[73801,22.3],[64201,21.7]],[197,197,182,185,149,191,214,201,182,159,156,133]],[43,184.1,4.74,70.4,[[6,208],[1,203],[5,192]],[11,148],4.9,4.6,176.7,191.5,[[644,17.4],[151,15.8],[649,15.3]],[168,203,178,169,164,192,208,188,186,156,160,148]],[583,199.1,6.13,71.1,[[5,231],[6,220],[7,207]],[9,159],5.1,7.2,187.0,211.3,[[380,22.0],[64201,18.1],[480,17.1]],[184,206,189,165,165,231,220,207,186,159,166,165]],[148,185.6,5.17,71.2,[[5,216],[6,198],[7,198]],[11,148],5.0,5.4,179.4,191.8,[[146,21.7],[486,15.7],[648,15.5]],[174,192,189,185,151,216,198,198,182,149,168,148]],[394,197.0,4.79,71.1,[[6,221],[1,213],[5,212]],[11,153],4.3,5.3,182.8,211.2,[[151,22.1],[64602,17.2],[64101,14.6]],[199,213,167,166,154,212,221,184,187,162,177,153]],[554,182.7,3.15,69.5,[[6,225],[7,200],[5,188]],[9,133],3.5,2.8,175.4,189.9,[[251,13.3],[378,12.9],[382,12.8]],[169,185,184,180,148,188,225,200,174,133,169,150]],[662,186.9,3.6,70.1,[[6,244],[5,203],[1,191]],[9,133],3.8,3.4,179.9,193.8,[[73801,20.0],[151,18.6],[640,14.0]],[171,191,176,177,160,203,244,188,174,133,174,168]],[200,178.0,5.42,71.1,[[2,205],[5,205],[7,195]],[11,143],6.3,4.5,175.3,180.8,[[73801,21.8],[151,19.2],[64602,15.7]],[172,188,205,162,165,205,184,195,186,143,156,143]],[636,189.9,3.7,70.8,[[6,230],[7,211],[5,198]],[9,127],3.2,4.2,177.7,202.2,[[151,14.1],[73801,14.0],[492,12.9]],[170,181,195,179,155,198,230,211,176,127,166,145]],[590,175.9,5.59,70.1,[[6,198],[2,189],[1,187]],[11,133],6.4,4.8,171.0,180.8,[[386,18.6],[146,17.4],[486,17.4]],[179,187,189,172,152,187,198,174,176,157,147,133]],[559,187.4,5.72,70.7,[[5,211],[6,209],[2,200]],[9,145],5.0,6.4,179.6,195.1,[[151,26.9],[73801,19.1],[64601,18.1]],[181,193,200,158,150,211,209,200,185,145,168,155]],[436,169.8,10.01,71.5,[[5,199],[1,179],[6,176]],[11,132],9.8,10.3,164.2,175.3,[[64601,29.9],[380,26.1],[386,21.1]],[159,179,158,168,165,199,176,171,172,142,150,132]],[247,197.7,6.66,73.2,[[5,231],[6,216],[10,202]],[11,150],5.3,8.0,184.9,210.4,[[151,28.9],[145,23.7],[642,19.1]],[165,201,172,194,165,231,216,189,174,160,202,150]],[81,182.6,6.56,70.8,[[5,203],[6,195],[8,193]],[11,137],6.6,6.5,174.3,190.9,[[145,28.9],[73801,18.3],[71502,16.7]],[189,176,192,170,144,203,195,176,193,145,172,137]],[117,194.6,3.65,72.1,[[1,215],[5,215],[6,202]],[4,152],3.9,3.4,183.9,205.4,[[73801,18.0],[646,13.6],[638,13.0]],[174,215,181,166,152,215,202,193,188,171,195,153]],[8,196.5,4.18,72.3,[[5,226],[6,217],[1,207]],[11,149],3.6,4.7,185.2,207.8,[[151,19.9],[64101,19.3],[64601,14.4]],[181,207,168,164,163,226,217,201,188,170,191,149]],[607,185.7,5.25,71.1,[[6,231],[5,210],[2,194]],[9,131],5.0,5.5,175.2,196.3,[[151,15.6],[640,15.3],[641,14.4]],[169,179,194,163,163,210,231,180,176,131,162,144]],[176,186.5,6.11,71.1,[[5,218],[6,206],[4,190]],[10,157],6.1,6.1,179.1,194.0,[[647,21.8],[71502,18.1],[484,15.6]],[164,185,171,168,190,218,206,185,177,166,157,161]],[391,189.0,4.27,71.2,[[6,227],[7,208],[2,194]],[9,140],3.4,5.2,178.2,199.8,[[638,19.5],[73801,18.8],[151,16.0]],[176,184,194,181,148,192,227,208,176,140,168,144]],[305,192.1,5.94,73.0,[[5,234],[6,229],[10,198]],[11,144],5.4,6.4,183.6,200.6,[[77191,18.6],[151,17.7],[73801,16.5]],[167,193,171,188,176,234,229,178,180,145,198,144]],[198,190.7,4.4,69.6,[[6,226],[2,205],[5,204]],[9,137],4.3,4.5,180.1,201.4,[[151,22.9],[73801,19.5],[381,18.3]],[196,183,205,164,156,204,226,182,187,137,166,155]],[629,188.8,4.95,71.1,[[6,222],[5,217],[1,194]],[9,136],4.2,5.7,179.4,198.3,[[151,15.0],[381,15.0],[64601,14.6]],[181,194,192,170,156,217,222,182,179,136,168,156]],[686,178.2,5.96,70.4,[[6,204],[2,199],[5,191]],[9,136],5.4,6.5,172.0,184.5,[[380,20.4],[648,19.8],[64602,18.0]],[172,182,199,173,146,191,204,185,174,136,158,144]],[320,187.3,2.54,70.8,[[6,219],[5,208],[1,206]],[9,150],2.9,2.2,176.4,198.2,[[151,14.4],[49201,10.5],[716,9.9]],[171,206,168,162,154,208,219,182,181,150,165,152]],[193,182.2,8.26,69.9,[[6,217],[2,198],[5,195]],[9,130],6.8,9.7,173.2,191.2,[[71502,24.2],[145,22.0],[381,21.1]],[181,176,198,168,156,195,217,184,172,130,156,145]],[109,182.6,3.54,69.6,[[6,209],[5,202],[7,185]],[9,143],4.0,3.1,175.8,189.3,[[146,18.2],[151,15.6],[73801,14.9]],[180,180,176,174,166,202,209,185,180,143,172,144]],[657,185.2,1.03,70.6,[[5,216],[6,215],[1,200]],[11,149],1.5,0.5,178.0,192.4,[[151,15.2],[73831,14.3],[638,9.7]],[176,200,172,166,152,216,215,184,179,158,170,149]],[592,181.9,5.23,71.1,[[5,218],[6,200],[1,191]],[10,148],4.9,5.5,173.0,190.8,[[151,18.1],[638,14.4],[64101,13.8]],[169,191,171,173,154,218,200,175,177,150,148,152]],[108,180.7,4.74,71.6,[[6,207],[5,200],[2,190]],[9,143],4.8,4.7,175.0,186.3,[[648,17.8],[488,16.1],[71502,14.7]],[181,184,190,167,154,200,207,188,181,143,156,150]],[574,179.1,6.16,69.1,[[6,206],[5,196],[7,187]],[9,137],5.4,6.9,168.8,189.4,[[146,20.2],[73801,17.3],[380,16.7]],[170,180,169,168,150,196,206,187,171,137,149,143]],[285,179.5,5.85,70.9,[[6,208],[7,196],[5,191]],[11,134],6.4,5.3,170.4,188.6,[[380,22.1],[649,16.5],[151,16.4]],[171,182,178,153,149,191,208,196,174,161,147,134]],[698,182.8,3.77,70.8,[[5,218],[6,216],[1,199]],[9,136],4.3,3.3,174.5,191.2,[[718,15.6],[486,15.0],[146,12.9]],[166,199,178,171,156,218,216,179,178,136,151,146]],[536,194.3,5.31,73.1,[[1,220],[5,215],[7,206]],[4,149],4.6,6.1,180.9,207.8,[[151,16.4],[377,15.8],[644,15.4]],[196,220,170,164,149,215,204,206,180,161,156,150]],[152,177.2,6.8,73.1,[[6,203],[5,198],[7,198]],[11,132],5.7,7.9,171.0,183.4,[[146,22.1],[383,21.0],[73801,16.5]],[174,189,182,153,159,198,203,198,174,143,147,132]],[622,184.9,4.28,70.2,[[6,203],[7,202],[5,198]],[9,140],4.2,4.4,174.3,195.6,[[73801,16.7],[377,16.2],[648,13.9]],[164,184,186,167,151,198,203,202,173,140,178,144]],[333,179.0,7.74,69.4,[[6,210],[5,198],[2,186]],[9,127],5.9,9.6,169.6,188.4,[[378,23.1],[146,22.8],[494,18.9]],[166,179,186,163,155,198,210,183,167,127,156,146]],[156,190.2,2.23,70.9,[[6,214],[5,208],[2,206]],[9,133],2.5,1.9,179.8,200.6,[[73801,14.8],[488,13.3],[640,11.0]],[177,180,206,189,147,208,214,200,175,133,180,147]],[459,188.2,4.49,70.8,[[5,207],[2,203],[6,202]],[11,137],4.1,4.9,177.8,198.5,[[151,18.5],[71502,12.7],[382,12.3]],[184,198,203,159,148,207,202,201,185,153,157,137]],[682,183.6,3.16,69.8,[[6,213],[5,208],[7,188]],[11,130],4.2,2.1,173.1,194.2,[[487,15.5],[71502,12.7],[646,12.6]],[174,180,154,155,173,208,213,188,174,143,186,130]],[329,182.8,4.32,70.2,[[6,210],[7,203],[5,192]],[11,145],4.5,4.1,174.5,191.0,[[378,15.7],[377,15.4],[73801,14.8]],[174,182,183,184,146,192,210,203,172,147,156,145]],[653,180.2,3.11,68.9,[[6,228],[7,186],[2,185]],[9,132],3.6,2.6,170.9,189.6,[[71502,13.2],[648,13.1],[480,11.8]],[157,179,185,182,146,185,228,186,170,132,158,143]],[72,181.1,5.09,69.3,[[6,227],[5,196],[1,180]],[9,136],4.6,5.6,171.8,190.5,[[378,21.8],[486,16.3],[382,16.0]],[175,180,175,155,152,196,227,178,174,136,170,144]],[670,175.0,5.64,70.4,[[6,206],[5,198],[7,185]],[11,138],3.8,7.5,169.9,180.1,[[151,20.0],[73801,16.5],[645,14.7]],[165,178,168,153,162,198,206,185,172,157,158,138]],[35,173.1,4.89,71.2,[[6,198],[5,191],[7,182]],[9,140],4.8,5.0,169.6,176.7,[[648,20.8],[146,15.5],[486,13.3]],[173,179,167,153,156,191,198,182,175,140,171,148]],[624,180.4,4.62,70.4,[[6,218],[2,196],[5,194]],[9,138],4.0,5.3,175.9,185.0,[[151,18.4],[73811,15.0],[73801,13.2]],[182,180,196,173,146,194,218,178,174,138,176,156]],[525,186.9,6.24,70.4,[[5,211],[6,209],[10,208]],[9,146],4.9,7.6,181.8,192.0,[[145,26.4],[151,17.0],[377,16.6]],[179,192,167,168,161,211,209,200,190,146,208,150]],[453,174.7,4.97,69.9,[[6,207],[5,191],[7,188]],[9,131],4.5,5.4,169.1,180.4,[[146,20.1],[494,16.8],[486,16.7]],[171,184,172,159,147,191,207,188,172,131,163,143]],[271,188.8,4.44,71.4,[[6,222],[1,200],[5,198]],[11,151],3.4,5.5,178.7,198.8,[[151,20.5],[64601,17.7],[73831,17.3]],[184,200,188,153,151,198,222,189,184,170,155,151]],[111,180.4,6.89,69.7,[[5,212],[1,193],[7,193]],[0,141],5.2,8.6,172.3,188.5,[[151,20.6],[642,19.0],[377,18.7]],[141,193,176,172,149,212,171,193,184,142,189,145]],[209,181.0,4.48,70.7,[[5,206],[6,206],[7,185]],[9,139],3.6,5.4,170.7,191.2,[[73801,24.1],[488,15.0],[64801,13.2]],[172,180,161,155,158,206,206,185,176,139,168,143]],[610,185.5,3.52,71.1,[[6,217],[7,202],[5,200]],[9,137],3.0,4.1,174.0,196.9,[[64601,20.5],[151,18.6],[145,14.8]],[169,182,177,166,148,200,217,202,180,137,159,152]],[692,185.7,2.76,70.3,[[6,218],[5,206],[1,203]],[9,142],3.0,2.5,172.5,198.9,[[151,19.8],[647,12.8],[488,11.8]],[147,203,169,166,146,206,218,188,174,142,164,146]],[532,177.1,3.63,71.2,[[6,206],[5,199],[1,194]],[9,142],3.1,4.2,170.6,183.6,[[377,14.9],[645,13.9],[151,13.6]],[165,194,166,155,150,199,206,182,175,142,168,143]],[46,176.6,5.28,70.0,[[6,206],[2,188],[5,188]],[9,131],6.1,4.5,168.4,184.8,[[72001,19.2],[71502,18.4],[151,17.6]],[172,179,188,160,149,188,206,188,172,131,156,132]],[529,183.1,2.98,69.7,[[7,214],[6,204],[5,196]],[9,140],2.6,3.3,171.4,194.8,[[151,18.8],[73801,13.5],[145,10.3]],[152,183,174,170,147,196,204,214,174,140,160,143]],[158,184.7,4.26,70.4,[[6,213],[5,202],[1,200]],[9,129],3.5,5.0,171.2,198.2,[[151,23.5],[73801,16.2],[488,11.4]],[165,200,189,148,149,202,213,184,177,129,151,150]],[299,178.5,3.56,70.7,[[5,224],[6,190],[7,185]],[11,146],4.0,3.2,172.6,184.4,[[145,17.2],[146,17.2],[648,14.3]],[173,179,180,164,146,224,190,185,171,150,162,146]],[443,184.8,4.24,70.1,[[7,206],[6,204],[5,196]],[9,143],4.2,4.2,173.8,195.9,[[151,23.7],[145,18.6],[73801,15.2]],[168,189,183,172,146,196,204,206,171,143,156,151]],[216,181.6,3.92,71.9,[[6,208],[7,198],[5,196]],[9,133],2.9,5.0,171.0,192.2,[[151,19.3],[73801,16.9],[64101,13.1]],[162,180,176,160,147,196,208,198,177,133,164,151]],[118,178.3,3.35,70.1,[[5,205],[6,204],[1,184]],[9,137],3.8,2.9,169.4,187.3,[[146,16.3],[145,16.0],[71502,14.3]],[156,184,176,164,146,205,204,184,174,137,151,152]],[347,181.2,3.17,69.3,[[5,204],[7,201],[6,197]],[9,133],3.2,3.2,174.3,188.0,[[151,18.0],[73801,14.0],[481,13.9]],[166,180,184,162,151,204,197,201,175,133,183,157]],[353,176.7,3.42,68.8,[[6,206],[5,191],[7,184]],[9,136],3.7,3.1,166.0,187.5,[[73801,18.6],[380,17.8],[486,17.0]],[149,179,178,155,147,191,206,184,176,136,148,144]],[449,182.8,3.88,71.3,[[5,206],[6,203],[7,198]],[9,140],4.1,3.7,174.3,191.4,[[377,16.6],[73801,16.4],[145,14.3]],[164,185,177,197,146,206,203,198,172,140,158,146]],[397,181.2,2.99,69.6,[[6,219],[5,199],[1,186]],[9,132],2.4,3.6,175.0,187.5,[[151,16.4],[73801,14.8],[251,11.4]],[178,186,181,164,158,199,219,181,179,132,171,152]],[120,182.0,5.72,70.4,[[6,207],[5,206],[1,199]],[11,143],5.0,6.5,172.8,191.2,[[145,26.7],[377,18.2],[73821,17.1]],[162,199,167,174,146,206,207,182,176,155,156,143]],[66,174.0,3.49,72.3,[[6,206],[1,183],[5,182]],[9,140],3.5,3.5,168.1,179.9,[[73801,20.0],[377,17.6],[645,14.0]],[165,183,167,160,150,182,206,182,175,140,164,143]],[595,179.6,3.43,70.9,[[6,218],[7,198],[5,190]],[9,133],3.4,3.5,174.3,185.0,[[151,18.5],[64101,16.3],[71502,13.6]],[180,179,189,178,150,190,218,198,184,133,150,143]],[585,180.5,3.13,69.5,[[6,217],[5,196],[7,187]],[9,147],2.3,4.0,172.1,188.9,[[73801,17.9],[151,16.9],[481,16.0]],[157,183,178,155,152,196,217,187,185,147,158,152]],[597,178.3,4.49,71.6,[[6,201],[7,196],[0,192]],[9,142],4.1,4.9,175.2,181.3,[[64601,17.1],[377,14.0],[486,12.6]],[192,174,189,163,167,184,201,196,184,142,153,159]],[187,176.9,4.95,69.0,[[6,215],[5,190],[7,182]],[9,130],5.3,4.6,165.3,188.4,[[64601,17.7],[494,17.4],[146,16.2]],[158,179,176,153,151,190,215,182,171,130,147,132]],[580,179.4,3.07,69.9,[[6,222],[5,198],[7,184]],[9,130],2.8,3.4,171.5,187.2,[[73801,19.2],[151,17.2],[638,12.8]],[162,180,176,161,160,198,222,184,178,130,156,152]],[546,178.7,5.48,71.0,[[6,216],[7,197],[5,190]],[11,132],5.0,5.9,170.3,187.2,[[146,24.5],[48701,16.0],[71502,15.9]],[170,184,176,153,150,190,216,197,176,143,155,132]],[541,180.9,4.26,72.1,[[6,213],[0,198],[5,190]],[9,135],3.8,4.7,176.1,185.8,[[151,24.0],[73801,15.2],[71502,13.5]],[198,180,189,155,165,190,213,185,178,135,172,152]],[71001,173.9,3.02,69.1,[[6,211],[5,188],[7,185]],[11,143],4.2,1.8,172.3,175.6,[[151,18.5],[71502,17.6],[73811,12.0]],[176,178,177,176,161,188,211,185,168,147,156,143]],[328,177.4,4.41,69.9,[[5,202],[6,194],[7,189]],[9,139],4.1,4.8,171.2,183.5,[[73801,19.6],[648,17.0],[64201,15.1]],[163,183,174,174,157,202,194,189,174,139,163,143]],[431,178.8,6.2,69.0,[[6,204],[7,196],[5,194]],[9,133],5.4,7.0,167.6,189.9,[[71502,19.0],[648,16.9],[73801,16.9]],[154,179,174,167,146,194,204,196,174,133,148,143]],[7,179.6,3.54,70.7,[[6,216],[5,205],[7,182]],[9,141],2.6,4.5,165.5,193.6,[[151,19.7],[73801,16.0],[377,13.6]],[146,180,157,146,147,205,216,182,174,141,147,145]],[633,180.1,3.55,69.2,[[6,202],[7,199],[5,196]],[9,129],3.6,3.5,169.5,190.8,[[145,15.9],[71502,13.5],[64601,13.0]],[162,180,188,161,146,196,202,199,165,129,148,159]],[71003,173.7,3.82,69.8,[[6,206],[5,188],[7,185]],[11,132],4.2,3.4,170.7,176.7,[[492,17.4],[71502,14.7],[73831,13.5]],[174,177,177,174,158,188,206,185,171,136,171,132]],[710,174.2,3.46,69.4,[[6,211],[5,188],[7,186]],[11,132],4.0,3.0,171.2,177.3,[[71502,16.3],[151,15.1],[64601,14.5]],[182,178,177,172,163,188,211,186,168,140,156,132]],[393,186.2,3.78,70.8,[[6,216],[1,210],[5,208]],[11,144],3.2,4.4,172.2,200.2,[[151,19.8],[73801,15.2],[73821,11.4]],[156,210,167,162,146,208,216,185,172,152,148,144]],[238,175.8,5.73,68.9,[[6,208],[5,191],[7,182]],[11,132],5.0,6.5,164.9,186.7,[[73801,22.6],[145,20.0],[648,18.6]],[148,179,166,165,148,191,208,182,171,133,156,132]],[439,180.4,3.97,69.2,[[6,217],[7,199],[5,191]],[9,140],2.6,5.3,172.4,188.3,[[64601,19.2],[381,14.6],[73801,14.5]],[171,180,175,166,157,191,217,199,173,140,156,144]],[163,176.8,5.19,68.6,[[6,214],[5,191],[7,184]],[9,126],5.1,5.3,164.9,188.7,[[64601,18.8],[73831,18.2],[488,18.1]],[148,179,175,170,146,191,214,184,166,126,148,132]],[605,179.7,3.15,70.7,[[6,207],[7,193],[5,192]],[9,132],2.9,3.4,169.9,189.4,[[73801,17.8],[145,15.2],[641,12.2]],[172,180,169,165,151,192,207,193,174,132,162,142]],[100,178.9,3.78,70.2,[[6,222],[5,206],[8,181]],[9,130],3.6,3.9,170.7,187.1,[[73821,14.4],[486,13.8],[488,13.8]],[164,180,172,155,159,206,222,178,181,130,158,144]],[572,176.5,4.37,69.5,[[6,204],[5,195],[7,182]],[9,132],4.2,4.5,166.3,186.7,[[381,18.8],[73801,18.6],[146,18.0]],[148,179,175,166,146,195,204,182,170,132,155,143]],[258,174.6,3.63,71.3,[[5,198],[6,194],[7,182]],[11,134],4.0,3.3,166.5,182.6,[[151,22.6],[71502,14.6],[486,12.1]],[156,179,176,175,146,198,194,182,172,135,150,134]],[239,176.8,4.17,69.8,[[6,217],[5,196],[1,180]],[9,137],3.9,4.4,169.0,184.6,[[145,21.4],[146,17.3],[73821,15.2]],[171,180,174,155,157,196,217,178,173,137,149,143]],[27,181.6,3.8,71.6,[[6,213],[7,209],[5,199]],[9,144],3.3,4.3,171.3,191.9,[[377,16.5],[151,13.3],[644,13.1]],[147,182,168,175,147,199,213,209,173,144,155,145]],[496,185.1,2.43,73.3,[[6,207],[5,204],[7,200]],[11,132],2.5,2.4,178.7,191.5,[[73831,15.3],[151,13.4],[145,13.2]],[198,181,190,161,152,204,207,200,189,162,169,132]],[361,182.6,4.25,68.9,[[6,228],[5,200],[7,185]],[9,136],3.1,5.4,170.0,195.2,[[73801,19.1],[151,19.0],[146,18.5]],[164,179,177,159,149,200,228,185,174,136,147,142]],[669,171.6,5.07,69.8,[[6,195],[5,191],[7,182]],[11,132],3.4,6.7,166.0,177.3,[[151,18.5],[644,16.3],[64601,16.3]],[166,178,179,153,151,191,195,182,172,137,156,132]],[501,177.5,3.98,70.6,[[6,215],[5,205],[7,182]],[0,144],3.2,4.8,168.8,186.1,[[151,23.3],[145,14.6],[73801,14.2]],[144,170,167,166,146,205,215,182,176,151,157,146]],[223,180.2,1.65,69.5,[[6,216],[1,193],[5,192]],[11,144],2.1,1.2,170.4,189.9,[[145,16.5],[64101,15.3],[73811,10.6]],[161,193,176,156,146,192,216,181,174,156,148,144]],[650,178.9,3.49,72.2,[[6,202],[7,198],[5,190]],[9,133],3.2,3.8,168.8,188.9,[[151,21.8],[73801,15.7],[488,11.4]],[170,176,186,155,148,190,202,198,176,133,155,134]],[246,179.7,4.34,70.8,[[7,204],[6,200],[5,196]],[9,130],3.3,5.4,167.4,192.0,[[151,22.2],[73801,17.3],[64201,13.0]],[147,184,176,155,146,196,200,204,172,130,156,142]],[190,188.1,2.29,70.8,[[6,224],[5,211],[7,200]],[9,133],2.2,2.4,176.9,199.3,[[73801,19.9],[151,13.9],[145,12.8]],[172,180,178,180,147,211,224,200,178,133,168,152]],[433,177.9,3.25,69.4,[[6,217],[5,192],[7,191]],[9,136],3.1,3.3,171.5,184.4,[[151,22.0],[73801,18.4],[71502,11.8]],[168,179,175,174,148,192,217,191,170,136,165,144]],[551,182.9,3.96,69.1,[[7,207],[6,204],[5,195]],[9,139],3.1,4.9,170.4,195.4,[[73801,16.6],[644,14.4],[145,13.3]],[153,182,194,156,146,195,204,207,173,139,148,150]],[104,171.0,2.93,71.0,[[6,203],[7,186],[5,181]],[9,140],2.7,3.2,165.1,177.0,[[73831,15.6],[145,13.8],[73801,11.8]],[148,176,174,162,147,181,203,186,171,140,148,143]],[390,182.5,2.67,68.9,[[6,217],[5,200],[7,196]],[9,132],2.6,2.7,170.7,194.4,[[151,16.6],[487,13.6],[648,12.0]],[158,179,186,163,146,200,217,196,170,132,157,143]],[304,180.4,3.98,70.5,[[5,220],[1,199],[6,189]],[9,142],4.0,3.9,173.1,187.7,[[73801,19.4],[151,19.0],[145,13.9]],[162,199,168,179,150,220,189,183,173,142,169,144]],[410,180.8,4.37,71.8,[[5,214],[6,209],[10,184]],[9,132],4.3,4.5,171.9,189.8,[[145,17.2],[73801,16.9],[648,15.5]],[156,181,167,174,146,214,209,180,177,132,184,144]],[677,186.8,2.21,69.3,[[5,211],[6,206],[3,190]],[9,132],1.7,2.8,176.1,197.5,[[151,18.1],[73831,12.1],[484,11.1]],[187,180,175,190,150,211,206,190,180,132,167,144]],[194,175.8,2.69,69.6,[[6,209],[7,194],[5,191]],[11,132],3.1,2.3,166.2,185.3,[[644,16.9],[648,12.8],[64201,12.1]],[148,180,175,161,146,191,209,194,176,136,148,132]],[300,176.5,5.21,68.9,[[6,206],[5,191],[7,182]],[9,135],3.8,6.6,166.4,186.6,[[378,23.1],[64601,19.2],[382,15.2]],[148,179,177,166,147,191,206,182,166,135,157,144]],[343,179.8,3.21,69.3,[[6,217],[7,204],[5,191]],[11,142],2.9,3.6,167.9,191.8,[[73801,21.3],[151,16.0],[64601,10.0]],[152,183,156,163,146,191,217,204,170,142,148,142]],[4,183.2,2.36,68.9,[[6,227],[5,201],[2,187]],[9,127],2.3,2.4,171.1,195.3,[[64201,14.1],[151,12.0],[73801,11.4]],[158,179,187,161,146,201,227,187,170,127,168,143]],[418,181.8,3.27,69.9,[[6,217],[5,206],[1,193]],[11,143],2.5,4.0,169.4,194.2,[[73801,16.1],[145,14.1],[151,12.8]],[145,193,175,155,146,206,217,182,173,150,148,143]],[535,173.5,2.62,69.8,[[6,209],[5,190],[7,181]],[9,136],3.3,1.9,165.2,181.9,[[145,16.0],[377,14.9],[71501,10.2]],[147,180,175,154,146,190,209,181,174,136,147,143]],[116,176.3,3.39,71.6,[[6,204],[5,197],[1,185]],[11,132],2.8,4.0,167.1,185.5,[[64601,17.1],[377,16.9],[151,12.0]],[157,185,168,153,146,197,204,181,175,141,165,132]],[21,180.4,1.25,69.0,[[6,222],[5,196],[7,184]],[9,127],1.7,0.8,168.3,192.6,[[73801,11.5],[645,10.5],[64601,10.2]],[154,179,177,166,150,196,222,184,173,127,148,143]],[506,179.1,2.33,68.9,[[6,217],[5,191],[7,185]],[9,136],1.9,2.7,168.3,189.9,[[73801,18.1],[151,12.1],[73821,12.1]],[156,179,176,161,146,191,217,185,175,136,155,144]],[39,170.9,3.34,69.2,[[6,193],[5,190],[1,176]],[11,142],3.3,3.4,162.8,179.0,[[487,13.4],[641,13.0],[71502,11.2]],[154,176,168,153,155,190,193,174,163,142,143,142]],[155,183.2,3.16,69.0,[[6,227],[5,201],[2,187]],[9,127],2.5,3.8,171.2,195.3,[[73801,14.9],[64201,14.2],[488,13.3]],[158,179,187,171,146,201,227,187,172,127,158,143]],[287,176.9,3.45,69.4,[[6,207],[5,190],[7,182]],[11,134],2.6,4.3,168.6,185.3,[[73801,20.0],[145,16.6],[488,14.9]],[164,179,174,162,146,190,207,182,179,142,164,134]],[515,178.0,2.99,69.6,[[6,222],[5,196],[7,181]],[9,137],2.7,3.3,166.7,189.3,[[151,18.6],[73801,12.7],[645,12.3]],[148,179,174,153,146,196,222,181,173,137,147,143]],[511,181.6,3.11,71.2,[[6,222],[7,198],[5,190]],[11,132],2.3,3.9,171.8,191.4,[[151,18.7],[64601,13.7],[73801,12.7]],[171,179,179,153,149,190,222,198,180,153,155,132]],[714,173.7,3.23,68.8,[[6,192],[5,190],[7,185]],[9,127],3.1,3.4,163.6,183.7,[[73801,14.9],[71502,12.9],[648,12.5]],[148,179,177,158,146,190,192,185,170,127,148,143]],[90,174.1,1.88,70.9,[[5,198],[6,193],[1,185]],[11,133],2.3,1.5,165.0,183.2,[[64601,17.3],[151,16.4],[486,11.2]],[150,185,168,160,146,198,193,181,174,134,156,133]],[204,175.1,3.25,69.9,[[6,195],[2,190],[5,190]],[9,131],2.9,3.6,166.8,183.5,[[73801,20.0],[648,15.6],[151,14.1]],[148,179,190,169,152,190,195,181,174,131,158,134]],[220,177.1,2.36,68.8,[[6,209],[7,194],[5,191]],[9,127],1.7,3.0,165.6,188.5,[[64601,18.4],[73831,12.6],[145,12.4]],[148,168,174,159,146,191,209,194,173,127,155,143]],[318,177.3,1.65,69.1,[[6,209],[5,192],[2,188]],[9,139],2.0,1.3,167.4,187.3,[[151,12.5],[487,12.0],[73801,11.6]],[148,180,188,161,146,192,209,181,174,139,148,143]],[339,183.5,3.32,70.0,[[6,204],[7,204],[1,200]],[11,132],2.2,4.4,170.7,196.4,[[73801,19.6],[64601,15.2],[649,11.4]],[162,200,186,161,146,192,204,204,172,140,148,132]],[283,176.0,1.32,68.3,[[6,211],[5,190],[2,186]],[9,133],1.6,1.0,167.0,184.9,[[73801,12.5],[151,12.3],[638,11.7]],[156,180,186,153,146,190,211,181,171,133,147,151]],[167,173.8,2.14,68.9,[[6,204],[5,190],[7,182]],[9,127],2.5,1.8,164.5,183.1,[[481,14.2],[73831,14.1],[49201,12.7]],[148,179,176,174,146,190,204,182,170,127,148,132]],[296,174.4,3.26,69.4,[[6,193],[5,187],[2,183]],[11,132],3.3,3.2,164.8,184.1,[[151,14.6],[486,14.3],[481,14.0]],[156,182,183,154,146,187,193,182,170,136,155,132]],[524,173.9,3.06,69.2,[[5,213],[6,191],[1,180]],[9,130],2.7,3.4,167.0,180.8,[[481,13.7],[64601,13.4],[151,13.0]],[153,180,175,161,149,213,191,174,174,130,168,137]],[16,178.0,2.75,68.8,[[6,214],[5,191],[7,186]],[9,127],2.1,3.4,166.2,189.8,[[151,18.1],[64601,13.5],[73801,10.1]],[148,179,176,159,149,191,214,186,172,127,148,144]],[522,178.1,2.89,68.9,[[6,205],[5,198],[7,196]],[9,130],2.3,3.5,169.7,186.5,[[71502,15.0],[145,13.7],[64601,10.2]],[177,179,177,155,146,198,205,196,176,130,155,143]],[52,178.5,1.16,68.9,[[6,216],[5,195],[7,182]],[9,127],0.6,1.7,166.7,190.4,[[73801,16.6],[151,11.8],[72001,11.7]],[156,179,176,160,146,195,216,182,170,127,148,143]],[290,177.4,3.2,69.4,[[6,205],[7,200],[5,190]],[9,130],2.3,4.1,164.5,190.2,[[151,13.3],[638,13.2],[73801,11.7]],[147,179,175,161,137,190,205,200,170,130,148,132]],[396,178.9,2.14,68.8,[[6,218],[5,191],[7,186]],[9,127],1.7,2.6,167.0,190.8,[[73801,15.8],[151,12.8],[64601,12.7]],[148,179,176,165,150,191,218,186,172,127,148,144]],[173,174.1,1.87,69.1,[[6,203],[5,190],[7,181]],[11,131],2.4,1.3,163.1,185.1,[[151,11.3],[71502,10.8],[64601,10.6]],[148,179,175,153,146,190,203,181,169,135,147,131]],[659,175.1,0.95,68.6,[[6,205],[5,190],[7,182]],[9,127],0.6,1.3,164.3,185.9,[[151,17.9],[64601,13.8],[73801,11.4]],[147,179,175,160,146,190,205,182,170,127,147,143]],[293,174.3,1.55,68.8,[[6,203],[5,190],[7,181]],[9,126],1.9,1.2,163.1,185.4,[[486,10.9],[481,9.9],[64601,9.2]],[148,179,176,159,146,190,203,181,170,126,148,132]],[602,177.0,2.38,68.7,[[6,209],[5,195],[7,181]],[9,128],2.6,2.1,165.9,188.1,[[73801,18.5],[64601,14.9],[72001,10.1]],[156,179,176,161,146,195,209,181,174,128,155,132]],[161,175.2,2.92,68.8,[[6,206],[5,191],[7,182]],[9,127],2.2,3.6,164.2,186.2,[[73801,19.5],[151,18.5],[486,14.9]],[151,179,175,153,146,191,206,182,170,127,147,143]],[360,175.4,0.91,68.9,[[6,206],[5,203],[1,178]],[9,126],2.2,-0.4,164.4,186.4,[[151,14.7],[486,13.5],[251,10.9]],[153,178,162,160,148,203,206,162,166,126,175,133]],[50,178.8,1.34,68.7,[[6,216],[7,198],[5,190]],[9,127],1.5,1.2,165.3,192.3,[[73801,19.7],[145,13.3],[151,11.9]],[147,182,174,155,146,190,216,198,170,127,147,132]],[298,174.1,3.56,68.6,[[6,203],[5,190],[7,181]],[9,126],2.2,4.9,163.0,185.1,[[151,22.6],[73801,21.9],[648,12.0]],[156,179,174,154,146,190,203,181,167,126,147,132]],[236,172.8,1.43,68.2,[[6,201],[5,190],[7,181]],[9,127],1.7,1.2,162.0,183.5,[[145,12.8],[73801,11.3],[73831,11.2]],[147,179,170,153,146,190,201,181,172,127,147,132]],[412,173.5,2.35,68.5,[[6,201],[5,190],[7,181]],[9,126],1.6,3.1,162.5,184.5,[[151,21.2],[73801,15.2],[145,12.8]],[150,179,175,154,146,190,201,181,170,126,147,132]],[265,173.0,2.83,68.6,[[6,201],[5,190],[1,179]],[9,126],1.5,4.2,162.0,184.0,[[73801,16.5],[648,15.9],[486,12.0]],[147,179,175,152,146,190,201,177,170,126,147,132]],[268,172.6,2.52,68.4,[[6,201],[5,187],[7,181]],[9,127],2.0,3.0,161.4,183.8,[[648,15.7],[151,14.5],[481,13.2]],[147,179,174,152,146,187,201,181,169,127,142,132]],[129,172.8,1.1,67.4,[[6,201],[5,190],[7,181]],[11,132],0.8,1.4,162.1,183.4,[[151,12.7],[647,9.8],[71502,9.3]],[147,179,170,154,133,190,201,181,172,139,147,132]],[14,172.9,1.17,68.2,[[6,203],[5,184],[7,181]],[9,126],1.3,1.1,162.4,183.3,[[145,12.7],[638,12.7],[73801,11.4]],[147,178,174,152,146,184,203,181,168,126,157,132]],[10,173.2,2.7,68.3,[[6,201],[5,190],[7,181]],[9,126],2.1,3.3,162.1,184.3,[[73801,17.8],[151,17.4],[145,15.4]],[147,178,174,152,146,190,201,181,170,126,147,132]],[11,172.5,1.65,68.3,[[6,201],[5,188],[7,181]],[9,126],1.6,1.7,161.3,183.7,[[648,14.5],[145,13.7],[481,12.9]],[147,178,174,152,146,188,201,181,168,126,143,132]],[73831,249.1,18.64,78.8,[[6,275],[10,264],[2,252]],[11,212],14.8,22.4,240.0,258.2,[[485,34.2],[638,34.1],[643,32.8]],[235,240,252,239,212,246,275,252,229,223,264,212]],[643,250.8,18.56,76.5,[[6,284],[5,274],[2,259]],[4,205],14.8,22.3,243.2,258.4,[[649,33.8],[49201,31.8],[638,31.6]],[254,225,259,250,205,274,284,253,243,211,247,212]],[483,245.6,19.78,77.0,[[6,280],[7,263],[5,253]],[9,200],16.3,23.3,235.5,255.7,[[484,35.4],[73801,33.9],[644,32.9]],[246,226,241,228,209,253,280,263,235,200,233,210]],[48701,242.0,15.77,74.1,[[6,269],[5,259],[2,243]],[4,199],14.0,17.6,230.8,253.2,[[151,29.1],[73801,26.7],[481,25.6]],[231,238,243,214,199,259,269,242,229,212,210,223]],[717,244.1,18.25,76.7,[[6,271],[10,254],[5,247]],[11,213],15.0,21.5,234.7,253.6,[[648,32.0],[151,30.1],[640,29.8]],[228,222,228,226,226,247,271,242,233,225,254,213]],[71501,238.0,17.42,76.6,[[2,260],[6,258],[5,253]],[4,199],13.8,21.0,232.1,243.9,[[486,42.2],[639,37.6],[483,31.5]],[245,231,260,213,199,253,258,250,225,209,233,209]],[644,237.4,20.94,78.2,[[6,273],[8,253],[5,248]],[9,199],16.0,25.9,227.7,247.0,[[64101,44.9],[73821,39.3],[717,37.6]],[214,216,212,204,217,248,273,234,253,199,246,215]],[72481,230.4,22.91,79.1,[[6,259],[5,245],[8,239]],[4,203],17.6,28.2,225.4,235.5,[[386,48.5],[480,43.4],[481,41.3]],[218,227,220,222,203,245,259,221,239,205,217,228]],[73801,230.4,16.59,76.5,[[6,265],[5,249],[10,230]],[3,190],14.1,19.1,221.7,239.1,[[647,42.8],[64801,30.1],[146,24.2]],[225,227,221,190,200,249,265,222,223,198,230,209]],[71502,240.7,15.18,75.4,[[6,273],[5,254],[10,246]],[9,205],13.2,17.1,230.4,251.1,[[146,29.6],[484,29.2],[647,26.0]],[223,222,215,220,218,254,273,244,236,205,246,210]],[71301,233.7,18.24,76.8,[[6,252],[1,248],[5,247]],[3,201],14.6,21.9,229.1,238.2,[[720,31.8],[71502,29.3],[494,28.6]],[209,248,236,201,209,247,252,227,238,229,222,230]],[49313,237.9,13.04,73.7,[[6,266],[2,258],[5,250]],[3,199],11.4,14.6,227.9,247.8,[[64801,26.9],[151,23.4],[481,22.1]],[222,230,258,199,222,250,266,223,220,201,229,214]],[73811,229.8,16.39,76.2,[[6,253],[5,250],[10,234]],[9,196],13.5,19.3,220.7,238.9,[[647,40.7],[64801,27.6],[146,25.3]],[216,221,220,200,207,250,253,232,217,196,234,202]],[716,238.3,16.69,75.2,[[5,262],[6,253],[8,245]],[3,192],13.6,19.8,232.3,244.2,[[646,32.7],[484,32.2],[48701,30.1]],[226,243,230,192,239,262,253,212,245,212,242,231]],[49316,243.5,14.6,76.7,[[6,288],[7,253],[2,249]],[11,185],11.9,17.3,230.2,256.8,[[64601,33.6],[77191,28.7],[719,27.3]],[228,215,249,223,206,243,288,253,241,189,241,185]],[70031,233.1,21.24,77.1,[[6,276],[7,247],[5,238]],[9,179],18.0,24.5,223.3,243.0,[[484,34.3],[73821,31.5],[383,30.5]],[226,235,224,203,206,238,276,247,221,179,221,203]],[249,240.7,15.19,74.3,[[6,275],[10,254],[5,253]],[9,189],12.5,17.9,226.4,255.1,[[64801,32.4],[49201,30.0],[640,27.8]],[229,222,207,198,214,253,275,238,224,189,254,214]],[49317,238.7,14.54,74.7,[[6,266],[5,250],[4,245]],[3,194],11.8,17.3,233.8,243.5,[[48701,25.8],[64801,25.4],[484,24.5]],[224,240,233,194,245,250,266,222,242,217,236,236]],[646,238.1,16.2,76.7,[[6,264],[5,263],[8,239]],[3,203],12.6,19.8,227.6,248.6,[[64501,35.9],[49201,32.1],[645,30.6]],[227,229,223,203,217,263,264,221,239,219,222,206]],[72081,238.8,16.02,72.5,[[6,266],[5,249],[7,248]],[11,207],12.9,19.2,229.8,247.8,[[77191,29.6],[644,29.5],[719,27.9]],[211,224,222,214,220,249,266,248,244,209,243,207]],[384,238.9,15.34,76.2,[[6,277],[5,261],[10,250]],[3,207],12.2,18.5,226.9,251.0,[[640,37.1],[64801,29.2],[49201,27.6]],[218,219,214,207,211,261,277,223,224,209,250,211]],[494,229.6,13.51,75.0,[[6,268],[2,243],[5,234]],[11,181],10.8,16.2,217.8,241.4,[[638,28.4],[378,27.0],[385,25.0]],[229,211,243,208,195,234,268,223,210,187,224,181]],[49304,230.6,12.7,76.7,[[6,257],[8,246],[10,241]],[9,178],10.6,14.8,222.8,238.4,[[64101,25.9],[647,22.1],[717,22.0]],[237,206,235,205,202,240,257,239,246,178,241,188]],[71811,230.4,18.61,75.5,[[6,250],[8,243],[10,236]],[9,187],15.2,22.0,219.6,241.2,[[64101,39.5],[146,35.0],[721,34.5]],[207,213,223,197,202,235,250,230,243,187,236,213]],[49307,242.2,10.95,75.9,[[6,280],[7,256],[5,248]],[9,175],8.7,13.2,226.5,257.9,[[716,25.5],[49201,23.8],[638,20.9]],[227,224,228,227,203,248,280,256,225,175,247,178]],[73731,237.7,12.89,75.4,[[6,280],[5,243],[10,243]],[9,198],10.6,15.1,227.0,248.5,[[640,31.3],[49201,24.6],[73801,24.1]],[231,217,211,210,212,243,280,237,224,198,243,218]],[493,223.3,9.5,75.0,[[5,245],[6,235],[7,231]],[11,198],8.7,10.3,219.6,227.1,[[647,19.4],[483,17.5],[73831,17.5]],[223,222,225,201,205,245,235,231,223,206,221,198]],[64501,229.3,11.64,76.0,[[6,264],[10,241],[7,236]],[9,199],10.0,13.3,224.5,234.0,[[638,21.7],[383,21.1],[644,20.5]],[220,222,234,216,215,227,264,236,210,199,241,211]],[72571,230.8,12.47,76.3,[[6,271],[7,240],[5,238]],[11,185],9.3,15.6,219.2,242.4,[[64601,28.8],[378,24.4],[483,23.9]],[226,217,229,225,188,238,271,240,204,190,218,185]],[72821,221.9,19.76,75.3,[[6,264],[5,226],[2,221]],[3,192],16.4,23.1,212.6,231.1,[[73801,40.9],[381,37.2],[73811,37.1]],[197,218,221,192,197,226,264,211,221,198,209,198]],[72141,239.1,15.46,76.4,[[6,258],[2,257],[5,245]],[9,197],11.5,19.4,227.5,250.7,[[64602,30.0],[483,27.9],[72001,27.7]],[231,243,257,215,207,245,258,239,199,197,233,206]],[49312,231.4,13.64,76.5,[[6,268],[5,246],[8,238]],[9,167],10.9,16.4,216.0,246.8,[[146,27.5],[64601,26.9],[145,24.3]],[219,212,216,200,186,246,268,221,238,167,235,183]],[72121,234.2,15.73,75.8,[[6,276],[5,249],[7,242]],[11,182],11.5,20.0,220.3,248.0,[[251,32.4],[72001,26.7],[151,26.2]],[225,204,220,210,202,249,276,242,223,183,228,182]],[71151,216.9,10.45,74.9,[[6,247],[5,231],[7,226]],[9,198],8.5,12.4,215.2,218.6,[[484,20.9],[648,19.2],[73801,18.5]],[210,215,205,207,201,231,247,226,217,198,214,210]],[645,236.0,10.27,75.7,[[6,260],[7,260],[5,242]],[9,171],8.9,11.6,221.6,250.3,[[644,23.2],[73831,22.5],[383,22.0]],[220,221,218,216,201,242,260,260,208,171,240,203]],[72001,223.7,15.74,75.8,[[6,253],[7,234],[5,231]],[9,187],12.5,18.9,215.5,231.9,[[71502,43.0],[150,33.9],[381,32.3]],[215,210,230,215,198,231,253,234,207,187,212,194]],[71421,230.5,12.44,75.0,[[6,274],[10,240],[5,235]],[9,190],10.5,14.4,222.0,238.9,[[146,27.0],[64101,22.3],[645,22.0]],[216,216,216,209,214,235,274,234,212,190,240,208]],[145,232.4,12.2,75.1,[[6,271],[5,247],[8,243]],[9,173],10.3,14.1,218.7,246.1,[[64101,29.9],[717,26.6],[64801,24.4]],[212,214,227,188,206,247,271,225,243,173,232,187]],[649,231.3,12.21,74.5,[[6,266],[7,250],[5,240]],[11,173],9.7,14.8,216.4,246.2,[[251,30.0],[648,24.3],[72001,23.1]],[223,205,230,212,180,240,266,250,213,187,218,173]],[73061,230.2,14.98,75.4,[[6,269],[5,246],[10,245]],[9,176],11.8,18.2,217.2,243.2,[[144,29.7],[64101,28.6],[719,27.1]],[212,219,218,179,204,246,269,230,220,176,245,188]],[72601,225.8,15.07,75.8,[[6,248],[2,245],[5,240]],[9,186],13.2,17.0,222.8,228.9,[[485,26.0],[385,23.2],[483,22.2]],[228,231,245,202,200,240,248,233,222,186,234,205]],[477,217.4,10.65,72.6,[[6,238],[5,236],[2,228]],[9,176],10.2,11.1,207.7,227.2,[[488,18.8],[380,18.3],[64501,17.0]],[213,191,228,191,206,236,238,198,212,176,209,194]],[146,227.4,11.36,74.4,[[6,269],[2,234],[10,232]],[9,201],8.7,14.0,222.6,232.2,[[638,30.1],[49201,26.9],[64801,26.4]],[212,222,234,216,207,229,269,215,223,201,232,211]],[73081,222.8,10.09,75.0,[[6,245],[7,233],[10,233]],[11,191],7.2,12.9,216.6,229.0,[[483,20.6],[486,19.7],[64601,18.9]],[222,230,230,197,195,229,245,233,201,195,233,191]],[71271,226.7,11.59,73.9,[[6,262],[10,233],[7,232]],[9,181],8.5,14.7,214.9,238.5,[[640,43.9],[492,26.5],[486,24.0]],[212,209,209,200,205,227,262,232,198,181,233,211]],[648,214.8,15.49,72.9,[[6,248],[5,222],[7,221]],[11,180],13.7,17.2,209.5,220.0,[[151,26.5],[73801,24.6],[146,23.8]],[213,212,208,195,192,222,248,221,210,203,211,180]],[248,219.8,17.09,76.2,[[6,250],[5,231],[8,224]],[4,184],13.2,21.0,212.9,226.7,[[386,37.0],[480,30.8],[481,26.6]],[211,212,216,200,184,231,250,219,224,208,197,202]],[143,220.4,10.69,73.9,[[6,253],[2,238],[5,230]],[9,166],9.9,11.5,209.2,231.5,[[484,19.4],[73801,18.6],[648,17.6]],[213,214,238,192,185,230,253,221,211,166,208,181]],[74601,229.3,15.14,75.4,[[6,263],[5,255],[2,230]],[3,188],12.2,18.1,220.7,238.0,[[245,31.1],[49201,29.9],[73821,26.6]],[226,228,230,188,219,255,263,202,224,211,210,192]],[380,217.1,11.37,74.0,[[6,252],[5,226],[7,222]],[9,178],9.8,13.0,209.3,225.0,[[647,33.3],[484,20.1],[64601,19.2]],[211,209,206,200,188,226,252,222,217,178,215,188]],[628,223.6,8.19,75.0,[[6,260],[10,238],[5,223]],[11,183],6.8,9.6,211.5,235.8,[[640,20.4],[647,15.9],[643,13.4]],[213,201,208,198,204,223,260,223,202,185,238,183]],[64201,220.4,9.22,75.4,[[6,265],[5,239],[10,225]],[9,163],7.6,10.8,207.4,233.4,[[64101,27.0],[146,26.1],[717,24.3]],[210,203,215,186,199,239,265,197,218,163,225,168]],[435,214.6,13.81,73.3,[[6,247],[5,244],[7,218]],[4,160],11.0,16.6,205.0,224.2,[[71502,29.1],[72001,27.5],[481,24.3]],[213,184,216,211,160,244,247,218,200,169,206,193]],[149,219.8,12.23,74.0,[[6,255],[5,233],[10,224]],[9,184],10.6,13.9,213.4,226.1,[[640,29.6],[484,21.8],[383,21.6]],[216,219,212,184,200,233,255,221,204,184,224,208]],[642,217.1,8.59,74.9,[[6,265],[5,229],[8,226]],[9,163],6.8,10.3,205.8,228.4,[[64101,24.6],[717,20.9],[245,19.5]],[210,201,216,182,175,229,265,212,226,163,214,175]],[3,216.3,16.46,75.7,[[6,262],[7,227],[0,225]],[11,165],14.5,18.4,205.8,226.9,[[484,33.2],[647,29.3],[64601,25.6]],[225,211,218,198,186,215,262,227,187,172,202,165]],[59,222.5,8.24,73.3,[[6,256],[5,233],[2,228]],[9,178],6.7,9.8,210.3,234.7,[[385,17.9],[144,16.9],[378,16.5]],[209,193,228,212,198,233,256,226,188,178,224,179]],[379,223.4,10.49,74.1,[[6,252],[7,239],[5,236]],[9,166],8.5,12.5,212.3,234.5,[[64601,17.5],[486,17.2],[245,17.0]],[217,206,220,205,181,236,252,239,224,166,222,178]],[718,218.7,10.73,75.4,[[6,244],[7,237],[10,222]],[9,182],9.6,11.9,211.4,225.9,[[73801,19.6],[644,19.0],[484,17.0]],[216,217,212,198,194,218,244,237,201,182,222,197]],[518,212.8,13.72,71.8,[[6,244],[5,235],[8,216]],[9,168],12.8,14.7,200.3,225.3,[[380,24.6],[64601,23.1],[73801,21.5]],[193,206,184,184,201,235,244,195,216,168,195,182]],[691,216.2,10.07,72.1,[[6,258],[7,224],[5,222]],[11,165],8.8,11.4,205.2,227.1,[[146,28.2],[49201,20.4],[492,19.4]],[212,201,195,210,192,222,258,224,206,176,202,165]],[73231,220.3,11.64,72.5,[[6,263],[5,232],[7,226]],[11,181],10.0,13.3,210.4,230.2,[[385,25.7],[649,24.9],[638,19.5]],[218,204,209,208,193,232,263,226,195,183,214,181]],[647,214.2,12.44,75.7,[[2,233],[5,231],[1,225]],[9,167],8.6,16.3,207.9,220.6,[[486,31.3],[377,29.7],[64601,26.2]],[208,225,233,195,189,231,217,214,214,167,205,195]],[709,212.5,11.57,74.0,[[6,233],[2,226],[7,226]],[3,172],10.0,13.2,204.3,220.7,[[73811,18.9],[383,18.7],[151,17.9]],[215,211,226,172,191,212,233,226,192,173,211,191]],[639,219.8,10.58,76.2,[[5,241],[6,241],[7,228]],[4,168],8.3,12.8,209.7,229.8,[[486,32.2],[146,22.7],[64601,21.6]],[210,218,220,190,168,241,241,228,222,174,226,181]],[160,218.5,7.11,74.8,[[5,249],[7,228],[6,226]],[3,180],6.8,7.5,210.6,226.5,[[64601,15.3],[71502,14.5],[486,13.6]],[208,217,205,180,196,249,226,228,215,197,208,198]],[478,217.2,8.27,72.9,[[6,255],[5,249],[1,216]],[9,181],7.4,9.2,210.0,224.5,[[64101,19.9],[384,17.3],[718,17.2]],[195,216,208,197,211,249,255,205,197,181,202,202]],[635,215.3,11.54,75.2,[[6,232],[5,229],[0,225]],[4,171],9.6,13.5,208.4,222.1,[[487,25.3],[48701,23.8],[644,21.1]],[225,221,200,206,171,229,232,222,215,182,202,196]],[706,212.0,9.19,74.5,[[6,238],[5,226],[2,223]],[11,174],8.2,10.2,205.8,218.2,[[73801,18.0],[647,17.2],[643,16.5]],[207,216,223,191,189,226,238,216,212,176,201,174]],[395,212.6,10.2,75.5,[[6,231],[5,230],[7,228]],[9,168],8.5,11.9,204.2,220.9,[[64602,20.2],[646,19.4],[385,18.0]],[197,216,215,196,174,230,231,228,217,168,201,176]],[251,220.5,10.06,76.4,[[6,244],[5,233],[1,229]],[3,187],7.9,12.2,212.5,228.4,[[73821,23.8],[647,21.9],[383,21.8]],[220,229,203,187,190,233,244,222,204,204,222,194]],[64801,215.1,11.91,74.2,[[6,238],[2,230],[7,225]],[9,165],10.2,13.6,204.7,225.5,[[486,30.8],[484,24.0],[379,22.0]],[220,216,230,181,176,216,238,225,188,165,217,184]],[719,224.7,15.17,72.9,[[6,262],[5,240],[10,234]],[9,171],11.2,19.1,209.4,239.9,[[643,33.5],[64101,30.1],[64601,25.0]],[200,198,184,198,206,240,262,208,224,171,234,188]],[471,227.0,11.84,75.7,[[6,269],[5,253],[10,233]],[11,178],9.9,13.8,217.4,236.5,[[384,29.5],[645,26.7],[64501,26.1]],[215,221,191,197,222,253,269,213,214,204,233,178]],[462,228.5,15.15,75.9,[[6,278],[5,245],[2,230]],[9,172],12.7,17.6,214.1,242.9,[[249,27.3],[77191,26.6],[144,25.2]],[205,190,230,210,186,245,278,227,225,172,227,174]],[614,224.5,9.77,74.0,[[5,257],[6,254],[2,220]],[3,185],8.1,11.4,214.3,234.6,[[64601,22.4],[64501,20.9],[384,19.9]],[208,218,220,185,215,257,254,206,220,196,205,187]],[437,210.9,17.13,73.5,[[6,232],[5,229],[2,219]],[9,167],14.7,19.5,200.8,221.1,[[380,26.6],[73801,26.0],[64602,25.6]],[194,196,219,208,182,229,232,205,190,167,208,180]],[598,219.2,11.16,72.4,[[6,250],[7,237],[5,225]],[9,167],9.4,12.9,207.6,230.9,[[73821,24.6],[77191,21.5],[382,21.3]],[216,212,220,204,173,225,250,237,209,167,209,170]],[641,213.9,7.21,73.1,[[6,246],[5,236],[10,219]],[9,157],6.0,8.5,205.0,222.8,[[146,18.7],[64801,15.6],[484,15.0]],[209,198,207,190,202,236,246,213,198,157,219,185]],[131,222.3,13.59,74.2,[[8,240],[5,238],[6,236]],[3,178],11.6,15.6,212.6,231.9,[[64501,24.9],[384,24.7],[483,23.0]],[204,216,217,178,211,238,236,204,240,198,201,208]],[72541,214.2,10.24,75.7,[[6,240],[1,226],[0,225]],[3,160],8.4,12.1,204.2,224.1,[[647,27.9],[383,25.3],[73801,20.0]],[225,226,200,160,180,216,240,213,204,201,201,186]],[623,217.2,9.67,74.5,[[7,237],[6,229],[2,226]],[9,177],8.9,10.4,208.1,226.2,[[151,20.3],[73801,18.1],[643,17.5]],[200,217,226,204,195,220,229,237,197,177,203,194]],[638,214.5,9.19,74.4,[[6,241],[5,232],[7,231]],[11,164],6.5,11.9,203.7,225.3,[[486,32.7],[64601,27.2],[483,20.2]],[203,196,214,202,186,232,241,231,195,165,215,164]],[530,216.3,10.8,77.0,[[6,256],[7,236],[2,226]],[9,152],8.6,13.0,204.5,228.2,[[77191,22.6],[644,21.4],[719,21.1]],[208,198,226,210,178,223,256,236,202,152,197,166]],[94,212.9,9.54,72.1,[[6,258],[5,236],[2,214]],[9,156],8.2,10.8,197.0,228.8,[[146,29.5],[64101,18.0],[245,17.3]],[207,188,214,184,163,236,258,204,191,156,195,167]],[73621,221.8,10.27,74.4,[[6,265],[5,239],[8,223]],[2,187],8.0,12.5,212.1,231.6,[[64501,24.7],[146,21.7],[48701,20.5]],[205,209,187,190,205,239,265,214,223,208,209,192]],[442,204.8,17.22,71.5,[[6,227],[2,214],[5,214]],[9,156],13.2,21.2,196.4,213.2,[[648,37.8],[481,32.8],[150,31.8]],[198,190,214,197,178,214,227,202,199,156,204,177]],[134,212.8,8.41,74.1,[[5,228],[8,227],[6,224]],[3,181],7.5,9.3,205.5,220.0,[[494,16.7],[721,16.1],[73831,15.7]],[187,220,208,181,202,228,224,213,227,183,195,200]],[491,202.1,14.7,73.6,[[6,229],[2,216],[5,216]],[4,167],12.1,17.3,195.7,208.5,[[487,30.1],[720,27.4],[381,27.2]],[200,192,216,195,167,216,229,203,206,178,175,171]],[534,219.6,9.33,74.1,[[5,237],[2,232],[6,232]],[3,177],7.7,10.9,208.5,230.7,[[486,24.3],[64601,19.9],[146,17.1]],[199,224,232,177,196,237,232,225,192,185,216,187]],[468,217.8,10.28,72.7,[[6,262],[5,231],[10,215]],[3,166],9.3,11.3,207.8,227.8,[[484,26.0],[64601,18.2],[64801,18.0]],[203,210,202,166,208,231,262,191,213,192,215,202]],[452,212.5,11.82,73.3,[[6,259],[5,232],[2,210]],[9,175],9.1,14.5,202.3,222.8,[[72001,27.9],[151,23.9],[71502,21.5]],[200,193,210,202,182,232,259,201,186,175,208,179]],[211,209.5,9.0,72.7,[[6,246],[5,236],[7,204]],[11,166],7.8,10.2,198.9,220.1,[[146,23.3],[73821,19.3],[716,15.7]],[192,197,191,195,188,236,246,204,196,176,200,166]],[687,202.1,15.74,72.9,[[6,219],[5,209],[0,208]],[9,166],13.0,18.5,197.1,207.2,[[151,34.9],[648,33.3],[386,27.5]],[208,198,202,193,176,209,219,207,198,166,208,182]],[62,207.8,14.67,73.5,[[5,224],[6,219],[7,214]],[9,164],11.9,17.4,198.6,216.9,[[483,32.9],[486,26.9],[146,24.5]],[194,212,211,184,171,224,219,214,208,164,206,176]],[490,214.5,9.94,74.2,[[5,238],[1,234],[6,227]],[0,183],8.7,11.1,207.8,221.2,[[73831,19.5],[146,17.6],[64501,17.2]],[183,234,223,192,196,238,227,221,214,193,188,186]],[503,208.6,7.27,74.4,[[5,225],[1,223],[2,215]],[9,175],6.6,8.0,203.1,214.1,[[648,16.3],[64501,16.1],[73831,16.1]],[193,223,215,195,186,225,214,213,211,175,199,188]],[377,218.9,11.43,74.2,[[6,263],[5,240],[10,227]],[9,166],8.5,14.4,207.7,230.0,[[486,25.0],[64101,23.4],[64601,22.0]],[198,217,200,186,181,240,263,215,217,166,227,182]],[693,210.3,7.21,74.2,[[5,243],[1,226],[8,216]],[11,180],6.7,7.7,203.9,216.7,[[64101,13.9],[64501,13.9],[73831,13.9]],[205,226,210,182,187,243,214,206,216,185,192,180]],[569,213.9,10.64,73.7,[[6,269],[5,242],[10,215]],[9,133],9.2,12.1,197.9,229.9,[[146,27.4],[484,20.3],[716,20.1]],[212,179,197,184,174,242,269,204,199,133,215,167]],[334,206.9,13.29,71.5,[[6,252],[5,222],[10,214]],[9,170],11.9,14.6,200.0,213.8,[[146,27.7],[640,24.7],[73801,24.0]],[213,200,184,172,183,222,252,203,205,170,214,181]],[181,210.5,11.33,74.9,[[6,243],[5,228],[2,224]],[9,160],10.1,12.6,201.5,219.6,[[146,24.7],[64101,22.4],[717,20.6]],[207,196,224,185,181,228,243,194,212,160,215,173]],[576,205.1,13.43,71.7,[[6,225],[5,218],[7,217]],[9,164],11.9,15.0,197.7,212.5,[[146,24.3],[480,23.2],[481,20.9]],[192,195,200,197,193,218,225,217,201,164,205,165]],[389,219.5,9.36,76.2,[[7,241],[2,237],[6,230]],[9,172],7.8,11.0,210.3,228.8,[[377,21.1],[644,20.7],[383,19.3]],[219,224,237,197,190,214,230,241,204,172,215,181]],[73191,209.8,7.06,73.8,[[5,223],[1,221],[6,221]],[4,175],6.2,7.9,204.8,214.9,[[48701,16.1],[71502,16.1],[648,15.5]],[201,221,204,202,175,223,221,198,217,208,188,199]],[465,213.4,12.08,76.0,[[1,235],[5,222],[6,222]],[3,175],11.0,13.1,205.0,221.8,[[48701,25.7],[377,24.8],[383,22.9]],[213,235,202,175,199,222,222,193,207,186,215,190]],[567,219.6,7.7,74.4,[[6,264],[5,236],[10,223]],[9,170],6.5,8.9,205.7,233.5,[[146,24.6],[643,16.2],[486,15.6]],[196,205,192,194,190,236,264,212,198,170,223,189]],[260,211.4,10.85,73.9,[[6,231],[5,225],[7,225]],[11,181],9.2,12.5,207.9,214.9,[[385,18.9],[485,18.7],[77191,17.6]],[218,223,203,194,188,225,231,225,211,189,207,181]],[226,208.0,9.24,72.4,[[6,251],[5,233],[1,209]],[9,160],8.1,10.3,201.1,215.0,[[647,20.2],[73831,19.1],[383,18.2]],[198,209,201,182,190,233,251,199,208,160,196,187]],[68,214.2,8.36,73.5,[[6,234],[7,228],[5,225]],[9,175],6.9,9.8,205.2,223.2,[[64601,21.9],[483,18.9],[486,17.3]],[219,219,220,186,178,225,234,228,192,175,201,184]],[73,209.0,10.57,72.4,[[6,245],[5,227],[0,210]],[3,174],8.5,12.7,196.1,222.0,[[146,23.0],[64602,20.9],[382,20.1]],[210,199,184,174,179,227,245,206,183,185,184,176]],[354,204.5,6.49,71.4,[[6,235],[5,223],[7,212]],[9,158],6.0,6.9,194.6,214.4,[[151,13.6],[71502,12.8],[484,12.7]],[184,193,207,189,166,223,235,212,191,158,190,186]],[214,214.7,9.13,73.8,[[6,258],[2,222],[5,219]],[9,166],6.9,11.4,202.5,226.9,[[72001,23.6],[648,20.1],[64602,16.8]],[218,210,222,194,177,219,258,202,180,166,207,176]],[142,209.0,7.83,73.6,[[6,247],[5,218],[10,212]],[9,165],7.3,8.4,201.9,216.1,[[146,20.4],[645,16.1],[717,15.8]],[185,204,189,206,194,218,247,204,208,165,212,192]],[224,211.6,7.25,73.3,[[5,236],[1,225],[6,224]],[3,175],6.8,7.7,203.0,220.1,[[48701,16.0],[151,14.4],[383,13.6]],[202,225,197,175,198,236,224,195,210,177,196,200]],[350,216.5,7.21,74.0,[[5,236],[1,230],[6,230]],[3,183],6.2,8.2,206.7,226.4,[[647,16.6],[144,14.4],[73831,14.4]],[191,230,206,183,186,236,230,217,226,189,198,187]],[232,213.9,7.97,75.0,[[6,240],[10,222],[5,220]],[9,172],6.8,9.2,203.0,224.7,[[644,17.7],[151,15.9],[639,15.1]],[204,210,202,189,195,220,240,217,183,172,222,182]],[47901,202.9,10.05,75.0,[[6,248],[0,225],[5,223]],[9,156],8.3,11.8,198.9,207.0,[[144,21.4],[146,20.9],[385,18.5]],[225,185,205,190,165,223,248,206,212,156,206,167]],[553,209.4,9.96,75.3,[[7,232],[5,217],[2,216]],[9,186],8.1,11.8,203.7,215.2,[[644,22.9],[48701,20.6],[648,19.8]],[189,202,216,202,189,217,216,232,200,186,199,195]],[630,211.2,8.33,72.2,[[6,254],[2,214],[5,214]],[9,162],7.0,9.7,200.9,221.4,[[151,17.6],[49201,17.2],[487,15.7]],[212,191,214,177,192,214,254,202,196,162,213,185]],[115,200.1,6.37,73.9,[[5,223],[6,210],[0,208]],[9,169],5.9,6.9,197.8,202.4,[[484,19.4],[73801,15.7],[245,13.9]],[208,200,197,184,186,223,210,206,208,169,197,187]],[233,209.2,6.82,73.8,[[6,234],[5,228],[8,218]],[9,165],6.7,6.9,201.6,216.7,[[146,20.0],[144,13.2],[648,12.9]],[212,193,207,186,195,228,234,208,218,165,193,180]],[460,206.5,9.5,75.1,[[6,235],[5,214],[0,212]],[11,183],7.8,11.2,204.2,208.7,[[644,21.8],[245,19.8],[49201,17.7]],[212,212,203,188,196,214,235,206,210,184,208,183]],[416,201.7,10.18,70.9,[[6,247],[5,209],[2,204]],[9,155],8.4,12.0,193.3,210.1,[[72001,19.8],[49201,19.3],[648,19.2]],[196,190,204,182,185,209,247,195,186,155,198,173]],[47904,213.0,8.41,74.5,[[6,240],[5,235],[8,222]],[11,166],7.5,9.3,200.4,225.6,[[64801,18.6],[146,18.4],[73831,17.9]],[214,199,200,166,172,235,240,212,222,169,211,166]],[87,211.3,7.57,72.5,[[6,238],[5,228],[1,214]],[3,167],6.6,8.5,203.6,219.1,[[381,20.2],[64501,15.6],[487,14.8]],[203,214,186,167,207,228,238,198,211,204,195,193]],[182,199.9,10.58,73.9,[[1,214],[6,214],[0,212]],[3,166],9.8,11.4,193.5,206.2,[[146,27.3],[383,20.9],[73821,17.9]],[212,214,199,166,191,209,214,189,186,191,182,169]],[369,219.6,11.05,75.1,[[6,249],[5,248],[8,234]],[9,164],8.5,13.6,205.3,233.9,[[144,26.1],[64101,22.3],[250,21.5]],[192,210,205,184,177,248,249,199,234,164,218,182]],[330,199.8,7.51,73.4,[[6,221],[5,217],[2,213]],[4,167],7.0,8.0,196.6,203.0,[[146,14.9],[639,13.9],[244,13.0]],[202,204,213,196,167,217,221,213,191,168,196,170]],[430,213.5,8.55,72.5,[[6,260],[5,220],[10,212]],[11,172],6.9,10.2,202.2,224.9,[[151,21.1],[71502,19.5],[381,17.0]],[205,201,189,182,190,220,260,208,204,183,212,172]],[337,195.5,12.53,72.3,[[5,230],[6,206],[10,204]],[9,144],10.8,14.3,187.8,203.2,[[488,24.3],[144,23.2],[481,20.0]],[182,188,168,189,184,230,206,201,202,144,204,156]],[164,197.0,11.44,71.0,[[6,233],[5,218],[8,196]],[9,137],10.3,12.6,185.7,208.4,[[648,24.0],[483,21.1],[146,19.7]],[188,195,194,160,160,218,233,195,196,137,195,157]],[606,206.8,6.99,73.2,[[6,243],[5,228],[0,210]],[11,161],6.5,7.5,200.2,213.5,[[64801,14.9],[64601,14.8],[151,14.1]],[210,200,190,192,193,228,243,195,201,183,208,161]],[463,200.8,7.29,72.9,[[6,227],[5,225],[0,209]],[9,167],7.2,7.4,196.7,205.0,[[644,16.1],[488,14.5],[378,13.2]],[209,198,196,182,178,225,227,203,199,167,191,183]],[715,204.0,7.98,72.1,[[6,243],[5,215],[0,208]],[9,170],7.3,8.7,196.6,211.4,[[73831,17.8],[146,17.7],[49201,17.0]],[208,202,185,183,188,215,243,190,198,170,200,177]],[49201,206.2,7.79,74.8,[[6,243],[10,211],[1,210]],[9,173],6.9,8.7,200.6,211.8,[[647,18.9],[492,16.4],[484,15.3]],[208,210,196,175,192,210,243,206,202,173,211,180]],[480,210.6,5.81,73.0,[[6,238],[5,221],[0,217]],[9,168],5.2,6.4,201.7,219.5,[[638,14.9],[64101,12.9],[64801,12.8]],[217,201,203,182,193,221,238,205,205,168,214,176]],[508,200.0,6.22,73.4,[[5,223],[7,210],[6,209]],[9,164],5.2,7.3,196.4,203.7,[[64601,14.0],[381,13.1],[71502,13.0]],[197,198,198,175,195,223,209,210,204,164,200,185]],[196,209.2,6.6,72.3,[[6,237],[5,226],[7,218]],[11,161],5.4,7.8,195.8,222.7,[[647,20.2],[64601,16.8],[145,14.0]],[194,196,181,185,185,226,237,218,193,163,210,161]],[631,203.3,6.29,71.6,[[6,251],[5,214],[7,208]],[9,139],4.6,8.0,190.2,216.4,[[378,17.1],[144,13.9],[649,13.8]],[199,181,203,187,158,214,251,208,176,139,194,172]],[321,202.8,6.16,73.6,[[5,227],[6,224],[1,204]],[9,177],5.5,6.8,196.9,208.7,[[144,13.4],[73831,13.1],[244,12.2]],[186,204,188,197,180,227,224,201,202,177,193,184]],[601,213.6,8.1,74.1,[[6,249],[5,236],[8,221]],[9,166],6.8,9.4,200.5,226.8,[[64601,18.2],[77191,17.2],[64602,15.7]],[186,192,194,188,175,236,249,208,221,166,216,176]],[625,210.9,10.64,73.9,[[6,240],[5,223],[2,222]],[4,169],8.0,13.3,200.0,221.8,[[386,26.3],[381,21.1],[73801,19.9]],[186,196,222,202,169,223,240,210,200,180,202,170]],[85,209.6,5.18,71.7,[[6,250],[5,224],[7,213]],[9,168],4.5,5.9,199.1,220.1,[[647,18.4],[146,14.4],[245,14.1]],[191,204,188,194,181,224,250,213,194,168,204,178]],[593,205.4,8.1,73.6,[[5,229],[6,229],[8,213]],[9,166],7.2,9.0,198.4,212.3,[[151,21.9],[64101,16.0],[638,14.8]],[188,210,212,171,188,229,229,204,213,166,191,180]],[78,205.5,5.93,71.7,[[6,254],[5,217],[7,214]],[9,140],4.7,7.1,192.1,218.8,[[385,15.6],[486,15.1],[64101,13.9]],[200,179,197,206,168,217,254,214,175,140,197,157]],[482,216.4,5.8,72.1,[[6,242],[5,232],[7,220]],[11,172],4.9,6.7,204.7,228.2,[[647,17.3],[64601,15.4],[644,14.9]],[200,200,188,209,195,232,242,220,205,176,219,172]],[689,205.5,8.38,74.2,[[5,247],[8,222],[10,215]],[9,155],6.9,9.9,198.2,212.8,[[144,23.1],[64601,19.4],[250,16.8]],[190,203,202,187,169,247,211,199,222,155,215,176]],[71,198.1,7.44,74.0,[[6,217],[7,214],[5,213]],[11,165],6.4,8.5,192.7,203.6,[[647,18.5],[644,18.0],[73821,14.6]],[211,196,171,187,173,213,217,214,186,180,199,165]],[615,210.4,8.62,73.7,[[6,234],[5,233],[8,222]],[3,163],8.1,9.2,200.0,220.8,[[145,16.5],[73811,16.1],[73801,16.0]],[199,209,202,163,194,233,234,192,222,184,179,187]],[668,209.0,6.13,72.8,[[6,251],[5,220],[7,210]],[9,155],4.4,7.8,195.7,222.4,[[49201,15.3],[385,14.9],[492,14.0]],[195,180,209,196,162,220,251,210,193,155,195,181]],[76,210.5,10.2,74.2,[[5,232],[6,227],[7,217]],[9,168],8.1,12.3,198.4,222.7,[[145,24.7],[64201,24.1],[644,22.1]],[189,199,198,186,182,232,227,217,197,168,214,171]],[367,202.8,5.86,72.4,[[1,226],[5,223],[6,208]],[0,170],5.2,6.5,196.7,208.8,[[71502,13.4],[144,12.8],[383,12.8]],[170,226,190,177,204,223,208,198,195,180,203,187]],[210,203.6,7.54,72.5,[[6,236],[5,222],[10,206]],[9,174],6.6,8.5,201.6,205.6,[[484,15.0],[645,14.8],[151,14.1]],[196,200,202,177,201,222,236,205,204,174,206,194]],[681,210.4,7.62,72.4,[[6,253],[5,232],[2,223]],[9,156],6.1,9.2,195.8,224.9,[[73801,17.5],[488,13.8],[639,13.4]],[197,178,223,184,182,232,253,193,181,156,195,176]],[700,203.3,9.29,71.5,[[6,238],[5,218],[7,208]],[9,165],7.4,11.2,196.0,210.6,[[646,23.6],[73801,21.9],[64801,20.2]],[190,180,204,166,196,218,238,208,196,165,202,189]],[549,192.4,12.51,73.9,[[6,219],[7,207],[5,204]],[11,159],11.2,13.9,189.0,195.8,[[77191,23.2],[484,22.7],[151,20.8]],[203,202,193,165,168,204,219,207,196,163,189,159]],[547,198.5,8.52,73.0,[[6,227],[1,221],[5,202]],[3,154],7.4,9.6,189.9,207.1,[[484,22.5],[381,18.9],[491,16.1]],[199,221,176,154,183,202,227,185,192,180,197,166]],[423,202.8,8.21,74.5,[[5,229],[1,216],[7,215]],[9,169],7.3,9.1,200.0,205.7,[[377,16.1],[64501,14.5],[485,14.2]],[202,216,214,188,181,229,202,215,212,169,191,181]],[673,201.8,6.73,75.6,[[6,226],[0,220],[5,213]],[3,158],5.6,7.9,191.7,211.8,[[383,22.2],[245,15.3],[647,13.2]],[220,210,206,158,174,213,226,198,181,168,186,161]],[707,208.0,6.91,72.7,[[6,244],[5,236],[10,210]],[9,153],5.9,7.9,197.0,219.0,[[646,16.2],[151,15.3],[73801,14.6]],[194,175,206,200,172,236,244,194,206,153,210,174]],[121,200.1,8.18,72.3,[[5,224],[6,216],[10,207]],[11,164],7.2,9.2,193.4,206.9,[[647,17.9],[144,16.2],[64501,15.0]],[188,206,198,178,182,224,216,181,205,172,207,164]],[18,209.3,5.72,71.8,[[6,253],[7,221],[5,212]],[9,148],4.4,7.1,196.1,222.4,[[49201,15.5],[647,13.4],[383,13.0]],[205,188,188,178,169,212,253,221,196,148,211,183]],[107,207.4,5.77,72.7,[[6,236],[7,224],[5,217]],[9,162],5.3,6.2,196.5,218.3,[[487,13.3],[483,12.5],[144,12.2]],[195,202,209,183,183,217,236,224,186,162,194,167]],[362,206.6,7.48,72.8,[[6,245],[5,225],[1,207]],[3,169],6.0,8.9,198.3,214.9,[[384,22.7],[644,21.8],[73801,15.8]],[187,207,186,169,193,225,245,206,201,201,178,182]],[49,195.3,11.06,70.4,[[6,235],[5,203],[7,203]],[9,153],9.7,12.4,186.0,204.7,[[146,25.4],[716,19.5],[381,18.5]],[198,173,193,195,158,203,235,203,182,153,178,162]],[405,214.1,8.8,75.5,[[6,237],[5,231],[10,226]],[9,150],7.5,10.1,199.6,228.6,[[64101,20.2],[146,19.7],[245,16.5]],[205,187,221,172,182,231,237,195,211,150,226,179]],[73591,200.5,8.52,73.1,[[6,230],[5,218],[0,203]],[4,146],6.4,10.7,193.7,207.3,[[386,19.4],[380,18.8],[648,18.1]],[203,197,193,196,146,218,230,203,197,172,191,181]],[466,208.3,7.52,74.8,[[6,243],[2,219],[5,219]],[9,152],6.6,8.4,196.2,220.4,[[245,15.4],[385,13.5],[64101,13.3]],[210,177,219,163,166,219,243,213,212,152,210,170]],[36,194.1,10.18,72.2,[[6,215],[5,207],[8,206]],[3,163],9.2,11.2,191.1,197.0,[[644,21.0],[646,19.0],[73801,18.8]],[181,182,191,163,201,207,215,183,206,171,199,195]],[286,192.7,11.42,73.4,[[0,212],[6,212],[1,209]],[11,156],9.4,13.4,190.3,195.1,[[483,27.2],[486,23.0],[377,21.6]],[212,209,200,162,166,203,212,199,182,182,200,156]],[295,196.0,6.72,71.6,[[6,220],[7,210],[8,200]],[9,149],5.8,7.6,191.1,200.9,[[644,15.7],[488,14.0],[146,13.6]],[192,189,197,189,178,199,220,210,200,149,195,176]],[711,198.7,7.66,74.1,[[6,229],[5,214],[0,202]],[3,168],6.7,8.6,195.1,202.3,[[383,18.8],[644,16.1],[488,16.0]],[202,202,200,168,184,214,229,188,190,188,197,178]],[620,199.6,5.77,72.7,[[6,229],[7,222],[5,213]],[4,154],4.9,6.6,190.5,208.7,[[486,21.8],[64601,20.4],[64602,14.7]],[193,203,207,171,154,213,229,222,185,155,194,161]],[12,191.4,9.94,70.1,[[6,247],[5,205],[7,191]],[9,135],9.0,10.9,179.2,203.6,[[648,23.2],[72001,19.5],[638,18.6]],[175,182,180,163,147,205,247,191,179,135,181,165]],[470,202.2,5.08,74.4,[[6,223],[5,217],[10,213]],[3,171],4.3,5.9,197.1,207.3,[[382,15.9],[77191,13.9],[644,12.4]],[202,212,198,171,179,217,223,212,181,178,213,180]],[41302,202.6,6.51,72.2,[[6,242],[0,212],[5,205]],[11,157],5.6,7.5,192.1,213.1,[[151,16.9],[251,16.4],[488,14.8]],[212,188,197,187,164,205,242,204,189,159,200,157]],[539,203.2,5.75,74.2,[[6,217],[7,216],[5,215]],[9,161],4.7,6.8,194.5,211.8,[[491,15.0],[486,14.7],[647,14.5]],[205,210,197,168,178,215,217,216,193,161,209,165]],[135,206.7,8.11,73.8,[[5,241],[6,233],[0,208]],[9,154],6.7,9.5,195.7,217.8,[[146,19.7],[64101,18.2],[249,16.5]],[208,183,203,173,173,241,233,206,204,154,205,165]],[358,199.7,5.42,71.3,[[6,236],[7,209],[5,206]],[11,169],5.2,5.6,194.8,204.6,[[64601,12.6],[638,11.9],[64101,11.6]],[191,203,180,176,191,206,236,209,199,170,206,169]],[65,206.4,5.03,72.0,[[6,228],[7,219],[5,218]],[11,162],4.5,5.5,197.0,215.8,[[647,20.1],[484,11.3],[64601,11.2]],[199,200,200,205,170,218,228,219,194,168,199,162]],[426,197.7,7.01,71.3,[[6,232],[5,214],[7,199]],[9,158],5.3,8.7,190.1,205.4,[[640,20.6],[481,14.4],[383,14.3]],[196,181,192,166,191,214,232,199,186,158,195,171]],[122,198.2,5.6,71.4,[[6,226],[5,224],[7,208]],[11,163],4.7,6.5,190.1,206.4,[[73801,20.8],[647,13.8],[381,12.7]],[206,193,186,170,169,224,226,208,190,172,174,163]],[35103,201.5,6.18,71.0,[[6,230],[5,215],[0,206]],[3,161],5.4,6.9,192.3,210.7,[[48701,14.3],[381,12.6],[487,12.1]],[206,202,183,161,180,215,230,202,204,168,182,175]],[550,199.7,4.39,71.5,[[5,223],[6,215],[8,207]],[4,165],4.3,4.5,195.0,204.4,[[64601,13.4],[64101,12.1],[146,11.9]],[196,197,189,190,165,223,215,205,207,167,203,183]],[22,202.1,3.82,71.1,[[6,239],[5,221],[7,214]],[9,157],3.4,4.2,189.9,214.3,[[647,16.0],[640,14.9],[146,10.7]],[188,193,177,177,166,221,239,214,187,157,196,164]],[139,202.5,6.79,74.3,[[5,230],[6,218],[1,216]],[11,172],6.0,7.6,195.7,209.3,[[244,16.2],[151,15.8],[144,15.7]],[179,216,194,181,174,230,218,196,206,178,206,172]],[336,197.3,6.42,71.4,[[6,239],[5,224],[0,195]],[9,138],6.0,6.8,186.0,208.6,[[146,19.3],[64101,14.6],[144,14.4]],[195,170,193,170,178,224,239,193,183,138,189,160]],[335,204.9,3.92,71.3,[[6,240],[5,220],[7,213]],[9,153],3.4,4.4,193.6,216.2,[[644,12.5],[245,10.9],[73801,10.9]],[201,198,202,188,154,220,240,213,198,153,189,166]],[70151,202.1,6.04,72.0,[[6,243],[7,219],[5,212]],[9,136],5.0,7.1,189.5,214.6,[[146,20.8],[49201,14.8],[73801,14.4]],[191,179,188,180,174,212,243,219,184,136,193,175]],[91,198.8,7.47,72.1,[[5,240],[6,207],[1,206]],[3,166],5.9,9.1,193.7,204.0,[[486,17.9],[718,17.9],[48701,16.6]],[180,206,185,166,175,240,207,202,190,182,196,195]],[429,194.5,6.22,70.8,[[6,226],[5,208],[2,206]],[9,154],6.2,6.2,186.7,202.3,[[146,16.1],[480,13.4],[64101,11.8]],[188,187,206,177,162,208,226,195,183,154,180,174]],[35101,192.8,5.79,70.5,[[6,230],[5,224],[7,197]],[9,139],5.1,6.5,184.4,201.2,[[49201,14.5],[64101,12.5],[48701,11.8]],[196,182,185,177,154,224,230,197,184,139,186,160]],[586,197.9,4.7,73.0,[[1,217],[6,213],[5,207]],[4,160],4.4,5.0,192.2,203.5,[[245,12.7],[382,11.8],[73821,10.8]],[202,217,203,173,160,207,213,205,192,170,189,173]],[40,191.6,7.27,71.2,[[5,212],[6,212],[7,200]],[9,152],7.1,7.5,183.7,199.4,[[146,18.6],[487,16.7],[64101,16.2]],[172,181,169,168,186,212,212,200,186,152,187,178]],[237,196.7,5.6,71.8,[[6,217],[10,211],[7,209]],[9,154],4.7,6.5,190.5,202.8,[[64601,20.3],[483,16.2],[486,12.8]],[198,196,203,169,171,204,217,209,193,154,211,160]],[71101,194.2,7.02,73.9,[[5,218],[7,213],[6,205]],[9,172],6.1,8.0,191.4,197.1,[[383,14.7],[245,14.2],[484,13.7]],[196,195,186,172,187,218,205,213,190,172,189,175]],[178,200.7,5.43,70.5,[[6,235],[5,223],[7,202]],[11,160],5.0,5.8,190.4,211.1,[[146,13.2],[383,12.2],[64801,11.9]],[182,197,187,184,169,223,235,202,194,161,189,160]],[695,197.8,6.52,73.3,[[6,221],[5,216],[2,209]],[9,154],5.2,7.8,188.5,207.1,[[146,18.1],[721,15.4],[717,14.8]],[197,181,209,178,155,216,221,201,202,154,188,160]],[359,194.8,6.43,71.6,[[6,222],[5,214],[7,193]],[4,153],5.0,7.8,186.8,202.9,[[151,18.8],[386,15.2],[487,14.5]],[184,192,189,187,153,214,222,193,190,160,191,167]],[457,202.9,3.97,72.0,[[5,228],[6,228],[1,213]],[4,155],3.7,4.2,190.8,215.0,[[73831,11.1],[151,9.2],[64501,8.8]],[186,213,186,165,155,228,228,202,198,174,193,162]],[57,193.7,4.97,72.3,[[6,228],[10,208],[7,206]],[9,153],4.4,5.5,188.8,198.7,[[378,12.3],[73801,11.7],[491,10.5]],[192,188,205,170,167,201,228,206,181,153,208,168]],[489,201.4,6.8,72.4,[[6,223],[5,220],[1,207]],[11,161],5.5,8.1,188.9,213.8,[[64501,15.1],[73831,14.3],[71502,13.3]],[176,207,182,179,164,220,223,194,206,167,189,161]],[685,191.2,5.03,73.0,[[6,210],[5,205],[10,200]],[3,160],4.3,5.8,187.6,194.8,[[64801,13.1],[381,11.6],[144,11.5]],[181,193,189,160,189,205,210,193,191,168,200,173]],[26,199.1,6.54,72.3,[[6,236],[5,219],[8,208]],[9,153],6.0,7.0,189.2,208.9,[[146,22.9],[64101,12.9],[642,12.8]],[190,172,190,186,163,219,236,200,208,153,195,159]],[302,192.0,6.7,70.4,[[6,219],[5,206],[2,198]],[9,155],6.5,6.9,182.7,201.3,[[648,22.8],[480,16.7],[71502,15.5]],[172,188,198,168,167,206,219,198,185,155,176,162]],[269,186.9,5.86,70.2,[[6,216],[2,194],[5,194]],[9,144],5.4,6.3,178.3,195.5,[[146,23.4],[647,13.3],[144,12.7]],[183,170,194,167,159,194,216,194,178,144,183,158]],[101,197.5,5.61,74.1,[[5,221],[6,217],[7,216]],[9,154],4.4,6.8,189.8,205.1,[[717,13.1],[245,12.6],[64101,11.7]],[201,175,195,164,166,221,217,216,206,154,202,161]],[411,197.9,8.84,72.8,[[6,236],[5,218],[7,200]],[4,141],7.2,10.5,186.8,209.1,[[384,21.7],[144,17.9],[146,17.6]],[184,185,190,183,141,218,236,200,198,160,183,162]],[206,191.7,5.62,70.8,[[6,217],[5,213],[7,208]],[9,148],5.2,6.1,183.5,199.9,[[73801,19.7],[146,13.5],[483,11.6]],[190,189,191,169,155,213,217,208,178,148,189,155]],[83,199.4,3.59,70.0,[[6,242],[5,214],[7,204]],[9,159],3.3,3.8,187.7,211.2,[[64101,11.3],[647,10.7],[492,10.3]],[188,187,182,175,166,214,242,204,181,159,191,164]],[505,187.8,6.47,70.9,[[6,220],[5,209],[7,202]],[9,142],5.6,7.4,180.8,194.7,[[648,18.0],[73831,15.9],[146,14.0]],[179,181,183,178,145,209,220,202,181,142,190,161]],[617,192.0,5.62,69.5,[[6,235],[5,199],[0,198]],[4,144],5.0,6.2,181.1,202.9,[[146,13.6],[481,11.6],[648,11.3]],[198,180,192,155,144,199,235,198,174,148,181,168]],[542,193.6,5.59,72.3,[[6,213],[0,209],[7,204]],[9,154],4.1,7.0,184.1,203.1,[[245,13.6],[648,13.1],[151,12.8]],[209,195,197,162,155,192,213,204,187,154,182,159]],[310,203.5,5.46,73.4,[[5,233],[6,226],[8,210]],[9,148],5.0,5.9,191.2,215.9,[[64101,16.7],[717,14.0],[146,13.7]],[205,164,194,179,164,233,226,202,210,148,204,165]],[594,191.5,4.29,72.0,[[6,216],[5,209],[10,204]],[4,158],3.7,4.9,184.2,198.8,[[71502,10.7],[64801,10.0],[64501,9.8]],[160,203,172,172,158,209,216,193,195,163,204,166]],[455,192.8,5.36,73.6,[[6,215],[1,205],[7,203]],[3,151],4.7,6.0,183.5,202.1,[[383,17.7],[151,14.2],[73821,13.5]],[188,205,195,151,160,195,215,203,186,170,182,153]],[222,196.7,5.79,71.8,[[6,237],[5,209],[1,197]],[11,160],4.9,6.6,184.1,209.4,[[144,17.4],[250,13.6],[384,11.9]],[172,197,180,180,164,209,237,178,194,161,176,160]],[441,180.8,6.12,69.2,[[6,221],[5,191],[2,183]],[9,129],5.8,6.5,172.7,188.9,[[647,16.5],[146,15.9],[492,13.4]],[176,173,183,168,144,191,221,182,177,129,174,155]],[402,178.8,7.02,69.3,[[6,222],[5,192],[2,186]],[9,134],6.3,7.7,171.5,186.0,[[648,17.7],[146,17.5],[64601,16.9]],[171,168,186,158,139,192,222,184,164,134,173,167]],[531,186.3,4.87,70.5,[[6,206],[7,204],[5,198]],[9,145],4.3,5.5,182.3,190.4,[[64601,12.1],[151,11.8],[378,11.4]],[197,189,180,170,158,198,206,204,184,145,195,162]],[262,195.6,5.15,71.1,[[6,220],[2,211],[5,202]],[4,144],4.5,5.8,185.1,206.2,[[648,14.3],[151,13.1],[73801,12.1]],[185,181,211,183,144,202,220,201,181,151,198,165]],[313,184.9,5.71,69.7,[[6,224],[5,192],[10,190]],[9,144],4.8,6.6,175.7,194.0,[[72001,13.8],[648,12.2],[71502,11.6]],[174,175,181,168,144,192,224,186,169,144,190,159]],[352,181.6,3.89,71.1,[[5,218],[6,195],[7,194]],[9,149],4.1,3.7,179.0,184.2,[[151,14.0],[73801,11.7],[71502,9.7]],[172,174,189,166,168,218,195,194,175,149,185,162]],[38601,194.8,3.16,70.3,[[6,222],[5,210],[10,196]],[4,151],2.7,3.6,185.8,203.7,[[647,13.1],[486,9.7],[644,9.0]],[182,194,180,189,151,210,222,195,186,158,196,166]],[666,186.8,5.17,69.9,[[6,230],[5,198],[7,195]],[9,131],4.5,5.8,177.7,195.9,[[49201,13.6],[72001,10.4],[146,10.0]],[183,182,190,157,148,198,230,195,180,131,175,162]],[192,189.5,5.25,73.2,[[6,211],[1,202],[5,195]],[11,153],5.0,5.5,181.9,197.1,[[73821,13.6],[383,13.2],[245,12.1]],[191,202,194,154,157,195,211,191,183,158,193,153]],[528,189.0,2.52,70.4,[[6,217],[5,211],[7,200]],[9,149],2.2,2.8,179.0,199.0,[[647,13.8],[146,10.1],[73801,9.2]],[176,180,180,173,149,211,217,200,178,149,179,156]],[421,188.8,3.82,71.9,[[6,210],[1,201],[0,197]],[4,152],3.1,4.5,180.4,197.2,[[383,16.2],[647,14.0],[245,13.2]],[197,201,186,159,152,197,210,185,190,156,176,156]],[510,188.5,2.87,70.7,[[6,217],[7,203],[5,198]],[4,138],2.9,2.9,179.0,198.0,[[64601,14.0],[648,10.8],[381,10.6]],[174,178,189,165,138,198,217,203,186,153,184,162]],[41301,192.0,3.82,70.7,[[6,216],[5,206],[7,204]],[9,150],3.6,4.0,181.3,202.6,[[383,11.9],[151,10.6],[486,10.6]],[187,190,174,159,167,206,216,204,173,150,182,167]],[312,185.3,4.84,71.8,[[5,224],[6,204],[0,195]],[9,147],4.7,5.0,177.1,193.5,[[146,15.2],[245,11.9],[249,10.7]],[195,170,173,150,150,224,204,190,194,147,178,149]],[311,188.4,4.78,70.8,[[5,216],[6,212],[8,194]],[9,147],4.4,5.2,176.8,200.1,[[146,14.6],[144,11.5],[245,11.1]],[181,170,191,154,150,216,212,183,194,147,173,150]],[267,182.8,3.43,69.4,[[6,229],[5,194],[0,182]],[9,140],3.3,3.6,174.3,191.3,[[146,13.3],[151,10.4],[648,10.0]],[182,172,180,164,146,194,229,182,172,140,171,159]],[417,182.6,4.76,71.1,[[6,211],[5,203],[7,192]],[9,139],5.0,4.5,173.2,191.9,[[146,14.1],[245,12.2],[244,11.9]],[183,172,176,150,146,203,211,192,185,139,168,154]],[291,182.6,2.48,69.4,[[6,229],[7,194],[5,192]],[9,133],2.3,2.6,174.1,191.2,[[647,11.5],[146,10.4],[648,9.2]],[175,170,186,157,146,192,229,194,171,133,172,164]],[166,179.4,4.46,69.8,[[6,222],[5,193],[7,184]],[9,132],4.2,4.7,170.4,188.5,[[146,15.3],[646,10.4],[72001,10.1]],[162,170,178,165,143,193,222,184,170,132,172,157]],[370,183.5,3.5,68.8,[[6,214],[5,197],[1,189]],[9,138],3.4,3.6,169.9,197.1,[[646,11.2],[245,9.6],[484,9.3]],[149,189,167,164,138,197,214,188,168,138,174,152]],[90125,187.3,4.92,68.4,[[5,215],[6,212],[2,197]],[4,145],4.6,5.3,178.1,196.6,[[245,12.4],[73801,11.3],[718,10.6]],[187,181,197,159,145,215,212,191,181,149,171,150]],[201,175.3,1.3,68.8,[[6,207],[5,192],[7,182]],[9,131],1.5,1.1,164.9,185.7,[[71502,9.1],[151,8.3],[385,8.0]],[155,170,171,155,137,192,207,182,167,131,167,145]],[90225,177.7,1.85,68.4,[[6,214],[5,202],[7,182]],[9,137],2.4,1.3,168.1,187.3,[[144,10.8],[146,9.3],[716,8.5]],[167,170,174,150,138,202,214,182,175,137,163,145]],[82,206.9,10.96,75.5,[[5,230],[6,229],[2,217]],[11,150],9.0,12.9,199.6,214.1,[[486,24.9],[488,22.5],[144,20.7]],[205,203,217,211,164,230,229,210,216,156,204,150]],[221,207.3,5.82,74.1,[[6,232],[5,228],[7,212]],[8,178],5.5,6.2,200.5,214.0,[[151,23.4],[64101,18.4],[145,17.5]],[205,203,198,205,198,228,232,212,178,182,186,179]],[2,199.0,10.97,74.6,[[6,241],[7,207],[0,206]],[11,146],10.3,11.6,186.0,212.1,[[73801,28.4],[64101,24.3],[64201,23.8]],[206,197,187,166,165,206,241,207,182,147,182,146]],[499,198.5,5.84,71.1,[[6,234],[5,219],[7,210]],[9,143],5.0,6.7,187.0,209.9,[[73801,16.2],[481,15.6],[64201,15.0]],[196,185,201,188,164,219,234,210,181,143,173,151]],[44,195.2,6.87,73.8,[[6,223],[0,213],[1,208]],[9,151],6.9,6.8,187.4,203.1,[[145,21.8],[151,17.6],[487,17.6]],[213,208,188,177,180,203,223,208,184,151,159,153]],[126,199.5,5.91,71.4,[[6,230],[2,214],[7,214]],[9,136],6.0,5.8,188.2,210.8,[[378,21.2],[648,17.6],[73801,16.8]],[188,180,214,185,169,213,230,214,170,136,188,171]],[600,202.0,7.05,74.2,[[6,252],[5,214],[2,206]],[9,158],6.2,7.9,193.7,210.3,[[480,20.7],[486,20.0],[64601,19.5]],[199,198,206,182,165,214,252,194,204,158,192,160]],[114,195.2,10.58,72.8,[[6,216],[0,207],[1,205]],[11,145],9.5,11.7,188.6,201.8,[[377,26.7],[64601,24.0],[73801,22.6]],[207,205,191,162,180,203,216,201,186,174,194,145]],[315,186.2,6.25,71.2,[[6,214],[5,203],[0,202]],[9,149],6.2,6.3,184.7,187.8,[[146,24.1],[382,19.1],[73821,18.8]],[202,202,190,180,162,203,214,200,184,149,170,159]],[207,199.3,4.2,72.5,[[6,219],[5,214],[3,210]],[11,152],3.6,4.8,193.0,205.6,[[151,16.7],[488,15.3],[638,14.0]],[191,193,195,210,188,214,219,208,173,170,204,152]],[611,197.7,5.28,73.1,[[5,224],[6,218],[7,216]],[9,147],4.3,6.2,188.2,207.3,[[151,20.4],[64601,20.4],[145,18.5]],[196,202,190,178,156,224,218,216,186,147,176,167]],[125,186.8,8.08,73.0,[[5,221],[6,216],[2,204]],[9,146],6.3,9.9,186.8,186.9,[[146,29.9],[64201,20.7],[382,20.5]],[191,192,204,175,173,221,216,198,193,146,184,150]],[533,200.5,5.99,73.3,[[6,226],[5,220],[1,219]],[11,150],4.6,7.4,191.8,209.2,[[486,20.5],[64601,18.2],[73801,17.8]],[194,219,194,169,182,220,226,201,191,167,188,150]],[215,196.8,7.38,71.6,[[7,216],[5,214],[6,213]],[11,171],6.4,8.4,193.5,200.0,[[645,22.2],[64201,20.3],[151,19.1]],[180,203,194,195,182,214,213,216,186,183,188,171]],[153,185.9,6.2,73.4,[[1,209],[6,206],[5,202]],[11,142],6.0,6.4,181.3,190.4,[[73801,22.7],[487,17.2],[146,14.7]],[186,209,189,161,162,202,206,200,183,172,164,142]],[30,183.7,5.47,72.0,[[6,222],[5,202],[7,195]],[9,137],5.4,5.5,176.1,191.3,[[146,21.7],[73801,19.3],[486,18.6]],[176,182,176,177,162,202,222,195,177,137,164,143]],[33,187.4,5.22,70.9,[[6,219],[5,200],[7,200]],[11,134],5.1,5.4,176.8,198.1,[[146,20.5],[481,17.4],[641,15.2]],[175,194,179,167,171,200,219,200,179,136,166,134]],[88,193.9,6.68,71.5,[[6,247],[5,207],[7,206]],[9,142],6.1,7.2,181.3,206.4,[[146,24.1],[151,23.3],[64101,18.1]],[180,180,189,175,169,207,247,206,176,142,162,144]],[603,195.0,5.16,72.1,[[5,229],[6,210],[7,200]],[11,143],5.4,5.0,185.1,204.8,[[151,18.1],[146,16.2],[377,14.9]],[196,184,177,178,160,229,210,200,200,149,195,143]],[259,194.2,4.88,73.1,[[1,219],[5,216],[6,202]],[11,146],5.6,4.2,187.7,200.7,[[73831,15.1],[64602,14.3],[382,14.1]],[170,219,198,185,191,216,202,202,182,164,178,146]],[544,180.2,6.34,70.6,[[6,213],[7,197],[2,192]],[9,136],5.4,7.3,174.2,186.2,[[151,21.9],[487,21.4],[494,16.4]],[168,180,192,180,163,185,213,197,173,136,159,144]],[77,189.5,4.36,69.9,[[6,230],[7,208],[2,199]],[9,136],3.6,5.1,177.7,201.2,[[151,20.1],[73801,16.5],[486,16.3]],[166,180,199,179,157,194,230,208,172,136,167,146]],[123,190.8,4.46,70.4,[[6,233],[5,204],[0,198]],[9,136],4.4,4.5,189.8,191.9,[[640,21.0],[151,15.0],[72001,14.9]],[198,196,189,189,186,204,233,198,178,136,196,173]],[566,197.5,4.48,69.7,[[6,244],[5,220],[3,203]],[9,136],3.6,5.4,186.3,208.8,[[151,17.4],[648,17.0],[64101,16.8]],[172,188,186,203,162,220,244,186,184,136,197,157]],[188,177.6,8.33,69.8,[[6,204],[5,188],[7,185]],[9,141],7.3,9.4,171.7,183.6,[[484,25.6],[644,24.3],[481,23.5]],[176,179,184,167,154,188,204,185,182,141,156,144]],[288,190.8,3.26,71.5,[[6,218],[5,214],[7,208]],[9,138],2.4,4.1,188.3,193.2,[[151,18.8],[73801,17.1],[145,15.0]],[200,200,202,183,167,214,218,208,181,138,190,161]],[102,185.0,6.76,70.4,[[6,206],[1,198],[5,198]],[11,143],7.1,6.4,176.8,193.2,[[72001,21.7],[486,20.5],[150,18.7]],[182,198,177,163,159,198,206,188,179,160,172,143]],[61,187.1,8.36,70.7,[[5,214],[1,211],[6,202]],[11,150],7.9,8.8,178.2,196.0,[[244,24.4],[71502,21.1],[381,20.7]],[172,211,178,164,158,214,202,197,178,157,158,150]],[517,183.1,6.33,70.8,[[6,206],[5,204],[7,201]],[9,144],6.3,6.4,172.5,193.6,[[64101,18.7],[64601,17.7],[145,15.6]],[166,182,170,165,152,204,206,201,174,144,156,152]],[446,186.6,6.02,69.2,[[5,215],[6,215],[1,189]],[9,140],5.3,6.7,182.0,191.2,[[481,19.4],[488,18.5],[145,17.5]],[181,189,170,188,188,215,215,182,181,140,175,159]],[578,187.8,4.74,72.1,[[6,217],[1,206],[5,204]],[11,139],5.0,4.4,181.6,194.1,[[64101,20.0],[145,19.6],[73801,19.5]],[182,206,167,194,163,204,217,204,183,158,163,139]],[70,186.3,5.14,72.0,[[6,207],[1,206],[7,204]],[11,140],5.0,5.3,180.3,192.4,[[146,17.0],[73821,16.1],[73801,14.3]],[192,206,173,178,161,198,207,204,188,159,158,140]],[568,188.2,5.44,70.9,[[6,224],[5,204],[7,200]],[11,134],5.1,5.8,175.0,201.4,[[146,20.4],[481,17.5],[73831,16.8]],[169,180,186,161,172,204,224,200,178,136,156,134]],[180,187.8,6.89,72.4,[[5,220],[2,203],[6,200]],[11,142],6.7,7.1,179.6,195.9,[[145,24.3],[64101,17.5],[73801,15.1]],[181,179,203,158,167,220,200,190,181,147,187,142]],[708,180.8,4.81,71.9,[[6,208],[5,198],[7,191]],[11,144],5.7,3.9,176.8,184.8,[[71502,20.1],[151,16.5],[487,14.5]],[184,181,182,169,159,198,208,191,173,150,181,144]],[502,192.3,3.53,73.1,[[6,221],[1,213],[5,208]],[11,151],3.7,3.4,184.0,200.6,[[151,19.0],[717,12.4],[385,12.0]],[175,213,179,168,158,208,221,187,192,168,189,151]],[408,179.9,5.43,69.9,[[7,210],[5,197],[1,194]],[9,142],4.0,6.9,178.6,181.1,[[64601,18.6],[151,17.3],[71502,15.0]],[172,194,174,181,164,197,191,210,182,142,178,160]],[562,180.7,2.76,69.8,[[6,220],[5,195],[7,184]],[9,136],4.0,1.6,172.3,189.0,[[641,16.6],[71501,13.3],[73831,13.1]],[180,180,173,156,167,195,220,184,174,136,158,144]],[355,178.6,4.09,69.2,[[6,208],[7,198],[5,189]],[9,141],5.1,3.1,171.6,185.6,[[641,14.3],[71502,14.2],[64101,14.0]],[166,180,166,180,162,189,208,198,174,141,154,143]],[96,178.5,6.18,70.4,[[7,202],[5,199],[6,188]],[9,137],5.0,7.3,173.5,183.5,[[146,21.9],[151,21.6],[648,18.6]],[179,182,177,170,155,199,188,202,176,137,177,142]],[48,176.2,6.85,69.4,[[6,213],[5,191],[7,184]],[9,132],7.2,6.5,170.1,182.2,[[146,28.7],[64601,19.5],[64201,19.3]],[170,179,177,169,147,191,213,184,170,132,165,143]],[696,190.5,5.67,72.0,[[5,234],[6,217],[1,201]],[9,137],4.4,6.9,179.1,201.9,[[73801,24.1],[151,21.3],[145,15.6]],[171,201,178,180,151,234,217,186,180,137,170,144]],[451,178.9,3.41,70.1,[[6,209],[2,187],[7,185]],[9,135],3.4,3.4,170.4,187.4,[[146,19.0],[73801,14.1],[648,13.0]],[173,179,187,163,159,178,209,185,172,135,160,143]],[627,191.7,2.82,71.5,[[6,231],[5,206],[7,205]],[9,132],3.1,2.5,180.2,203.3,[[73801,13.8],[64601,13.2],[151,12.4]],[187,182,188,157,162,206,231,205,178,132,188,144]],[75,188.5,7.0,72.2,[[5,220],[6,207],[10,197]],[11,146],5.8,8.2,179.4,197.6,[[64201,22.5],[377,19.3],[642,17.7]],[160,196,170,176,154,220,207,189,182,156,197,146]],[5,191.2,2.88,70.4,[[6,217],[2,211],[5,208]],[9,136],2.5,3.3,180.1,202.2,[[488,13.3],[638,13.1],[380,12.1]],[179,180,211,176,147,208,217,203,174,136,182,147]],[316,179.1,5.13,70.8,[[6,208],[5,199],[7,184]],[11,134],4.6,5.7,170.0,188.1,[[64602,18.5],[146,17.8],[151,17.4]],[162,180,176,174,157,199,208,184,176,135,156,134]],[170,187.1,4.86,70.8,[[5,212],[6,206],[8,193]],[9,146],4.9,4.9,176.6,197.6,[[382,17.7],[486,15.3],[379,15.1]],[187,188,184,162,150,212,206,175,193,146,159,157]],[281,176.8,7.17,69.1,[[6,206],[5,196],[7,185]],[11,132],5.4,8.9,166.9,186.7,[[64601,19.9],[378,19.2],[146,17.4]],[158,179,170,160,151,196,206,185,170,136,160,132]],[619,177.7,2.96,69.6,[[6,204],[7,200],[5,188]],[9,142],3.2,2.8,171.3,184.1,[[64101,11.1],[73801,10.6],[145,10.4]],[171,182,175,160,150,188,204,200,174,142,165,144]],[552,184.8,4.91,69.9,[[5,204],[6,204],[7,201]],[11,144],3.8,6.0,174.7,194.8,[[151,23.0],[381,18.3],[481,16.5]],[174,188,186,171,146,204,204,201,176,145,156,144]],[345,189.2,3.89,70.4,[[5,213],[7,209],[1,200]],[11,144],5.1,2.6,176.2,202.3,[[487,13.7],[145,12.6],[377,12.6]],[183,200,173,148,148,213,190,209,188,153,164,144]],[679,176.9,5.15,72.6,[[5,201],[6,197],[4,182]],[9,143],4.2,6.1,173.9,179.9,[[648,16.4],[151,15.8],[73801,15.6]],[172,176,179,159,182,201,197,176,172,143,176,153]],[667,181.6,2.94,69.9,[[6,231],[2,196],[5,192]],[9,132],2.4,3.5,174.7,188.4,[[73801,14.5],[64601,12.9],[488,12.5]],[174,179,196,169,146,192,231,186,178,132,169,144]],[651,179.9,4.66,72.9,[[6,208],[7,198],[0,193]],[11,144],3.8,5.5,176.9,182.8,[[151,23.3],[73801,16.2],[382,12.9]],[193,181,182,161,157,186,208,198,178,151,184,144]],[458,177.5,5.57,69.1,[[6,214],[5,204],[7,182]],[9,136],5.2,6.0,170.8,184.1,[[64101,20.2],[151,17.1],[73831,16.7]],[168,180,169,162,149,204,214,182,178,136,158,147]],[37,180.6,4.21,68.8,[[6,228],[5,191],[2,186]],[9,127],4.5,3.9,169.0,192.2,[[71502,19.9],[151,17.5],[48701,14.3]],[158,179,186,167,146,191,228,185,170,127,148,143]],[58,191.7,3.59,70.4,[[6,244],[7,211],[5,200]],[9,132],2.9,4.3,177.3,206.1,[[73801,15.2],[71502,13.5],[151,13.0]],[174,180,191,164,147,200,244,211,175,132,166,144]],[29,177.4,0.93,70.2,[[6,207],[5,192],[7,182]],[9,132],2.6,-0.8,167.9,187.0,[[151,12.6],[486,11.9],[64601,10.8]],[152,179,176,164,147,192,207,182,175,132,166,143]],[674,180.3,3.65,71.4,[[6,205],[5,198],[7,198]],[9,144],2.8,4.5,172.9,187.8,[[377,20.3],[64601,18.1],[151,13.5]],[162,185,182,155,149,198,205,198,178,144,173,145]],[23,178.0,5.57,69.1,[[6,203],[5,198],[7,182]],[9,136],5.2,6.0,168.4,187.7,[[73801,24.2],[146,19.9],[64201,16.6]],[171,179,176,159,151,198,203,182,174,136,148,142]],[548,175.8,6.28,70.8,[[6,213],[5,190],[1,186]],[11,132],6.1,6.5,170.6,180.9,[[151,19.9],[64201,16.5],[638,16.0]],[173,186,182,153,149,190,213,182,173,159,155,132]],[92,175.8,4.01,68.8,[[6,197],[5,195],[7,182]],[9,132],3.8,4.2,168.6,183.0,[[73801,16.4],[71502,15.9],[481,14.2]],[174,180,177,160,155,195,197,182,172,132,148,151]],[388,185.7,5.54,72.2,[[5,207],[1,201],[6,195]],[11,145],4.2,6.9,178.3,193.1,[[151,24.4],[377,17.4],[73821,16.5]],[176,201,192,163,155,207,195,184,185,148,188,145]],[17,188.4,2.27,69.5,[[6,237],[5,218],[7,192]],[9,136],2.2,2.4,179.0,197.8,[[64601,16.0],[73801,15.2],[145,11.4]],[189,181,179,164,156,218,237,192,177,136,166,153]],[253,185.7,2.3,72.2,[[6,211],[2,202],[0,194]],[11,143],2.9,1.7,176.8,194.6,[[151,18.8],[73801,16.6],[382,14.1]],[194,194,202,161,150,191,211,188,179,150,160,143]],[138,175.9,4.16,71.4,[[5,211],[1,190],[6,187]],[4,147],4.2,4.1,172.2,179.6,[[377,17.3],[73801,15.6],[151,15.1]],[170,190,167,174,147,211,187,176,185,150,158,150]],[520,181.0,4.0,70.4,[[6,223],[5,201],[0,184]],[9,133],3.1,4.9,176.0,186.0,[[73801,16.8],[492,14.1],[71502,13.8]],[184,179,168,171,169,201,223,179,178,133,166,162]],[564,179.6,4.97,71.9,[[5,222],[1,192],[10,192]],[11,148],5.0,4.9,177.3,182.0,[[73801,18.9],[64101,16.9],[377,16.5]],[169,192,184,174,157,222,180,181,178,152,192,148]],[64,187.6,2.11,69.9,[[6,211],[7,210],[5,197]],[9,144],2.5,1.8,180.5,194.7,[[145,25.0],[146,13.1],[151,13.0]],[184,188,179,196,157,197,211,210,186,144,163,152]],[498,182.7,4.0,70.2,[[6,222],[5,200],[2,189]],[9,133],3.6,4.4,172.0,193.4,[[73801,15.1],[146,13.5],[251,13.1]],[157,180,189,168,146,200,222,184,175,133,166,144]],[325,182.7,5.5,69.6,[[6,202],[5,201],[7,201]],[9,143],4.7,6.4,172.6,192.8,[[73801,20.7],[64101,19.6],[71502,12.9]],[174,180,175,163,149,201,202,201,177,143,156,149]],[582,183.8,3.7,69.7,[[6,208],[5,202],[7,201]],[9,138],2.8,4.6,173.3,194.3,[[151,20.1],[73831,13.7],[49201,13.1]],[157,179,188,159,178,202,208,201,173,138,155,142]],[422,184.8,3.0,69.0,[[6,217],[5,206],[1,197]],[9,142],2.9,3.1,171.0,198.5,[[151,14.9],[648,12.6],[71502,12.5]],[156,197,160,170,147,206,217,182,177,142,155,143]],[507,187.2,3.04,71.3,[[6,217],[7,202],[5,200]],[9,136],2.5,3.6,177.7,196.6,[[151,20.8],[717,12.6],[484,12.2]],[176,180,189,170,148,200,217,202,177,136,183,152]],[84,182.4,3.15,69.1,[[6,232],[5,191],[7,185]],[9,136],2.2,4.1,175.7,189.1,[[145,15.5],[64601,14.1],[481,13.8]],[172,180,182,172,155,191,232,185,177,136,175,153]],[240,192.9,4.52,69.5,[[6,234],[5,203],[7,203]],[9,132],3.7,5.3,175.5,210.2,[[379,18.2],[73801,15.4],[492,15.3]],[158,179,201,164,147,203,234,203,171,132,165,149]],[86,182.8,4.18,70.5,[[6,215],[1,202],[5,197]],[9,142],3.6,4.8,169.6,196.0,[[151,22.5],[73801,16.6],[385,13.3]],[149,202,174,160,147,197,215,182,176,142,148,144]],[140,186.3,4.05,70.4,[[6,218],[5,204],[1,198]],[9,144],3.2,4.9,175.7,197.0,[[73801,16.2],[144,16.0],[64101,14.9]],[171,198,176,165,150,204,218,177,182,144,175,149]],[79,181.3,2.89,70.9,[[1,202],[5,202],[6,195]],[11,138],3.4,2.4,174.6,188.1,[[73801,13.5],[151,13.1],[71502,12.3]],[174,202,159,168,162,202,195,177,180,150,186,138]],[294,183.3,4.1,69.5,[[6,214],[7,201],[5,196]],[9,136],4.2,4.0,172.1,194.5,[[151,17.2],[716,15.2],[486,14.2]],[170,180,176,162,147,196,214,201,176,136,165,144]],[363,183.9,4.16,69.9,[[5,218],[6,215],[7,182]],[0,140],3.7,4.7,171.8,195.9,[[384,23.0],[480,16.7],[243,14.7]],[140,176,176,154,165,218,215,182,181,144,147,163]],[404,180.8,4.61,71.7,[[5,205],[7,199],[6,193]],[9,136],4.6,4.7,172.2,189.3,[[146,18.7],[71502,17.8],[73801,16.8]],[164,180,189,156,161,205,193,199,184,136,157,142]],[69,177.6,2.62,70.2,[[6,204],[7,199],[5,190]],[9,140],2.4,2.9,169.7,185.6,[[486,15.6],[382,14.4],[64101,11.7]],[173,177,176,160,151,190,204,199,167,140,155,143]],[274,177.8,3.86,71.1,[[6,205],[2,194],[7,193]],[11,137],3.1,4.6,170.4,185.3,[[151,16.0],[383,13.2],[64601,12.7]],[176,181,194,155,146,191,205,193,169,149,148,137]],[56,176.7,1.22,69.1,[[6,204],[7,189],[5,187]],[9,140],1.8,0.6,167.8,185.5,[[145,14.9],[73801,13.6],[151,13.4]],[153,184,171,161,146,187,204,189,172,140,165,143]],[60,175.7,5.95,69.4,[[6,204],[5,194],[7,182]],[11,134],5.6,6.3,165.0,186.4,[[64101,21.9],[71502,21.4],[638,18.9]],[148,181,174,155,146,194,204,182,168,139,156,134]],[438,182.1,4.13,70.8,[[5,213],[6,202],[1,194]],[9,133],3.3,4.9,170.6,193.6,[[64101,20.7],[73801,18.9],[151,15.8]],[162,194,174,158,151,213,202,178,179,133,160,144]],[228,185.6,3.67,69.1,[[6,231],[7,205],[5,195]],[9,127],2.8,4.5,173.8,197.4,[[381,17.2],[64101,15.1],[487,13.8]],[161,179,180,176,146,195,231,205,170,127,158,156]],[371,182.7,2.05,69.2,[[6,212],[5,206],[7,196]],[11,133],2.1,2.0,170.0,195.4,[[64601,19.8],[145,12.6],[382,12.6]],[159,180,176,162,148,206,212,196,178,136,152,133]],[32,180.9,4.22,68.6,[[6,215],[7,199],[5,192]],[9,130],4.0,4.4,168.8,192.9,[[146,23.9],[643,18.8],[73801,14.2]],[157,179,175,172,147,192,215,199,172,130,155,134]],[366,183.3,3.11,70.5,[[1,212],[5,206],[6,203]],[11,144],3.1,3.1,172.1,194.4,[[377,16.3],[73801,15.2],[151,14.2]],[152,212,169,162,147,206,203,176,176,162,157,144]],[331,177.8,3.93,70.8,[[6,209],[2,190],[5,190]],[11,133],3.9,4.0,172.0,183.6,[[151,21.8],[73801,16.5],[64601,15.0]],[176,189,190,153,150,190,209,185,180,150,159,133]],[54,182.6,3.69,71.0,[[6,217],[5,206],[1,197]],[9,142],2.6,4.8,169.5,195.7,[[151,20.2],[73801,16.5],[645,12.4]],[144,197,168,166,146,206,217,182,174,142,148,144]],[425,181.6,4.01,69.1,[[6,223],[5,196],[7,185]],[9,129],3.8,4.2,170.3,192.9,[[640,18.4],[151,18.3],[73801,15.7]],[154,179,184,166,154,196,223,185,173,129,156,144]],[231,183.8,3.55,70.7,[[6,213],[7,211],[5,198]],[9,140],3.4,3.6,171.8,195.9,[[151,18.1],[377,16.2],[73801,16.0]],[156,175,175,174,152,198,213,211,173,140,148,145]],[427,183.1,2.94,69.9,[[6,223],[5,198],[7,192]],[9,136],2.4,3.5,174.2,192.0,[[73801,19.8],[646,16.2],[145,14.9]],[163,182,176,166,157,198,223,192,180,136,165,152]],[71002,176.5,4.26,69.0,[[6,211],[5,188],[0,186]],[11,132],4.2,4.3,171.5,181.6,[[151,15.0],[71502,14.2],[644,13.9]],[186,178,177,174,163,188,211,184,168,140,155,132]],[179,175.5,4.03,69.6,[[6,207],[5,192],[1,179]],[9,142],4.2,3.9,168.1,182.9,[[377,19.2],[71502,16.0],[145,15.6]],[174,179,172,155,147,192,207,178,179,142,148,143]],[588,180.7,2.77,69.2,[[6,218],[7,196],[2,186]],[9,127],2.4,3.1,170.2,191.2,[[145,14.7],[73801,13.6],[64601,11.3]],[154,179,186,165,157,184,218,196,170,127,164,144]],[456,186.9,1.85,69.9,[[6,224],[5,206],[1,195]],[9,142],1.8,1.9,173.0,200.8,[[151,18.0],[73801,14.0],[64101,11.6]],[157,195,184,164,146,206,224,182,176,142,157,144]],[613,180.7,3.22,68.8,[[6,211],[5,198],[2,193]],[9,136],2.9,3.5,169.9,191.4,[[645,16.6],[71501,13.7],[486,13.6]],[156,180,193,160,149,198,211,185,174,136,155,142]],[177,175.3,3.59,69.0,[[6,211],[5,198],[2,182]],[9,130],3.6,3.6,171.3,179.3,[[488,17.1],[145,16.1],[49201,14.0]],[162,180,182,168,160,198,211,182,173,130,164,144]],[672,181.2,4.09,71.1,[[6,216],[2,196],[7,196]],[11,152],3.5,4.7,174.9,187.5,[[151,20.2],[73801,14.4],[492,12.8]],[171,182,196,153,153,190,216,196,180,155,155,152]],[577,177.3,4.09,69.5,[[6,205],[5,192],[7,183]],[9,134],3.9,4.2,169.1,185.5,[[151,17.1],[73801,14.3],[64101,13.6]],[169,179,163,179,152,192,205,183,174,134,163,138]],[406,175.3,5.08,69.1,[[6,213],[5,191],[7,185]],[11,132],4.2,6.0,167.9,182.8,[[146,17.9],[73801,16.2],[73821,15.5]],[168,176,176,154,147,191,213,185,172,145,155,132]],[147,179.7,3.34,69.2,[[5,205],[6,204],[7,185]],[9,133],3.3,3.3,168.9,190.5,[[146,17.8],[151,17.2],[382,16.1]],[158,180,176,166,146,205,204,185,173,133,148,153]],[599,179.8,3.58,70.5,[[6,203],[5,200],[3,192]],[9,140],3.4,3.7,171.1,188.6,[[71502,19.9],[480,18.0],[151,14.6]],[177,180,169,192,148,200,203,179,173,140,150,142]],[322,187.0,4.45,69.4,[[6,235],[7,202],[5,196]],[9,136],3.4,5.5,173.8,200.1,[[151,21.1],[64201,16.1],[73801,16.0]],[155,183,188,161,146,196,235,202,173,136,165,144]],[374,184.7,4.44,68.5,[[6,212],[5,208],[7,190]],[9,138],3.9,5.0,173.3,196.1,[[151,16.9],[488,16.3],[73801,13.5]],[156,179,164,177,163,208,212,190,174,138,166,153]],[255,183.1,3.95,69.9,[[6,231],[5,196],[7,194]],[9,127],2.5,5.4,171.0,195.2,[[151,21.6],[73801,13.5],[64101,13.3]],[158,179,176,161,146,196,231,194,176,127,165,144]],[712,174.5,3.33,69.5,[[5,208],[6,192],[7,182]],[9,139],3.0,3.7,170.2,178.9,[[73801,19.8],[71502,14.5],[648,12.8]],[156,179,168,166,179,208,192,182,171,139,151,152]],[704,178.5,3.56,69.1,[[6,204],[5,195],[7,188]],[9,130],2.7,4.4,168.2,188.9,[[73801,18.9],[151,18.5],[71502,15.6]],[160,180,176,162,146,195,204,188,178,130,148,151]],[688,177.2,2.69,69.8,[[5,207],[6,204],[1,179]],[11,136],2.7,2.7,167.2,187.2,[[151,18.9],[73801,15.6],[145,13.7]],[154,179,174,158,146,207,204,177,177,137,157,136]],[527,183.1,2.86,68.9,[[6,222],[5,196],[3,193]],[9,132],2.6,3.1,171.6,194.6,[[151,14.9],[638,13.2],[64601,13.0]],[155,180,176,193,150,196,222,182,171,132,160,144]],[25,177.4,4.26,69.4,[[6,206],[5,199],[7,182]],[9,130],4.3,4.2,168.3,186.5,[[72001,15.6],[151,14.7],[73831,13.5]],[172,180,177,155,146,199,206,182,176,130,155,143]],[557,181.8,3.38,69.9,[[5,207],[6,205],[7,185]],[9,134],2.5,4.3,172.6,190.9,[[73801,16.2],[71502,15.1],[481,13.0]],[168,180,184,160,146,207,205,185,174,134,184,144]],[684,176.0,4.57,70.0,[[6,207],[5,191],[7,182]],[9,140],3.0,6.1,170.4,181.6,[[151,19.4],[64601,15.4],[73801,15.2]],[174,179,176,153,150,191,207,182,170,140,172,150]],[656,183.1,1.33,69.6,[[6,218],[5,205],[1,194]],[9,141],1.3,1.4,169.5,196.7,[[145,17.1],[151,13.2],[73801,12.7]],[156,194,175,153,146,205,218,181,174,141,147,144]],[387,172.4,4.43,71.4,[[6,206],[5,190],[7,180]],[11,134],3.7,5.2,166.5,178.2,[[73801,16.3],[648,13.9],[73821,13.3]],[162,179,179,155,154,190,206,180,168,142,147,134]],[543,179.1,3.6,68.6,[[6,220],[5,190],[7,185]],[9,127],3.2,4.0,168.0,190.3,[[64601,16.4],[73801,15.6],[151,14.6]],[159,179,175,172,147,190,220,185,171,127,148,143]],[98,182.5,2.72,70.8,[[6,211],[5,206],[1,200]],[11,143],2.8,2.7,171.5,193.4,[[64601,18.6],[145,13.9],[382,12.7]],[148,200,167,164,147,206,211,187,178,143,164,143]],[504,178.9,3.83,68.9,[[6,210],[7,196],[5,191]],[9,127],3.4,4.3,166.8,191.0,[[486,18.6],[648,15.6],[64201,13.9]],[148,179,176,167,146,191,210,196,172,127,148,143]],[133,181.3,1.99,68.4,[[6,217],[5,198],[7,196]],[9,136],2.2,1.7,171.1,191.6,[[73801,20.9],[151,16.5],[73821,11.6]],[174,175,174,154,146,198,217,196,166,136,165,152]],[341,179.5,3.51,69.7,[[5,203],[1,195],[6,194]],[9,139],2.8,4.3,170.3,188.8,[[73801,18.2],[151,17.0],[377,15.3]],[156,195,176,161,147,203,194,185,176,139,168,145]],[95,177.7,3.02,70.7,[[7,202],[5,200],[6,189]],[11,132],2.4,3.7,168.9,186.4,[[151,20.6],[648,16.6],[145,15.5]],[146,180,174,160,146,200,189,202,172,140,185,132]],[513,182.7,3.01,68.9,[[6,227],[5,201],[7,187]],[9,127],2.4,3.6,170.1,195.3,[[151,16.7],[64201,13.3],[73801,12.7]],[158,179,185,161,146,201,227,187,171,127,157,143]],[694,177.5,2.65,69.5,[[6,211],[5,199],[7,182]],[11,132],3.1,2.2,167.9,187.1,[[64601,16.5],[71502,15.2],[151,13.3]],[171,180,172,153,146,199,211,182,178,136,156,132]],[41,176.7,4.18,68.5,[[6,208],[5,190],[7,185]],[9,127],4.0,4.3,165.7,187.8,[[73801,20.3],[716,14.8],[145,14.6]],[148,179,176,161,147,190,208,185,168,127,155,144]],[616,170.5,2.62,70.6,[[6,198],[5,190],[7,184]],[9,123],3.0,2.3,166.4,174.7,[[151,16.6],[73801,14.9],[64101,11.3]],[173,172,179,163,146,190,198,184,171,123,166,131]],[447,173.6,1.69,69.9,[[6,201],[5,187],[1,181]],[9,137],1.3,2.1,165.0,182.2,[[145,14.4],[64601,13.5],[151,11.4]],[145,181,169,160,146,187,201,178,170,137,163,143]],[570,179.4,3.69,69.2,[[6,204],[2,195],[5,195]],[9,140],2.6,4.7,170.0,188.9,[[73801,15.7],[145,15.5],[487,13.1]],[148,180,195,166,146,195,204,185,176,140,155,151]],[278,178.3,2.74,68.4,[[6,212],[1,199],[5,192]],[9,136],2.4,3.1,168.0,188.7,[[145,22.9],[151,14.6],[64101,13.2]],[148,199,175,159,146,192,212,181,177,136,148,143]],[661,177.5,2.72,68.8,[[6,222],[5,191],[7,186]],[9,132],2.1,3.3,169.1,185.8,[[151,15.8],[64601,14.3],[73801,13.9]],[148,179,175,165,159,191,222,186,173,132,155,144]],[74,179.8,4.6,70.2,[[7,208],[5,196],[1,190]],[9,140],3.5,5.7,170.7,189.0,[[73801,17.0],[145,16.3],[377,16.1]],[156,190,174,155,146,196,169,208,175,140,186,152]],[307,180.5,2.55,69.6,[[6,209],[7,199],[5,190]],[9,142],2.3,2.8,169.8,191.2,[[73801,18.6],[64601,16.4],[151,12.9]],[157,182,174,168,149,190,209,199,168,142,156,143]],[519,180.9,3.29,68.8,[[6,224],[5,195],[7,184]],[9,127],2.8,3.8,169.5,192.4,[[151,14.2],[73801,13.0],[638,12.3]],[162,179,179,162,149,195,224,184,171,127,157,144]],[540,175.6,2.95,69.5,[[6,202],[5,190],[2,189]],[11,132],2.7,3.2,169.1,182.1,[[151,18.1],[73801,16.1],[73821,12.5]],[186,176,189,155,150,190,202,186,172,135,155,132]],[252,179.3,0.88,69.0,[[6,216],[7,197],[5,190]],[11,132],1.6,0.2,171.2,187.5,[[488,14.3],[73801,13.7],[151,11.1]],[181,172,186,153,149,190,216,197,177,153,148,132]],[495,176.7,2.92,70.2,[[6,205],[7,197],[5,190]],[11,132],2.4,3.5,169.9,183.6,[[151,18.6],[64601,13.7],[73801,13.5]],[169,180,179,153,149,190,205,197,182,154,147,132]],[218,180.5,4.01,68.9,[[6,220],[5,196],[2,187]],[9,130],2.6,5.4,169.3,191.7,[[73801,23.1],[151,13.2],[488,12.4]],[158,180,187,161,146,196,220,185,170,130,158,143]],[183,176.9,3.72,69.8,[[6,203],[5,197],[7,181]],[9,136],2.7,4.8,164.0,189.9,[[64601,22.9],[151,18.9],[73801,16.0]],[147,178,156,153,148,197,203,181,167,136,158,143]],[175,175.7,3.28,69.4,[[6,204],[5,195],[7,181]],[11,132],3.5,3.0,164.7,186.6,[[718,18.4],[151,13.5],[646,12.7]],[156,179,174,153,151,195,204,181,171,132,148,132]],[113,174.1,6.78,69.5,[[6,204],[5,188],[7,181]],[9,126],5.8,7.7,163.7,184.6,[[64602,21.5],[71502,17.3],[64601,17.0]],[158,179,171,152,146,188,204,181,169,126,155,136]],[280,174.0,5.24,68.7,[[6,204],[5,191],[7,184]],[9,130],4.6,5.8,163.1,184.8,[[380,25.4],[646,25.3],[64601,18.6]],[148,179,169,153,146,191,204,184,168,130,154,132]],[309,178.2,2.19,69.6,[[6,211],[5,202],[8,186]],[11,132],3.2,1.2,168.9,187.5,[[488,16.7],[146,12.7],[64101,12.3]],[176,179,171,161,147,202,211,182,186,132,147,132]],[420,177.3,3.9,69.6,[[6,213],[5,190],[7,185]],[11,132],3.5,4.3,167.9,186.8,[[151,17.5],[73801,15.2],[73831,12.9]],[168,184,179,153,146,190,213,185,181,137,147,132]],[403,177.6,3.2,68.8,[[6,211],[5,192],[7,182]],[9,130],2.7,3.7,167.0,188.2,[[73801,21.2],[486,15.1],[145,14.5]],[167,179,177,163,146,192,211,182,170,130,155,132]],[509,176.8,2.16,69.1,[[6,204],[5,191],[2,186]],[9,136],1.6,2.7,167.2,186.3,[[151,18.5],[64601,17.6],[73801,13.0]],[156,179,186,167,146,191,204,182,170,136,147,143]],[399,176.7,3.19,69.2,[[6,212],[5,191],[7,182]],[9,130],2.7,3.7,165.7,187.7,[[151,18.2],[73801,15.7],[648,13.0]],[151,179,175,163,146,191,212,182,172,130,156,132]],[276,178.1,1.45,68.6,[[6,214],[5,191],[7,186]],[9,127],1.4,1.5,166.6,189.7,[[73801,16.5],[145,14.5],[151,13.5]],[148,179,176,165,148,191,214,186,172,127,148,144]],[19,179.1,0.01,69.0,[[6,217],[5,196],[7,185]],[9,127],0.7,-0.7,166.8,191.3,[[64601,14.9],[151,11.0],[73801,9.7]],[148,179,176,167,146,196,217,185,170,127,148,144]],[261,176.1,2.28,68.6,[[6,204],[2,190],[5,190]],[9,127],2.0,2.6,165.1,187.2,[[151,16.6],[73831,13.7],[384,12.1]],[148,179,190,155,146,190,204,181,170,127,147,143]],[270,177.2,2.63,69.1,[[6,214],[5,190],[1,184]],[11,132],2.5,2.7,166.2,188.1,[[73801,19.9],[151,15.7],[145,14.5]],[158,184,178,153,146,190,214,181,175,137,147,132]],[63,177.3,2.32,68.7,[[6,214],[5,191],[7,185]],[9,127],1.2,3.4,165.7,188.8,[[151,23.0],[73801,18.9],[646,13.7]],[154,179,174,166,146,191,214,185,173,127,148,132]],[273,174.2,2.8,68.8,[[6,204],[5,190],[7,181]],[9,130],2.9,2.7,163.0,185.3,[[383,18.6],[648,14.8],[145,14.0]],[148,179,176,153,146,190,204,181,171,130,147,132]],[165,174.5,2.56,68.5,[[6,205],[5,190],[2,186]],[9,126],2.5,2.6,163.5,185.6,[[151,16.3],[73801,13.2],[146,12.7]],[147,179,186,152,146,190,205,181,170,126,147,132]],[174,170.0,1.99,68.5,[[6,195],[1,178],[5,178]],[9,126],2.0,2.0,160.5,179.5,[[151,11.2],[648,10.9],[64601,10.4]],[153,178,174,147,146,178,195,177,172,126,147,132]],[263,176.3,2.09,68.6,[[6,209],[5,191],[7,182]],[9,127],1.4,2.8,165.5,187.1,[[73801,17.3],[151,16.0],[377,13.8]],[156,179,176,172,146,191,209,182,170,127,147,132]],[172,175.0,3.91,68.2,[[6,209],[5,190],[7,181]],[9,129],2.8,5.0,163.3,186.7,[[73801,13.9],[486,11.7],[385,10.8]],[147,178,175,153,146,190,209,181,172,129,147,132]],[191,173.7,1.15,68.4,[[6,201],[5,190],[7,181]],[9,130],1.9,0.4,162.7,184.7,[[648,14.4],[145,14.1],[73801,11.4]],[148,179,176,152,146,190,201,181,170,130,147,132]],[415,173.3,0.89,68.5,[[6,201],[5,190],[7,181]],[9,126],1.2,0.6,162.2,184.4,[[151,14.9],[64601,11.5],[73801,11.5]],[147,179,175,152,146,190,201,181,170,126,147,132]],[665,171.6,1.38,68.4,[[6,193],[5,190],[7,181]],[9,126],1.8,1.0,160.9,182.3,[[145,12.7],[384,9.4],[718,8.9]],[147,178,175,152,146,190,193,181,164,126,147,132]],[664,173.0,1.21,68.4,[[6,201],[5,190],[7,181]],[9,126],1.7,0.8,161.6,184.4,[[145,12.7],[486,12.7],[146,11.0]],[147,179,174,152,146,190,201,181,164,126,147,132]],[401,173.7,2.78,68.6,[[6,201],[5,190],[7,181]],[9,126],2.5,3.0,162.9,184.4,[[73801,18.9],[71502,13.8],[145,12.8]],[156,179,174,152,146,190,201,181,170,126,147,132]],[266,172.6,2.52,68.4,[[6,201],[5,187],[7,181]],[9,127],2.0,3.0,161.4,183.8,[[648,15.7],[151,14.5],[481,13.2]],[147,179,174,152,146,187,201,181,169,127,142,132]],[13,173.5,1.24,68.2,[[6,203],[5,190],[7,181]],[9,126],1.3,1.1,162.3,184.8,[[64601,19.0],[145,16.6],[382,14.8]],[147,178,174,152,146,190,203,181,170,126,147,132]],[349,172.8,2.08,68.2,[[6,201],[5,190],[7,181]],[9,126],1.4,2.8,161.9,183.7,[[151,19.5],[73801,14.1],[72001,12.2]],[147,179,171,153,146,190,201,181,170,126,147,132]],[440,172.8,2.65,68.3,[[6,201],[5,187],[7,180]],[9,126],2.7,2.6,162.1,183.5,[[151,17.4],[481,14.2],[648,12.2]],[147,178,174,152,146,187,201,180,172,126,150,132]]]}/*END*/; if (!RKD) return;
    { const K = ['flooded', 'volcanic', 'crystal', 'dark', 'ancient', 'galleries', 'lush', 'industrial', 'frozen', 'ossuary', 'hideout', 'meteor']; window.__RKF = Object.fromEntries(RKD.d.map(x => [x[0], Object.fromEntries(K.map((k, i) => [k, (x[11] || [])[i] || 0]))])); }  // 지하 팀 짜기에서 후보로 같이 씀
    const q = x => ROOT.querySelector(x), W = [50, 30, 20], TH = ['침수', '화산', '수정', '어둠', '고대', '갱도', '수풀', '공업', '빙결', '유골', '아지트', '운석'];
    const TY = { normal: '노말', fire: '불꽃', water: '물', grass: '풀', electric: '전기', ice: '얼음', fighting: '격투', poison: '독', ground: '땅', flying: '비행', psychic: '에스퍼', bug: '벌레', rock: '바위', ghost: '고스트', dragon: '드래곤', dark: '악', steel: '강철', fairy: '페어리' };
    const mm = [1, 2, 3].map(k => { const v = RKD.d.map(x => x[k]); return [Math.min(...v), Math.max(...v)]; });
    const all = RKD.d.filter(x => G.DEX[x[0]]).map(x => { const s = [1, 2, 3].map((k, i) => (x[k] - mm[i][0]) / (mm[i][1] - mm[i][0]) * 100), d = G.DEX[x[0]]; return { id: x[0], raw: x, s, t: s.reduce((a, v, i) => a + v * W[i] / 100, 0), d, mega: !!d.mega, leg: !!(d.legendary || d.mythical) }; });
    all.sort((a, b) => b.t - a.t).forEach((x, i) => { x.r = i + 1; });
    const GOD = RKD.god || [], best = k => { const x = all.reduce((a, b) => b.raw[k] > a.raw[k] ? b : a); return `${x.d.name} ${k === 2 ? '+' : ''}${x.raw[k].toFixed(1)}`; };
    const EV = A.EVOLUTIONS || {}, fin = x => !(EV[x.id] || []).some(e => G.DEX[e.to]);
    const w = document.createElement('div'); w.id = 'secRK'; w.style.cssText = 'margin-top:12px;padding:8px;background:#fffbeb;border-radius:8px';
    w.innerHTML = `<b>🏆 전 포켓몬 순위</b> <span style="font-size:11px;color:#666">100점 만점 · 지하 50 + 보스 30 + 타워 20</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">
        <select id="rkk"><option value="fin">최종 진화만</option><option value="all">전부 (진화 전 포함)</option><option value="nor">일반만 (전설·메가 빼고)</option><option value="leg">전설·환상만</option><option value="mega">메가만</option><option value="own">내가 가진 애만</option></select>
        <select id="rkt"><option value="">타입 전체</option>${Object.entries(TY).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
        <select id="rks"><option value="t">총점 순</option><option value="0">지하 순</option><option value="1">보스 순</option><option value="2">타워 순</option><option value="3">센 기술 순</option></select>
        <select id="rkm" style="display:none"><option value="">기술 타입 전체</option>${Object.entries(TY).map(([k, v]) => `<option value="${k}">${v} 기술</option>`).join('')}</select>
        <input id="rkq" placeholder="이름 찾기" style="flex:1 1 110px;min-width:0"></div>
      <div id="rkgod" style="border:1px solid #f0d78c;background:#fffaf0;border-radius:12px;padding:9px 11px;font-size:12px;line-height:1.6;margin-bottom:6px"><div style="display:flex;justify-content:space-between;font-size:14px"><b>👑 아르세우스 (18종 완성)</b><b style="color:#b7791f">100점 (순위 밖)</b></div>18종을 같은 색으로 다 모으고 <b>전부 5랭 100레벨</b>일 때야. 싸우는 중에 제일 유리한 타입으로 바뀌고 능력치도 +20%라, 세 항목 모두 1등을 넘어.<br>지하 <b>${GOD[0]}층</b> (1등 ${best(1)}층) · 보스전 팀 피해 <b>+${GOD[1]}%</b> (1등 ${best(2)}%) · 타워 <b>${GOD[2]}층</b> (1등 ${best(3)}층)<br><span style="color:#666">아래 표랑 똑같은 방법으로 쟀어. 아래 표의 아르세우스는 그 타입 한 마리만 있을 때 점수야.</span></div>
      <div id="rkout" class="nospr"></div>
      <div style="font-size:11px;color:#666;margin-top:8px;line-height:1.6">게임 ${RKD.v} 전투 엔진으로 미리 돌린 결과야. 전부 <b>5랭 100레벨, 포록 없음</b>으로 똑같이 맞췄어. 이로치 도감 보너스는 안 넣었어.<br>
        얘 한 마리를 <b>팀에 끼웠을 때</b>로 쟀어. 동료는 전설·메가를 뺀 상위권 20마리에서 돌아가며 바꿔서, 특정 동료 덕을 보거나 손해 보지 않게 했어.<br>
        <b>지하</b>: 동료 2마리와 1층부터. 12개 테마 평균 반 + 제일 잘 가는 4개 테마 평균 반 · <b>보스</b>: 그 보스에 잘 맞는 동료 5마리에 얘를 더했을 때 팀 피해가 늘어난 양, 엘리트 V ${RKD.nb}종 평균 반 + 제일 잘 잡는 1/3 평균 반 (수면·빙결·마비·화상·독으로 도운 몫도 들어감) · <b>타워</b>: 동료 5마리와 오른 평균 층<br>
        <b>센 기술</b>: 5랭 100레벨이 방어·특방 종족값 100인 100레벨 0랭 상대를 상성 1배로 한 번 때린 데미지(급소·난수 빼고). 결정력은 상대 방어를 아예 안 본 공격×위력×자속이야. 순서는 명중률까지 친 값<br>
        항목마다 1등이 100점, 꼴등이 0점이야. 순위는 여러 곳에 두루 쓰기 좋은 순서라서, 특정 테마나 보스 하나에는 순위가 낮은 애가 더 좋을 수 있어. 점수 차이가 2~3점 안쪽이면 비슷하다고 보면 돼.</div>`;
    const st0 = document.createElement('style');
    st0.textContent = `#secRK .rkb{margin:10px 0 4px;font-weight:800;font-size:14px;display:flex;justify-content:space-between;align-items:baseline;cursor:pointer}#secRK .rkb small{font-weight:400;color:#666}
      #secRK .rkr{display:grid;grid-template-columns:34px 40px minmax(0,1fr) 46px;gap:6px;align-items:center;padding:4px 6px;border-top:1px solid #eef0f8;cursor:pointer;font-size:13px}#secRK .rkr:hover{background:#f6f7fd}
      #secRK .rkr img{width:40px;height:33px;object-fit:contain;image-rendering:pixelated}#secRK .rkn{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#secRK .rkr .sub{font-size:11px;color:#666;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      #secRK .rkp{text-align:right;font-weight:800;font-size:15px}#secRK .rki{color:#666;text-align:center;font-size:12px}#secRK .own{color:#15803d;font-weight:700}
      #secRK .rkd{background:#f6f7fd;border-radius:10px;padding:8px 10px;font-size:12px;line-height:1.7;margin:0 0 6px}#secRK .rkd .bar{height:7px;border-radius:9px;background:#e1e5f5;overflow:hidden}#secRK .rkd .bar i{display:block;height:100%}`;
    w.appendChild(st0); host.appendChild(w);
    const CL = ['#b7791f', '#c2410c', '#be185d', '#6d28d9', '#1d4ed8', '#0f766e', '#4d7c0f', '#57534e', '#78716c', '#78716c'];
    // 센 기술 순: 조건 없는 1등 기술 한 줄 + 조건이 맞을 때 그보다 센 기술은 따로 한 줄씩 (포켓몬이 겹쳐도 됨). 체력이 바닥일 때만 센 기술(기사회생·바둥바둥)은 뺌
    // mt를 주면 그 타입 기술만 놓고 포켓몬마다 제일 센 걸 고름
    const hitC = {};
    const hitsOf = mt => { if (hitC[mt]) return hitC[mt]; const H = []; for (const x of all) { const M = (x.mvA = x.mvA || mvs(x.id)).filter(y => !mt || y.t === mt); if (!M.length) continue; const m = M.find(y => { const u = mvUp(y.k); return !(u && u[0] === 1); }); if (m) H.push({ ...x, hm: m, h: m.dmg }); for (const c of condMv(M, m || { dmg: 0, acc: 0 }, true)) if (!c.low) H.push({ ...x, hm: c, h: c.dmg }); } const mx = Math.max(1, ...H.map(x => x.h)); for (const x of H) x.s = [...x.s.slice(0, 3), x.h / mx * 100]; return hitC[mt] = H; };
    const open = {}, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const owned = () => { const m = new Map(); for (const x of own) { const o = JSON.parse(BASE.get(x.uid) || JSON.stringify(x)), p = m.get(o.id); if (!p || (o.rank || 0) > (p.rank || 0) || ((o.rank || 0) === (p.rank || 0) && o.shiny && !p.shiny)) m.set(o.id, o); } return m; };
    const draw = () => {
      const k = q('#rkk').value, ty = q('#rkt').value, so = q('#rks').value, s = q('#rkq').value.trim(), ow = owned(), val = x => so === 't' ? x.t : x.s[+so], mt = so === '3' ? q('#rkm').value : ''; q('#rkm').style.display = so === '3' ? '' : 'none';
      // 순위는 이름·타입으로 거르기 전 목록 기준으로 매김: 걸러도 원래 등수 그대로
      const kf = x => (k === 'all' || (k === 'fin' && fin(x)) || (k === 'nor' && !x.mega && !x.leg && fin(x)) || (k === 'leg' && x.leg && !x.mega) || (k === 'mega' && x.mega) || (k === 'own' && ow.has(x.id)));
      const L0 = (so === '3' ? hitsOf(mt) : all).filter(kf).sort((a, b) => val(b) - val(a)); L0.forEach((x, i) => { x.i = x.mi = i + 1; });
      // 기술 타입을 골랐을 땐 모든 타입 기술 순위에서 몇 등 데미지인지도 같이
      const GA = mt ? hitsOf('').filter(kf).map(x => x.h).sort((a, b) => b - a) : null, N0 = GA ? GA.length : L0.length; if (GA) for (const x of L0) { let lo = 0, hi = GA.length; while (lo < hi) { const c = (lo + hi) >> 1; GA[c] > x.h ? lo = c + 1 : hi = c; } x.i = lo + 1; }
      const LT = ty ? L0.filter(x => x.d.types.includes(ty)) : L0; LT.forEach((x, i) => { x.ti = i + 1; });  // 타입 안에서의 등수
      const L = s ? LT.filter(x => x.d.name.includes(s)) : LT, rkAll = s || ty || mt;
      const by = new Map(); L.forEach(x => { const b = Math.min(9, Math.floor(val(x) / 10)); if (!by.has(b)) by.set(b, []); by.get(b).push(x); });
      const row = x => { const o = ow.get(x.id); return `<div class="rkr" data-i="${x.id}"><span class="rki">${rkAll ? `<b style="color:#333;font-size:13px">${x.i}</b><br><span style="font-size:10px">/${N0}</span>` : x.i}</span><img loading="lazy" alt="" src="https://pokecatch-online.app/assets/pokemon/${x.id}.png${A.ICON_REV || ''}" onerror="this.style.visibility='hidden'"><div style="min-width:0"><div class="rkn">${esc(x.d.name)}${o ? ` <span class="own" style="font-size:11px">✔${o.shiny ? '★' : ''}${o.rank ? o.rank + '랭' : ''}</span>` : ''}</div><div class="sub">${ty ? `<b style="color:#333">${TY[ty]} ${x.ti}위</b> · ` : ''}${mt ? `<b style="color:#333">${ty ? TY[mt] + ' 기술' : TY[mt]} ${x.mi}위</b> · ` : ''}${so === '3' && x.hm ? `${esc(x.hm.n)} ${mt ? '' : `(${TY[x.hm.t] || ''}) 데미지 `}<b>${x.h.toLocaleString()}</b>${x.hm.why ? `<br><span style="color:#c2410c">⚠ ${x.hm.why}</span>` : ''}` : `지하 ${Math.round(x.s[0])} · 보스 ${Math.round(x.s[1])} · 타워 ${Math.round(x.s[2])}`}</div></div><span class="rkp">${val(x).toFixed(1)}</span></div>`; };
      let n = 0, h = `<div style="font-size:12px;color:#666;margin:6px 2px 0">${s ? `${L.length}${so === '3' ? '개' : '마리'} 찾음 · ` : ty ? `${TY[ty]} 타입 ${so === '3' ? '포켓몬 기술 ' + LT.length + '개' : LT.length + '마리'} · ` : ''}${rkAll ? `${mt ? `${s || ty ? '' : TY[mt] + ' 기술 ' + L0.length + '개 · '}큰 숫자는 모든 타입 기술 ${N0}개 중 등수` : `등수는 ${N0}${so === '3' ? '개 기술' : '마리'} 중에서`}` : so === '3' ? `${mt ? TY[mt] + ' ' : ''}기술 ${L0.length}개 (조건부 기술은 따로 한 줄 · 기사회생·바둥바둥은 뺌)` : `전체 ${L0.length}마리`}</div>`;
      for (const [b, a] of by) { const key = so + b, o = key in open ? open[key] : s || n < 40; n += a.length; h += `<div class="rkb" data-b="${key}" data-o="${o ? 1 : 0}" style="color:${CL[9 - b]}"><span>${b === 9 ? '90~100점' : b ? b * 10 + '점대' : '10점 아래'}</span><small>${a.length}${so === '3' ? '개' : '마리'} ${o ? '▲' : '▼'}</small></div>${o ? a.map(row).join('') : ''}`; }
      q('#rkgod').style.display = (k === 'fin' || k === 'all' || k === 'leg') && !ty && (!s || '아르세우스'.includes(s)) ? '' : 'none';
      q('#rkout').innerHTML = L.length ? h : '<div style="padding:12px;color:#666">조건에 맞는 포켓몬이 없어</div>';
    };
    // 💥 제일 센 기술: 게임 데미지 공식 그대로. 결정력 = 공격(특공) × 위력 × 자속 1.5 (상대 방어를 아예 안 본 값), 데미지 = 방어·특방 종족값 100인 100레벨 0랭 상대에게 상성 1배로 한 번
    const ref = (() => { try { return G.statsOf({ uid: 'rkref', id: 151, level: 100, xp: 0, shiny: false, rank: 0, caughtAt: 1 }); } catch (e) { return null; } })();
    const mvs = id => { try { const m = { uid: 'rkmv', id, level: 100, xp: 0, shiny: false, rank: 5, caughtAt: 1 }, st1 = G.statsOf(m), ty = G.DEX[id].types; return G.attacksOf(m).map(a => { const sb = ty.includes(a.type) ? 1.5 : 1, at = a.phys ? st1.atk : st1.spa, df = a.phys ? ref.def : ref.spd; return { k: a.key, nt: mvNote(a.key), n: (A.MOVES[a.key] || {}).name || a.key, t: a.type, phys: a.phys, pow: a.pow, acc: a.acc, sb, raw: at * a.pow * sb, dmg: Math.floor((42 * a.pow * at / df / 50 + 2) * sb) }; }).sort((a, b) => b.dmg * b.acc - a.dmg * a.acc || b.dmg - a.dmg); } catch (e) { return []; } };
    // 체력·상태에 따라 위력이 달라지는 기술 안내
    const mvNote = k => { const C = A.CONFIG || {}, h = (C.POWER_HP || {})[k], c = (C.POWER_IF || {})[k]; return h ? (h.user ? '내 체력 가득일 때' : h.foe ? '상대 체력 가득일 때' : '내 체력이 낮을수록 세짐') : c ? (c.half ? '상대 체력이 절반 이하면 2배' : c.self ? '내가 상태이상이면 더 셈' : '상대가 상태이상이면 2배') : (C.MULTI_HIT || {})[k] === '2-5' ? '2~5번 때리는 평균' : ''; };
    // 조건이 맞으면(상대 독·상태이상, 내 체력 바닥 등) 1등 기술보다 세지는 기술: 게임 배율 그대로
    const mvUp = k => { const C = A.CONFIG || {}, h = (C.POWER_HP || {})[k], c = (C.POWER_IF || {})[k], ST = { burn: '화상', poison: '독', paralysis: '마비', sleep: '잠듦', freeze: '얼음' }, nm2 = a => a.length > 4 ? '상태이상' : a.map(x => ST[x] || x).join('·'); if (c) return [2, c.half ? '상대 체력이 절반 이하일 때' : c.self ? `내가 ${nm2(c.self)}일 때` : `상대가 ${nm2(c.foe)}일 때`]; if (h && h.low) return [h.low[0][1] / G.movePower(k), `내 체력 ${Math.floor((h.low[0][0] + 1) / 48 * 100)}% 이하일 때`, 1]; if (h) return [1, h.user ? '내 체력 가득일 때' : '상대 체력 가득일 때']; return null; };
    // 조건이 맞을 때 top보다 센 기술들 (fl: 체력 가득 조건도 넣을지)
    const condMv = (L, top, fl) => L.map(m => { const u = mvUp(m.k); return u && (fl || u[0] > 1) && { ...m, pow: m.pow * u[0], raw: m.raw * u[0], dmg: Math.floor((m.dmg / m.sb - 2) * u[0] * m.sb + 2 * m.sb), why: u[1], low: u[2] }; }).filter(m => m && m.dmg * m.acc > top.dmg * top.acc).sort((a, b) => b.dmg * b.acc - a.dmg * a.acc);
    const condHtml = all3 => { const top = all3[0]; if (!top) return ''; const U = condMv(all3, top).slice(0, 2); return U.length ? `<div style="margin-top:5px;padding-top:4px;border-top:1px dashed #e1e5f5"><b style="color:#c2410c">조건 맞으면 더 센 기술</b>${U.map(m => `<div style="display:flex;justify-content:space-between;gap:8px"><span><b>${esc(m.n)}</b> <span style="color:#666">${TY[m.t] || m.t} · 위력 ${Math.round(m.pow)}${m.sb > 1 ? ' · 자속' : ''}${m.acc < 99.5 ? ` · 명중 ${Math.round(m.acc)}%` : ''}</span><br><span style="color:#c2410c;font-size:11px">⚠ ${m.why}</span></span><span style="white-space:nowrap"><b>${m.dmg.toLocaleString()}</b> <span style="color:#666">(결정력 ${(m.raw / 1e4).toFixed(1)}만)</span></span></div>`).join('')}</div>` : ''; };
    const mvHtml = id => { const LA = mvs(id), L = LA.slice(0, 3); return L.length ? `<div style="margin-top:6px;border-top:1px solid #e1e5f5;padding-top:5px"><b>💥 센 기술</b>${L.map((m, i) => `<div style="display:flex;justify-content:space-between;gap:8px"><span>${i + 1}. <b>${esc(m.n)}</b> <span style="color:#666">${TY[m.t] || m.t} · ${m.phys ? '물리' : '특수'} · 위력 ${Math.round(m.pow)}${m.sb > 1 ? ' · 자속' : ''}${m.acc < 99.5 ? ` · 명중 ${Math.round(m.acc)}%` : ''}</span>${m.nt ? `<br><span style="color:#c2410c;font-size:11px">⚠ ${m.nt}</span>` : ''}</span><span style="white-space:nowrap"><b>${m.dmg.toLocaleString()}</b> <span style="color:#666">(결정력 ${(m.raw / 1e4).toFixed(1)}만)</span></span></div>`).join('')}${condHtml(LA)}</div>` : ''; };
    const detail = x => { const r = x.raw, b = (n, v, t, c) => `<div style="display:flex;justify-content:space-between"><span>${n} <b>${v.toFixed(1)}점</b></span><span>${t}</span></div><div class="bar"><i style="width:${v}%;background:${c}"></i></div>`; return `<div class="rkd"><b>${esc(x.d.name)}</b> · ${x.d.types.map(t => TY[t] || t).join('·')} · 전체 ${all.length}마리 중 ${x.r}위 (${x.t.toFixed(1)}점)${b('⛏ 지하', x.s[0], `전체 ${r[8]}층 · 잘 가는 곳 ${r[9]}층`, '#8a6d3b')}${b('⚔ 보스', x.s[1], `팀 피해 +${r[6].toFixed(1)}% · 잘 잡는 곳 +${r[7].toFixed(1)}%`, '#5566f5')}${b('🗼 타워', x.s[2], `평균 ${r[3]}층`, '#7048e8')}<div>잘 가는 테마: ${r[4].map(([i, f]) => `<b>${TH[i]}</b> ${f}층`).join(' · ')}<br>약한 테마: ${TH[r[5][0]]} ${r[5][1]}층<br>잘 잡는 보스: ${r[10].map(([i, v]) => `<b>${esc((G.DEX[i] || {}).name || i)}</b> +${Math.round(v)}%`).join(' · ')}</div>${mvHtml(x.id)}</div>`; };
    w.addEventListener('click', e => {
      const b = e.target.closest('.rkb'); if (b) { open[b.dataset.b] = b.dataset.o !== '1'; draw(); return; }
      const r = e.target.closest('.rkr'); if (!r) return; const n = r.nextElementSibling; if (n && n.classList.contains('rkd')) { n.remove(); return; }
      const x = all.find(y => y.id === +r.dataset.i); if (x) r.insertAdjacentHTML('afterend', detail(x));
    });
    ['#rkk', '#rkt', '#rks', '#rkm'].forEach(s => { q(s).onchange = draw; }); q('#rkq').oninput = draw;
    try { draw(); } catch (e) { q('#rkout').textContent = '❌ ' + String(e).slice(0, 80); }
  })();

  // ===== 탭 UI =====
  (() => {
    const host = ROOT === document ? document.getElementById('stepSim') : ROOT;
    if (!host || host.querySelector('.pctabs')) return;
    const secs = [['secDY', '📅 오늘'], ['secEL', '⚔ 엘리트·리그'], ['secUG', '⛏ 지하'], ['secCD', '🍬 사탕공장'], ['secBL', '🎯 포록보스'], ['secSL', '🎰 슬롯'], ['secTW', '🗼 타워'], ['secCY', '🏇 쩔러'], ['secHP', '🏡 도우미'], ['secSQ', '🎲 순번'], ['secMK', '🔁 교환'], ['secPR', '🍡 포록'], ['secCR', '📜 포획'], ['secRK', '🏆 순위']].filter(([id]) => id === 'secEL' || host.querySelector('#' + id));
    const keep = new Set(ROOT === document ? [] : [...host.children].slice(0, 3));
    const el = document.createElement('div'); el.id = 'secEL';
    [...host.children].filter(c => !keep.has(c) && !/^sec(UG|CD|BL|GD|RT|SL|TW|LV|DY|SQ|MK|PR|CR|CY|HP|RK)$/.test(c.id)).forEach(c => el.appendChild(c));
    // 지금 계산에 쓰는 게임 버전 표시
    { let v = ''; try { v = (/v\d+\.\d+\.\d+/.exec((A.CHANGELOG && A.CHANGELOG[0] && A.CHANGELOG[0].title) || '') || [])[0] || ''; } catch (e) {}
      if (v) { const n = document.createElement('div'); n.id = 'pcver'; n.style.cssText = 'font-size:12px;color:#4b5563;margin-bottom:4px'; n.textContent = `🎮 게임 ${v} 수치로 계산 중 · 게임이 업데이트되면 시뮬을 새로 켜 줘`; el.prepend(n); } }
    // 메뉴 아이콘(직접 그린 선 그림)과 색
    const TI = {
      secRK: ['#b7791f', '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.5 5M17 6h3c0 3-1 5-3.5 5M12 14v4M8 20h8"/>'],
      secDY: ['#f08c00', '<path d="M4 6h16v14H4zM4 10.5h16M8 3v4M16 3v4M9 15l2 2 4-4"/>'], secEL: ['#5566f5', '<path d="M4 4l12 12M20 4L8 16M6 13l5 5M18 13l-5 5M4 20l3-3M20 20l-3-3"/>'],
      secUG: ['#8a6d3b', '<path d="M4 9.5C9 3.5 15 3.5 20 9.5M12 5v16"/>'], secCD: ['#ec4899', '<circle cx="12" cy="12" r="4.5"/><path d="M8.5 9L4 6v5l3.5 1M15.5 15l4.5 3v-5l-3.5-1"/>'],
      secBL: ['#e03131', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'], 
      secSL: ['#c99700', '<path d="M3 5h15v14H3zM8 5v14M13 5v14M18 12h3V7"/>'],
      secCY: ['#d6336c', '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'],
      secHP: ['#2b8a3e', '<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>'],
      secTW: ['#7048e8', '<path d="M7 21V9l5-5 5 5v12M7 13h10M10 21v-4h4v4"/>'], 
      secSQ: ['#9c36b5', '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01"/>'], secMK: ['#1c7ed6', '<path d="M4 8h15l-3.5-3.5M20 16H5l3.5 3.5"/>'],
      secPR: ['#e8590c', '<circle cx="12" cy="6" r="3"/><circle cx="12" cy="13" r="3"/><path d="M12 16v5"/>'], secCR: ['#495057', '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'],
    };
    const bar = document.createElement('div'); bar.className = 'pctabs';
    if (window.__pc100 === undefined) window.__pc100 = true;  // 기본: 항상 Lv100으로 계산
    bar.innerHTML = secs.map(([id, t]) => `<button data-s="${id}" style="--tc:${TI[id][0]}"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${TI[id][1]}</svg></span>${t.replace(/^\S+ /, '')}</button>`).join('') + `<div class="pctools"><button id="pcstop" title="계산 중지">⏹ 중지</button><button id="pcreset" title="입력한 팀·결과·뺀 포켓몬·기술 잠금을 전부 비우기">🧹 초기화</button><button id="pc100" title="사탕공장·포켓블록 보스·지하탐사 계산(시뮬·추천·뭘 더 키우면)에서 Lv100 미만 포켓몬을 Lv100으로 치고 계산. 엘리트·리그는 아래 \'레벨100\' 체크로 따로 정해">📈 Lv100 가정: 켬 (사탕공장·블록보스·지하)</button></div>`;
    const first = host.querySelector('#secUG,#secCD,#secBL,#secSL,#secTW,#secCY,#secHP,#secDY,#secSQ,#secMK,#secPR,#secCR,#secRK');
    host.insertBefore(bar, first); host.insertBefore(el, first);
    const style = document.createElement('style');
    style.textContent = String.raw`
      .pcui{--ink:#1c2140;--sub:#6a7090;--ln:#e4e7f4;--bg:#f6f7fd;--acc:#5566f5;color:var(--ink);font-family:"Pretendard","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif}
      #pcsim.pcui{border:0!important;border-radius:20px!important;padding:14px!important;background:var(--bg)!important;box-shadow:0 12px 40px #1c214040!important}
      #stepSim.pcui{background:transparent;border:0;padding:0}
      .pcui .pctabs{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;background:#fff;border:1px solid var(--ln);border-radius:18px;padding:10px;margin:8px 0 12px;position:static}
      .pcui .pctabs button[data-s]{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0;min-height:0;padding:7px 2px 6px;border:0;background:transparent;border-radius:14px;font-size:12px;font-weight:700;color:#4a5070;cursor:pointer;white-space:nowrap;transition:background .15s}
      .pcui .pctabs .ic{width:38px;height:38px;border-radius:13px;display:grid;place-items:center;background:color-mix(in srgb,var(--tc) 14%,#fff);color:var(--tc);transition:transform .15s,background .15s}
      .pcui .pctabs .ic svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
      .pcui .pctabs button[data-s]:hover{background:var(--bg)}
      .pcui .pctabs button[data-s].on{background:color-mix(in srgb,var(--tc) 13%,#fff);color:color-mix(in srgb,var(--tc) 75%,#000)}
      .pcui .pctabs button[data-s].on .ic{background:var(--tc);color:#fff;transform:translateY(-1px)}
      .pcui .pctools{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap;border-top:1px solid var(--ln);padding-top:9px;margin-top:2px}
      .pcui .pctools button{flex:1 1 auto;border-radius:99px!important;min-height:32px;font-size:12px;font-weight:700;padding:4px 12px}
      .pcui .pctools #pcstop{background:#fff1f1!important;color:#d92d2d!important;border-color:#f7c9c9!important}
      .pcui .pctools #pc100{flex:3 1 200px;background:#eafaf1;border-color:#bfe9d0;color:#137a48}
      .pcui>[id^=sec]{background:#fff!important;border:1px solid var(--ln)!important;border-top:5px solid var(--tc,#5566f5)!important;border-radius:18px!important;padding:14px!important;margin-top:0!important}
      .pcui button{font-family:inherit;border-radius:11px;border:1px solid #d5daee;background:#fff;color:var(--ink);padding:6px 12px;cursor:pointer;min-height:36px;font-size:13px;font-weight:600;transition:background .12s,transform .08s}
      .pcui button:hover{background:#f1f3ff}.pcui button:active{transform:translateY(1px)}
      .pcui button:disabled{opacity:.5;cursor:default}
      .pcui button:focus-visible,.pcui select:focus-visible,.pcui input:focus-visible{outline:3px solid #5566f555;outline-offset:1px}
      .pcui select,.pcui input:not([type=checkbox]){font-family:inherit;border:1px solid #d5daee;border-radius:11px;padding:5px 9px;min-height:36px;font-size:13px;background-color:#fff;color:var(--ink);max-width:100%}
      .pcui select{appearance:none;-webkit-appearance:none;padding-right:26px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%236a7090' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 9px center;text-overflow:ellipsis}
      .pcui input[type=checkbox]{width:17px;height:17px;min-height:0;margin:0 4px 0 0;accent-color:var(--acc);vertical-align:-3px;flex:none}
      .pcui #pcrun,.pcui #run,.pcui #pcrec,.pcui #ugrec,.pcui #cdrec,.pcui #blrec,.pcui #ug4run,.pcui #slrun,.pcui #cyrun,.pcui #crfr{background:var(--tc,#5566f5)!important;color:#fff!important;border:0!important;font-weight:800;padding:7px 18px;box-shadow:0 3px 0 color-mix(in srgb,var(--tc,#5566f5) 70%,#000)}
      .pcui #pcrun:active,.pcui #run:active,.pcui #pcrec:active,.pcui #ug4run:active,.pcui #slrun:active{transform:translateY(3px);box-shadow:none}
      .pcui .pcslots{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:8px;margin:8px 0;counter-reset:s}
      .pcui .pcslots>:not(.pcslot){grid-column:1/-1}
      .pcui .pcslot{counter-increment:s;position:relative;display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto auto;gap:6px;align-items:center;margin:0!important;background:var(--bg);border:1px solid var(--ln);border-radius:14px;padding:9px}
      .pcui .pcslot .pcm{grid-column:1/-1;width:100%;font-weight:700;padding-left:34px!important}
      .pcui .pcslot::before{content:counter(s);position:absolute;left:16px;top:16px;width:20px;height:20px;border-radius:50%;background:var(--acc);color:#fff;font:700 11px/20px sans-serif;text-align:center;z-index:1}
      .pcui .pcslot select{width:100%;font-size:12px!important}
      .pcui .pcslot label{display:inline-flex;align-items:center;white-space:nowrap;font-size:12px}
      .pcui .pcslot button{padding:4px 9px;font-size:12px}
      .pcui #pcver{display:inline-block;background:var(--bg);border-radius:99px;padding:3px 11px;color:var(--sub)!important;margin-bottom:8px!important}
      .pcui #pcsync{background:#fff!important;border:1px solid var(--ln);border-radius:14px!important;padding:8px 10px!important}
      .pcui input[list]::-webkit-calendar-picker-indicator{display:none!important}
      .pcui input[list]{padding-right:28px!important;text-overflow:ellipsis;background-repeat:no-repeat,no-repeat!important;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%236a7090' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E"),var(--sp,none)!important;background-position:right 10px center,4px center!important;background-size:12px 8px,41px 34px!important;image-rendering:pixelated;cursor:pointer}
      .pcui input[list].has{padding-left:48px!important;font-weight:700}
      .pcui .pcslot input[list]{background-position:right 10px center,28px center!important}.pcui .pcslot input[list].has{padding-left:72px!important}
      .pcui .pccb{position:fixed;z-index:2147483647;overflow-y:auto;overscroll-behavior:contain;background:#fff;border:1px solid #d5daee;border-radius:14px;box-shadow:0 10px 30px #1c214038;padding:5px;box-sizing:border-box}
      .pcui .pccb .o{display:flex;align-items:center;gap:6px;padding:2px 8px 2px 4px;border-radius:10px;cursor:pointer;min-height:38px;font-size:14px}
      .pcui .pccb .o:hover,.pcui .pccb .o.at{background:#eef0ff}.pcui .pccb .o.sel{background:#e3e7ff}
      .pcui .pccb .o img,.pcui .pccb .o .ph{width:44px;height:36px;flex:none;image-rendering:pixelated;object-fit:contain}
      .pcui .pccb .o b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}.pcui .pccb .o em{color:#e0a100;font-style:normal;margin-left:1px}
      .pcui .pccb .t{font-style:normal;font-size:11px;font-weight:700;color:#6a7090;background:#f0f2fa;border-radius:99px;padding:2px 7px;white-space:nowrap}.pcui .pccb .t.r{background:#5566f5;color:#fff}.pcui .pccb .t.g{background:#fbe6ff;color:#a21caf}
      .pcui .pccb .clr{color:#d92d2d;font-size:12px;font-weight:700;padding-left:14px;min-height:32px}.pcui .pccb .no{padding:12px;color:#6a7090;font-size:13px}
      .pcui .pcnm{white-space:nowrap}.pcui .pcnm img{width:30px;height:25px;image-rendering:pixelated;vertical-align:-7px;margin:-4px 1px -2px 0;object-fit:contain}
      .pcui table{border-radius:10px;overflow:hidden}.pcui summary{cursor:pointer;font-weight:600}
      .pcui h2{font-size:16px;margin:0 0 8px}
      @media(max-width:560px){.pcui .pctabs{grid-template-columns:repeat(4,1fr);gap:3px;padding:8px 6px}.pcui .pctabs button[data-s]{font-size:11px;letter-spacing:-.4px}.pcui .pctabs .ic{width:36px;height:36px}}
    `;
    host.appendChild(style); host.classList.add('pcui');
    secs.forEach(([id]) => { const n = host.querySelector('#' + id); if (n) n.style.setProperty('--tc', TI[id][0]); });
    { const rows = [...host.querySelectorAll('.pcm')].map(x => x.parentElement); if (rows.length && !host.querySelector('.pcslots')) { const g = document.createElement('div'); g.className = 'pcslots'; rows[0].before(g); rows.forEach(x => { x.classList.add('pcslot'); g.appendChild(x); }); } }
    const show = id => {
      secs.forEach(([s]) => { const n = host.querySelector('#' + s); if (n) n.style.display = s === id ? '' : 'none'; });
      bar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.s === id));
    };
    let resetArm = 0;
    const confirmReset = () => { const b = host.querySelector('#pcreset'); if (Date.now() - resetArm < 3000) { resetArm = 0; b.textContent = '🧹 초기화'; return true; } resetArm = Date.now(); b.textContent = '한 번 더 누르면 초기화'; setTimeout(() => { if (resetArm && Date.now() - resetArm >= 3000) b.textContent = '🧹 초기화'; }, 3100); return false; };
    const doReset = () => {
      window.__pcStop = true;
      host.querySelectorAll('.pcm,.ugm,.cdm,.blm,.lvm').forEach(x => { x.value = ''; });
      host.querySelectorAll('.pcr,.pct').forEach(x => { x.value = ''; });
      host.querySelectorAll('.pcpin,.ugpin').forEach(x => { x.checked = false; });
      ['#pcres', '#results', '#pcrecout', '#pcinv', '#pcbanrec', '#ugout', '#ug4out', '#cdout', '#blout', '#cdinvout', '#blinvout', '#twout', '#cyout', '#slout'].forEach(sel => { const e2 = host.querySelector(sel); if (e2) e2.innerHTML = ''; });
      ['#pcprog', '#prog', '#pcrecmsg', '#ugmsg', '#ug4msg', '#cdmsg', '#blmsg', '#twmsg'].forEach(sel => { const e2 = host.querySelector(sel); if (e2) e2.textContent = ''; });
      if (window.__pcExcl) window.__pcExcl.clear();
      window.__pcBan = {}; host.querySelectorAll('.pcmv').forEach(b => { b.textContent = '기술'; });
      setTimeout(() => { window.__pcStop = false; }, 300);  // 지하에 쓴(짠) 포켓몬 목록은 초기화해도 유지
    };
    bar.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.id === 'pcreset') { if (confirmReset()) doReset(); return; }
      if (b.id === 'pc100') { window.__pc100 = !window.__pc100; b.textContent = '📈 Lv100 가정: ' + (window.__pc100 ? '켬 (사탕공장·블록보스·지하)' : '끔'); b.style.cssText = window.__pc100 ? '' : 'background:#f1f3f5;border-color:#d5daee;color:#6a7090'; return; }
      if (b.id === 'pcstop') { window.__pcStop = true; b.textContent = '⏹ 중지 중…'; setTimeout(() => { b.textContent = '⏹ 중지'; }, 1500); return; }
      if (b.dataset.s) { show(b.dataset.s); if (b.dataset.s === 'secMK' && window.__mkRefresh) window.__mkRefresh(); }
    };
    show(host.querySelector('#secDY') ? 'secDY' : 'secEL');
  })();
  // ===== 포켓몬 고르기 목록 + 이름 옆 도트 (그림은 게임 서버에서 그때그때 불러옴) =====
  (() => {
    const host = ROOT.querySelector('.pcui') || ROOT.body || ROOT;
    const SP = (id, sh) => `https://pokecatch-online.app/assets/pokemon/${sh ? 'shiny/' : ''}${id}.png${A.ICON_REV || ''}`;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
    const cho = s => [...s].map(c => { const k = c.charCodeAt(0) - 44032; return k >= 0 && k < 11172 ? CHO[Math.floor(k / 588)] : c; }).join('');
    const hit = (name, t) => !t || name.includes(t) || (/^[ㄱ-ㅎ]+$/.test(t) && cho(name).includes(t));
    const nameId = new Map(); for (const [id, d] of Object.entries(G.DEX)) if (d && d.name && (!nameId.has(d.name) || +id < nameId.get(d.name))) nameId.set(d.name, +id);
    const base = m => { try { return JSON.parse(BASE.get(m.uid) || JSON.stringify(m)); } catch (e) { return m; } };
    // 종 이름만 고르는 칸(빌린 포켓몬 추가)은 원래 목록을 옮겨 담고, 브라우저 기본 목록은 끔
    const NAMES = new Map();
    const itemsOf = inp => {
      const id = inp.getAttribute('list');
      if (id === 'pggdl') { const dl = host.querySelector('#pggdl') || document.getElementById('pggdl'); if (dl && dl.options.length) { NAMES.set(id, [...dl.options].map(o => o.value)); dl.innerHTML = ''; } return (NAMES.get(id) || []).map(n => ({ v: n, name: n, id: nameId.get(n), sh: 0, tags: '' })); }
      return [...GUESTS, ...sorted].map(m => { const o = base(m);
        return { v: label(m), name: nm(o.id), id: o.id, sh: !!o.shiny,
          tags: (isGuest(m) ? '<i class="t g">빌림</i>' : inBox(m) ? '' : '<i class="t">박스 밖</i>') + (o.taste ? '<i class="t">블록</i>' : '') + (o.level < 100 ? `<i class="t">Lv.${o.level}</i>` : '') + (o.rank ? `<i class="t r">${o.rank}랭</i>` : '') }; });
    };
    const pop = document.createElement('div'); pop.className = 'pccb'; pop.style.display = 'none'; host.appendChild(pop);
    let cur = null, rows = [], shown = 0, at = -1, typed = false, mute = false;
    const place = () => { if (!cur) return; const r = cur.getBoundingClientRect(), vh = (window.visualViewport ? visualViewport.height + visualViewport.offsetTop : innerHeight), dn = vh - r.bottom - 10, up = r.top - 10, d = dn >= 200 || dn >= up;
      if (r.bottom < 0 || r.top > vh) return close();
      const wd = Math.max(r.width, 230); pop.style.width = wd + 'px'; pop.style.left = Math.max(6, Math.min(r.left, innerWidth - wd - 6)) + 'px'; pop.style.maxHeight = Math.min(340, Math.max(120, d ? dn : up)) + 'px';
      if (d) { pop.style.top = r.bottom + 4 + 'px'; pop.style.bottom = 'auto'; } else { pop.style.top = 'auto'; pop.style.bottom = innerHeight - r.top + 4 + 'px'; } };
    const more = () => { const h = rows.slice(shown, shown + 60).map((x, i) => `<div class="o${x.v === cur.value ? ' sel' : ''}" data-i="${shown + i}">${x.id ? `<img loading="lazy" alt="" src="${SP(x.id, x.sh)}">` : '<span class="ph"></span>'}<b>${esc(x.name)}${x.sh ? '<em>★</em>' : ''}</b>${x.tags}</div>`).join(''); shown += 60; pop.insertAdjacentHTML('beforeend', h); };
    const draw = () => { const t = typed ? cur.value.replace(/★/g, '').trim() : ''; const all = itemsOf(cur); rows = all.filter(x => hit(x.name, t) || x.v.includes(t));
      if (t) rows.sort((a, b) => (b.name === t) - (a.name === t) || b.name.startsWith(t) - a.name.startsWith(t));
      shown = 0; at = -1; pop.innerHTML = cur.value ? '<div class="o clr" data-i="x">✕ 이 칸 비우기</div>' : ''; if (!rows.length) pop.innerHTML += '<div class="no">맞는 포켓몬이 없어</div>'; more(); pop.scrollTop = 0; };
    const close = () => { pop.style.display = 'none'; cur = null; };
    const open = inp => { if (cur === inp && pop.style.display !== 'none') return; cur = inp; typed = false; pop.style.display = 'block'; draw(); place(); };
    const set = (inp, v) => { mute = true; inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); mute = false; paint(inp); };
    const choose = i => { const inp = cur; if (!inp) return; set(inp, i === 'x' ? '' : rows[+i].v); close(); inp.blur(); };
    const isCb = e => e && e.matches && e.matches('input[list]');
    host.addEventListener('focusin', e => { if (isCb(e.target)) { e.target.autocomplete = 'off'; e.target.select(); open(e.target); } });
    host.addEventListener('click', e => { if (isCb(e.target)) open(e.target); });
    host.addEventListener('input', e => { if (mute || !isCb(e.target)) return; open(e.target); typed = true; draw(); place(); });
    host.addEventListener('keydown', e => { if (!cur || e.target !== cur || e.isComposing) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'Enter') { if (at >= 0 || (typed && rows.length)) { e.preventDefault(); choose(Math.max(0, at)); } return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; e.preventDefault();
      at = Math.max(0, Math.min(rows.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1))); while (at >= shown) more();
      pop.querySelectorAll('.at').forEach(x => x.classList.remove('at')); const n = pop.querySelector(`[data-i="${at}"]`); if (n) { n.classList.add('at'); n.scrollIntoView({ block: 'nearest' }); } });
    // 이름만 다 치고 다른 데를 눌러도 알아서 맞는 포켓몬으로
    host.addEventListener('focusout', e => { const inp = e.target; if (!isCb(inp)) return; setTimeout(() => { if (cur === inp) close(); const v = inp.value.trim(); if (!v || inp.getAttribute('list') === 'pggdl' || byLabel.has(v)) return;
      const t = v.replace(/★/g, '').trim(), sh = v.includes('★'), c = itemsOf(inp).filter(x => x.name === t && (!sh || x.sh)); const one = c[0] || (() => { const k = itemsOf(inp).filter(x => hit(x.name, t)); return new Set(k.map(x => x.name)).size === 1 ? k[0] : null; })(); if (one) set(inp, one.v); }, 120); });
    pop.addEventListener('mousedown', e => e.preventDefault());
    pop.addEventListener('click', e => { const o = e.target.closest('[data-i]'); if (o) choose(o.dataset.i); });
    pop.addEventListener('scroll', () => { if (pop.scrollTop + pop.clientHeight > pop.scrollHeight - 120 && shown < rows.length) more(); });
    window.addEventListener('scroll', e => { if (cur && e.target !== pop) place(); }, true); window.addEventListener('resize', place); if (window.visualViewport) visualViewport.addEventListener('resize', place);
    // 칸 안에도 고른 포켓몬 도트
    const paint = inp => { const v = inp.value.trim(); if (inp.__cbv === v) return; inp.__cbv = v; const m = byLabel.get(v), o = m && base(m), id = o ? o.id : inp.getAttribute('list') === 'pggdl' ? nameId.get(v) : 0;
      inp.classList.toggle('has', !!id); inp.style.setProperty('--sp', id ? `url("${SP(id, o ? o.shiny : 0)}")` : 'none'); };
    setInterval(() => host.querySelectorAll('input[list]').forEach(paint), 400);
    // 결과·표에 나오는 이름 앞에도 도트
    const names = [...nameId.keys()].filter(n => /^[가-힣]/.test(n)).sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const RE = new RegExp(`(?<![가-힣])(${names.join('|')})(★?)(?![가-힣])`, 'g');
    const SKIP = 'option,select,input,textarea,script,style,.pctabs,.pccb,.pcnm,#pcver,#pcsync,.nospr';
    const deco = root => { const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), L = []; while (tw.nextNode()) { const n = tw.currentNode; if (n.data.length > 1 && /[가-힣]{2}|뮤/.test(n.data) && n.parentElement && !n.parentElement.closest(SKIP) && !/(msg|prog|rm)$/.test(n.parentElement.id)) L.push(n); }
      for (const n of L) { RE.lastIndex = 0; if (!RE.test(n.data)) continue; RE.lastIndex = 0; const f = document.createDocumentFragment(); let p = 0, k; const s = n.data;
        while ((k = RE.exec(s))) { f.append(s.slice(p, k.index)); const w = document.createElement('span'); w.className = 'pcnm'; const im = new Image(); im.loading = 'lazy'; im.alt = ''; im.onerror = () => im.remove(); im.src = SP(nameId.get(k[1]), k[2]); w.append(im, k[0]); f.append(w); p = k.index + k[0].length; }
        f.append(s.slice(p)); n.replaceWith(f); } };
    let q = new Set(), tm = 0; const flush = () => { tm = 0; const a = [...q]; q = new Set(); for (const x of a) if (x.isConnected) try { deco(x); } catch (e) {} };
    const sch = x => { q.add(x); if (!tm) tm = setTimeout(flush, 120); };
    new MutationObserver(ms => { for (const m of ms) for (const x of m.addedNodes) { const el = x.nodeType === 1 ? x : m.target; if (el.nodeType === 1 && !el.closest(SKIP)) sch(el); } }).observe(host, { childList: true, subtree: true });
    host.querySelectorAll('[id^=sec]').forEach(sch);
  })();
  let busy = false;
  $('#pcrun').onclick = async () => {
    if (busy) return;
    const BOSS = parseBoss($('.pcboss').value), tier = +$('.pctier').value, N = +$('.pcn').value, lv = $('.pclv').checked;
    const rows = $$('.pcm').map((inp, i) => ({ si: i, m: byLabel.get(inp.value.trim()), raw: inp.value.trim(), r: $$('.pcr')[i].value, t: $$('.pct')[i].value })).filter(x => x.raw);
    const bad = rows.filter(x => !x.m);
    if (rows.filter(x => x.m && isGuest(x.m)).length > 1) { $('#pcprog').textContent = '❌ 빌린 포켓몬은 팀당 1마리만 돼'; return; }
    if (!rows.length || bad.length) { $('#pcprog').textContent = '❌ 목록에서 골라줘: ' + (bad.map(x => x.raw).join(', ') || '팀이 비었어'); return; }
    busy = true;
    if (!isLeague(BOSS)) { try { history.replaceState(null, '', location.pathname + '?megaraid=' + BOSS); } catch (e) {} }
    const mons = rows.map(x => x.m);
    const added = mons.filter(m => !inBox(m));
    added.forEach(m => S.mons.push(m));  // 키우미집·지하에 있는 포켓몬도 시뮬에선 싸우게
    const snap = mons.map(m => BASE.get(m.uid) || JSON.stringify(m));
    const reset = () => mons.forEach((m, i) => { const o = JSON.parse(snap[i]); for (const k of Object.keys(m)) delete m[k]; Object.assign(m, o); });
    const restore = () => mons.forEach((m, i) => {
      const o = JSON.parse(snap[i]); for (const k of Object.keys(m)) delete m[k]; Object.assign(m, o);
      const x = rows[i];
      if (x.r !== '') m.rank = +x.r;
      if (x.t === 'none') delete m.taste; else if (x.t) m.taste = TASTE[x.t];
      if (lv && m.level < 100) m.level = 100;
      const bo = window.__pcBan && window.__pcBan[x.si]; if (bo && bo.uid === m.uid) m.ban = bo.ban.slice();
    });
    const origTeam = S.team;
    S.team = mons.map(m => m.uid);
    let w = 0, n = 0, err = '', early = false;
    window.__pcStop = false;
    for (let b = 0; b < N; b++) {
      if (window.__pcStop && n) break;
      if (n >= 15 && (w === n || w === 0)) { early = true; break; }
      restore(); G.healTeam();
      let r;
      try { r = battle(BOSS, tier); } catch (e) { err = String(e).slice(0, 80); break; }
      if (r === null) { err = '시작 실패'; break; }
      n++; if (r) w++;
      if (b % 3 === 2) { $('#pcprog').textContent = `⏳ ${n}/${N}판… 지금까지 ${Math.round(w / n * 100)}%`; await new Promise(res => setTimeout(res, 0)); }
    }
    reset(); st.zone = null; st.battle = null; S.team = origTeam;
    for (const m of added) { const j = S.mons.indexOf(m); if (j >= 0) S.mons.splice(j, 1); }
    busy = false;
    $('#pcprog').textContent = err ? '❌ ' + err : early ? `✅ 완료 (${n}판에서 결과가 확실해서 일찍 끝냄)` : '✅ 완료';
    if (!n) return;
    const desc = rows.map((x, i) => `${nm(mons[i].id)}${mons[i].shiny ? '★' : ''} R${x.r !== '' ? x.r : (mons[i].rank || 0)}${x.t === 'phys' ? '물' : x.t === 'spec' ? '특' : ''}`).join(' · ');
    const pct = Math.round(w / n * 100);
    const div = document.createElement('div');
    div.style.cssText = 'border-top:1px solid #ddd;padding:6px 0';
    div.innerHTML = `<b style="font-size:16px;color:${pct >= 80 ? '#16a34a' : pct >= 40 ? '#d97706' : '#dc2626'}">${pct}%</b> <span style="color:#666">(${w}승 ${n - w}패)</span> · ${BOSSES.find(b => String(b[0]) === String(BOSS))[1]} ${tier === 6 ? '✨ 이로치전' : '엘리트 ' + (['I', 'II', 'III', 'IV', 'V'][tier - 1])}<br><span style="font-size:12px">${desc}</span>`;
    $('#pcres').prepend(div);
  };
})();
