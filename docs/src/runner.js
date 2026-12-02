/* Motor del temporizador y pantalla completa con vaciado progresivo. */
(function (global) {
  'use strict';

  const Runner = {};

  let state = null;          // estado de la sesión en curso
  let timer = null;          // intervalo de refresco
  let lastBeepSecond = -1;
  let lastPersist = 0;
  let wakeLock = null;
  let chromeTimer = null;
  let originalTitle = document.title;
  let pendingFx = null;
  let warnTimer = null;       // aviso «queda 1 minuto»      // escena del golpe tras declarar distracciones

  /* ── Acceso al estado ──────────────────────────────────── */
  Runner.isActive = function () { return !!state && !state.finished; };
  Runner.getState = function () { return state; };
  /** Lo que le queda al bloque en curso, para quien lo necesite fuera. */
  Runner.remaining = function () { return state ? remainingMs() : 0; };

  function block() { return state ? state.blocks[state.index] : null; }

  function elapsedMs() {
    const b = block();
    if (!b) return 0;
    return b.elapsedBefore + (state.runningSince ? Date.now() - state.runningSince : 0);
  }

  function remainingMs() {
    const b = block();
    if (!b) return 0;
    return Math.max(0, b.plannedMs - elapsedMs());
  }

  function blockDistractionMs() {
    const b = block();
    if (!b) return 0;
    const stored = b.distractions.reduce(function (a, d) { return a + (d.ms || 0); }, 0);
    return stored + (state.pausedAt ? Date.now() - state.pausedAt : 0);
  }

  function blockDistractionCount() {
    const b = block();
    if (!b) return 0;
    return b.distractions.reduce(function (a, d) { return a + (d.count || 1); }, 0) + (state.pausedAt ? 1 : 0);
  }

  function sessionRemainingMs() {
    if (!state) return 0;
    let rest = remainingMs();
    for (let i = state.index + 1; i < state.blocks.length; i++) rest += state.blocks[i].plannedMs;
    return rest;
  }

  /* ── Arranque ──────────────────────────────────────────── */
  Runner.start = function (items) {
    if (!items || !items.length) return;
    state = {
      id: U.uid('s'),
      startedAt: Date.now(),
      index: 0,
      runningSince: null,
      pausedAt: null,
      gate: false,          // esperando entre bloques
      finished: false,
      blocks: items.map(function (i) {
        // Las pausas guiadas duran lo que sus ciclos o rondas, no unos minutos
        // redondos: así nunca se cortan a mitad de una respiración o ejercicio.
        if (i.pause) {
          const pb = Pauses.toBlock(i.pause);
          pb.uid = i.uid || pb.uid;
          pb.name = i.name || pb.name;
          pb.color = i.color || pb.color;
          return pb;
        }
        return {
          uid: i.uid || U.uid('b'),
          presetId: i.presetId || null,
          name: i.name,
          color: i.color,
          topicId: i.topicId || '',
          isBreak: !!i.isBreak,
          flow: !i.isBreak && !!Store.data.settings.flowDefault,
          // Configuración de la pausa guiada, si el bloque es una de ellas.
          pause: i.pause ? JSON.parse(JSON.stringify(i.pause)) : null,
          plannedMs: Math.round(i.minutes * 60000),
          elapsedBefore: 0,
          startedAt: null,
          endedAt: null,
          status: 'pending',
          distractions: []
        };
      })
    };
    Game.init(state);
    openRunner();
    beginBlock();
  };

  /** Recupera una sesión guardada tras recargar la página. */
  Runner.restore = function (saved) {
    state = saved;
    openRunner();
    Game.renderHud(state);
    applyColors();
    tick();
    if (!state.gate) startLoop();
    else if (state.lateSince) awaitReturn(block());
    else showGate();
    armWarn();
    UI.toast('Sesión recuperada');
  };

  function beginBlock() {
    const b = block();
    if (!b) return;
    b.status = 'running';
    b.startedAt = b.startedAt || Date.now();
    state.gate = false;
    state.runningSince = Date.now();
    state.pausedAt = null;
    lastBeepSecond = -1;
    lastPhaseIndex = -1;
    applyColors();
    Sound.start();
    startLoop();
    persist();
    tick();
    Game.renderHud(state);
    if (global.Lost) Lost.renderToday();
    armWarn();
    paintThoughtBtn();
  }

  /* ── Aviso antes del final del bloque ──────────────────── */
  function warnMs() {
    const m = Store.data.settings.endWarnMin;
    return (m === undefined ? 1 : Math.max(0, m)) * 60000;
  }
  /**
   * Un temporizador propio a la hora exacta del aviso: los navegadores frenan
   * los intervalos en segundo plano, pero respetan mejor un temporizador suelto.
   * El bucle normal también lo comprueba, por si este llega tarde.
   */
  function armWarn() {
    if (warnTimer) { clearTimeout(warnTimer); warnTimer = null; }
    if (!state || state.gate || state.pausedAt || !warnMs()) return;
    const delay = remainingMs() - warnMs();
    if (delay > 0) warnTimer = setTimeout(function () { warnTimer = null; checkWarn(); }, delay + 50);
  }
  function checkWarn() {
    const w = warnMs();
    if (!state || state.gate || state.pausedAt || !w) return;
    const b = block();
    // Sin aviso en las pausas guiadas (van por ciclos) ni en bloques muy cortos
    if (!b || b.endWarned || b.pause || b.plannedMs < w + 120000) return;
    const left = remainingMs();
    if (left > w || left <= 3000) return;
    b.endWarned = true;
    persist();
    const next = state.blocks[state.index + 1];
    const mins = Math.round(w / 60000);
    const title = (mins === 1 ? 'Queda 1 minuto' : 'Quedan ' + mins + ' minutos') + ': ' + b.name;
    const body = next ? 'Después: ' + next.name + ' (' + U.fmtHuman(next.plannedMs) + ')' : 'Es el último bloque de la sesión.';
    if (document.hidden) {
      Notify.show(title, body, false, { tag: 'mir2027-warn', renotify: true });
    } else {
      UI.toast('⏳ ' + title);
      Sound.phase();
    }
  }
  Runner.armWarn = armWarn;

  /* ── Bucle ─────────────────────────────────────────────── */
  function startLoop() {
    stopLoop();
    timer = setInterval(tick, 120);
  }
  function stopLoop() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  function tick() {
    if (!state) return;
    // Descanso programado a una hora (el almuerzo): llega su momento
    if (state.plannedBreak && !state.gate && Date.now() >= state.plannedBreak.at) {
      const pb = state.plannedBreak;
      if (Runner.insertBreakNow(pb.minutes, pb.name, true)) { state.plannedBreak = null; persist(); return; }
    }
    render();
    PiP.update(Runner.snapshot());

    if (state.gate || state.pausedAt) { Game.tick(state); maybePersist(); return; }
    Game.tick(state);

    const left = remainingMs();
    const secs = Math.ceil(left / 1000);
    if (Store.data.settings.finalBeeps && secs <= 5 && secs > 0 && secs !== lastBeepSecond) {
      lastBeepSecond = secs;
      Sound.tick();
    }
    if (left <= 0) {
      const cb = block();
      // Modo flow: el tiempo se cumple pero el bloque sigue hasta que digas «Terminar»
      if (cb && cb.flow && !cb.isBreak) {
        if (!cb.flowNotified) {
          cb.flowNotified = true;
          Sound.phase();
          UI.toast('⏱ Tiempo cumplido · sigue mientras estés en racha y pulsa «✓ Hecho» al acabar');
          Notify.show('Tiempo cumplido: ' + cb.name, 'Sigue contando como tiempo extra hasta que lo termines.');
          persist();
        }
      } else completeBlock();
    } else checkWarn();
    maybePersist();
  }

  function maybePersist() {
    const now = Date.now();
    if (now - lastPersist > 1000) { persist(); lastPersist = now; }
  }

  function persist() {
    if (state && !state.finished) Store.saveRun(state);
  }

  /* ── Pausa = distracción ───────────────────────────────── */
  /** Pausas del bloque actual, incluida la que esté en curso. */
  function pauseCount() {
    const b = block();
    if (!b) return 0;
    const done = b.distractions.filter(function (d) { return d.type === 'pause'; }).length;
    return done + (state.pausedAt ? 1 : 0);
  }
  Runner.pauseCount = pauseCount;

  Runner.togglePause = function () {
    if (!state || state.gate) return;
    if (state.pausedAt) Runner.resume();
    else Runner.requestPause();
  };

  /**
   * Pausar cuesta un poco a propósito: hay que confirmarlo y el botón tarda
   * unos segundos en habilitarse, mientras el reloj sigue corriendo. Así una
   * pausa impulsiva da tiempo a pensarla. Se ajusta o se quita en Ajustes.
   */
  Runner.requestPause = function (skipFriction) {
    if (!state || state.gate || state.pausedAt) return;
    const cfg = Store.data.settings;
    const seconds = cfg.pauseFriction || 0;
    const limit = cfg.pauseLimit || 0;
    const done = pauseCount();
    if (skipFriction || (!seconds && !(limit && done >= limit))) { Runner.pause(); return; }

    let left = seconds;
    let btn = null;
    let ticker = null;

    UI.modal({
      title: '¿Seguro que quieres pausar?',
      sub: 'El reloj sigue corriendo mientras decides. La pausa se registrará como distracción.',
      build: function () {
        const frag = document.createDocumentFragment();
        frag.appendChild(U.el('p', {
          class: 'pause-count',
          text: done
            ? 'Llevas ' + U.plural(done, 'pausa', 'pausas') + ' en este bloque' +
              (limit ? ' de un máximo recomendado de ' + limit + '.' : '.')
            : 'Sería la primera pausa de este bloque.'
        }));
        if (limit && done >= limit) {
          frag.appendChild(U.el('p', {
            class: 'pause-warn',
            text: 'Ya has llegado a tu tope. Si puedes aguantar hasta el final del bloque, aguanta.'
          }));
        }
        return frag;
      },
      actions: function (close) {
        btn = U.el('button', {
          class: 'btn btn--danger-ghost',
          text: left ? 'Pausar (' + left + ')' : 'Pausar',
          disabled: left ? true : null,
          onclick: function () { close('pause'); }
        });
        if (left) {
          ticker = setInterval(function () {
            left -= 1;
            if (left > 0) { btn.textContent = 'Pausar (' + left + ')'; return; }
            clearInterval(ticker);
            ticker = null;
            btn.textContent = 'Pausar';
            btn.disabled = false;
          }, 1000);
        }
        return [
          btn,
          U.el('button', { class: 'btn btn--primary', text: 'Seguir estudiando', onclick: function () { close('keep'); } })
        ];
      }
    }).then(function (result) {
      if (ticker) clearInterval(ticker);
      if (result === 'pause') Runner.pause();
    });
  };

  Runner.pause = function () {
    if (!state || state.pausedAt || state.gate) return;
    const b = block();
    b.elapsedBefore = elapsedMs();
    state.runningSince = null;
    state.pausedAt = Date.now();
    Sound.distraction();
    Game.lose(state, 'pausa');
    document.getElementById('stage').classList.add('is-paused');
    document.getElementById('btnPause').textContent = 'Reanudar';
    showChrome(true);
    persist();
    tick();
  };

  Runner.resume = function () {
    if (!state || !state.pausedAt) return;
    const b = block();
    const ms = Date.now() - state.pausedAt;
    const entry = { type: 'pause', at: state.pausedAt, ms: ms, count: 1, reasons: [], freeText: null };
    b.distractions.push(entry);
    state.pausedAt = null;
    state.runningSince = Date.now();
    document.getElementById('stage').classList.remove('is-paused');
    document.getElementById('btnPause').textContent = 'Pausar';
    Sound.resume();
    persist();
    tick();
    armWarn();
    if (Store.data.settings.askDistractions && ms > 8000) {
      askReason(entry, 'Distracción de ' + U.fmtHuman(entry.ms),
        '¿Qué ha sido? Puedes marcar varias razones; el temporizador ya está corriendo.');
    }
  };

  /**
   * Razón de una distracción (opcional, el reloj sigue corriendo).
   * Lo elegido se guarda al cerrar de cualquier forma —botón, Esc o clic fuera—
   * para no perder la selección por descuido; «Sin razón» la descarta.
   */
  function askReason(entry, title, sub) {
    let picker;
    UI.modal({
      title: title,
      sub: sub,
      build: function () {
        picker = Reasons.picker(entry);
        return picker.node;
      },
      actions: function (close) {
        return [
          U.el('button', { class: 'btn btn--ghost', text: 'Sin razón', onclick: function () { close('none'); } }),
          U.el('button', { class: 'btn btn--primary', text: 'Guardar', onclick: function () { close('save'); } })
        ];
      }
    }).then(function (result) {
      if (result === 'none') Reasons.apply(entry, { reasons: [], freeText: null });
      else Reasons.apply(entry, picker.value);
      persist();
      tick();
    });
  }

  /** Distracción registrada sin parar el reloj. */
  Runner.quickDistraction = function () {
    if (!state || state.gate || Game.causeOpen()) return;
    const b = block();
    const entry = { type: 'quick', at: Date.now(), ms: 0, count: 1, reasons: [], freeText: null };
    b.distractions.push(entry);
    Sound.distraction();
    persist();
    tick();
    // Con el menú de causas: primero eliges qué fue (un toque) y eso es lo que
    // golpea al avatar; sin más preguntas después.
    if (Game.enabled() && Game.settings().causeFirst !== false) {
      Game.pickCause().then(function (cause) {
        // «Era un pensamiento»: se anota y no cuenta como distracción
        if (cause === 'park') {
          b.distractions = b.distractions.filter(function (d) { return d !== entry; });
          persist(); tick();
          Runner.parkThought();
          return;
        }
        if (cause) { Reasons.apply(entry, { reasons: [cause], freeText: null }); persist(); tick(); }
        if (!state || state.finished) return;
        Game.lose(state, 'distracción', { halves: 2, cause: cause });
      });
      return;
    }
    // Sin menú: primero el golpe; después, el registro.
    Game.lose(state, 'distracción', { halves: 2 }).then(function () {
      if (!state || state.finished || state.gate) return;
      if (!Store.data.settings.askReasonQuick) {
        UI.toast('Distracción registrada (sin parar el reloj)');
        return;
      }
      askReason(entry, 'Distracción registrada', 'El reloj no se ha parado. ¿Por qué ha sido? (opcional)');
    });
  };

  /* ── Fin de bloque ─────────────────────────────────────── */
  function completeBlock(skipped) {
    const b = block();
    if (!b || state.gate) return;
    // El cierre de diálogos va DESPUÉS de marcar el bloque: al cerrarse, el
    // foco vuelve a donde estaba y eso puede disparar un `change` pendiente
    // que volvería a entrar aquí antes de tiempo.
    b.elapsedBefore = elapsedMs();
    b.endedAt = Date.now();
    b.status = skipped ? 'skipped' : 'done';
    state.runningSince = null;
    state.pausedAt = null;
    state.gate = true;
    stopLoop();
    if (global.Lost) Lost.renderToday();
    // Si quedaba abierto un diálogo opcional (la razón de una distracción
    // rápida, el panel de bloques…), se cierra para no apilarlo con este.
    UI.closeTransient();
    document.getElementById('stage').classList.remove('is-paused');
    document.getElementById('btnPause').textContent = 'Pausar';
    if (!skipped) {
      Sound.end();
      // Al terminar un bloque, un solo sonido: el de siempre (misiones, logros
      // o niveles que salten ahora se ven, pero no suenan encima)
      Sound.quiet(2500);
      const next = state.blocks[state.index + 1];
      Notify.show('Bloque terminado: ' + b.name,
        next ? 'Siguiente: ' + next.name + ' (' + U.fmtHuman(next.plannedMs) + ')' : 'Era el último bloque de la sesión.');
    }
    persist();
    render();
    PiP.update(Runner.snapshot());
    showChrome(true);

    // Pausa guiada completa: descansar bien cura medio corazón.
    if (!skipped && b.isBreak && b.pause) Game.restDone(state, b);

    // Descanso largo (almuerzo…): no se sigue solo; se espera y se mide
    // cuánto tardas en volver.
    if (!skipped && isLongBreak(b)) { awaitReturn(b); return; }

    // Pausa metida a mitad de un bloque: se vuelve a él en el acto, sin
    // preguntas, con el tiempo que le quedaba.
    if (b.resumes) {
      if (state.index + 1 < state.blocks.length) { state.index++; beginBlock(); }
      else Runner.finish('completada');
      return;
    }

    const proceed = function () {
      // La sesión puede haberse terminado mientras el diálogo estaba abierto.
      if (!state || state.finished) return;
      // Bloque sin ninguna distracción, ni siquiera declarada: vida extra.
      if (!skipped) Game.blockDone(state, b);
      if (state.index + 1 < state.blocks.length) {
        if (Store.data.settings.autoNext) { state.index++; beginBlock(); }
        else showGate();
      } else {
        Runner.finish('completada');
      }
    };

    const cfg = Store.data.settings;
    const hasNext = state.index + 1 < state.blocks.length;
    const offerPause = cfg.offerPause !== false && hasNext && !b.isBreak && Store.data.pauses.length;
    if (cfg.askDistractions || offerPause) {
      askAfterBlock(b, offerPause).then(function () {
        // Si se declararon distracciones, la escena del golpe va antes de seguir.
        const fx = pendingFx || Promise.resolve();
        pendingFx = null;
        return fx;
      }).then(proceed);
    }
    else proceed();
  }

  /**
   * Al terminar un bloque: registrar lo que no quedó anotado y, si quieres,
   * meter una pausa guiada antes de seguir.
   */
  function askAfterBlock(b, offerPause) {
    let count = 0;
    let minutes = 0;
    let picker;
    let pausePicker = null;
    let topicId = b.topicId || '';
    const ask = Store.data.settings.askDistractions;

    return UI.modal({
      title: 'Bloque terminado: ' + b.name,
      sub: ask
        ? 'Registradas ' + U.plural(blockDistractionCountFor(b), 'distracción', 'distracciones') + ' (' + U.fmtHuman(distractionMsFor(b)) + '). ¿Hubo alguna más que no quedó registrada?'
        : 'Antes de seguir con el siguiente bloque.',
      dismissible: false,
      build: function () {
        const frag = document.createDocumentFragment();

        // Las distracciones anotadas sin parar el reloj: cuánto costaron.
        const quick = (b.distractions || []).filter(function (d) {
          return d.type === 'quick' && !d.ms;
        });
        if (quick.length && Store.data.settings.askQuickCost !== false) {
          const fq = U.el('div', { class: 'field' });
          fq.appendChild(U.el('label', {
            text: U.plural(quick.length, 'distracción anotada', 'distracciones anotadas') + ' sin parar el reloj: ¿cuánto te costaron?'
          }));
          const perDefault = Store.data.settings.quickMinutes || 2;
          quick.forEach(function (d) {
            const labels = Store.reasonLabels(d);
            const input = U.el('input', {
              type: 'number', min: '0', max: '120', step: '1', value: String(perDefault),
              'aria-label': 'Minutos de la distracción de las ' + U.fmtClock(new Date(d.at)),
              onchange: function () {
                d.ms = U.clamp(parseInt(input.value, 10) || 0, 0, 120) * 60000;
                input.value = String(Math.round(d.ms / 60000));
                persist();
              }
            });
            d.ms = perDefault * 60000;   // por defecto ya descuentan
            fq.appendChild(U.el('div', { class: 'quick-row' }, [
              U.el('span', { class: 'quick-row__when', text: U.fmtClock(new Date(d.at)) }),
              U.el('span', { class: 'quick-row__what', text: labels.length ? labels.join(' · ') : 'sin razón' }),
              input,
              U.el('span', { class: 'qitem__unit', text: 'min' })
            ]));
          });
          fq.appendChild(U.el('p', {
            class: 'hint',
            text: 'Ese tiempo se resta del tiempo efectivo del bloque, porque el reloj siguió corriendo.'
          }));
          frag.appendChild(fq);
          persist();
        }

        if (offerPause) {
          const fp = U.el('div', { class: 'field' });
          fp.appendChild(U.el('label', { text: '¿Quieres una pausa antes de seguir?' }));
          pausePicker = Pauses.picker();
          fp.appendChild(pausePicker.node);
          frag.appendChild(fp);
        }

        if (!ask) return frag;

        if (!b.isBreak) {
          const ft = U.el('div', { class: 'field' });
          ft.appendChild(U.el('label', { text: '¿Qué tema has trabajado?' }));
          ft.appendChild(Topics.select(topicId, function (value) { topicId = value; }));
          frag.appendChild(ft);
        }

        const f1 = U.el('div', { class: 'field' });
        f1.appendChild(U.el('label', { text: '¿Cuántas distracciones no registradas?' }));
        const out = U.el('output', { text: '0' });
        const dec = U.el('button', { class: 'btn btn--ghost btn--sm', type: 'button', text: '−', onclick: function () { count = Math.max(0, count - 1); out.textContent = String(count); } });
        const inc = U.el('button', { class: 'btn btn--ghost btn--sm', type: 'button', text: '+', onclick: function () { count += 1; out.textContent = String(count); } });
        f1.appendChild(U.el('div', { class: 'counter' }, [dec, out, inc]));
        frag.appendChild(f1);

        const f2 = U.el('div', { class: 'field' });
        f2.appendChild(U.el('label', { text: 'Tiempo perdido aproximado (minutos)' }));
        const mins = U.el('input', { type: 'number', min: '0', max: '240', step: '1', value: '0' });
        mins.addEventListener('input', function () { minutes = U.clamp(parseInt(mins.value, 10) || 0, 0, 240); });
        f2.appendChild(mins);
        frag.appendChild(f2);

        const f3 = U.el('div', { class: 'field' });
        f3.appendChild(U.el('label', { text: 'Razón (opcional)' }));
        picker = Reasons.picker(null);
        f3.appendChild(picker.node);
        frag.appendChild(f3);

        return frag;
      },
      actions: function (close) {
        return [
          U.el('button', {
            class: 'btn btn--ghost', text: ask ? 'Ninguna más' : 'Seguir sin pausa',
            onclick: function () {
              b.topicId = topicId;
              applyChosenPause(pausePicker);
              persist();
              close(false);
            }
          }),
          U.el('button', {
            class: 'btn btn--primary', text: ask ? 'Registrar y seguir' : 'Continuar',
            onclick: function () {
              b.topicId = topicId;
              applyChosenPause(pausePicker);
              if (!ask) { persist(); close(true); return; }
              const chosen = picker.value;
              if (count > 0 || minutes > 0 || chosen.reasons.length || chosen.freeText) {
                b.distractions.push({
                  type: 'post', at: Date.now(), ms: minutes * 60000,
                  count: Math.max(count, 1),
                  reasons: chosen.reasons,
                  freeText: chosen.freeText
                });
                pendingFx = Game.lose(state, 'declarada', { halves: Game.declaredHalves(count, minutes), cause: chosen.reasons[0] });
                persist();
              }
              close(true);
            }
          })
        ];
      }
    });
  }

  /** Mete la pausa elegida justo antes del siguiente bloque. */
  function applyChosenPause(pausePicker) {
    if (!pausePicker || !state || state.finished) return;
    const choice = pausePicker.value;
    if (!choice) return;
    const pauseBlock = Pauses.toBlock(choice.pause, choice.amount);
    state.blocks.splice(state.index + 1, 0, pauseBlock);
    timelineSig = '';   // la tira tiene que redibujarse con el bloque nuevo
    persist();
  }

  function distractionMsFor(b) {
    return b.distractions.reduce(function (a, d) { return a + (d.ms || 0); }, 0);
  }
  function blockDistractionCountFor(b) {
    return b.distractions.reduce(function (a, d) { return a + (d.count || 1); }, 0);
  }

  /** Pantalla de espera entre bloques cuando el avance automático está desactivado. */
  function showGate() {
    const next = state.blocks[state.index + 1];
    render();
    UI.modal({
      title: next ? 'Siguiente: ' + next.name : 'Sesión terminada',
      sub: next ? U.fmtHuman(next.plannedMs) + ' · empieza cuando estés listo' : '',
      dismissible: false,
      actions: function (close) {
        const acts = [];
        if (next) {
          acts.push(U.el('button', {
            class: 'btn btn--primary', text: 'Empezar bloque',
            onclick: function () { close(true); state.index++; beginBlock(); }
          }));
        }
        acts.unshift(U.el('button', {
          class: 'btn btn--ghost', text: 'Terminar sesión',
          onclick: function () { close(false); Runner.finish('terminada antes de tiempo'); }
        }));
        return acts;
      }
    });
  }

  /* ── Descansos largos (almuerzo, comida…) ───────────────── */
  function isLongBreak(b) {
    return !!b && (b.longBreak || (b.isBreak && !b.pause && b.plannedMs >= 10 * 60000));
  }

  /**
   * Mete un descanso largo ahora: el bloque en curso se parte y, al volver,
   * sigue con lo que le quedaba. Al terminar el descanso no se arranca solo:
   * se mide cuánto tardas en volver.
   */
  Runner.insertBreakNow = function (minutes, name, scheduled) {
    if (!state || state.finished || state.gate) return false;
    const b = block();
    if (!b || b.isBreak) { if (!scheduled) UI.toast('Ya estás en un descanso'); return false; }
    const now = Date.now();
    if (state.pausedAt) {
      b.distractions.push({ type: 'pause', at: state.pausedAt, ms: now - state.pausedAt, count: 1, reasons: [], freeText: null });
      state.pausedAt = null;
      document.getElementById('stage').classList.remove('is-paused');
      document.getElementById('btnPause').textContent = 'Pausar';
    }
    const elapsed = elapsedMs();
    const rest = Math.max(0, b.plannedMs - elapsed);
    b.elapsedBefore = elapsed;
    b.plannedMs = Math.max(elapsed, 1000);
    b.endedAt = now;
    b.status = 'split';
    state.runningSince = null;
    stopLoop();
    const pending = b.distractions.filter(function (d) { return d.type === 'quick' && !d.ms; });
    b.distractions = b.distractions.filter(function (d) { return !(d.type === 'quick' && !d.ms); });
    const brk = {
      uid: U.uid('b'), presetId: null, name: name || 'Descanso', color: '#e0a526', topicId: '',
      isBreak: true, longBreak: true, pause: null, resumes: true,
      plannedMs: Math.round(U.clamp(minutes, 1, 240) * 60000),
      elapsedBefore: 0, startedAt: null, endedAt: null, status: 'pending', distractions: []
    };
    const insert = [brk];
    if (rest >= 1000 || b.flow) {
      insert.push({
        uid: U.uid('b'), presetId: b.presetId, name: b.name, color: b.color, topicId: b.topicId || '',
        isBreak: false, continues: b.uid, flow: b.flow, plannedMs: Math.max(rest, 60000), elapsedBefore: 0,
        startedAt: null, endedAt: null, status: 'pending', distractions: pending
      });
    }
    state.blocks.splice.apply(state.blocks, [state.index + 1, 0].concat(insert));
    timelineSig = '';
    UI.closeTransient();
    state.index++;
    beginBlock();
    UI.toast('🍽 ' + brk.name + ' · ' + U.fmtHuman(brk.plannedMs) + '. Al acabar te aviso y mido cuánto tardas en volver');
    return true;
  };

  /** Programa un descanso largo a una hora (p. ej. el almuerzo a las 14:00). */
  Runner.planBreak = function (hhmm, minutes, name) {
    if (!state) return;
    const parts = String(hhmm).split(':');
    const d = new Date();
    d.setHours(parseInt(parts[0], 10) || 0, parseInt(parts[1], 10) || 0, 0, 0);
    if (d.getTime() < Date.now() - 60000) d.setDate(d.getDate() + 1);
    state.plannedBreak = { at: d.getTime(), minutes: minutes, name: name || 'Descanso' };
    persist();
    UI.toast('🍽 ' + (name || 'Descanso') + ' programado a las ' + U.fmtClock(d) + ' (' + U.plural(minutes, 'minuto', 'minutos') + ')');
  };
  Runner.cancelPlannedBreak = function () { if (state) { state.plannedBreak = null; persist(); } };

  /** Fin del descanso largo: espera a que vuelvas y mide el retraso. */
  function awaitReturn(b) {
    if (!state.lateSince) { state.lateSince = b.endedAt || Date.now(); persist(); }
    const since = state.lateSince;
    let counter = null, ticker = null, reminder = null;
    reminder = setTimeout(function () {
      Notify.show('Llevas 5 min de retraso', 'Tu ' + b.name.toLowerCase() + ' terminó a las ' + U.fmtClock(new Date(since)) + '. ¡A estudiar!', true);
    }, Math.max(1000, since + 5 * 60000 - Date.now()));
    UI.modal({
      title: '⏰ Fin del ' + b.name.toLowerCase(),
      sub: 'Terminó a las ' + U.fmtClock(new Date(since)) + '. Desde entonces cuenta el retraso: más de 1 minuto cuesta vida y va al tiempo perdido.',
      dismissible: false,
      build: function () {
        counter = U.el('div', { class: 'late-counter', text: '0:00' });
        const paint = function () {
          const ms = Date.now() - ((state && state.lateSince) || since);
          counter.textContent = (ms > 60000 ? '+' : '') + U.fmt(ms);
          counter.classList.toggle('is-late', ms > 60000);
        };
        paint();
        ticker = setInterval(paint, 500);
        return U.el('div', { class: 'late-box' }, [U.el('span', { class: 'late-box__label', text: 'Tiempo desde el final' }), counter]);
      },
      actions: function (close) {
        return [
          U.el('button', { class: 'btn btn--ghost', text: 'Terminar sesión', onclick: function () { close(false); } }),
          U.el('button', { class: 'btn btn--primary', text: 'Volver a estudiar', onclick: function () { close(true); } })
        ];
      }
    }).then(function (back) {
      clearInterval(ticker); clearTimeout(reminder);
      if (!state || state.finished) return;
      const late = Date.now() - (state.lateSince || since);
      state.lateSince = null;
      b.lateMs = late;
      if (!back) { Runner.finish('terminada en el descanso'); return; }
      if (state.index + 1 >= state.blocks.length) { Runner.finish('completada'); return; }
      state.index++;
      const nb = block();
      beginBlock();
      if (late > 60000) {
        nb.distractions.push({ type: 'late', at: since, ms: late, count: 1, reasons: [], freeText: 'Vuelta tardía: ' + b.name });
        persist();
        Game.lose(state, 'distracción', { halves: Math.min(6, Math.ceil(late / (5 * 60000))), title: '¡Llegas tarde!' });
        UI.toast('⏰ Vuelves ' + U.fmtHuman(late) + ' tarde · va al tiempo perdido');
      } else {
        Sound.phase();
        UI.toast('⏱ ¡Puntual! Vuelves a tu hora');
      }
    });
  }

  /* ── Aparcar pensamientos ────────────────────────────────── */
  const THOUGHTS_KEY = 'mir2027.thoughts.v1';
  function allThoughts() { try { return JSON.parse(localStorage.getItem(THOUGHTS_KEY) || '[]'); } catch (e) { return []; } }
  function saveThoughts(list) { try { localStorage.setItem(THOUGHTS_KEY, JSON.stringify(list.slice(-200))); } catch (e) { /* noop */ } }
  Runner.thoughts = function () { return allThoughts(); };
  function paintThoughtBtn() {
    const btn = document.querySelector('#btnThought .ctrl__count');
    const n = state && state.thoughts ? state.thoughts.length : 0;
    if (btn) btn.textContent = n ? ' ' + n : '';
  }
  /**
   * Anota en pocos segundos lo que te ronda la cabeza («llamar al banco») sin
   * parar el reloj y sin coste: así deja de distraerte. Se repasa al final.
   */
  Runner.parkThought = function () {
    if (!state || state.finished) return;
    let input;
    UI.modal({
      title: '💭 Aparcar un pensamiento',
      sub: 'Escríbelo y sigue: el reloj no se para y no cuesta vida. Lo verás al terminar la sesión.',
      build: function (close) {
        input = U.el('input', { type: 'text', class: 'thought-input', maxlength: '140', placeholder: 'p. ej. llamar al banco, mirar el examen de 2019…',
          onkeydown: function (e) { if (e.key === 'Enter') { e.preventDefault(); close('save'); } } });
        setTimeout(function () { input.focus(); }, 30);
        return input;
      },
      actions: function (close) {
        return [
          U.el('button', { class: 'btn btn--ghost', text: 'Cancelar', onclick: function () { close(null); } }),
          U.el('button', { class: 'btn btn--primary', text: 'Aparcar', onclick: function () { close('save'); } })
        ];
      }
    }).then(function (r) {
      const text = input && input.value.trim();
      if (r !== 'save' || !text || !state) return;
      const t = { id: U.uid('th'), at: Date.now(), text: text, block: (block() || {}).name || '', done: false };
      state.thoughts = (state.thoughts || []).concat([t]);
      saveThoughts(allThoughts().concat([t]));
      persist();
      paintThoughtBtn();
      UI.toast('💭 Aparcado. Sigue con lo tuyo');
    });
  };
  /** Lista de pensamientos aparcados, con casillas para marcarlos como hechos. */
  Runner.thoughtsNode = function (list) {
    const box = U.el('div', { class: 'thoughts' }, [U.el('strong', { class: 'thoughts__title', text: '💭 Pensamientos aparcados' })]);
    const ul = U.el('ul', { class: 'thoughts__list' });
    list.forEach(function (t) {
      const cb = U.el('input', { type: 'checkbox', checked: t.done ? true : null, onchange: function () {
        const all = allThoughts();
        all.forEach(function (x) { if (x.id === t.id) x.done = cb.checked; });
        t.done = cb.checked;
        saveThoughts(all);
      } });
      ul.appendChild(U.el('li', {}, [U.el('label', {}, [cb, U.el('span', { text: t.text })]), U.el('small', { text: U.fmtClock(new Date(t.at)) + (t.block ? ' · ' + t.block : '') })]));
    });
    box.appendChild(ul);
    return box;
  };

  /* ── Atajos: modo flow y minutos ───────────────────────── */
  Runner.toggleFlow = function () {
    if (!state || state.finished || state.gate) return;
    const b = block();
    if (!b) return;
    if (b.isBreak) return { icon: '🌊', text: 'El modo flow es para bloques de estudio', off: true };
    b.flow = !b.flow;
    b.flowNotified = false;
    persist(); tick();
    return b.flow ? { icon: '🌊', text: 'Modo flow activado', sub: 'Al llegar a 0 sigue contando · H para terminar' }
      : { icon: '🌊', text: 'Modo flow desactivado', sub: 'El bloque termina al llegar a 0', off: true };
  };
  /** Suma o resta minutos a lo que queda del bloque (nunca menos de 1 min). */
  Runner.addMinutes = function (delta) {
    if (!state || state.finished || state.gate) return;
    const b = block();
    if (!b) return;
    const left = Math.max(0, b.plannedMs - elapsedMs());
    const next = Math.max(60000, left + delta * 60000);
    b.plannedMs = elapsedMs() + next;
    b.flowNotified = false; b.endWarned = false;
    persist(); tick(); armWarn();
    return { icon: delta > 0 ? '⏫' : '⏬', text: (delta > 0 ? '+' : '−') + Math.abs(delta) + ' min', sub: 'Quedan ' + U.fmtHuman(next) };
  };

  /* ── Ajuste rápido del bloque (tocar el reloj) ─────────── */
  /** Termina el bloque ya, como hecho (no saltado): «lo terminé antes». */
  Runner.doneNow = function () {
    if (!state || state.gate || state.finished) return;
    if (state.pausedAt) Runner.resume();
    completeBlock(false);
  };

  /**
   * Panel para cambiar el tiempo sin ir de 5 en 5: deslizador de lo que queda,
   * terminar ya, modo flow (seguir contando al llegar a 0), descanso largo y
   * los minutos de los bloques siguientes, escritos directamente.
   */
  Runner.openAdjust = function () {
    if (!state || state.finished || state.gate) return;
    const b = block();
    if (!b) return;
    showChrome('stick');
    const el0 = elapsedMs();
    UI.modal({
      title: '⏱ ' + b.name,
      sub: 'Llevas ' + U.fmtHuman(el0) + '. Cambia lo que queda o termina cuando hayas acabado.',
      build: function (close) {
        const frag = document.createDocumentFragment();
        // Lo que queda, con deslizador
        const leftMin = Math.max(0, Math.round((b.plannedMs - elapsedMs()) / 60000));
        const max = Math.max(180, leftMin + 60);
        const out = U.el('strong', { class: 'adjust__big', text: U.fmtHuman(leftMin * 60000) });
        const slider = U.el('input', { type: 'range', class: 'adjust__range', min: '0', max: String(max), step: '1', value: String(leftMin),
          oninput: function () { out.textContent = slider.value === '0' ? 'terminar ya' : U.fmtHuman(slider.value * 60000); },
          onchange: function () { apply(+slider.value); } });
        function apply(min) {
          if (min <= 0) { close(true); Runner.doneNow(); return; }
          b.plannedMs = Math.max(60000, elapsedMs() + min * 60000);
          b.flowNotified = false;
          b.endWarned = false;
          persist(); tick(); armWarn();
          out.textContent = U.fmtHuman(min * 60000);
          slider.value = String(min);
        }
        frag.appendChild(U.el('div', { class: 'adjust__row' }, [U.el('span', { class: 'adjust__label', text: 'Queda' }), out]));
        frag.appendChild(slider);
        const chips = U.el('div', { class: 'chips adjust__chips' });
        [[-15, '−15'], [-5, '−5'], [5, '+5'], [15, '+15'], [30, '+30'], [60, '+1 h']].forEach(function (c) {
          chips.appendChild(U.el('button', { class: 'chip', type: 'button', text: c[1] + (Math.abs(c[0]) < 60 ? ' min' : ''),
            onclick: function () { apply(Math.max(0, Math.round((b.plannedMs - elapsedMs()) / 60000) + c[0])); } }));
        });
        frag.appendChild(chips);

        // Modo flow
        const flow = U.el('input', { type: 'checkbox', checked: b.flow ? true : null,
          onchange: function () { b.flow = flow.checked; b.flowNotified = false; persist(); tick(); } });
        frag.appendChild(U.el('div', { class: 'setting adjust__flow' }, [
          U.el('div', { class: 'setting__txt' }, [U.el('span', { text: 'Al llegar a 0, seguir contando' }),
            U.el('small', { text: 'Modo flow: si estás en racha, el bloque no se corta; cuenta el tiempo extra hasta que pulses «✓ Hecho».' })]),
          U.el('label', { class: 'switch' }, [flow, U.el('i')])
        ]));

        // Bloques siguientes: minutos escritos directamente
        const nexts = state.blocks.slice(state.index + 1).map(function (x, k) { return [x, state.index + 1 + k]; }).filter(function (x) { return !x[0].pause; });
        if (nexts.length) {
          const box = U.el('div', { class: 'adjust__next' }, [U.el('span', { class: 'adjust__label', text: 'Después' })]);
          nexts.slice(0, 6).forEach(function (x) {
            const inp = U.el('input', { type: 'number', min: '1', max: '600', step: '1', value: String(Math.round(x[0].plannedMs / 60000)),
              'aria-label': 'Minutos de ' + x[0].name,
              onchange: function () { Runner.setBlockMinutes(x[1], U.clamp(parseInt(inp.value, 10) || 1, 1, 600)); } });
            box.appendChild(U.el('label', { class: 'adjust__nextrow' }, [
              U.el('span', { class: 'hblock__dot', style: { background: x[0].color } }), U.el('span', { text: x[0].name }), inp, U.el('small', { text: 'min' })
            ]));
          });
          frag.appendChild(box);
        }

        // Descanso largo: ahora o a una hora
        const brk = U.el('details', { class: 'adjust__break' + (state.plannedBreak ? ' is-planned' : '') });
        brk.appendChild(U.el('summary', { text: state.plannedBreak
          ? '🍽 ' + state.plannedBreak.name + ' a las ' + U.fmtClock(new Date(state.plannedBreak.at)) + ' (' + state.plannedBreak.minutes + ' min)'
          : '🍽 Descanso largo (almuerzo, comida…)' }));
        let bname = 'Almuerzo', bmin = 30;
        const names = U.el('div', { class: 'chips' });
        ['Almuerzo', 'Comida', 'Cena', 'Café', 'Merienda', 'Siesta', 'Ejercicio', 'Meditar', 'Paseo', 'Recado'].forEach(function (n) {
          names.appendChild(U.el('button', { class: 'chip' + (n === bname ? ' is-active' : ''), type: 'button', text: n,
            onclick: function () { bname = n; names.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('is-active', c.textContent === n); }); } }));
        });
        const mins = U.el('input', { type: 'number', min: '5', max: '240', step: '5', value: '30', class: 'num-setting', onchange: function () { bmin = U.clamp(parseInt(mins.value, 10) || 30, 5, 240); mins.value = String(bmin); } });
        const at = U.el('input', { type: 'time', class: 'num-setting adjust__time', value: '14:00' });
        brk.appendChild(names);
        brk.appendChild(U.el('div', { class: 'adjust__brow' }, [U.el('span', { text: 'Durante' }), mins, U.el('small', { text: 'min' })]));
        brk.appendChild(U.el('div', { class: 'adjust__brow' }, [
          U.el('button', { class: 'btn btn--primary btn--sm', type: 'button', text: 'Empezar ahora',
            onclick: function () { close(true); Runner.insertBreakNow(bmin, bname); } }),
          U.el('span', { text: 'o a las' }), at,
          U.el('button', { class: 'btn btn--ghost btn--sm', type: 'button', text: 'Programar',
            onclick: function () { Runner.planBreak(at.value, bmin, bname); close(true); } }),
          state.plannedBreak ? U.el('button', { class: 'btn btn--ghost btn--sm', type: 'button', text: 'Quitar el programado',
            onclick: function () { Runner.cancelPlannedBreak(); close(true); } }) : null
        ]));
        frag.appendChild(brk);
        return frag;
      },
      actions: function (close) {
        return [
          U.el('button', { class: 'btn btn--ghost', text: '✓ Terminar bloque ya', onclick: function () { close(true); Runner.doneNow(); } }),
          U.el('button', { class: 'btn btn--primary', text: 'Listo', onclick: function () { close(true); } })
        ];
      }
    }).then(function () { showChrome(); });
  };

  /* ── Bloques de la sesión en marcha ────────────────────── */
  /**
   * Cambia la duración de un bloque sin tocar lo ya transcurrido: el bloque en
   * curso no se reinicia. Si el tiempo nuevo es menor que el ya consumido, el
   * bloque termina en el siguiente tic, que es lo que significa recortarlo.
   */
  Runner.setBlockMinutes = function (index, minutes) {
    if (!state) return;
    const b = state.blocks[index];
    if (!b || index < state.index) return;
    b.plannedMs = U.clamp(Math.round(minutes * 60000), 60000, 600 * 60000);
    persist();
    tick();
  };

  /** Cambia los ciclos o rondas de una pausa guiada; la duración sale exacta. */
  Runner.setPauseAmount = function (index, amount) {
    if (!state) return;
    const b = state.blocks[index];
    if (!b || !b.pause || index < state.index) return;
    // Con ejercicios sorteados se repite la misma tanda: solo cambian las rondas.
    Pauses.setAmount(b.pause, amount);
    b.plannedMs = Math.max(5, Store.pauseSeconds(b.pause)) * 1000;
    persist();
    tick();
  };

  Runner.moveBlock = function (index, delta) {
    if (!state) return;
    const to = index + delta;
    // Solo se reordena lo que aún no ha empezado.
    if (index <= state.index || to <= state.index || to >= state.blocks.length) return;
    const arr = state.blocks;
    const tmp = arr[index]; arr[index] = arr[to]; arr[to] = tmp;
    persist();
    tick();
  };

  Runner.removeBlock = function (index) {
    if (!state || index <= state.index) return;
    state.blocks.splice(index, 1);
    persist();
    tick();
  };

  /** Añade un bloque de la biblioteca al final de la sesión, ya empezada. */
  Runner.addBlock = function (presetId) {
    if (!state) return;
    const p = Store.getPreset(presetId);
    if (!p) return;
    state.blocks.push({
      uid: U.uid('b'), presetId: p.id, name: p.name, color: p.color,
      topicId: '', isBreak: !!p.isBreak,
      plannedMs: Math.round(p.minutes * 60000),
      elapsedBefore: 0, startedAt: null, endedAt: null,
      status: 'pending', distractions: []
    });
    persist();
    tick();
  };

  function breakBlockFrom(minutes) {
    const p = Store.getPreset(Store.data.settings.breakPresetId);
    return {
      uid: U.uid('b'), presetId: p ? p.id : null,
      name: p ? p.name : 'Descanso', color: p ? p.color : '#0ea5b7',
      topicId: '', isBreak: true,
      plannedMs: Math.max(1, minutes) * 60000,
      elapsedBefore: 0, startedAt: null, endedAt: null,
      status: 'pending', distractions: []
    };
  }

  /**
   * Coloca un descanso a una hora concreta, acordada con otra persona.
   * Si el bloque en curso termina más tarde, se parte: la primera mitad acaba
   * justo a esa hora y el resto se retoma después del descanso, de modo que no
   * se pierde tiempo de estudio.
   */
  Runner.scheduleBreak = function (startsAt, minutes) {
    if (!state || state.finished) return { ok: false, reason: 'no hay sesión en marcha' };
    if (state.gate) return { ok: false, reason: 'estás entre bloques' };
    const b = block();
    const untilBreak = startsAt - Date.now();
    if (untilBreak < 0) return { ok: false, reason: 'esa hora ya pasó' };
    if (b.isBreak) return { ok: false, reason: 'ya estás descansando' };

    const rest = remainingMs();
    const pause = breakBlockFrom(minutes);
    let split = false;

    if (rest > untilBreak + 5000) {
      // El bloque acaba justo a la hora acordada y el resto se retoma luego.
      const leftover = rest - untilBreak;
      b.plannedMs = elapsedMs() + untilBreak;
      const tail = {
        uid: U.uid('b'), presetId: b.presetId, name: b.name, color: b.color,
        topicId: b.topicId || '', isBreak: false,
        plannedMs: leftover, elapsedBefore: 0, startedAt: null, endedAt: null,
        status: 'pending', distractions: []
      };
      state.blocks.splice(state.index + 1, 0, pause, tail);
      split = true;
    } else {
      // Queda menos que eso: el descanso va justo detrás del bloque actual.
      state.blocks.splice(state.index + 1, 0, pause);
    }

    persist();
    tick();
    return { ok: true, split: split };
  };

  /**
   * Mete una pausa guiada AHORA, en mitad del bloque en curso. El bloque se
   * parte: lo hecho queda como primera parte, viene la pausa (cuenta como
   * descanso) y después el mismo bloque sigue con el tiempo exacto que le
   * quedaba. Al acabar la pausa no se pregunta nada: se vuelve directamente.
   */
  Runner.insertPauseNow = function (pause, amount) {
    if (!state || state.finished || state.gate) return false;
    const b = block();
    if (!b || b.isBreak || !pause) return false;

    const now = Date.now();
    // Si estaba en pausa, esa pausa se cierra como distracción, sin preguntar.
    if (state.pausedAt) {
      b.distractions.push({ type: 'pause', at: state.pausedAt, ms: now - state.pausedAt, count: 1, reasons: [], freeText: null });
      state.pausedAt = null;
      document.getElementById('stage').classList.remove('is-paused');
      document.getElementById('btnPause').textContent = 'Pausar';
    }

    const elapsed = elapsedMs();
    const rest = Math.max(0, b.plannedMs - elapsed);
    b.elapsedBefore = elapsed;
    b.plannedMs = elapsed;
    b.endedAt = now;
    b.status = 'split';
    state.runningSince = null;
    stopLoop();

    // Las distracciones sin pausa aún sin coste se preguntan al final de
    // verdad del bloque, así que viajan a la continuación.
    const pending = b.distractions.filter(function (d) { return d.type === 'quick' && !d.ms; });
    b.distractions = b.distractions.filter(function (d) { return !(d.type === 'quick' && !d.ms); });

    const pb = Pauses.toBlock(pause, amount);
    pb.resumes = true;
    const insert = [pb];
    if (rest >= 1000) {
      insert.push({
        uid: U.uid('b'), presetId: b.presetId, name: b.name, color: b.color,
        topicId: b.topicId || '', isBreak: false, continues: b.uid,
        plannedMs: rest, elapsedBefore: 0, startedAt: null, endedAt: null,
        status: 'pending', distractions: pending
      });
    }
    state.blocks.splice.apply(state.blocks, [state.index + 1, 0].concat(insert));
    timelineSig = '';
    try { localStorage.setItem(LAST_PAUSE_KEY, pause.id); } catch (e) { /* noop */ }

    UI.closeTransient();
    state.index++;
    beginBlock();
    UI.toast('Pausa: ' + pause.name + (rest >= 1000 ? ' · luego sigues con ' + U.fmtHuman(rest) + ' de ' + b.name : ''));
    return true;
  };

  const LAST_PAUSE_KEY = 'mir2027.pause.last.v1';

  /** Diálogo para elegir la pausa guiada que se mete ahora. */
  Runner.openPauseNow = function () {
    if (!state || state.finished || state.gate) return;
    const b = block();
    if (!b || b.isBreak) { UI.toast('Ya estás en un descanso'); return; }
    if (!Store.data.pauses.length) { UI.toast('No hay pausas guiadas: créalas en Ajustes'); return; }
    let last = null;
    try { last = localStorage.getItem(LAST_PAUSE_KEY); } catch (e) { /* noop */ }
    let picker;
    showChrome('stick');

    UI.modal({
      title: 'Pausa guiada ahora',
      sub: '«' + b.name + '» se detiene aquí y sigue justo después con los ' + U.fmtHuman(remainingMs()) +
        ' que le quedan. La pausa cuenta como descanso, no como distracción.',
      build: function () {
        picker = Pauses.picker({ selected: last || Store.data.pauses[0].id });
        return picker.node;
      },
      actions: function (close) {
        return [
          U.el('button', { class: 'btn btn--ghost', text: 'Seguir estudiando', onclick: function () { close(null); } }),
          U.el('button', {
            class: 'btn btn--primary', text: 'Empezar pausa',
            onclick: function () { close(picker.value); }
          })
        ];
      }
    }).then(function (choice) {
      showChrome();
      if (choice) Runner.insertPauseNow(choice.pause, choice.amount);
    });
  };

  /** Lista de todos los bloques: hechos, el actual y los que vienen. */
  Runner.openQueue = function () {
    if (!state) return;
    let refresh = null;
    let ticker = null;

    UI.modal({
      title: 'Bloques de la sesión',
      sub: 'Puedes cambiar el tiempo del bloque en curso y de los siguientes, reordenarlos, quitarlos o añadir uno más.',
      build: function (close) {
        const box = U.el('div', { class: 'qlist' });

        const foot = U.el('div', { class: 'qlist__foot' });
        function updateFoot() {
          if (!state) return;
          const restMs = sessionRemainingMs();
          U.clear(foot);
          foot.appendChild(U.el('span', { text: 'Queda ' + U.fmtHuman(restMs) }));
          foot.appendChild(U.el('span', { text: 'Terminarías a las ' + U.fmtClock(new Date(Date.now() + restMs)) }));
        }

        refresh = function () {
          if (!state) { close(null); return; }
          U.clear(box);
          state.blocks.forEach(function (b, i) { box.appendChild(queueRow(b, i, refresh, updateFoot, close)); });
          updateFoot();
          box.appendChild(foot);

          const add = U.el('select', { class: 'topic-select' });
          add.appendChild(U.el('option', { value: '', text: '+ Añadir un bloque al final…' }));
          Store.data.presets.forEach(function (p) {
            add.appendChild(U.el('option', { value: p.id, text: p.name + ' · ' + U.fmtHuman(p.minutes * 60000) }));
          });
          add.addEventListener('change', function () {
            if (!add.value) return;
            Runner.addBlock(add.value);
            refresh();
          });
          box.appendChild(add);
        };

        refresh();
        // El tiempo que queda del bloque en curso se refresca solo.
        ticker = setInterval(function () {
          const live = box.querySelector('.qrow__live');
          if (live && state) live.textContent = 'quedan ' + U.fmt(remainingMs());
        }, 1000);

        return box;
      },
      actions: function (close) {
        return [U.el('button', { class: 'btn btn--primary', text: 'Listo', onclick: function () { close(true); } })];
      }
    }).then(function () {
      if (ticker) clearInterval(ticker);
    });
  };

  function queueRow(b, i, refresh, updateFoot, close) {
    const done = i < state.index;
    const current = i === state.index;
    const row = U.el('div', {
      class: 'qrow' + (done ? ' is-done' : '') + (current ? ' is-current' : '')
    });

    const head = U.el('div', { class: 'qrow__head' }, [
      U.el('span', { class: 'qrow__dot', style: { background: b.color } }),
      U.el('span', { class: 'qrow__name', text: (i + 1) + '. ' + b.name }),
      done
        ? U.el('span', { class: 'qrow__state', text: U.fmtHuman(b.elapsedBefore) + ' · ' + statusLabel(b.status) })
        : current
          ? U.el('span', { class: 'qrow__state qrow__live', text: 'quedan ' + U.fmt(remainingMs()) })
          : U.el('span', { class: 'qrow__state', text: U.fmtHuman(b.plannedMs) })
    ]);
    row.appendChild(head);

    if (done) return row;

    const minInput = U.el('input', {
      type: 'number', min: '1', max: '600', step: '1',
      value: String(Math.round(b.plannedMs / 60000)),
      'aria-label': 'Minutos de ' + b.name,
      onchange: function () {
        Runner.setBlockMinutes(i, parseInt(minInput.value, 10) || 1);
        minInput.value = String(Math.round(b.plannedMs / 60000));
        updateFoot();
      }
    });

    const ctrls = U.el('div', { class: 'qrow__ctrls' }, [
      minInput,
      U.el('span', { class: 'qitem__unit', text: 'min' })
    ]);
    // Una pausa guiada se ajusta en ciclos o rondas: en minutos se cortaría.
    if (b.pause && Pauses.unitOf(b.pause).key !== 'minutes') {
      const unit = Pauses.unitOf(b.pause);
      U.clear(ctrls);
      const amount = U.el('input', {
        type: 'number', min: '1', max: unit.key === 'rounds' ? '10' : '60', step: '1',
        value: String(Pauses.amountOf(b.pause)), 'aria-label': unit.many + ' de ' + b.name,
        onchange: function () { Runner.setPauseAmount(i, parseInt(amount.value, 10) || 1); refresh(); }
      });
      ctrls.appendChild(amount);
      ctrls.appendChild(U.el('span', { class: 'qitem__unit', text: unit.many + ' · ' + U.fmtHuman(b.plannedMs) }));
    } else [-5, 5, 15].forEach(function (d) {
      ctrls.appendChild(U.el('button', {
        class: 'mini', type: 'button', text: (d > 0 ? '+' : '') + d,
        title: (d > 0 ? 'Añadir ' : 'Quitar ') + Math.abs(d) + ' minutos',
        onclick: function () {
          Runner.setBlockMinutes(i, Math.round(b.plannedMs / 60000) + d);
          refresh();
        }
      }));
    });

    if (current) {
      ctrls.appendChild(U.el('button', {
        class: 'mini mini--danger', type: 'button', text: 'Saltar',
        title: 'Dar por terminado este bloque',
        onclick: function () { close(true); Runner.skip(); }
      }));
    } else {
      ctrls.appendChild(U.el('button', {
        class: 'qbtn qbtn--xs', type: 'button', title: 'Subir', 'aria-label': 'Subir ' + b.name,
        disabled: i <= state.index + 1 ? true : null,
        onclick: function () { Runner.moveBlock(i, -1); refresh(); }
      }, [U.icon('up', 15)]));
      ctrls.appendChild(U.el('button', {
        class: 'qbtn qbtn--xs', type: 'button', title: 'Bajar', 'aria-label': 'Bajar ' + b.name,
        disabled: i >= state.blocks.length - 1 ? true : null,
        onclick: function () { Runner.moveBlock(i, 1); refresh(); }
      }, [U.icon('down', 15)]));
      ctrls.appendChild(U.el('button', {
        class: 'qbtn qbtn--xs qbtn--danger', type: 'button', title: 'Quitar de la sesión',
        'aria-label': 'Quitar ' + b.name,
        onclick: function () { Runner.removeBlock(i); refresh(); }
      }, [U.icon('trash', 15)]));
    }

    row.appendChild(ctrls);
    return row;
  }

  /* ── Saltar / terminar ─────────────────────────────────── */
  Runner.skip = function () {
    if (!state || state.gate) return;
    const b = block();
    UI.confirm('¿Saltar «' + b.name + '»?',
      'El bloque se guardará como incompleto. No se puede reiniciar un bloque, solo saltarlo.',
      'Saltar bloque', true).then(function (ok) {
        if (!ok) return;
        completeBlock(true);
      });
  };

  Runner.confirmEnd = function () {
    if (!state) return;
    UI.confirm('¿Terminar la sesión?', 'Se guardará en el historial lo hecho hasta ahora.', 'Terminar', true)
      .then(function (ok) { if (ok) Runner.finish('terminada antes de tiempo'); });
  };

  Runner.finish = function (reason) {
    if (!state) return;
    const b = block();
    if (b && b.status === 'running') {
      b.elapsedBefore = elapsedMs();
      b.endedAt = Date.now();
      b.status = 'partial';
      if (state.pausedAt) {
        b.distractions.push({ type: 'pause', at: state.pausedAt, ms: Date.now() - state.pausedAt, count: 1, reasons: [], freeText: null });
        state.pausedAt = null;
      }
    }
    state.runningSince = null;
    state.finished = true;
    state.endedAt = Date.now();
    state.reason = reason || 'completada';
    stopLoop();

    const session = {
      id: state.id,
      startedAt: state.startedAt,
      endedAt: state.endedAt,
      reason: state.reason,
      game: Game.snapshot(state),
      thoughts: (state.thoughts || []).slice(),
      blocks: state.blocks.map(function (x) {
        return {
          name: x.name, color: x.color, presetId: x.presetId,
          topicId: x.topicId || '', isBreak: !!x.isBreak,
          pause: x.pause || null,
          // Bloque partido por una pausa guiada metida a mitad: la segunda parte
          // apunta a la primera, y la pausa sabe que volvía a él.
          continues: x.continues || null, resumes: !!x.resumes,
          // Las horas reales de cada bloque: son las que usa el contador de
          // tiempo perdido para saber cuándo estuvo el temporizador encendido.
          startedAt: x.startedAt || null, endedAt: x.endedAt || null,
          plannedMs: x.plannedMs, actualMs: x.elapsedBefore,
          status: x.status, distractions: x.distractions
        };
      })
    };
    Store.addSession(session);
    Store.clearRun();

    UI.closeTransient();
    Sound.finish();
    Notify.show('Sesión ' + state.reason,
      U.fmtHuman(state.blocks.reduce(function (a, x) {
        return a + (x.isBreak ? 0 : Math.max(0, x.elapsedBefore - Store.runningLostMs(x)));
      }, 0)) + ' de estudio efectivo.');
    PiP.close();
    releaseWakeLock();
    exitFullscreen();
    showSummary(session);

    state = null;
    document.title = originalTitle;
    document.getElementById('runner').hidden = true;
    document.body.style.overflow = '';
    History.render();
    if (global.Lost) Lost.renderToday();
    if (window.Sync) Sync.maybeRun();
  };

  function showSummary(session) {
    const studied = session.blocks.reduce(function (a, b) { return a + (b.isBreak ? 0 : b.actualMs); }, 0);
    const effective = session.blocks.reduce(function (a, b) { return a + Store.effectiveMs(b); }, 0);
    const distMs = session.blocks.reduce(function (a, b) { return a + distractionMsFor(b); }, 0);
    const distN = session.blocks.reduce(function (a, b) { return a + blockDistractionCountFor(b); }, 0);
    const done = session.blocks.filter(function (b) { return b.status === 'done'; }).length;

    UI.modal({
      title: 'Sesión ' + session.reason,
      sub: done + ' de ' + session.blocks.length + ' bloques completados.',
      build: function () {
        const frag = document.createDocumentFragment();
        const gameNode = Game.summaryNode(session.game);
        if (gameNode) frag.appendChild(gameNode);
        if ((session.thoughts || []).length) frag.appendChild(Runner.thoughtsNode(session.thoughts));
        const list = U.el('ul', { class: 'summary-list' });
        frag.appendChild(list);
        list.appendChild(U.el('li', { class: 'hblock' }, [
          U.el('span', { class: 'hblock__name', text: 'Tiempo efectivo' }),
          U.el('strong', { text: U.fmtHuman(effective) })
        ]));
        if (studied > effective) {
          list.appendChild(U.el('li', { class: 'hblock' }, [
            U.el('span', { class: 'hblock__name', text: 'Reloj en marcha' }),
            U.el('strong', { text: U.fmtHuman(studied) })
          ]));
        }
        list.appendChild(U.el('li', { class: 'hblock' }, [
          U.el('span', { class: 'hblock__name', text: 'Distracciones' }),
          U.el('strong', { text: U.plural(distN, 'distracción', 'distracciones') + ' · ' + U.fmtHuman(distMs) })
        ]));
        session.blocks.forEach(function (b) {
          list.appendChild(U.el('li', { class: 'hblock' }, [
            U.el('span', { class: 'hblock__dot', style: { background: b.color } }),
            U.el('span', { class: 'hblock__name', text: b.name }),
            U.el('span', { class: 'hblock__num', text: U.fmtHuman(b.actualMs) + ' / ' + U.fmtHuman(b.plannedMs) }),
            U.el('span', { class: 'badge ' + (b.status === 'done' ? 'badge--ok' : 'badge--warn'), text: statusLabel(b.status) })
          ]));
        });
        return frag;
      },
      actions: function (close) {
        return [U.el('button', { class: 'btn btn--primary', text: 'Cerrar', onclick: function () { close(true); } })];
      }
    }).then(function () { if (global.Progress) Progress.afterSession(); });
  }

  function statusLabel(s) {
    return s === 'done' ? 'completo' : s === 'skipped' ? 'saltado' : s === 'partial' ? 'parcial' : s === 'split' ? 'pausa guiada en medio' : 'pendiente';
  }

  /* ── Pintado de la pantalla ────────────────────────────── */
  function applyColors() {
    const b = block();
    if (!b) return;
    const stage = document.getElementById('stage');
    stage.style.setProperty('--c', b.color);
    // También en el temporizador entero: los marcos de los cuartos toman el color del bloque
    document.getElementById('runner').style.setProperty('--c', b.color);
    stage.style.setProperty('--on', U.onColor(b.color));
    stage.style.setProperty('--glow', U.glowColor(b.color));
    const meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.setAttribute('content', b.color);
  }

  function setLayers(sel, text) {
    U.$$('#stage ' + sel).forEach(function (n) { n.textContent = text; });
  }

  let lastPhaseIndex = -1;
  let timelineSig = '';

  /** Dibuja la fase de una pausa guiada: círculo, instrucción y su cuenta. */
  function renderPause(b, stage) {
    const phase = b.pause ? Pauses.phaseAt(b.pause, elapsedMs()) : null;
    stage.classList.toggle('is-guided', !!phase);
    if (!phase) {
      setLayers('.js-phase', '');
      setLayers('.js-phasecount', '');
      U.$$('#stage .js-phase, #stage .js-phasecount').forEach(function (n) { n.hidden = true; });
      U.$$('#stage .stage__breath, #stage .stage__dot').forEach(function (n) { n.hidden = true; });
      lastPhaseIndex = -1;
      return phase;
    }

    const box = b.pause.mode === 'breath' && b.pause.shape === 'box';
    stage.style.setProperty('--breath', phase.scale.toFixed(3));
    if (phase.dot) {
      stage.style.setProperty('--dotx', (phase.dot.x * 100).toFixed(2) + '%');
      stage.style.setProperty('--doty', (phase.dot.y * 100).toFixed(2) + '%');
    }
    const cycleSecs = Store.breathCycle(b.pause);
    const cycles = cycleSecs ? Math.max(1, Math.round(b.plannedMs / 1000 / cycleSecs)) : 0;
    const count = phase.cycleIndex
      ? 'ciclo ' + Math.min(phase.cycleIndex, cycles || phase.cycleIndex) + (cycles ? ' de ' + cycles : '')
      : (phase.stepIndex ? 'ejercicio ' + phase.stepIndex + ' de ' + phase.stepTotal : '');
    setLayers('.js-phase', phase.label + (phase.hint ? '  ·  ' + phase.hint : ''));
    setLayers('.js-phasecount', count);
    U.$$('#stage .js-phase').forEach(function (n) { n.hidden = false; });
    U.$$('#stage .js-phasecount').forEach(function (n) { n.hidden = !count; });
    U.$$('#stage .stage__breath').forEach(function (n) {
      n.hidden = b.pause.mode !== 'breath';
      n.classList.toggle('is-box', box);
    });
    U.$$('#stage .stage__dot').forEach(function (n) { n.hidden = !box; });

    // Un toque al cambiar de fase, para poder cerrar los ojos.
    if (phase.index !== lastPhaseIndex) {
      if (lastPhaseIndex >= 0 && b.pause.sound !== false && !state.pausedAt) Sound.phase();
      lastPhaseIndex = phase.index;
    }
    return phase;
  }

  /**
   * Cómo se mueve la pantalla de color en cada bloque. Se elige por tipo de
   * bloque en la biblioteca; las respiraciones guiadas siempre «respiran»:
   * el color sube al inhalar y baja al exhalar.
   */
  const ANIMS = ['ola', 'aurora', 'pulso', 'calma', 'ninguna'];
  function animFor(b) {
    if (Store.data.settings.screenAnim === false) return 'ninguna';
    if (b.pause && b.pause.mode === 'breath') return 'respira';
    const p = b.presetId ? Store.getPreset(b.presetId) : null;
    if (p && ANIMS.indexOf(p.anim) >= 0) return p.anim;
    if (b.pause) return 'calma';
    return b.isBreak ? 'pulso' : 'ola';
  }
  Runner.animFor = animFor;

  function render() {
    const b = block();
    if (!b) return;
    // Escena de estudio: solo se repinta si algo cambia.
    if (global.Scene) Scene.render(state);
    const stage = document.getElementById('stage');
    const left = remainingMs();
    let pct = U.clamp((left / b.plannedMs) * 100, 0, 100);

    const anim = animFor(b);
    if (stage.dataset.anim !== anim) stage.dataset.anim = anim;

    const over = !state.gate && b.flow ? elapsedMs() - b.plannedMs : 0;
    const timeText = state.gate ? U.fmt(0) : over > 0 ? '+' + U.fmt(over) : U.fmt(left);
    setLayers('.js-name', state.gate ? b.name + ' · completado' : over > 0 ? b.name + ' · tiempo extra' : b.name);
    setLayers('.js-time', timeText);

    const phase = renderPause(b, stage);
    // En la respiración guiada el nivel del color es la respiración misma.
    if (anim === 'respira' && phase && typeof phase.norm === 'number' && !state.gate) {
      pct = 18 + phase.norm * 74;
    }
    stage.style.setProperty('--fill', pct.toFixed(3) + '%');

    const distN = blockDistractionCount();
    const distMs = blockDistractionMs();
    // Una pausa guiada se describe por sus ciclos o rondas, con su duración exacta.
    const size = b.pause ? Pauses.amountLabel(Object.assign({}, b.pause, b.pause.mode === 'breath'
      ? { unit: 'cycles', cycles: Math.max(1, Math.round(b.plannedMs / 1000 / (Store.breathCycle(b.pause) || 1))) } : {})) : U.fmtHuman(b.plannedMs);
    const sub = 'Bloque ' + (state.index + 1) + ' de ' + state.blocks.length +
      ' · ' + size +
      (distN ? '  ·  ' + U.plural(distN, 'distracción', 'distracciones') + ' (' + U.fmtHuman(distMs) + ')' : '  ·  sin distracciones');
    setLayers('.js-sub', sub);

    const pausedNodes = U.$$('#stage .js-pause');
    if (state.pausedAt) {
      const p = Date.now() - state.pausedAt;
      setLayers('.js-pausetime', U.fmt(p, { floor: true }));
      // Cuánto falta para que la pausa reste el siguiente medio corazón
      const nx = Game.pauseDrainNext(state);
      setLayers('.stage__pauseTag', 'PAUSA · distracción en curso' + (nx !== null ? ' · −½ ❤ en ' + U.fmt(nx, { floor: true }) : ''));
      pausedNodes.forEach(function (n) { n.hidden = false; });
    } else {
      pausedNodes.forEach(function (n) { n.hidden = true; });
    }

    renderTimeline();
    document.getElementById('hudProgress').textContent = 'Bloque ' + (state.index + 1) + ' / ' + state.blocks.length;
    const next = state.blocks[state.index + 1];
    document.getElementById('hudNext').textContent = next ? 'Después: ' + next.name : 'Último bloque';
    document.getElementById('hudSession').textContent = 'Sesión: ' + U.fmtHuman(sessionRemainingMs()) + ' restantes';

    renderPeer();

    const limit = Store.data.settings.pauseLimit || 0;
    const pauses = pauseCount();
    const hudPauses = document.getElementById('hudPauses');
    hudPauses.textContent = pauses || limit ? 'Pausas: ' + pauses + (limit ? ' / ' + limit : '') : '';
    hudPauses.classList.toggle('is-over', !!limit && pauses >= limit);

    document.title = (state.pausedAt ? '⏸ ' : '') + timeText + ' · ' + b.name;
    const guided = document.getElementById('btnGuided');
    if (guided) guided.disabled = !!(state.gate || b.isBreak);
  }

  /** Lo que está haciendo el compañero de sala, si hay sala. */
  function renderPeer() {
    const pill = document.getElementById('hudPeer');
    const btn = document.getElementById('btnTogether');
    if (!pill || !btn) return;
    const active = global.Room && Room.joined() && Room.available();
    btn.hidden = !active;
    const cheer = document.getElementById('btnCheer');
    if (cheer) cheer.hidden = !active;
    if (!active) { pill.textContent = ''; pill.hidden = true; return; }

    const peers = Room.peers();
    const pending = Room.pending();
    if (pending) {
      pill.textContent = 'Descanso propuesto para las ' + U.fmtClock(new Date(pending.startsAt)) + ' · esperando';
    } else if (!peers.length) {
      pill.textContent = 'Sala ' + Room.code() + ' · nadie más por ahora';
    } else {
      pill.textContent = peers.map(Room.peerLine).join('  ·  ');
    }
    pill.hidden = false;
    pill.classList.toggle('is-off', !!peers.length && !peers.some(function (p) { return p.online; }));
  }

  /** Diálogo para proponer un descanso al compañero. */
  Runner.proposeBreak = function () {
    if (!global.Room || !Room.joined()) { UI.toast('No estás en ninguna sala'); return; }
    const pending = Room.pending();
    if (pending) {
      UI.confirm('Ya has propuesto un descanso',
        'Para las ' + U.fmtClock(new Date(pending.startsAt)) + '. ¿Lo retiras?', 'Retirar', true)
        .then(function (ok) { if (ok) Room.cancelProposal().then(function () { UI.toast('Propuesta retirada'); }); });
      return;
    }

    let delay = 5;
    let minutes = Store.data.settings.breakMinutes || 10;
    let delayChips, minInput;

    UI.modal({
      title: 'Proponer un descanso',
      sub: 'Le llegará al resto de la sala. Si aceptan, el descanso empieza a la vez en todos.',
      build: function () {
        const frag = document.createDocumentFragment();

        const f1 = U.el('div', { class: 'field' });
        f1.appendChild(U.el('label', { text: '¿Cuándo?' }));
        delayChips = U.el('div', { class: 'chips' });
        [[1, 'En 1 minuto'], [5, 'En 5 minutos'], [10, 'En 10 minutos'], [15, 'En 15 minutos']].forEach(function (o) {
          const c = U.el('button', {
            class: 'chip' + (o[0] === delay ? ' is-active' : ''), type: 'button', text: o[1],
            onclick: function () {
              delay = o[0];
              U.$$('.chip', delayChips).forEach(function (x) { x.classList.toggle('is-active', x === c); });
            }
          });
          delayChips.appendChild(c);
        });
        f1.appendChild(delayChips);
        frag.appendChild(f1);

        const f2 = U.el('div', { class: 'field' });
        f2.appendChild(U.el('label', { text: 'Duración del descanso (minutos)' }));
        minInput = U.el('input', { type: 'number', min: '1', max: '60', step: '1', value: String(minutes) });
        f2.appendChild(minInput);
        frag.appendChild(f2);
        return frag;
      },
      actions: function (close) {
        return [
          U.el('button', { class: 'btn btn--ghost', text: 'Cancelar', onclick: function () { close(null); } }),
          U.el('button', {
            class: 'btn btn--primary', text: 'Proponer',
            onclick: function () {
              minutes = U.clamp(parseInt(minInput.value, 10) || 10, 1, 60);
              close(true);
            }
          })
        ];
      }
    }).then(function (ok) {
      if (!ok) return;
      Room.propose(delay, minutes).then(function () {
        UI.toast('Propuesta enviada para las ' + U.fmtClock(new Date(Date.now() + delay * 60000)));
      }).catch(function (err) { UI.toast(err.message); });
    });
  };

  /** Tira superior con todos los bloques, a escala según su duración. */
  function renderTimeline() {
    const strip = document.getElementById('runnerTimeline');
    // La tira va justo debajo de la barra superior, aunque esta ocupe dos filas
    const hud = document.querySelector('.runner__hud');
    if (hud && strip) {
      const h = hud.getBoundingClientRect().height;
      if (h) strip.style.top = Math.round(h + 6) + 'px';
    }
    const sig = state.blocks.map(function (b) { return b.uid + ':' + b.plannedMs; }).join('|') + '#' + state.index;

    if (sig !== timelineSig) {
      timelineSig = sig;
      U.clear(strip);
      state.blocks.forEach(function (b, i) {
        const seg = U.el('div', {
          class: 'tl__seg' + (i < state.index ? ' is-done' : '') + (i === state.index ? ' is-current' : ''),
          // El tono aclarado se lee tanto sobre el color del bloque como sobre el negro.
          style: { flexGrow: String(Math.max(1, b.plannedMs / 60000)), color: U.glowColor(b.color) },
          title: (i + 1) + '. ' + b.name + ' · ' + U.fmtHuman(b.plannedMs),
          onclick: function () { Runner.openQueue(); }
        }, [U.el('i')]);
        strip.appendChild(seg);
      });
    }

    const cur = strip.children[state.index];
    if (cur) {
      const b = block();
      cur.style.setProperty('--p', U.clamp((elapsedMs() / b.plannedMs) * 100, 0, 100).toFixed(2) + '%');
    }
  }

  /** Datos compactos para la ventana miniatura. */
  Runner.snapshot = function () {
    const b = block();
    if (!state || !b) return null;
    const left = remainingMs();
    return {
      name: b.name,
      color: b.color,
      on: U.onColor(b.color),
      glow: U.glowColor(b.color),
      time: state.gate ? U.fmt(0) : U.fmt(left),
      fill: U.clamp((left / b.plannedMs) * 100, 0, 100),
      paused: !!state.pausedAt,
      pauseTime: state.pausedAt ? U.fmt(Date.now() - state.pausedAt, { floor: true }) : '',
      distractionTotal: U.fmt(blockDistractionMs(), { floor: true }),
      distractionCount: blockDistractionCount(),
      index: state.index + 1,
      total: state.blocks.length,
      phase: b.pause ? (function () {
        const p = Pauses.phaseAt(b.pause, elapsedMs());
        return p ? p.label + (p.hint ? ' · ' + p.hint : '') : '';
      })() : '',
      gate: !!state.gate
    };
  };

  /* ── Pantalla, wake lock y chrome ──────────────────────── */
  function openRunner() {
    const r = document.getElementById('runner');
    r.hidden = false;
    document.body.style.overflow = 'hidden';
    requestWakeLock();
    if (Store.data.settings.fullscreenOnStart !== false) requestFullscreen();
    showChrome(true);
  }

  function requestFullscreen() {
    const r = document.getElementById('runner');
    if (document.fullscreenElement) return;
    const fn = r.requestFullscreen || r.webkitRequestFullscreen;
    if (fn) { try { fn.call(r); } catch (e) { /* el navegador puede rechazarlo */ } }
  }

  function exitFullscreen() {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(function () { /* noop */ });
    }
  }

  Runner.toggleFullscreen = function () {
    if (document.fullscreenElement) exitFullscreen();
    else requestFullscreen();
  };

  function requestWakeLock() {
    if (!Store.data.settings.wakeLock || !navigator.wakeLock) return;
    navigator.wakeLock.request('screen').then(function (lock) {
      wakeLock = lock;
      lock.addEventListener('release', function () { wakeLock = null; });
    }).catch(function () { /* no disponible */ });
  }

  function releaseWakeLock() {
    if (wakeLock) { try { wakeLock.release(); } catch (e) { /* noop */ } wakeLock = null; }
  }

  function showChrome(force) {
    const chrome = document.getElementById('runnerChrome');
    chrome.classList.remove('is-hidden');
    clearTimeout(chromeTimer);
    if (force !== 'stick') {
      chromeTimer = setTimeout(function () {
        if (state && !state.pausedAt && !state.gate) chrome.classList.add('is-hidden');
      }, 4500);
    }
  }
  Runner.showChrome = showChrome;

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && Runner.isActive()) { requestWakeLock(); tick(); }
  });

  global.Runner = Runner;
})(window);
