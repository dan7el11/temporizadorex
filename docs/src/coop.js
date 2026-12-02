/*
 * Modo cooperativo de pareja (necesita estar en la misma sala).
 *
 *   - Meta conjunta del día: horas de estudio efectivo entre los dos
 *     (12 h por defecto), con una barra a dos colores.
 *   - Racha conjunta: días seguidos en los que la meta se cumplió.
 *   - Revivir: si tu pareja se queda sin vidas te avisa, y en el diálogo de
 *     ánimos el regalo de vida pasa a ser «Revivir a …».
 *
 * Cada uno publica en su estado de la sala sus minutos efectivos de los
 * últimos días; además se guarda en este dispositivo lo que se ha visto del
 * otro, para no perder la racha si un día no coincidís conectados.
 */
(function (global) {
  'use strict';

  const Coop = {};
  const PEER_KEY = 'mir2027.coop.peer.v1';   // { día: minutos } de la pareja
  const KO_KEY = 'mir2027.coop.ko.v1';       // día del último aviso de KO
  const GOAL_KEY = 'mir2027.coop.goal.v1';   // día de la última meta celebrada
  const DAYS = 10;

  function read(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return v === null ? fallback : v; } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* noop */ }
  }

  Coop.goalH = function () {
    const g = global.Game ? Game.settings().coopGoalH : 12;
    return U.clamp(parseFloat(g) || 12, 1, 30);
  };
  Coop.active = function () { return !!(global.Room && Room.joined() && Room.peers().length); };

  function dayKeyAgo(n) { return U.dayKey(Date.now() - n * 86400000); }

  /* ── Mis minutos efectivos por día ──────────────────────── */
  let mineCache = null;
  let mineAt = 0;
  Coop.mine = function () {
    if (mineCache && Date.now() - mineAt < 30000) return mineCache;
    const out = {};
    for (let i = 0; i < DAYS; i++) {
      const k = dayKeyAgo(i);
      try { out[k] = Math.round(Day.summary(k).totals.eff / 60000); } catch (e) { out[k] = 0; }
    }
    mineCache = out;
    mineAt = Date.now();
    return out;
  };
  Coop.invalidate = function () { mineCache = null; streakCache = null; chalCache = null; };

  /** Lo que publico en la sala. */
  Coop.myState = function () { return { eff: Coop.mine(), duel: Coop.myDuel(), chal: myChalState() }; };

  /* ── Retos diarios con ruleta y liga semanal ──────────────── */
  /*
   * Protocolo:
   *   - Durante el día nadie sabe qué reto toca: cada dispositivo calcula
   *     sus números en TODOS los retos (últimos 8 días) y los publica.
   *   - Al terminar el día, los dos giran la ruleta: cada giro es un número
   *     al azar que se publica en la sala. Con los dos giros se elige el reto
   *     (mezclando la fecha y los dos números), así ninguno puede saberlo
   *     antes ni elegirlo por su cuenta. No sale ninguno de los 3 últimos.
   *   - Los días se sortean en orden; un día sin sortear en 7 días se anula.
   *   - Ganar el reto: 3 puntos de liga y 40 monedas; empate: 1 punto cada
   *     uno; si nadie llega al mínimo, nadie puntúa.
   */
  const PEER_CHAL_KEY = 'mir2027.chal.peer.v2';   // { día: { v: {reto: valor}, s: giro } } de la pareja
  const SPIN_KEY = 'mir2027.chal.spin.v1';        // { día: giro } míos
  const PICK_KEY = 'mir2027.chal.pick.v1';        // { día: reto } ya sorteados
  const TOLD_KEY = 'mir2027.chal.told.v2';        // días ya anunciados
  Coop.WIN_PTS = 3; Coop.TIE_PTS = 1; Coop.WIN_COINS = 40;
  const NO_REPEAT = 3, VOID_DAYS = 7;
  function hm2(min) { return U.fmtHuman(Math.round(min) * 60000); }
  function clock(min) { const h = Math.floor(min / 60), m = Math.round(min % 60); return h + ':' + String(m).padStart(2, '0'); }
  function pomos(v) { return U.plural(v, 'pomodoro', 'pomodoros'); }
  Coop.CHALLENGES = [
    { k: 'limpios', icon: '🧼', name: 'Pomodoros limpios', desc: 'Cada 25 min seguidos sin pausas ni distracciones cuentan 1 (un tramo limpio de 2 h son 4; dos de 50 min, 4). Gana quien sume más.', more: true, fmt: pomos },
    { k: 'racha', icon: '🎯', name: 'Tramo limpio más largo', desc: 'El rato más largo estudiando sin pausas ni distracciones. Gana el más largo.', more: true, fmt: hm2 },
    { k: 'horas', icon: '⏱️', name: 'Más horas de estudio', desc: 'Tiempo de estudio efectivo del día. Gana quien estudie más.', more: true, fmt: hm2 },
    { k: 'pomodoros', icon: '✅', name: 'Pomodoros de estudio', desc: 'Cada 25 min de estudio efectivo dentro de un bloque cuentan 1, aunque haya habido alguna distracción. Gana quien sume más.', more: true, fmt: pomos },
    { k: 'descansos', icon: '☕', name: 'Menos descanso por hora', desc: 'Minutos de descanso y pausas por cada hora de estudio. Gana quien descanse menos. Mínimo 2 h de estudio para participar.', more: false, fmt: function (v) { return Math.round(v) + ' min/h'; } },
    { k: 'foco', icon: '🧘', name: 'Menos distracciones por hora', desc: 'Distracciones por cada hora de estudio. Gana quien tenga menos. Mínimo 2 h de estudio para participar.', more: false, fmt: function (v) { return (Math.round(v * 10) / 10).toLocaleString('es-ES') + '/h'; } },
    { k: 'madrugar', icon: '🌅', name: 'Empieza antes', desc: 'Hora a la que empieza tu primer bloque de 25 min o más. Gana quien empiece antes.', more: false, fmt: clock },
    { k: 'sinmovil', icon: '📵', name: 'Más tiempo sin móvil', desc: 'Minutos de estudio en bloques sin ninguna distracción de móvil ni redes. Gana quien sume más.', more: true, fmt: hm2 },
    { k: 'constancia', icon: '📈', name: 'Más horas con estudio', desc: 'Horas del reloj en las que estudiaste al menos 20 min (premia repartir el estudio a lo largo del día). Gana quien sume más.', more: true, fmt: function (v) { return U.plural(v, 'hora', 'horas'); } }
  ];
  function chalByKey(k) { return Coop.CHALLENGES.filter(function (c) { return c.k === k; })[0] || null; }
  function dayFromKey(k) { const p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12).getTime(); }
  function hash32(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }

  /** Mis números del día en todos los retos (null = no participo). */
  Coop.dayValues = function (k) {
    let sum;
    try { sum = Day.summary(k); } catch (e) { return {}; }
    const t = sum.totals;
    const study = sum.items.filter(function (it) { return !it.isBreak; });
    const effMin = t.eff / 60000;
    const clean = study.filter(function (it) { return !it.dist && !it.pauseMs; });
    const out = {};
    out.limpios = clean.reduce(function (a, it) { return a + Math.floor(it.effMs / (25 * 60000)); }, 0) || null;
    const best = clean.reduce(function (m, it) { return Math.max(m, it.effMs); }, 0);
    out.racha = best >= 60000 ? Math.round(best / 60000) : null;
    out.horas = effMin >= 1 ? Math.round(effMin) : null;
    out.pomodoros = study.reduce(function (a, it) { return a + Math.floor(it.effMs / (25 * 60000)); }, 0) || null;
    out.descansos = effMin >= 120 ? Math.round((t.breaks + t.pauses) / 60000 / (effMin / 60) * 10) / 10 : null;
    out.foco = effMin >= 120 ? Math.round(t.dist / (effMin / 60) * 100) / 100 : null;
    const first = study.filter(function (it) { return it.effMs >= 25 * 60000; }).reduce(function (m, it) { return Math.min(m, it.startedAt); }, Infinity);
    out.madrugar = first === Infinity ? null : new Date(first).getHours() * 60 + new Date(first).getMinutes();
    // Sin móvil: bloques sin distracciones de móvil o redes
    let noPhone = 0;
    const phone = function (b) { return (b.distractions || []).some(function (d) { return (d.reasons || []).some(function (r) { return r === 'r_movil' || r === 'r_redes'; }); }); };
    Store.data.sessions.forEach(function (s) { (s.blocks || []).forEach(function (b) { if (!b.isBreak && b.startedAt && U.dayKey(b.startedAt) === k && !phone(b)) noPhone += Store.effectiveMs(b); }); });
    const run = global.Runner && Runner.getState();
    if (run && !run.finished) run.blocks.forEach(function (b) { if (!b.isBreak && b.startedAt && U.dayKey(b.startedAt) === k && !phone(b)) noPhone += Store.effectiveMs(b); });
    out.sinmovil = noPhone >= 60000 ? Math.round(noPhone / 60000) : null;
    // Constancia: horas del reloj con 20 min o más (cada tramo se reparte por las horas que ocupa)
    const perHour = {};
    study.forEach(function (it) {
      const a = it.startedAt, b = Math.max(a + 1, it.endedAt || a), span = b - a;
      for (let h = new Date(a).getHours(); h <= new Date(b).getHours(); h++) {
        const h0 = new Date(a); h0.setHours(h, 0, 0, 0);
        const from = Math.max(a, h0.getTime()), to = Math.min(b, h0.getTime() + 3600000);
        if (to > from) perHour[h] = (perHour[h] || 0) + it.effMs * (to - from) / span;
      }
    });
    out.constancia = Object.keys(perHour).filter(function (h) { return perHour[h] >= 20 * 60000; }).length || null;
    return out;
  };

  let chalCache = null, chalAt = 0;
  function mySpins() { return read(SPIN_KEY, {}) || {}; }
  function picks() { return read(PICK_KEY, {}) || {}; }
  function peerChal() { return read(PEER_CHAL_KEY, {}) || {}; }
  /** Lo que publico: mis números de los últimos 8 días y mis giros. */
  function myChalState() {
    if (chalCache && Date.now() - chalAt < 30000) return chalCache;
    const out = {}, spins = mySpins();
    for (let i = 0; i < 8; i++) {
      const k = dayKeyAgo(i);
      out[k] = { v: i === 0 ? {} : Coop.dayValues(k) };   // los de hoy no se enseñan
      if (spins[k]) out[k].s = spins[k];
    }
    chalCache = out; chalAt = Date.now();
    return out;
  }
  function myValues(k) {
    const st = myChalState()[k];
    return st && st.v && Object.keys(st.v).length ? st.v : Coop.dayValues(k);
  }
  function receiveChal(peer) {
    const st = (peer && peer.state) || {};
    const pc = st.coop && st.coop.chal;
    if (!pc || typeof pc !== 'object') return;
    const saved = peerChal();
    Object.keys(pc).forEach(function (k) {
      const e = pc[k];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !e || typeof e !== 'object' || typeof e.v !== 'object') return;
      const v = {};
      Coop.CHALLENGES.forEach(function (c) { const x = e.v[c.k]; v[c.k] = x === null || x === undefined || isNaN(Number(x)) ? null : Number(x); });
      const prev = saved[k] || {};
      saved[k] = { v: Object.keys(e.v).length ? v : prev.v || v, s: e.s ? String(e.s).slice(0, 24) : prev.s };
    });
    const oldest = dayKeyAgo(70);
    Object.keys(saved).forEach(function (k) { if (k < oldest) delete saved[k]; });
    write(PEER_CHAL_KEY, saved);
  }

  /** Sortea (si se puede) los días con los dos giros, en orden. */
  function resolvePicks() {
    const pk = picks(), spins = mySpins(), pc = peerChal();
    let changed = false;
    for (let i = 21; i >= 1; i--) {
      const k = dayKeyAgo(i);
      if (pk[k]) continue;
      const a = spins[k], b = pc[k] && pc[k].s;
      if (!a || !b) continue;
      const recent = [];
      for (let d = 1; d <= NO_REPEAT; d++) { const pd = U.dayKey(dayFromKey(k) - d * 86400000); if (pk[pd]) recent.push(pk[pd]); }
      const pool = Coop.CHALLENGES.filter(function (c) { return recent.indexOf(c.k) < 0; });
      const seed = hash32(k + '|' + [String(a), String(b)].sort().join('|'));
      pk[k] = pool[seed % pool.length].k;
      changed = true;
    }
    if (changed) write(PICK_KEY, pk);
    return pk;
  }
  /** ¿Jugó alguien ese día? (si nadie, no hay ruleta) */
  function played(k) {
    const me = myValues(k), pd = peerChal()[k];
    const any = function (v) { return v && Object.keys(v).some(function (x) { return v[x] !== null && v[x] !== undefined; }); };
    return any(me) || (pd && any(pd.v));
  }
  /** Estado de un día pasado: 'pick' (sorteado), 'pending' (por girar), 'void' (anulado o sin juego). */
  function dayState(k) {
    const pk = resolvePicks();
    if (pk[k]) return 'pick';
    if (k >= U.dayKey()) return 'today';
    if (dayFromKey(k) < Date.now() - VOID_DAYS * 86400000 || !played(k)) return 'void';
    return 'pending';
  }
  /** El día que toca sortear ahora (el más antiguo pendiente), o null. */
  Coop.pendingDay = function () {
    for (let i = VOID_DAYS; i >= 1; i--) { const k = dayKeyAgo(i); if (dayState(k) === 'pending') return k; }
    return null;
  };
  /** Mi giro de la ruleta para ese día. */
  Coop.spin = function (k) {
    const spins = mySpins();
    if (!spins[k]) {
      let n;
      try { n = global.crypto.getRandomValues(new Uint32Array(2)).join('-'); } catch (e) { n = Math.random().toString(36).slice(2) + Date.now(); }
      spins[k] = n;
      write(SPIN_KEY, spins);
      chalCache = null;
      if (global.Room) Room.pushNow();
    }
    const pick = resolvePicks()[k] || null;
    if (pick) settleDays(duelStore().peerName, wheelOpen);
    return pick;
  };
  Coop.spinState = function (k) {
    const pd = peerChal()[k];
    return { mine: !!mySpins()[k], theirs: !!(pd && pd.s), pick: resolvePicks()[k] || null };
  };

  /** Resultado de un día: { day, state, chal, me, peer, has, winner }. */
  Coop.dayResult = function (k) {
    const stt = dayState(k);
    const pk = picks()[k];
    const c = pk ? chalByKey(pk) : null;
    if (!c) return { day: k, state: stt, chal: null, me: null, peer: null, has: false, winner: '' };
    const me = myValues(k)[c.k];
    const pd = peerChal()[k];
    const has = !!(pd && pd.v);
    const peer = has ? pd.v[c.k] : null;
    const mv = me === undefined ? null : me, pv = peer === undefined ? null : peer;
    let winner = '';
    if (mv !== null && pv !== null) winner = mv === pv ? 'tie' : ((mv > pv) === c.more ? 'me' : 'peer');
    else if (mv !== null) winner = 'me';
    else if (pv !== null) winner = 'peer';
    return { day: k, state: 'pick', chal: c, me: mv, peer: pv, has: has, winner: winner };
  };
  function pts(w, who) { return w === who ? Coop.WIN_PTS : w === 'tie' ? Coop.TIE_PTS : 0; }
  /** Liga de la semana de `ts`. */
  Coop.league = function (ts) {
    const start = U.startOfWeek(ts || Date.now()).getTime();
    const today = U.dayKey();
    const days = [];
    let me = 0, peer = 0;
    for (let i = 0; i < 7; i++) {
      const k = U.dayKey(start + i * 86400000 + 12 * 3600000);
      if (k > today) { days.push({ day: k, future: true }); continue; }
      if (k === today) { days.push({ day: k, today: true }); continue; }
      const r = Coop.dayResult(k);
      me += pts(r.winner, 'me'); peer += pts(r.winner, 'peer');
      days.push(r);
    }
    return { me: me, peer: peer, days: days, leader: me > peer ? 'me' : peer > me ? 'peer' : '' };
  };
  /** Anuncia los días sorteados (una vez) y paga las monedas al ganador. */
  function settleDays(peerName, quiet) {
    const told = read(TOLD_KEY, {}) || {};
    const pk = resolvePicks();
    Object.keys(pk).sort().forEach(function (k) {
      if (told[k]) return;
      const r = Coop.dayResult(k);
      if (!r.chal) return;
      told[k] = 1;
      if (!r.winner) return;
      const name = peerName || 'Tu pareja';
      const score = (r.me === null ? '—' : r.chal.fmt(r.me)) + ' vs ' + (r.peer === null ? '—' : r.chal.fmt(r.peer));
      if (r.winner === 'me' && global.Shop && Shop.bonus) Shop.bonus('chal:' + k, Coop.WIN_COINS);
      if (quiet) return;
      if (r.winner === 'me') UI.toast('🏆 Ganaste el reto del ' + U.fmtDate(dayFromKey(k)) + ' (' + r.chal.icon + ' ' + score + ') · +' + Coop.WIN_PTS + ' pts' + (global.Shop ? ' · +' + Coop.WIN_COINS + ' 🪙' : ''), 5000);
      else if (r.winner === 'peer') UI.toast('⚔️ ' + name + ' ganó el reto del ' + U.fmtDate(dayFromKey(k)) + ' (' + r.chal.icon + ' ' + score + ')', 5000);
      else UI.toast('🤝 Empate en el reto del ' + U.fmtDate(dayFromKey(k)) + ' (' + score + ')', 4500);
    });
    Object.keys(told).forEach(function (k) { if (k < dayKeyAgo(70)) delete told[k]; });
    write(TOLD_KEY, told);
  }

  /* ── La ruleta ─────────────────────────────────────────── */
  let wheelOpen = false;
  Coop.openWheel = function (dayArg) {
    const k = dayArg || Coop.pendingDay();
    if (!k) { UI.toast('No hay ningún reto por sortear'); return; }
    if (wheelOpen) return;
    wheelOpen = true;
    const name = duelStore().peerName || 'tu pareja';
    const N = Coop.CHALLENGES.length;
    let body, wheel, status, timer = null, shown = false;
    const recent = [];
    const pk0 = picks();
    for (let d = 1; d <= NO_REPEAT; d++) { const pd = U.dayKey(dayFromKey(k) - d * 86400000); if (pk0[pd]) recent.push(pk0[pd]); }
    function buildWheel() {
      const w = U.el('div', { class: 'wheel' });
      const disc = U.el('div', { class: 'wheel__disc' });
      const cols = ['#5b8cff', '#37d399', '#ffb84d', '#ff5c6c', '#a78bfa', '#2fa59a', '#f08a24', '#e98bb3', '#6ab04c'];
      disc.style.background = 'conic-gradient(' + Coop.CHALLENGES.map(function (c, i) { return cols[i % cols.length] + ' ' + (i * 360 / N) + 'deg ' + ((i + 1) * 360 / N) + 'deg'; }).join(',') + ')';
      Coop.CHALLENGES.forEach(function (c, i) {
        const ang = (i + 0.5) * 360 / N;
        const rad = ang * Math.PI / 180;
        disc.appendChild(U.el('span', { class: 'wheel__label' + (recent.indexOf(c.k) >= 0 ? ' is-out' : ''), title: c.name, text: c.icon,
          style: { left: (50 + 34 * Math.sin(rad)).toFixed(2) + '%', top: (50 - 34 * Math.cos(rad)).toFixed(2) + '%' } }));
      });
      w.appendChild(disc);
      w.appendChild(U.el('span', { class: 'wheel__pointer', text: '▼' }));
      return { el: w, disc: disc };
    }
    function finish(pick) {
      if (shown) return;
      shown = true;
      const i = Coop.CHALLENGES.findIndex(function (c) { return c.k === pick; });
      const target = 360 * 6 + (360 - (i + 0.5) * 360 / N);
      wheel.disc.classList.remove('is-waiting');
      wheel.disc.style.transform = 'rotate(' + target + 'deg)';
      status.textContent = 'Girando…';
      setTimeout(function () {
        const r = Coop.dayResult(k);
        settleDays(name, true);
        U.clear(status);
        if (!r.chal) return;
        status.appendChild(U.el('strong', { class: 'wheel__pick', text: r.chal.icon + ' ' + r.chal.name }));
        status.appendChild(U.el('small', { text: r.chal.desc }));
        const v = function (x) { return x === null ? '—' : r.chal.fmt(x); };
        status.appendChild(U.el('div', { class: 'wheel__score' }, [
          U.el('span', { class: r.winner === 'me' ? 'is-lead' : '', text: 'Tú ' + v(r.me) }), U.el('span', { text: ' – ' }),
          U.el('span', { class: r.winner === 'peer' ? 'is-lead' : '', text: v(r.peer) + ' ' + name })
        ]));
        status.appendChild(U.el('p', { class: 'wheel__res', text: r.winner === 'me' ? '🏆 ¡Ganaste! +' + Coop.WIN_PTS + ' pts' + (global.Shop ? ' y +' + Coop.WIN_COINS + ' 🪙' : '')
          : r.winner === 'peer' ? '⚔️ Gana ' + name + ' (+' + Coop.WIN_PTS + ' pts)' : r.winner === 'tie' ? '🤝 Empate: +' + Coop.TIE_PTS + ' pt cada uno' : 'Nadie llegó al mínimo: no puntúa nadie' }));
        if (global.Sound && r.winner === 'me' && Sound.mission) { try { Sound.mission(); } catch (e) { /* noop */ } }
        if (global.App) App.renderRoomStrip();
        const next = Coop.pendingDay();
        if (next) status.appendChild(U.el('button', { class: 'btn btn--primary btn--sm', type: 'button', text: '🎡 Sortear el del ' + U.fmtDate(dayFromKey(next)), onclick: function () { closeIt(); setTimeout(function () { Coop.openWheel(next); }, 200); } }));
      }, 3300);
    }
    let closeIt = function () {};
    function paint() {
      const st = Coop.spinState(k);
      if (st.pick) { finish(st.pick); return; }
      U.clear(status);
      if (!st.mine) {
        status.appendChild(U.el('p', { text: st.theirs ? '¡' + name + ' ya ha girado! Te toca a ti.' : 'Gira tú; cuando gire ' + name + ' se sabrá el reto.' }));
        status.appendChild(U.el('button', { class: 'btn btn--primary', type: 'button', text: '🎡 Girar', onclick: function () { Coop.spin(k); wheel.disc.classList.add('is-waiting'); paint(); } }));
      } else {
        wheel.disc.classList.add('is-waiting');
        status.appendChild(U.el('p', { text: 'Has girado. Esperando a que gire ' + name + '…' }));
        status.appendChild(U.el('small', { text: 'Le llega el aviso en la sala. Puedes cerrar esto: el resultado te aparecerá cuando gire.' }));
      }
    }
    UI.modal({
      title: '🎡 Reto del ' + U.fmtDate(dayFromKey(k)),
      sub: 'El reto de ese día se decide ahora, entre los dos. Los iconos tachados salieron hace poco y no pueden repetirse.',
      build: function (close) {
        closeIt = function () { close(true); };
        body = U.el('div', { class: 'wheel-box' });
        wheel = buildWheel();
        status = U.el('div', { class: 'wheel__status' });
        body.appendChild(wheel.el);
        body.appendChild(status);
        paint();
        timer = setInterval(function () { if (!shown) paint(); }, 2000);
        return body;
      },
      actions: function (close) { return [U.el('button', { class: 'btn btn--ghost', text: 'Cerrar', onclick: function () { close(true); } })]; }
    }).then(function () { wheelOpen = false; clearInterval(timer); if (global.App) App.renderRoomStrip(); });
  };

  /** Puntuación: la liga de cada semana y el detalle de cada día. */
  Coop.showScores = function () {
    const name = duelStore().peerName || 'Pareja';
    const WEEKS = 8;
    let offset = 0;
    let body;
    function weekTs(o) { return Date.now() - o * 7 * 86400000; }
    function fmtRange(ts) {
      const a = U.startOfWeek(ts).getTime();
      const f = function (t) { const d = new Date(t); return d.getDate() + '/' + (d.getMonth() + 1); };
      return f(a + 12 * 3600000) + ' – ' + f(a + 6 * 86400000 + 12 * 3600000);
    }
    function paint() {
      U.clear(body);
      const weeks = U.el('div', { class: 'scores__weeks' });
      let wins = 0, losses = 0;
      for (let o = 0; o < WEEKS; o++) {
        const lg = Coop.league(weekTs(o));
        const any = lg.days.some(function (d) { return d.chal; });
        if (o > 0 && !any) continue;
        if (o > 0) { if (lg.leader === 'me') wins++; else if (lg.leader === 'peer') losses++; }
        const res = o === 0 ? 'En juego' : lg.leader === 'me' ? '🏆 Ganaste' : lg.leader === 'peer' ? '⚔️ Ganó ' + name : '🤝 Empate';
        weeks.appendChild(U.el('button', {
          class: 'scores__week' + (o === offset ? ' is-active' : '') + (lg.leader ? ' is-' + lg.leader : ''), type: 'button',
          onclick: (function (oo) { return function () { offset = oo; paint(); }; })(o)
        }, [
          U.el('span', { class: 'scores__wk', text: o === 0 ? 'Esta semana' : o === 1 ? 'La pasada' : fmtRange(weekTs(o)) }),
          U.el('strong', { text: lg.me + ' – ' + lg.peer }),
          U.el('small', { text: res })
        ]));
      }
      body.appendChild(U.el('p', { class: 'hint', text: 'Ligas cerradas: ' + U.plural(wins, 'ganada', 'ganadas') + ', ' + U.plural(losses, 'perdida', 'perdidas') + '. Toca una semana para ver sus días.' }));
      body.appendChild(weeks);
      const lg = Coop.league(weekTs(offset));
      const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
      const table = U.el('table', { class: 'scores__table' });
      table.appendChild(U.el('thead', {}, [U.el('tr', {}, [
        U.el('th', { text: 'Día' }), U.el('th', { text: 'Reto' }), U.el('th', { text: 'Tú' }), U.el('th', { text: name }), U.el('th', { text: 'Puntos' })
      ])]));
      const tb = U.el('tbody');
      let coins = 0;
      lg.days.forEach(function (d, i) {
        const c = d.chal;
        const v = function (x) { return x === null || x === undefined ? '—' : c.fmt(x); };
        let pts2, cls = '', reto;
        if (d.future) { pts2 = ''; reto = ''; }
        else if (d.today) { pts2 = 'hoy'; reto = '🎲 Se sortea al acabar el día'; }
        else if (!c) {
          const stt = d.state;
          reto = stt === 'pending' ? '🎡 Por sortear' : stt === 'void' ? '— Sin reto' : '—';
          pts2 = stt === 'pending' ? '' : '0';
        } else {
          reto = c.icon + ' ' + c.name;
          if (d.winner === 'me') { pts2 = '+' + Coop.WIN_PTS + ' · tú'; cls = 'is-win'; coins += Coop.WIN_COINS; }
          else if (d.winner === 'peer') { pts2 = '+' + Coop.WIN_PTS + ' · ' + name; cls = 'is-loss'; }
          else if (d.winner === 'tie') { pts2 = '+' + Coop.TIE_PTS + ' cada uno'; cls = 'is-tie'; }
          else pts2 = 'nadie';
        }
        const tr = U.el('tr', { class: cls + (d.today ? ' is-today' : '') + (d.future ? ' is-future' : '') }, [
          U.el('td', { class: 'scores__day', text: DAYS[i] + ' ' + new Date(dayFromKey(d.day)).getDate() }),
          U.el('td', { class: 'scores__chal', title: c ? c.desc : '', text: reto }),
          U.el('td', { class: 'scores__v' + (d.winner === 'me' ? ' is-lead' : ''), 'data-who': 'Tú', text: c ? v(d.me) : '' }),
          U.el('td', { class: 'scores__v' + (d.winner === 'peer' ? ' is-lead' : ''), 'data-who': name, text: c ? (d.has ? v(d.peer) : '…') : '' }),
          U.el('td', { class: 'scores__pts', text: pts2 })
        ]);
        if (d.state === 'pending') tr.addEventListener('click', function () { Coop.openWheel(); });
        tb.appendChild(tr);
      });
      table.appendChild(tb);
      body.appendChild(U.el('div', { class: 'scores__head' }, [
        U.el('strong', { text: (offset === 0 ? 'Esta semana' : 'Semana del ' + fmtRange(weekTs(offset))) }),
        U.el('span', { text: 'Tú ' + lg.me + ' – ' + lg.peer + ' ' + name + ' pts' + (coins && global.Shop ? ' · ' + coins + ' 🪙 ganadas' : '') })
      ]));
      body.appendChild(U.el('div', { class: 'scores__scroll' }, [table]));
    }
    UI.modal({
      title: '📊 Puntuación de los retos',
      sub: Coop.WIN_PTS + ' pts por reto ganado · ' + Coop.TIE_PTS + ' por empate · la liga va de lunes a domingo',
      build: function () { body = U.el('div', { class: 'scores' }); paint(); return body; },
      actions: function (close) {
        return [U.el('button', { class: 'btn btn--ghost', text: 'Reglas', onclick: function () { close(true); Coop.showRules(); } }),
          U.el('button', { class: 'btn btn--primary', text: 'Cerrar', onclick: function () { close(true); } })];
      }
    });
  };

  /** Cómo se puntúa, con todos los retos. */
  Coop.showRules = function () {
    UI.modal({
      title: '⚔️ Retos y liga',
      sub: 'El reto de cada día se sortea con una ruleta al terminar el día, y la giráis los dos.',
      build: function () {
        const box = U.el('div', { class: 'chal-rules' });
        box.appendChild(U.el('p', { class: 'hint', text: 'Durante el día nadie sabe qué reto tocará, así que conviene hacerlo bien en todo. Al acabar el día, cada uno gira la ruleta; con los dos giros sale el reto (ninguno puede elegirlo ni saberlo antes). No se repite ninguno de los ' + NO_REPEAT + ' últimos. Ganar: ' + Coop.WIN_PTS + ' puntos de liga' + (global.Shop ? ' y ' + Coop.WIN_COINS + ' monedas' : '') + '. Empate: ' + Coop.TIE_PTS + ' punto cada uno. Si nadie llega al mínimo, nadie puntúa. Un día que no se sortea en ' + VOID_DAYS + ' días se anula. La liga va de lunes a domingo.' }));
        box.appendChild(U.el('ul', { class: 'chal-rules__list' }, Coop.CHALLENGES.map(function (c) {
          return U.el('li', {}, [U.el('strong', { text: c.icon + ' ' + c.name }), U.el('small', { text: c.desc })]);
        })));
        return box;
      },
      actions: function (close) { return [U.el('button', { class: 'btn btn--primary', text: 'Vale', onclick: function () { close(true); } })]; }
    });
  };

  /* ── Premio y compatibilidad: bloques limpios de la semana ── */
  const DUEL_KEY = 'mir2027.duel.v1';       // { week, me, peer, prize, prizeAt, peerName, told }
  function weekKey(ts) { return U.dayKey(U.startOfWeek(ts || Date.now())); }
  /** Bloques limpios de esta semana (sin ninguna distracción, de 10 min o más). */
  Coop.weekClean = function () {
    const from = U.startOfWeek(Date.now()).getTime();
    let n = 0;
    const count = function (b) {
      if (!b.isBreak && b.startedAt >= from && b.status === 'done' && !(b.distractions || []).length && (b.actualMs || b.elapsedBefore || 0) >= 10 * 60000) n++;
    };
    Store.data.sessions.forEach(function (s) { (s.blocks || []).forEach(count); });
    const run = global.Runner && Runner.getState();
    if (run && !run.finished) run.blocks.forEach(count);
    return n;
  };
  function duelStore() { return read(DUEL_KEY, {}) || {}; }
  Coop.myDuel = function () {
    const d = duelStore();
    return { week: weekKey(), clean: Coop.weekClean(), prize: d.prize || '', prizeAt: d.prizeAt || 0 };
  };
  /** Marcador de la semana: el tuyo, el de tu pareja, quién gana y el premio pactado. */
  Coop.duel = function () {
    const d = duelStore();
    const l = Coop.league();
    return { me: l.me, peer: l.peer, leader: l.leader, prize: d.prize || '', peerName: d.peerName || 'Pareja' };
  };
  function receiveDuel(peer) {
    const st = (peer && peer.state) || {};
    const pd = st.coop && st.coop.duel;
    const d = duelStore();
    const wk = weekKey();
    // Semana nueva: se anuncia el resultado de la anterior (una vez)
    if (d.week && d.week !== wk && !d.told) {
      const last = Coop.league(Date.now() - 7 * 86400000);
      const mine = last.me, theirs = last.peer;
      if (mine || theirs) {
        UI.toast(mine > theirs ? '🏆 Ganaste la liga de la semana pasada ' + mine + '–' + theirs + ' pts' + (d.prize ? ' · premio: ' + d.prize : '')
          : mine < theirs ? '⚔️ ' + (d.peerName || 'Tu pareja') + ' ganó la liga de la semana pasada ' + theirs + '–' + mine + ' pts' + (d.prize ? ' · premio: ' + d.prize : '')
            : '🤝 Empate en la liga de la semana pasada (' + mine + '–' + theirs + ' pts)', 5000);
      }
      d.told = true;
    }
    if (d.week !== wk) {
      // Cierre de la semana anterior con su liga completa
      d.week = wk; d.me = 0; d.peer = 0; d.told = false;
    }
    const lg = Coop.league();
    d.me = lg.me; d.peer = lg.peer;
    if (pd && pd.prize && (pd.prizeAt || 0) > (d.prizeAt || 0)) { d.prize = String(pd.prize).slice(0, 80); d.prizeAt = pd.prizeAt; }
    d.peerName = peer.name || d.peerName;
    write(DUEL_KEY, d);
  }
  /** Pactar el premio de la liga (lo ve tu pareja). */
  Coop.setPrize = function () {
    let input;
    UI.modal({
      title: '🎁 Premio de la liga',
      sub: 'Lo que gana quien sume más puntos en la liga de esta semana (lo ve tu pareja).',
      build: function (close) {
        input = U.el('input', { type: 'text', class: 'thought-input', maxlength: '80', value: duelStore().prize || '', placeholder: 'p. ej. quien pierda invita a cenar',
          onkeydown: function (e) { if (e.key === 'Enter') { e.preventDefault(); close(true); } } });
        setTimeout(function () { input.focus(); }, 30);
        return input;
      },
      actions: function (close) {
        return [U.el('button', { class: 'btn btn--ghost', text: 'Cancelar', onclick: function () { close(false); } }),
          U.el('button', { class: 'btn btn--primary', text: 'Pactar', onclick: function () { close(true); } })];
      }
    }).then(function (ok) {
      if (!ok || !input) return;
      const d = duelStore();
      d.prize = input.value.trim().slice(0, 80);
      d.prizeAt = Date.now();
      write(DUEL_KEY, d);
      if (global.Room) Room.pushNow();
      if (global.App) App.renderRoomStrip();
    });
  };

  function peerEff() { return read(PEER_KEY, {}); }

  /** Al recibir el estado de la pareja: guardar sus minutos y avisar si cae KO. */
  Coop.receive = function (peer) {
    receiveChal(peer);
    receiveDuel(peer);
    settleDays(peer && peer.name);
    // Avisos de la ruleta (una vez por día y estado)
    const pend = Coop.pendingDay();
    if (pend && !wheelOpen) {
      const ss = Coop.spinState(pend);
      const key = pend + (ss.theirs ? ':t' : ':n') + (ss.mine ? ':m' : '');
      if (!ss.mine && read('mir2027.chal.nag.v1', '') !== key) {
        write('mir2027.chal.nag.v1', key);
        UI.toast(ss.theirs ? '🎡 ' + (peer.name || 'Tu pareja') + ' ya giró la ruleta del reto del ' + U.fmtDate(dayFromKey(pend)) + ': te toca' : '🎡 Ya se puede sortear el reto del ' + U.fmtDate(dayFromKey(pend)) + ': girad la ruleta', 5000);
      }
    }
    const st = (peer && peer.state) || {};
    if (st.coop && st.coop.eff && typeof st.coop.eff === 'object') {
      const saved = peerEff();
      const oldest = dayKeyAgo(40);
      Object.keys(st.coop.eff).forEach(function (k) {
        const v = Math.max(0, parseInt(st.coop.eff[k], 10) || 0);
        if (/^\d{4}-\d{2}-\d{2}$/.test(k)) saved[k] = Math.max(saved[k] || 0, v);
      });
      Object.keys(saved).forEach(function (k) { if (k < oldest) delete saved[k]; });
      write(PEER_KEY, saved);
    }
    // Se ha quedado sin vidas: una vez al día, aviso para revivirle.
    const day = global.Game ? Game.studyDay() : U.dayKey();
    if (st.session && st.lives && st.lives.left <= 0 && read(KO_KEY, '') !== day) {
      write(KO_KEY, day);
      const name = peer.name || 'Tu pareja';
      const can = global.Game && Game.giftAvailable();
      UI.toast('💔 ' + name + ' se ha quedado sin vidas' + (can ? '. Puedes revivirle desde «Ánimo»' : ''));
      if (document.hidden && global.Notify) Notify.show('💔 ' + name + ' se ha quedado sin vidas', can ? 'Regálale una vida para revivirle.' : 'Mándale un ánimo.');
    }
    Coop.checkGoal();
  };

  /* ── Meta conjunta y racha ──────────────────────────────── */
  Coop.today = function () {
    const k = U.dayKey();
    const me = Coop.mine()[k] || 0;
    const peer = peerEff()[k] || 0;
    const goal = Coop.goalH() * 60;
    return { me: me, peer: peer, total: me + peer, goal: goal, done: me + peer >= goal };
  };

  /** Días seguidos con la meta cumplida (hoy cuenta si ya está cumplida). */
  let streakCache = null;
  let streakAt = 0;
  Coop.streak = function () {
    if (streakCache !== null && Date.now() - streakAt < 30000) return streakCache;
    streakAt = Date.now();
    streakCache = computeStreak();
    return streakCache;
  };
  function computeStreak() {
    const mine = Coop.mine();
    const theirs = peerEff();
    const goal = Coop.goalH() * 60;
    let n = 0;
    for (let i = 0; i < 60; i++) {
      const k = dayKeyAgo(i);
      let me = mine[k];
      if (me === undefined) {
        try { me = Math.round(Day.summary(k).totals.eff / 60000); } catch (e) { me = 0; }
      }
      const ok = me + (theirs[k] || 0) >= goal;
      if (ok) n++;
      else if (i > 0) break;   // hoy todavía puede cumplirse
    }
    return n;
  }

  Coop.checkGoal = function () {
    if (!Coop.active()) return;
    const t = Coop.today();
    const k = U.dayKey();
    if (!t.done || read(GOAL_KEY, '') === k) return;
    write(GOAL_KEY, k);
    Sound.oneUp();
    if (global.Game) Game.healFx('¡Meta conjunta!', Coop.goalH() + ' h entre los dos hoy · racha de ' + U.plural(Coop.streak(), 'día', 'días'));
    else UI.toast('¡Meta conjunta cumplida!');
  };

  function hm(min) { return U.fmtHuman(min * 60000); }

  /** Texto corto para la escena del temporizador. */
  Coop.line = function () {
    if (!Coop.active()) return '';
    const t = Coop.today();
    const s = Coop.streak();
    return 'Juntos hoy: ' + hm(t.total) + ' de ' + Coop.goalH() + ' h' + (s ? ' · 🔥 ' + U.plural(s, 'día', 'días') : '');
  };

  /** Barra de la meta conjunta para la tira de la sala. */
  Coop.node = function (peerName) {
    if (!Coop.active()) return null;
    const t = Coop.today();
    const s = Coop.streak();
    const pct = function (v) { return Math.min(100, v / t.goal * 100).toFixed(1) + '%'; };
    const bar = U.el('div', { class: 'coop-bar', role: 'img', 'aria-label': 'Meta conjunta: ' + hm(t.total) + ' de ' + Coop.goalH() + ' h' });
    const a = U.el('span', { class: 'coop-bar__me' }); a.style.width = pct(t.me);
    const b = U.el('span', { class: 'coop-bar__peer' }); b.style.width = pct(Math.min(t.peer, Math.max(0, t.goal - t.me)));
    bar.appendChild(a); bar.appendChild(b);
    return U.el('div', { class: 'coop' + (t.done ? ' is-done' : '') }, [
      U.el('div', { class: 'coop__head' }, [
        U.el('span', { class: 'coop__title', text: t.done ? '¡Meta conjunta cumplida!' : 'Meta conjunta' }),
        U.el('span', { class: 'coop__val', text: hm(t.total) + ' / ' + Coop.goalH() + ' h' })
      ]),
      bar,
      U.el('div', { class: 'coop__legend' }, [
        U.el('span', { class: 'coop__dot coop__dot--me', text: 'Tú ' + hm(t.me) }),
        U.el('span', { class: 'coop__dot coop__dot--peer', text: (peerName || 'Pareja') + ' ' + hm(t.peer) }),
        s ? U.el('span', { class: 'coop__streak', text: '🔥 Racha de ' + U.plural(s, 'día', 'días') }) : null
      ]),
      duelNode(peerName)
    ]);
  };
  function duelNode(peerName) {
    const d = Coop.duel();
    const name = peerName || d.peerName;
    const lg = Coop.league();
    const LETTERS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
    const dots = U.el('div', { class: 'chal__week', 'aria-label': 'Resultados de la semana' }, lg.days.map(function (x, i) {
      const cls = x.future ? 'is-future' : x.today ? 'is-today' : x.state === 'pending' ? 'is-pending' : !x.chal ? 'is-none' : x.winner === 'me' ? 'is-win' : x.winner === 'peer' ? 'is-loss' : x.winner === 'tie' ? 'is-tie' : 'is-none';
      const tip = x.future ? '' : x.today ? 'Hoy: se sortea al acabar el día' : x.state === 'pending' ? 'Por sortear: toca para girar la ruleta' : !x.chal ? 'Sin reto' :
        x.chal.icon + ' ' + x.chal.name + (x.winner === 'me' ? ' · ganaste' : x.winner === 'peer' ? ' · ganó ' + name : x.winner === 'tie' ? ' · empate' : ' · nadie puntuó');
      const el = U.el('span', { class: 'chal__day ' + cls, title: tip, text: x.chal ? x.chal.icon : x.state === 'pending' ? '🎡' : LETTERS[i] });
      if (x.state === 'pending') el.addEventListener('click', function () { Coop.openWheel(); });
      return el;
    }));
    const pend = Coop.pendingDay();
    const ss = pend ? Coop.spinState(pend) : null;
    return U.el('div', { class: 'duel' }, [
      U.el('div', { class: 'duel__head' }, [
        U.el('span', { class: 'duel__title', text: '⚔️ Reto de hoy · se sortea al acabar el día' }),
        U.el('button', { class: 'duel__info', type: 'button', 'aria-label': 'Cómo se puntúa', title: 'Cómo se puntúa', text: 'ⓘ', onclick: Coop.showRules })
      ]),
      U.el('small', { class: 'duel__desc', text: 'Puede ser cualquiera: ' + Coop.CHALLENGES.map(function (c) { return c.icon; }).join(' ') }),
      pend ? U.el('button', { class: 'btn btn--primary btn--sm duel__spin', type: 'button', onclick: function () { Coop.openWheel(); },
        text: ss.mine ? '🎡 Esperando a que gire ' + name + ' (' + U.fmtDate(dayFromKey(pend)) + ')' : ss.theirs ? '🎡 ¡' + name + ' ya giró! Te toca: reto del ' + U.fmtDate(dayFromKey(pend)) : '🎡 Girar la ruleta del reto del ' + U.fmtDate(dayFromKey(pend)) }) : null,
      U.el('div', { class: 'duel__head' }, [
        U.el('span', { class: 'duel__title', text: '🏆 Liga de la semana' }),
        U.el('span', { class: 'duel__score' }, [
          U.el('span', { class: lg.leader === 'me' ? 'is-lead' : '', text: 'Tú ' + lg.me }),
          U.el('span', { text: ' – ' }),
          U.el('span', { class: lg.leader === 'peer' ? 'is-lead' : '', text: lg.peer + ' ' + name }),
          U.el('span', { text: ' pts' })
        ])
      ]),
      dots,
      U.el('div', { class: 'duel__actions' }, [
        U.el('button', { class: 'duel__prize', type: 'button', onclick: Coop.showScores, text: '📊 Ver puntuación' }),
        U.el('button', { class: 'duel__prize', type: 'button', onclick: Coop.setPrize, text: d.prize ? '🎁 Premio: ' + d.prize : '🎁 Pactar un premio' })
      ])
    ]);
  }

  global.Coop = Coop;
})(window);
