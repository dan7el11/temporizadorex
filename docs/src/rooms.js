/*
 * Modo habitación: al tocar la escena de estudio, tu cuarto y el de tu pareja
 * se colocan a cada lado del reloj, en grande y cada uno en su «ventana»
 * (un marco de cristal que deja ver el color del bloque, para que no choque
 * con el temporizador). El de tu pareja va en espejo.
 *
 * Cada cuarto se personaliza: pared, suelo, cortinas y decoración. Parte de la
 * decoración se desbloquea subiendo de nivel. La ventana enseña el cielo de la
 * hora del día.
 */
(function (global) {
  'use strict';

  const Rooms = {};
  const RW = 120;   // tamaño del cuarto (en píxeles del dibujo)
  const RH = 100;

  Rooms.WALLS = [['#f1e4cf', 'Crema'], ['#cfe0f0', 'Azul cielo'], ['#d7e6cf', 'Verde salvia'], ['#f3d6d9', 'Rosa'], ['#d9d4e8', 'Lavanda'], ['#dedede', 'Gris perla']];
  Rooms.FLOORS = [['madera', 'Madera'], ['baldosa', 'Baldosa'], ['moqueta', 'Moqueta']];
  Rooms.CURTAINS = [['#c4405a', 'Granate'], ['#2f5fa8', 'Azul'], ['#3d7a52', 'Verde'], ['#e0a526', 'Mostaza'], ['#9b6bd6', 'Lila']];
  // Decoración: [id, nombre, id de desbloqueo]
  Rooms.ITEMS = [
    ['estanteria', '📚 Estantería'], ['planta', '🪴 Planta'], ['reloj', '🕰️ Reloj de pared'],
    ['poster', '🦴 Póster de anatomía', 'room:poster'], ['diploma', '🎓 Diploma', 'room:diploma'],
    ['alfombra', '🟫 Alfombra', 'room:alfombra'], ['lampara', '💡 Lámpara de pie', 'room:lampara'],
    ['pizarra', '📝 Pizarra con apuntes', 'room:pizarra'], ['luces', '✨ Guirnalda de luces', 'room:luces'],
    ['pecera', '🐠 Pecera', 'room:pecera'], ['foto', '💞 Foto de los dos', 'room:foto'],
    // De la tienda (solo aparecen cuando son tuyos)
    ['pemberley', '🖼️ Cuadro de Pemberley', 'shop:room-pemberley'], ['amanecer', '🌅 Cuadro: paseo al amanecer', 'shop:room-amanecer'], ['rosas', '🌹 Rosas en la ventana', 'shop:room-rosas'],
    ['cartas', '✒️ Cartas, pluma y tintero', 'shop:room-cartas'], ['darcy', '🖼️ Foto de Mr Darcy', 'shop:room-darcy'],
    ['te', '🫖 Juego de té', 'shop:room-te'], ['escoba', '🧹 Escoba voladora', 'shop:room-escoba'], ['varita', '🪄 Varita y libro de hechizos', 'shop:room-varita'],
    ['estandarte', '🚩 Estandarte de casa', 'shop:room-estandarte'], ['snitch', '✨ Pelotita dorada con alas', 'shop:room-snitch'],
    ['bandera', '🏴‍☠️ Bandera pirata', 'shop:room-bandera'], ['cofre', '💰 Cofre del tesoro', 'shop:room-cofre'],
    ['timon', '☸️ Timón de barco', 'shop:room-timon'], ['figuras', '🧸 Figuritas de la tripulación', 'shop:room-figuras'], ['mapa', '🗺️ Mapa del tesoro', 'shop:room-mapa'], ['carne', '🍖 Carne con hueso', 'shop:room-carne'],
    ['banderin', '🚩 Banderín rojo y blanco', 'shop:room-banderin'], ['pelota', '⚽ Pelota de fútbol', 'shop:room-pelota'],
    ['estadio', '🏟️ Póster del Monumental', 'shop:room-estadio'], ['camiseta', '👕 Camiseta enmarcada', 'shop:room-camiseta'], ['trofeo', '🏆 Trofeo', 'shop:room-trofeo'],
    // Plantas: unas se desbloquean subiendo de nivel y otras se compran
    ['cactus', '🌵 Cactus con flor', 'room:cactus'], ['suculentas', '🪴 Suculentas en la ventana', 'room:suculentas'], ['sansevieria', '🌿 Sansevieria', 'room:sansevieria'],
    ['cactusmesa', '🌵 Cactus de mesa', 'room:cactusmesa'],
    ['monstera', '🌿 Monstera', 'shop:deco-monstera'], ['kentia', '🌴 Palmera kentia', 'shop:deco-kentia'], ['ficus', '🌳 Ficus lira', 'shop:deco-ficus'],
    ['olivo', '🫒 Olivo en maceta', 'shop:deco-olivo'], ['orquidea', '🌸 Orquídea en la ventana', 'shop:deco-orquidea'], ['lavanda', '💜 Lavanda en la ventana', 'shop:deco-lavanda'],
    ['potus', '🍃 Potus en la estantería', 'shop:deco-potus'], ['bonsai', '🌲 Bonsái', 'shop:deco-bonsai'],
    // Vóley y la Tierra Media
    ['voley', '🏐 Balón de vóley', 'shop:room-voley'], ['vuela', '🐦‍⬛ Estandarte «¡Vuela!»', 'shop:room-vuela'], ['camiseta10', '🏐 Camiseta del 10 enmarcada', 'shop:room-camiseta10'],
    ['anillo', '💍 El anillo único', 'shop:room-anillo'], ['mapatm', '🗺️ Mapa de la Tierra Media', 'shop:room-mapatm'], ['espada', '🗡️ Espada élfica que brilla', 'shop:room-espada'],
    // Friends y series de médicos
    ['mirilla', '🟡 Marco amarillo de la mirilla', 'shop:room-mirilla'], ['tazaperk', '☕ Taza gigante de la cafetería', 'shop:room-tazaperk'], ['hugsy', '🐧 Pingüino de peluche', 'shop:room-hugsy'],
    ['futbolin', '⚽ Futbolín', 'shop:room-futbolin'], ['patopollito', '🐥 El pollito y el pato', 'shop:room-patopollito'],
    ['frasco', '✨ Frasco con la luz de una estrella', 'shop:room-frasco'], ['baston', '🪄 Bastón del mago', 'shop:room-baston'], ['puertaelfica', '🚪 Puerta de Moria', 'shop:room-puertaelfica'],
    ['twinpeaks', '🌲 Cartel de bienvenida al pueblo', 'shop:room-twinpeaks'], ['zigzag', '⚫ Alfombra de zigzag', 'shop:room-zigzag'], ['cafetarta', '☕ Café y tarta de cerezas', 'shop:room-cafetarta'],
    ['grabadora', '📼 Grabadora de bolsillo', 'shop:room-grabadora'], ['leno', '🪵 El leño', 'shop:room-leno'],
    ['lucesabc', '💡 Abecedario con luces', 'shop:room-lucesabc'], ['gofres', '🧇 Plato de gofres', 'shop:room-gofres'], ['walkie', '📻 Walkie-talkie', 'shop:room-walkie'],
    ['gelatina', '🟨 Grapadora en gelatina', 'shop:room-gelatina'], ['dundie', '🏆 Premio de la oficina', 'shop:room-dundie'], ['tazajefe', '☕ Taza del mejor jefe del mundo', 'shop:room-tazajefe'],
    ['bici', '🚲 Bici colgada en la pared', 'shop:room-bici'], ['cereales', '🥣 Cajas de cereales', 'shop:room-cereales'], ['superheroe', '🦸 Figurita del superhéroe', 'shop:room-superheroe'], ['muffin', '🧁 La parte de arriba del muffin', 'shop:room-muffin'],
    ['gnomo', '🧙 Gnomo de jardín viajero', 'shop:room-gnomo'], ['cremebrulee', '🍮 Crème brûlée', 'shop:room-cremebrulee'], ['lamparacerdo', '🐷 Lámpara del cerdito', 'shop:room-lamparacerdo'],
    ['cuadropato', '🦆 Cuadro del pato con collar', 'shop:room-cuadropato'], ['canotiers', '🖼️ Cuadro de la comida en la barca', 'shop:room-canotiers'], ['cajatesoros', '📦 Caja de los tesoros', 'shop:room-cajatesoros'],
    ['album', '📸 Álbum de fotomatón', 'shop:room-album'],
    ['believe', '📒 Cartel «BELIEVE»', 'shop:room-believe'], ['galletas', '🍪 Caja de galletas para la jefa', 'shop:room-galletas'], ['diana', '🎯 Diana de dardos', 'shop:room-diana'], ['balon', '⚽ Balón de fútbol', 'shop:room-balon'],
    ['escritorio', '🪵 Escritorio de nogal', 'shop:up-escritorio'], ['banquero', '💚 Lámpara verde de banquero', 'shop:up-banquero'], ['persa', '🟥 Alfombra persa', 'shop:up-persa'],
    ['mirshelf', '📚 Estantería MIR', 'shop:up-mirshelf'], ['neon', '💗 Neón «MIR 2027»', 'shop:up-neon'], ['lava', '🫧 Lámpara de lava', 'shop:up-lava'],
    ['vmadrid', '🏙️ Vistas a Madrid', 'shop:up-vmadrid'], ['vplaya', '🏖️ Vistas al mar', 'shop:up-vplaya'], ['vmontana', '🏔️ Vistas a la montaña', 'shop:up-vmontana'],
    ['vnuevayork', '🗽 Vistas a Nueva York', 'shop:up-vnuevayork'], ['vcomarca', '🌳 Vistas a la aldea de los hobbits', 'shop:up-vcomarca'],
    ['arbolnav', '🎄 Árbol de Navidad', 'shop:nav-arbol'], ['calcetines', '🧦 Calcetines colgados', 'shop:nav-calcetines'], ['corona', '🎍 Corona de Navidad', 'shop:nav-corona'],
    ['nieve', '❄️ Nieve en la ventana', 'shop:nav-nieve'], ['chocolate', '☕ Chocolate y galletas de jengibre', 'shop:nav-chocolate'], ['muneco', '⛄ Muñeco de nieve', 'shop:nav-muneco'],
    ['puertaazul', '🚪 La puerta azul', 'shop:room-puertaazul'], ['helix', '🎞️ Póster de la película de ciencia ficción', 'shop:room-helix'], ['zumo', '🍊 Zumo de naranja', 'shop:room-zumo'], ['guia', '📘 Guía de viaje', 'shop:room-guia'],
    ['bola', '🔴 Pelota gigante roja y gris', 'shop:room-bola'], ['guitarra', '🎸 Guitarra roja', 'shop:room-guitarra'], ['rowdy', '🐕 Perro disecado del conserje', 'shop:room-rowdy']
  ];
  // En la mesa auxiliar caben 3 cosas: al poner una cuarta se quita la más antigua.
  Rooms.DESK = ['darcy', 'te', 'cartas', 'varita', 'carne', 'trofeo', 'figuras', 'bonsai', 'cactusmesa', 'anillo', 'tazaperk', 'hugsy', 'frasco', 'cafetarta', 'grabadora', 'leno', 'gofres', 'walkie', 'gelatina', 'dundie', 'tazajefe', 'cereales', 'superheroe', 'muffin', 'zumo', 'guia',
    'cremebrulee', 'lamparacerdo', 'cajatesoros', 'album', 'galletas', 'lava', 'chocolate'];
  const DESK_X = [75, 83, 91];
  // Objetos que comparten sitio en la pared: poner uno quita el otro.
  Rooms.SLOT = { poster: 'a', pemberley: 'a', amanecer: 'a', bandera: 'a', estadio: 'a', diploma: 'b', estandarte: 'b', mapa: 'b', camiseta: 'b',
    // Rincón del suelo (una planta grande) y lado derecho del alféizar
    planta: 'p', monstera: 'p', cactus: 'p', kentia: 'p', ficus: 'p', sansevieria: 'p', olivo: 'p',
    suculentas: 'w', orquidea: 'w', lavanda: 'w', vuela: 'a', mapatm: 'a', camiseta10: 'b', espada: 'b', mirilla: 'b', puertaelfica: 'd', puertaazul: 'd', bici: 'a', helix: 'a', twinpeaks: 'a', lucesabc: 'a', alfombra: 'r', zigzag: 'r', persa: 'r', arbolnav: 'p',
    vmadrid: 'v', vplaya: 'v', vmontana: 'v', vnuevayork: 'v', vcomarca: 'v' };
  // Recorte de cada objeto para verlo suelto (en la tienda): [x, y, ancho, alto]
  const BOX = {
    pemberley: [45, 6, 22, 18], amanecer: [44, 3, 22, 27], rosas: [7, 28, 12, 15], escoba: [0, 46, 16, 52], estandarte: [64, 15, 18, 22],
    snitch: [62, 18, 18, 12], bandera: [45, 5, 22, 18], cofre: [96, 80, 24, 20], timon: [72, 50, 20, 20], banderin: [43, 27, 24, 13],
    pelota: [82, 86, 18, 14], estadio: [43, 2, 24, 27], mapa: [64, 15, 20, 18], camiseta: [64, 14, 20, 20],
    planta: [96, 52, 24, 38], monstera: [93, 44, 27, 46], cactus: [96, 46, 24, 44], kentia: [90, 40, 30, 50], ficus: [94, 42, 26, 48],
    sansevieria: [96, 48, 24, 42], olivo: [93, 42, 27, 48], suculentas: [20, 30, 20, 15], orquidea: [21, 21, 18, 24], lavanda: [20, 26, 20, 19],
    potus: [100, 10, 20, 38], voley: [62, 86, 18, 14], vuela: [46, 2, 20, 30], camiseta10: [64, 14, 20, 20], mapatm: [43, 4, 24, 22], espada: [62, 12, 22, 26],
    mirilla: [64, 12, 20, 24], bola: [0, 80, 22, 20], guitarra: [60, 50, 18, 34], rowdy: [0, 78, 20, 22],
    futbolin: [74, 80, 30, 20], twinpeaks: [43, 3, 24, 26], lucesabc: [43, 2, 26, 32], zigzag: [14, 84, 92, 16], patopollito: [86, 86, 26, 14], baston: [56, 40, 14, 44], puertaelfica: [56, 12, 36, 60], puertaazul: [58, 14, 32, 58], bici: [90, 40, 28, 26], helix: [92, 3, 25, 30],
    gnomo: [95, 80, 16, 20], cuadropato: [44, 2, 18, 18], canotiers: [60, 30, 24, 16], believe: [41, 1, 36, 15], diana: [68, 30, 18, 18], balon: [82, 86, 16, 14],
    persa: [14, 84, 92, 16], mirshelf: [82, 34, 38, 28], neon: [82, 0, 38, 12], arbolnav: [90, 36, 30, 64], calcetines: [60, 27, 26, 18], corona: [66, 18, 20, 20],
    nieve: [5, 7, 34, 36], escritorio: [70, 76, 32, 24], banquero: [72, 64, 26, 20], muneco: [0, 68, 18, 32], vmadrid: [5, 7, 34, 36], vplaya: [5, 7, 34, 36], vmontana: [5, 7, 34, 36], vnuevayork: [5, 7, 34, 36], vcomarca: [5, 7, 34, 36]
  };
  Rooms.DESK.forEach(function (id) { BOX[id] = [72, 64, 24, 20]; });
  const DEFAULT = { wall: 0, floor: 0, curtain: 0, skin: '', items: ['estanteria', 'planta', 'reloj'] };
  // Cuartos famosos (de la tienda): cambian pared, suelo, ventana y lo fijo del cuarto
  Rooms.SKINS = [['', 'Tu cuarto'], ['arnold', 'Cuarto con tragaluz', 'shop:skin-arnold'], ['bolson', 'Agujero hobbit', 'shop:skin-bolson'],
    ['gimnasio', 'Gimnasio de vóley', 'shop:skin-gimnasio'], ['sala', 'Sala común del castillo', 'shop:skin-sala'],
    ['monica', 'Apartamento de Mónica', 'shop:skin-monica'], ['centralperk', 'La cafetería del sofá naranja', 'shop:skin-centralperk'],
    ['house', 'Despacho del diagnóstico', 'shop:skin-house'],
    ['redroom', 'La habitación roja', 'shop:skin-redroom'], ['byers', 'El salón del abecedario', 'shop:skin-byers'], ['dunder', 'La oficina de la papelera', 'shop:skin-dunder'],
    ['jerry', 'El apartamento del cómico', 'shop:skin-jerry'], ['libreria', 'La librería de viajes', 'shop:skin-libreria'],
    ['amelie', 'El piso rojo y verde de Montmartre', 'shop:skin-amelie'], ['vestuario', 'El vestuario del equipo', 'shop:skin-vestuario'], ['chimenea', 'El salón de Nochebuena', 'shop:skin-chimenea']];

  /** Añade un objeto; si su sitio en la pared está ocupado, quita el que había. */
  Rooms.place = function (items, id) {
    // En la pared ya no se quitan unos a otros: cada uno se puede mover a su sitio
    const sl = Rooms.SLOT[id] === 'a' || Rooms.SLOT[id] === 'b' ? null : Rooms.SLOT[id];
    let out = items.filter(function (x) { return x !== id && (!sl || Rooms.SLOT[x] !== sl); }).concat([id]);
    const desk = out.filter(function (x) { return Rooms.DESK.indexOf(x) >= 0; });
    if (desk.length > 3) out = out.filter(function (x) { return x !== desk[0]; });
    return out;
  };
  Rooms.config = function () { return Rooms.normal(Store.data.settings.room); };
  /** Horas de cada asignatura (en el orden de tus temas), para la estantería MIR. */
  Rooms.mirLocal = function () {
    const th = global.Progress && Progress.topicHours ? Progress.topicHours() : {};
    return (Store.data.topics || []).map(function (t) { return Math.round((th[t.id] || 0) * 10) / 10; });
  };
  Rooms.normal = function (c) {
    const r = Object.assign({}, DEFAULT, c || {});
    if (!Array.isArray(r.items)) r.items = DEFAULT.items.slice();
    r.wall = U.clamp(parseInt(r.wall, 10) || 0, 0, Rooms.WALLS.length - 1);
    r.floor = U.clamp(parseInt(r.floor, 10) || 0, 0, Rooms.FLOORS.length - 1);
    r.curtain = U.clamp(parseInt(r.curtain, 10) || 0, 0, Rooms.CURTAINS.length - 1);
    if (!Rooms.SKINS.some(function (k) { return k[0] === r.skin; })) r.skin = '';
    // Posiciones elegidas a mano: { objeto: [dx, dy] }
    const pos = {};
    if (r.pos && typeof r.pos === 'object') Object.keys(r.pos).forEach(function (k) {
      const v = r.pos[k];
      if (Array.isArray(v) && v.length === 2) pos[k] = [U.clamp(Math.round(+v[0]) || 0, -120, 120), U.clamp(Math.round(+v[1]) || 0, -100, 100)];
    });
    r.pos = pos;
    return r;
  };

  function px(x, y, w, h, c, extra) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"' + (extra || '') + '/>';
  }
  function shade(hex, t) {
    // t < 0 oscurece, t > 0 aclara
    const n = parseInt(hex.slice(1), 16);
    const f = function (v) { return Math.max(0, Math.min(255, Math.round(t < 0 ? v * (1 + t) : v + (255 - v) * t))); };
    return '#' + [16, 8, 0].map(function (sh) { return f((n >> sh) & 255).toString(16).padStart(2, '0'); }).join('');
  }

  /* ── Plantas: lienzo de píxeles con hojas, macetas y tallos ── */
  function grid() {
    const g = {};
    return {
      put: function (x, y, c) { if (c) g[Math.round(x) + ',' + Math.round(y)] = c; },
      has: function (x, y) { return !!g[Math.round(x) + ',' + Math.round(y)]; },
      svg: function () {
        const rows = {};
        Object.keys(g).forEach(function (k) { const p = k.split(','); (rows[p[1]] = rows[p[1]] || []).push(+p[0]); });
        let r = '';
        Object.keys(rows).forEach(function (y) {
          const xs = rows[y].sort(function (a, b) { return a - b; });
          let i = 0;
          while (i < xs.length) {
            let j = i;
            while (j + 1 < xs.length && xs[j + 1] === xs[j] + 1 && g[xs[j + 1] + ',' + y] === g[xs[i] + ',' + y]) j++;
            r += px(xs[i], +y, xs[j] - xs[i] + 1, 1, g[xs[i] + ',' + y]);
            i = j + 1;
          }
        });
        return r;
      }
    };
  }
  function line(G, x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) G.put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, typeof c === 'function' ? c(k / n) : c);
  }
  /** Curva de Bézier cuadrática; f(x, y, t) en cada paso. */
  function curve(x0, y0, cx, cy, x1, y1, f) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6) + 2;
    for (let k = 0; k <= n; k++) {
      const t = k / n, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
      f(a * x0 + b * cx + c * x1, a * y0 + b * cy + c * y1, t);
    }
  }
  /**
   * Hoja desde (bx, by) en la dirección ang (radianes, 0 = derecha), largo len
   * y ancho máximo wid. kind: 'lanza' | 'ancha' (más ancha hacia la punta) |
   * 'monstera' (con cortes). pal: { dark, base, light, vein }.
   */
  function leaf(G, bx, by, len, wid, ang, pal, kind) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(len + wid + 2);
    const width = function (u) {
      const t = u / len;
      if (t < 0 || t > 1) return -1;
      if (kind === 'ancha') return wid * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.12)), 0.7) * (0.55 + 0.45 * t);
      if (kind === 'monstera') return wid * Math.pow(Math.sin(Math.PI * t), 0.55);
      if (kind === 'espada') return wid * Math.min(1, (1 - t) * 3.2) * (t < 0.05 ? 0.8 : 1);
      return wid * Math.pow(Math.sin(Math.PI * t), 0.9);
    };
    for (let y = Math.floor(by - R); y <= by + R; y++) for (let x = Math.floor(bx - R); x <= bx + R; x++) {
      const dx = x + 0.5 - bx, dy = y + 0.5 - by;
      const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      const w = width(u);
      if (w < 0 || Math.abs(v) > w) continue;
      if (kind === 'monstera' && Math.abs(v) > w * 0.42 && Math.abs(v) < w - 0.2 && ((u + Math.abs(v) * 0.5) % 2.6) < 0.75 && u > len * 0.18) continue;
      let c = v < 0 ? pal.light : pal.base;
      if (Math.abs(v) > w - 0.85) c = pal.dark;
      if (Math.abs(v) < 0.42 && u < len * 0.92) c = pal.vein || pal.light;
      if (kind === 'espada' && pal.band && Math.floor(u / 2.2) % 2 === 0 && Math.abs(v) < w - 0.85) c = pal.band;
      G.put(x, y, c);
    }
  }
  const POTS = {
    barro: ['#e88a5a', '#c4592c', '#8e3e1d', '#b9532a', '#d36c3e'],
    blanca: ['#ffffff', '#e8e8ee', '#a9a9b8', '#d9d9e2', '#f6f6fa'],
    gris: ['#9aa1ad', '#7d8494', '#4c5260', '#6b7280', '#8a91a0'],
    azul: ['#7fb2e6', '#3f72e8', '#23458f', '#3460c4', '#5a8ae8'],
    madera: ['#c48a55', '#a96f40', '#6e4426', '#8a5a34', '#a06c40']
  };
  /** Maceta centrada en cx con la base en y (abajo), ancho w y alto h. */
  function pot(G, cx, y, w, h, kind) {
    const P = POTS[kind] || POTS.barro;
    const x0 = Math.round(cx - w / 2), top = y - h + 1;
    for (let x = x0; x < x0 + w; x++) { G.put(x, top, P[0]); G.put(x, top + 1, P[1]); }
    for (let yy = top + 2; yy <= y; yy++) {
      const inset = Math.round((yy - top - 2) / Math.max(1, h - 2) * 1.6) + 1;
      for (let x = x0 + inset - 1; x <= x0 + w - inset; x++) {
        const edgeL = x === x0 + inset - 1, edgeR = x === x0 + w - inset;
        G.put(x, yy, yy === top + 2 ? P[2] : edgeR || yy === y ? P[2] : edgeL ? P[3] : x === x0 + inset ? P[4] : P[3]);
      }
    }
  }
  /** Tierra dentro de la maceta. */
  function soil(G, cx, top, w) { for (let x = Math.round(cx - w / 2) + 1; x < Math.round(cx + w / 2) - 1; x++) G.put(x, top, '#4a3222'); }
  function shadowEll(cx, cy, rx) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="1" fill="#000" opacity=".16"/>'; }
  const GREEN = { dark: '#1d5a34', base: '#2f7d46', light: '#46a060', vein: '#5fb877' };
  const GREEN2 = { dark: '#24603a', base: '#3a8a4f', light: '#58aa66', vein: '#79c47f' };

  const PLANTS = {
    monstera: function () {
      const G = grid();
      const P = { dark: '#164a2a', base: '#25703d', light: '#3a8f52', vein: '#5aae6c' };
      [[108, 78, 103, 63, 10, 6.4, -2.55], [108, 78, 112, 61, 10, 6.4, -0.6], [108, 78, 107, 58, 10, 6, -1.75], [108, 78, 112, 70, 8, 5, -0.15], [108, 78, 103, 71, 8, 4.8, -3.0]]
        .forEach(function (l) {
          line(G, l[0], l[1], l[2], l[3], '#3b6b2c');
          leaf(G, l[2], l[3], l[4], l[5], l[6], P, 'monstera');
        });
      pot(G, 108, 87, 12, 9, 'blanca');
      soil(G, 108, 79, 12);
      return shadowEll(108, 88, 7) + G.svg();
    },
    cactus: function () {
      const G = grid();
      const C = ['#2d6b3a', '#3f8a4a', '#5aa85e', '#7cc47a'];
      const col = function (x0, y0, y1, w) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x < x0 + w; x++) {
          const i = x - x0;
          const round = (y === y0 && (i === 0 || i === w - 1));
          if (round) continue;
          G.put(x, y, i === 0 ? C[0] : i === w - 1 ? C[0] : i === 1 ? C[3] : (i % 2 ? C[1] : C[2]));
        }
      };
      col(105, 52, 79, 6);
      col(100, 61, 70, 4); for (let x = 101; x <= 104; x++) { G.put(x, 70, C[1]); G.put(x, 71, C[0]); }
      col(112, 57, 67, 4); for (let x = 110; x <= 113; x++) { G.put(x, 67, C[1]); G.put(x, 68, C[0]); }
      [[106, 56], [109, 60], [107, 65], [110, 70], [106, 74], [101, 64], [114, 60], [102, 67]].forEach(function (s) { G.put(s[0], s[1], '#f4efe0'); });
      G.put(107, 50, '#f27a92'); G.put(108, 50, '#f27a92'); G.put(107, 51, '#e0546f'); G.put(108, 51, '#ffd0dc'); G.put(106, 51, '#f27a92'); G.put(109, 51, '#f27a92');
      pot(G, 108, 87, 12, 8, 'barro');
      for (let x = 103; x <= 113; x++) G.put(x, 80, '#e9d9b4');   // grava
      return shadowEll(108, 88, 7) + G.svg();
    },
    kentia: function () {
      const G = grid();
      const P = '#2f7d46', L = '#4fa064', D = '#1d5a34';
      [[-1, 92, 60], [-1, 99, 50], [1, 118, 57], [1, 113, 48], [-1, 105, 45], [1, 108, 44], [-1, 93, 70], [1, 119, 68]].forEach(function (f, i) {
        const tx = f[1], ty = f[2];
        const cx = 108 + (tx - 108) * 0.35, cy = Math.min(ty, 78) - 14;
        curve(108, 78, cx, cy, tx, ty, function (x, y, t) {
          G.put(x, y, i % 2 ? '#5c7a2e' : '#4f6e28');
          const step = Math.round(t * 40);
          if (t > 0.18 && step % 2 === 0) {
            const len = Math.round(4.5 * (1 - t) + 1.5);
            const dir = tx < 108 ? -1 : 1;
            for (let k = 1; k <= len; k++) {
              G.put(x - k * 0.45 * dir, y + k * 0.95, k === len ? D : P);
              G.put(x + k * 0.75 * dir, y + k * 0.8, k === len ? D : L);
            }
          }
        });
      });
      pot(G, 108, 87, 13, 9, 'gris');
      soil(G, 108, 79, 13);
      return shadowEll(108, 88, 8) + G.svg();
    },
    ficus: function () {
      const G = grid();
      const P = { dark: '#1d4f2c', base: '#2c6e3e', light: '#43925a', vein: '#9cc98a' };
      line(G, 108, 79, 108, 50, function (t) { return t > 0.5 ? '#6e5a3a' : '#5a4630'; });
      line(G, 108, 66, 102, 58, '#5a4630');
      [[108, 49, 6, 3.6, -1.6], [107, 54, 6, 3.4, -2.6], [109, 55, 6, 3.4, -0.4], [102, 57, 6, 3.4, -2.2], [103, 57, 5, 3, -1.1], [109, 61, 6, 3.4, -0.2], [107, 65, 6, 3.4, -3.0], [109, 70, 5, 3, -0.5], [107, 72, 5, 3, -2.9]]
        .forEach(function (l) { leaf(G, l[0], l[1], l[2], l[3], l[4], P, 'ancha'); });
      pot(G, 108, 87, 12, 9, 'blanca');
      return shadowEll(108, 88, 7) + G.svg();
    },
    sansevieria: function () {
      const G = grid();
      const P = { dark: '#cdb848', base: '#2c6a3c', light: '#3d8550', band: '#4f9a5c' };
      [[104, 79, 15, 2.4, -1.95], [112, 79, 17, 2.4, -1.2], [106, 79, 21, 2.6, -1.7], [110, 79, 24, 2.6, -1.45], [108, 79, 27, 2.6, -1.6]].forEach(function (l) { leaf(G, l[0], l[1], l[2], l[3], l[4], P, 'espada'); });
      pot(G, 108, 87, 12, 9, 'gris');
      soil(G, 108, 79, 12);
      return shadowEll(108, 88, 7) + G.svg();
    },
    olivo: function () {
      const G = grid();
      const T = ['#5c4a36', '#7a6448', '#3e3124'];
      curve(108, 79, 104, 70, 108, 62, function (x, y) { G.put(x, y, T[0]); G.put(x + 1, y, T[1]); });
      curve(107, 68, 103, 64, 100, 58, function (x, y) { G.put(x, y, T[0]); });
      curve(108, 63, 113, 60, 115, 55, function (x, y) { G.put(x, y, T[0]); });
      const O = ['#5f7a52', '#7f9a6b', '#a3b98e', '#c6d6b2'];
      [[99, 56, 5, 3.2], [106, 54, 6, 3.6], [114, 53, 5, 3.4], [110, 58, 5, 3], [102, 60, 4, 2.6], [108, 49, 4, 2.6]].forEach(function (c) {
        for (let y = Math.floor(c[1] - c[3]); y <= c[1] + c[3]; y++) for (let x = Math.floor(c[0] - c[2]); x <= c[0] + c[2]; x++) {
          const d = Math.pow((x + 0.5 - c[0]) / c[2], 2) + Math.pow((y + 0.5 - c[1]) / c[3], 2);
          if (d > 1) continue;
          if (((x * 7 + y * 13) % 5) === 0 && d > 0.4) continue;   // borde irregular
          G.put(x, y, y < c[1] - c[3] * 0.3 ? O[2 + ((x + y) % 2)] : d > 0.7 ? O[0] : O[1 + ((x * 3 + y) % 2)]);
        }
      });
      [[101, 57], [108, 53], [113, 55], [105, 51]].forEach(function (o) { G.put(o[0], o[1], '#2e2a3a'); });
      pot(G, 108, 87, 14, 9, 'barro');
      soil(G, 108, 79, 14);
      return shadowEll(108, 88, 8) + G.svg();
    },
    // Alféizar: a la derecha de las rosas
    suculentas: function () {
      const G = grid();
      [[25, '#7fb2a0', '#a8d4c0', '#e48aa0', 'barro'], [30, '#6a9a5a', '#8cc070', '#d4e08a', 'blanca'], [35, '#8aa8c8', '#b4cce0', '#c47ad0', 'azul']].forEach(function (s) {
        const x = s[0];
        pot(G, x, 40, 5, 3, s[4]);
        G.put(x, 34, s[3]); G.put(x - 1, 35, s[1]); G.put(x, 35, s[2]); G.put(x + 1, 35, s[1]);
        G.put(x - 2, 36, s[3]); G.put(x - 1, 36, s[2]); G.put(x, 36, s[1]); G.put(x + 1, 36, s[2]); G.put(x + 2, 36, s[3]);
        G.put(x - 1, 37, s[1]); G.put(x, 37, s[2]); G.put(x + 1, 37, s[1]);
      });
      return G.svg();
    },
    orquidea: function () {
      const G = grid();
      const L = { dark: '#1d5a34', base: '#2f7d46', light: '#4fa064' };
      leaf(G, 30, 36, 5, 1.4, -2.7, L, 'lanza'); leaf(G, 30, 36, 5, 1.4, -0.45, L, 'lanza'); leaf(G, 30, 36, 4, 1.2, -1.9, L, 'lanza');
      curve(30, 36, 29, 24, 35, 25, function (x, y) { G.put(x, y, '#5a7a3a'); });
      [[30, 27, '#f8f2fa', '#d65a9a'], [33, 25, '#fbe4f0', '#c43a7a'], [35.5, 27, '#f8f2fa', '#d65a9a']].forEach(function (f) {
        const x = Math.round(f[0]), y = Math.round(f[1]);
        G.put(x - 1, y, f[2]); G.put(x + 1, y, f[2]); G.put(x, y - 1, f[2]); G.put(x, y + 1, f[2]); G.put(x, y, f[3]);
        G.put(x - 1, y - 1, f[2]); G.put(x + 1, y - 1, f[2]);
      });
      pot(G, 30, 40, 6, 4, 'azul');
      return G.svg();
    },
    lavanda: function () {
      const G = grid();
      for (let x = 23; x <= 37; x++) { G.put(x, 37, '#a96f40'); G.put(x, 38, '#8a5a34'); G.put(x, 39, '#8a5a34'); G.put(x, 40, '#6e4426'); }
      for (let x = 23; x <= 37; x += 3) G.put(x, 38, '#c48a55');
      [24, 26, 27, 29, 31, 32, 34, 35, 36].forEach(function (x, i) {
        const h = 6 + (i * 5) % 4;
        for (let y = 36; y > 36 - h; y--) G.put(x + (y < 32 && i % 2 ? 0 : 0), y, '#6a8a5a');
        for (let k = 0; k < 3; k++) G.put(x, 36 - h - k + 2, k % 2 ? '#9b6bd6' : '#7d4fc0');
        G.put(x, 36 - h, '#b48ae8');
      });
      return G.svg();
    },
    // Estantería: potus colgando desde la balda de arriba
    potus: function () {
      const G = grid();
      const P = { dark: '#3f7a2a', base: '#5aa040', light: '#8acb5e', vein: '#d8e88a' };
      pot(G, 111, 19, 7, 5, 'blanca');
      [[109, 15, 107, 22, 108, 38], [112, 15, 117, 24, 114, 44], [114, 16, 119, 20, 118, 32]].forEach(function (v) {
        curve(v[0], v[1], v[2], v[3], v[4], v[5], function (x, y, t) {
          G.put(x, y, '#4a7a30');
          if (Math.round(t * 20) % 4 === 0) leaf(G, x, y, 2.6, 1.6, t * 3 + (x > 112 ? 0.3 : 2.4), P, 'ancha');
        });
      });
      leaf(G, 110, 15, 3, 1.7, -2.2, P, 'ancha'); leaf(G, 112, 15, 3, 1.7, -0.9, P, 'ancha'); leaf(G, 111, 14, 3, 1.6, -1.6, P, 'ancha');
      return G.svg();
    },
    // Mesa auxiliar
    bonsai: function (part, ctx) {
      const G = grid();
      const x = ctx.dx + 4;
      for (let k = -4; k <= 4; k++) { G.put(x + k, 78, '#3f72e8'); G.put(x + k, 79, '#23458f'); }
      for (let k = -3; k <= 3; k++) G.put(x + k, 77, '#4a3222');
      curve(x, 77, x - 3, 74, x + 1, 71, function (xx, yy) { G.put(xx, yy, '#6e4a2e'); });
      curve(x, 73, x + 3, 72, x + 3, 69, function (xx, yy) { G.put(xx, yy, '#6e4a2e'); });
      [[x - 2, 70, 2.6, 1.6], [x + 3, 68, 2.4, 1.5], [x + 1, 67, 2, 1.3]].forEach(function (c) {
        for (let yy = Math.floor(c[1] - c[3]); yy <= c[1] + c[3]; yy++) for (let xx = Math.floor(c[0] - c[2]); xx <= c[0] + c[2]; xx++) {
          const d = Math.pow((xx + 0.5 - c[0]) / c[2], 2) + Math.pow((yy + 0.5 - c[1]) / c[3], 2);
          if (d <= 1) G.put(xx, yy, yy < c[1] ? '#5aa85e' : d > 0.6 ? '#245a32' : '#3a8a4f');
        }
      });
      return G.svg();
    },
    cactusmesa: function (part, ctx) {
      const G = grid();
      const x = ctx.dx + 4;
      pot(G, x, 79, 6, 3, 'barro');
      for (let yy = 72; yy <= 76; yy++) for (let xx = x - 2; xx <= x + 2; xx++) {
        const d = Math.pow((xx + 0.5 - (x + 0.5)) / 2.6, 2) + Math.pow((yy + 0.5 - 74.5) / 2.8, 2);
        if (d <= 1) G.put(xx, yy, xx === x - 2 ? '#2d6b3a' : xx === x + 2 ? '#2d6b3a' : (xx + yy) % 2 ? '#3f8a4a' : '#5aa85e');
      }
      G.put(x - 1, 73, '#f4efe0'); G.put(x + 1, 75, '#f4efe0'); G.put(x + 1, 72, '#f4efe0');
      G.put(x, 71, '#f2a0c0'); G.put(x - 1, 71, '#f27a92'); G.put(x + 1, 71, '#f27a92'); G.put(x, 70, '#f27a92');
      return G.svg();
    }
  };

  /* ── Cielo de la ventana según la hora ──────────────────── */
  function sky(part, wx) {
    const X = 7, Y = 9, W = 30, H = 30;
    let r = '';
    let bands = {
      morning: ['#9fd8ff', '#bfe6ff', '#dff3ff'], midday: ['#4aa8f0', '#6ebcf5', '#9ad2fa'],
      afternoon: ['#f08a4b', '#f6a96a', '#ffd59e'], evening: ['#3b2c6e', '#7a4c8f', '#e07a7a'], night: ['#0d1638', '#16204a', '#1f2c5c']
    }[part] || ['#6ebcf5', '#9ad2fa', '#c8e7fc'];
    const k = wx && wx.k;
    const grey = k === 'cloudy' || k === 'rain' || k === 'drizzle' || k === 'storm' || k === 'snow' || k === 'fog';
    if (grey) {
      // Cielo cubierto: los colores de la hora, apagados hacia el gris
      const dark = part === 'night' || part === 'evening';
      const g = k === 'storm' ? (dark ? '#1a1c26' : '#5a5f6e') : k === 'snow' || k === 'fog' ? (dark ? '#3a3f52' : '#c9ced8') : (dark ? '#262a3a' : '#8c93a3');
      bands = bands.map(function (b, i) { return mixHex(b, g, 0.72 - i * 0.04); });
    }
    r += px(X, Y, W, 10, bands[0]) + px(X, Y + 10, W, 10, bands[1]) + px(X, Y + 20, W, 10, bands[2]);
    if (grey) return r + weatherSky(part, wx, X, Y, W, H);
    if (part === 'morning') r += px(X + 4, Y + 18, 6, 6, '#ffe27a') + px(X + 5, Y + 17, 4, 8, '#ffe27a') + px(X + 3, Y + 19, 8, 4, '#ffe27a');
    if (part === 'midday') r += px(X + 18, Y + 6, 8, 3, '#ffffff') + px(X + 16, Y + 8, 12, 3, '#ffffff') + px(X + 4, Y + 16, 6, 2, '#ffffff') + px(X + 3, Y + 17, 9, 2, '#ffffff');
    if (part === 'afternoon') r += px(X + 18, Y + 20, 7, 7, '#ffcf66') + px(X + 19, Y + 19, 5, 9, '#ffcf66');
    if (part === 'evening') r += px(X + 20, Y + 22, 8, 3, '#ffb36b', ' opacity=".8"') + px(X + 6, Y + 6, 1, 1, '#fff') + px(X + 14, Y + 3, 1, 1, '#fff');
    if (part === 'night') {
      r += px(X + 20, Y + 5, 5, 5, '#fff4c4') + px(X + 22, Y + 4, 4, 5, bands[0]);   // luna creciente
      [[4, 4], [11, 9], [7, 17], [16, 13], [25, 18], [13, 22], [27, 25], [3, 24]].forEach(function (p, i) {
        r += '<rect class="room-star" style="animation-delay:' + (i * 0.4) + 's" x="' + (X + p[0]) + '" y="' + (Y + p[1]) + '" width="1" height="1" fill="#ffffff"/>';
      });
    }
    if (k === 'partly') r += cloudsArt(part, X, Y, false);
    return r + cityArt(part, X, Y, H, false);
  }
  function mixHex(a, b, t) {
    const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    return '#' + [16, 8, 0].map(function (sh) { return Math.round(((x >> sh) & 255) * (1 - t) + ((y >> sh) & 255) * t).toString(16).padStart(2, '0'); }).join('');
  }
  /** Ciudad a lo lejos (más apagada con mal tiempo). */
  let curView = '';   // vistas compradas para la ventana (se fija al dibujar cada cuarto)
  function cityArt(part, X, Y, H, dim) {
    let r = '';
    const dark = part === 'night' || part === 'evening';
    const tone = function (day, night) { return dark ? night : dim ? mixHex(day, '#8a91a2', 0.5) : day; };
    const lit = function (pts) { if (dark) pts.forEach(function (p) { r += px(X + p[0], Y + p[1], 1, 1, '#ffd27a'); }); };
    if (curView === 'vmadrid') {
      // Tejados, la cúpula con su ángel y las cuatro torres al fondo
      const c = tone('#9aa8c0', '#141b38'), c2 = tone('#7e8eaa', '#0f1530');
      [[21, 8, 3], [24.5, 6, 2], [27, 9, 2]].forEach(function (b) { r += px(X + Math.round(b[0]), Y + b[1], b[2], H - b[1], c2); });
      r += px(X + 22, Y + 7, 1, 1, c2) + px(X + 25, Y + 5, 1, 1, c2);
      [[0, 24, 6], [6, 22, 5], [11, 25, 5], [16, 23, 5]].forEach(function (b) { r += px(X + b[0], Y + b[1], b[2], H - b[1], c); });
      r += px(X + 8, Y + 17, 3, 5, c) + px(X + 7, Y + 18, 5, 4, c) + px(X + 9, Y + 15, 1, 2, tone('#e0b43a', '#c9a227'));   // cúpula
      lit([[1, 26], [7, 24], [12, 27], [17, 25], [21, 12], [25, 10], [27, 14]]);
      return r;
    }
    if (curView === 'vnuevayork') {
      const c = tone('#8aa2c0', '#141b38'), c2 = tone('#6f88aa', '#0f1530');
      [[0, 14, 4], [4, 18, 3], [7, 10, 4], [18, 12, 5], [23, 16, 4], [27, 11, 3]].forEach(function (b) { r += px(X + b[0], Y + b[1], b[2], H - b[1], c2); });
      // El rascacielos de la aguja, en el centro
      r += px(X + 12, Y + 8, 5, H - 8, c) + px(X + 13, Y + 5, 3, 3, c) + px(X + 14, Y + 1, 1, 4, c) + px(X + 11, Y + 14, 7, H - 14, c);
      [[0, 22, 5], [5, 20, 4], [19, 21, 5], [24, 23, 6]].forEach(function (b) { r += px(X + b[0], Y + b[1], b[2], H - b[1], c); });
      lit([[1, 16], [8, 12], [13, 10], [15, 12], [14, 18], [20, 14], [28, 13], [2, 24], [21, 23], [26, 25]]);
      return r;
    }
    if (curView === 'vplaya') {
      // Mar con olas, la arena y una palmera
      const sea = tone('#2f86c8', '#0e1e44'), sea2 = tone('#5aaee0', '#1a2e5c'), sand = tone('#ecd59a', '#3a3450');
      r += px(X, Y + 20, 30, 6, sea) + px(X, Y + 26, 30, 4, sand);
      for (let x = 0; x < 30; x += 5) r += px(X + x, Y + 21 + (x % 2), 3, 1, sea2) + px(X + x + 2, Y + 24, 2, 1, sea2);
      r += px(X, Y + 25, 30, 1, tone('#f6f4ee', '#4a5a7a'));
      const pt = tone('#7a5a3a', '#1a1630'), pl = tone('#2e8a4a', '#12243a');
      for (let y = 12; y < 28; y++) r += px(X + 23 + Math.round((28 - y) * 0.15), Y + y, 1, 1, pt);
      [[-6, 1], [-4, -1], [0, -2], [3, -1], [5, 1]].forEach(function (l) { r += px(X + 25 + l[0] - (l[0] < 0 ? 0 : 0), Y + 12 + l[1], Math.abs(l[0]) + 1, 1, pl); });
      r += px(X + 20, Y + 13, 2, 2, pl) + px(X + 28, Y + 13, 2, 2, pl);
      if (dark) r += px(X + 4, Y + 22, 6, 1, '#fff4c4', ' opacity=".5"');
      return r;
    }
    if (curView === 'vmontana') {
      // Montañas con nieve en las cumbres y pinos delante
      const m1 = tone('#7a8aa8', '#1a2244'), m2 = tone('#5a6a8a', '#121a36'), snow = tone('#f6f8ff', '#8a94b8'), pine = tone('#2e6a4a', '#0e1e2a');
      const peak = function (cx, top, w, c) { for (let y = top; y < 30; y++) { const hw = Math.round((y - top) * w); r += px(X + Math.max(0, cx - hw), Y + y, Math.min(30, cx + hw + 1) - Math.max(0, cx - hw), 1, c); if (y < top + 3) r += px(X + Math.max(0, cx - hw), Y + y, Math.min(30, cx + hw + 1) - Math.max(0, cx - hw), 1, snow); } };
      peak(9, 8, 0.9, m1); peak(22, 11, 1, m2);
      [[2, 22], [7, 24], [13, 23], [19, 25], [25, 22]].forEach(function (t) { for (let k = 0; k < 6; k++) r += px(X + t[0] + 2 - Math.floor(k / 2), Y + t[1] + k, 1 + Math.floor(k / 2) * 2, 1, pine); });
      return r;
    }
    if (curView === 'vcomarca') {
      // Colinas verdes con puertas redondas, un árbol grande y humo de chimenea
      const h1 = tone('#7ac06a', '#16301e'), h2 = tone('#5aa050', '#10261a');
      for (let x = 0; x < 30; x++) { const y1 = Math.round(19 + Math.sin(x / 5) * 2), y2 = Math.round(23 + Math.cos(x / 4) * 1.5); r += px(X + x, Y + y1, 1, 30 - y1, h1) + px(X + x, Y + y2, 1, 30 - y2, h2); }
      [[5, 22, '#2f6a3a'], [18, 25, '#c8a030']].forEach(function (d) { r += px(X + d[0], Y + d[1], 3, 3, dark ? '#ffd27a' : d[2]) + px(X + d[0] - 1, Y + d[1] + 1, 5, 2, dark ? '#ffd27a' : d[2]); });
      r += px(X + 25, Y + 10, 1, 12, tone('#6e4426', '#1a1630')) + px(X + 22, Y + 7, 7, 4, tone('#3f8a3a', '#14281e')) + px(X + 23, Y + 5, 5, 2, tone('#3f8a3a', '#14281e'));
      r += px(X + 10, Y + 15, 1, 3, tone('#e8e8ee', '#5a6080'), ' opacity=".7"') + px(X + 11, Y + 13, 1, 2, tone('#e8e8ee', '#5a6080'), ' opacity=".5"');
      return r;
    }
    const city = dark ? '#141b38' : dim ? '#6f7788' : '#8aa2c0';
    [[0, 24, 5], [5, 21, 4], [9, 26, 6], [15, 22, 5], [20, 25, 4], [24, 20, 6]].forEach(function (b) { r += px(X + b[0], Y + b[1], b[2], H - b[1], city); });
    if (dark) [[1, 26], [6, 23], [11, 28], [16, 24], [26, 22], [27, 26]].forEach(function (p) { r += px(X + p[0], Y + p[1], 1, 1, '#ffd27a'); });
    return r;
  }
  /** Nubes que se desplazan despacio. heavy: cielo cubierto y nubes oscuras. */
  function cloudsArt(part, X, Y, heavy, storm) {
    const dark = part === 'night' || part === 'evening';
    const c1 = storm ? '#3e4252' : heavy ? (dark ? '#4a5066' : '#a9afbd') : (dark ? '#6a6f8a' : '#ffffff');
    const c2 = storm ? '#2c2f3c' : heavy ? (dark ? '#363b4e' : '#8a91a2') : (dark ? '#565b74' : '#e4ecf6');
    const cloud = function (x, y, w) {
      return px(x + 2, y, w - 4, 1, c1) + px(x, y + 1, w, 2, c1) + px(x + 1, y + 3, w - 2, 1, c2);
    };
    let r = '<g class="wx-clouds">' + cloud(X + 2, Y + 2, 12) + cloud(X + 17, Y + 6, 11) + cloud(X + 32, Y + 3, 10) + cloud(X - 12, Y + 7, 10);
    if (heavy) r += cloud(X + 8, Y + 9, 13) + cloud(X + 24, Y + 12, 10) + cloud(X - 6, Y + 13, 9);
    return r + '</g>';
  }
  /** Lluvia, nieve, niebla o tormenta dentro del cristal. */
  function weatherSky(part, wx, X, Y, W, H) {
    const k = wx.k;
    let r = cloudsArt(part, X, Y, true, k === 'storm');
    r += cityArt(part, X, Y, H, true);
    const id = 'wxc' + Math.floor(Math.random() * 1e7);
    let fx = '';
    const wind = Math.min(3, Math.round((wx.w || 0) / 15));   // con viento, la lluvia va inclinada
    if (k === 'rain' || k === 'drizzle' || k === 'storm') {
      const n = k === 'drizzle' ? 14 : 26;
      const col = part === 'night' || part === 'evening' ? '#9fb4dc' : '#dfe9f6';
      let drops = '';
      for (let i = 0; i < n; i++) {
        const x = X + ((i * 7 + (i % 3) * 5) % (W + 6)) - 3, y = Y + ((i * 11) % H);
        drops += px(x, y, 1, k === 'drizzle' ? 1 : 2, col, ' opacity=".8"') + (wind ? px(x - 1, y + 2, 1, 1, col, ' opacity=".5"') : '');
      }
      // Dos capas iguales desplazadas: la lluvia cae sin cortes
      fx += '<g class="wx-rain' + (wind ? ' wx-rain--wind' : '') + '" style="animation-duration:' + (k === 'drizzle' ? 1.4 : 0.7) + 's">' + drops + '<g transform="translate(0,-' + H + ')">' + drops + '</g></g>';
    }
    if (k === 'snow') {
      let flakes = '';
      for (let i = 0; i < 18; i++) {
        const x = X + ((i * 9 + (i % 4) * 3) % W), y = Y + ((i * 13) % H);
        flakes += px(x, y, 1, 1, '#ffffff') + (i % 3 === 0 ? px(x + 1, y + 1, 1, 1, '#ffffff', ' opacity=".7"') : '');
      }
      fx += '<g class="wx-snow">' + flakes + '<g transform="translate(0,-' + H + ')">' + flakes + '</g></g>';
    }
    if (k === 'fog') {
      fx += '<g class="wx-fog">' + px(X - 6, Y + 14, W + 12, 3, '#ffffff', ' opacity=".45"') + px(X - 4, Y + 20, W + 10, 4, '#ffffff', ' opacity=".55"') +
        px(X - 8, Y + 26, W + 14, 4, '#ffffff', ' opacity=".6"') + px(X, Y + 8, W, 2, '#ffffff', ' opacity=".3"') + '</g>';
    }
    if (k === 'storm') fx += '<g class="wx-flash">' + px(X, Y, W, H, '#ffffff', ' opacity=".7"') +
      px(X + 18, Y + 4, 1, 4, '#fff6b0') + px(X + 17, Y + 8, 1, 3, '#fff6b0') + px(X + 18, Y + 11, 1, 4, '#fff6b0') + '</g>';
    return r + '<clipPath id="' + id + '"><rect x="' + X + '" y="' + Y + '" width="' + W + '" height="' + H + '"/></clipPath><g clip-path="url(#' + id + ')">' + fx + '</g>';
  }

  function windowArt(curtain, part, flyEl, wx, opts) {
    const o = opts || {};
    const F = o.frame || '#f4efe6';
    let r = '';
    // Marco, cristal con el cielo, cruceta y alféizar
    if (o.frame) r += px(5, 7, 34, 34, o.frame);
    else r += px(5, 7, 34, 34, '#f4efe6') + px(5, 40, 34, 1, '#cfc6b4');
    const sid = 'sky' + Math.floor(Math.random() * 1e7);
    r += '<clipPath id="' + sid + '"><rect x="7" y="9" width="30" height="30"/></clipPath><g clip-path="url(#' + sid + ')">' + sky(part, wx) + '</g>';
    // Gotas en el cristal cuando llueve
    if (wx && (wx.k === 'rain' || wx.k === 'storm' || wx.k === 'drizzle')) {
      [[10, 13], [16, 28], [27, 16], [33, 31], [12, 33], [30, 11]].forEach(function (d, i) {
        r += px(d[0], d[1], 1, 2, '#ffffff', ' opacity=".55"') + (i % 2 ? px(d[0], d[1] + 2, 1, 1, '#ffffff', ' opacity=".3"') : '');
      });
    }
    if (flyEl !== undefined) {
      // Llegada en escoba: las dos hojas se abren hacia dentro, pasa y se cierran
      const pane = function (x0, w) {
        return px(x0, 9, w, 30, '#ffffff', ' opacity=".12"') + px(x0, 9, w, 1, F) + px(x0, 38, w, 1, F) +
          px(x0, 9, 1, 30, F) + px(x0 + w - 1, 9, 1, 30, F) + px(x0, 23, w, 2, F) +
          px(x0 + 2, 11, 1, 6, '#ffffff', ' opacity=".5"') + px(x0 + 3, 11, 1, 3, '#ffffff', ' opacity=".5"');
      };
      const d = ' style="animation-delay:-' + flyEl.toFixed(2) + 's"';
      r += '<g class="win-pane win-pane--l"' + d + '>' + pane(7, 15) + '</g><g class="win-pane win-pane--r"' + d + '>' + pane(22, 15) + '</g>';
    } else {
      r += px(21, 9, 2, 30, F) + px(7, 23, 30, 2, F);
      // Retícula fina (como el tragaluz)
      if (o.grid) r += px(13, 9, 1, 30, F) + px(29, 9, 1, 30, F) + px(7, 15, 30, 1, F) + px(7, 31, 30, 1, F);
    }
    if (o.frame) r += px(5, 7, 34, 2, F) + px(5, 39, 34, 2, F) + px(5, 7, 2, 34, F) + px(37, 7, 2, 34, F) + px(7, 9, 30, 30, '#ffffff', ' opacity=".05"');
    r += px(3, 41, 38, 3, o.sill || '#e8e0d0') + px(3, 43, 38, 1, o.sill ? shade(o.sill, -0.3) : '#bfb5a2');
    if (o.noCurtains) return r;
    // Cortinas con pliegues
    const c = curtain, cd = shade(curtain, -0.25), cl = shade(curtain, 0.18);
    r += px(1, 4, 42, 2, '#8a6a4a');   // barra
    [[1, 0], [37, 1]].forEach(function (s) {
      const x = s[0];
      r += px(x, 6, 6, 40, c) + px(x + 1, 6, 1, 40, cl) + px(x + 4, 6, 1, 40, cd);
      r += px(x, 45, 6, 1, cd);
    });
    return r;
  }

  function floorArt(kind, wall) {
    let r = '';
    if (kind === 'baldosa') {
      for (let y = 72; y < RH; y += 7) for (let x = 0; x < RW; x += 7) r += px(x, y, 7, 7, ((x + y) / 7) % 2 ? '#e7e2d8' : '#cfc8bb');
    } else if (kind === 'moqueta') {
      r += px(0, 72, RW, 28, '#7a8fb0');
      for (let i = 0; i < 70; i++) r += px((i * 37) % RW, 73 + (i * 13) % 26, 1, 1, i % 2 ? '#6b7fa0' : '#8ea2c2');
    } else {
      r += px(0, 72, RW, 28, '#b98552');
      for (let y = 72; y < RH; y += 5) {
        r += px(0, y, RW, 1, '#9c6c3f');
        const off = (y / 5) % 2 ? 0 : 17;
        for (let x = off; x < RW; x += 34) r += px(x, y, 1, 5, '#9c6c3f');
      }
      r += px(0, 73, RW, 1, '#cc9762');
    }
    // Rodapié
    r += px(0, 69, RW, 3, shade(wall, -0.35)) + px(0, 69, RW, 1, shade(wall, -0.2));
    return r;
  }

  function wallArt(wall) {
    let r = px(0, 0, RW, 69, wall);
    // Sombra en lo alto y friso
    r += px(0, 0, RW, 2, shade(wall, -0.12)) + px(0, 2, RW, 1, shade(wall, -0.06));
    r += px(0, 52, RW, 1, shade(wall, -0.1));
    for (let x = 0; x < RW; x += 6) r += px(x, 53, 1, 16, shade(wall, -0.06));
    return r;
  }

  /* ── Cuartos famosos ───────────────────────────────────────── */
  const SKY_BANDS = {
    morning: ['#9fd8ff', '#bfe6ff'], midday: ['#4aa8f0', '#6ebcf5'], afternoon: ['#f08a4b', '#f6a96a'], evening: ['#3b2c6e', '#7a4c8f'], night: ['#0d1638', '#16204a']
  };
  /** Zona de cielo cualquiera (para el tragaluz), con nubes, lluvia o estrellas. */
  function skyPatch(part, wx, X, Y, W, H) {
    const b = SKY_BANDS[part] || SKY_BANDS.midday;
    const k = wx && wx.k;
    const grey = k && k !== 'clear' && k !== 'partly';
    const c0 = grey ? mixHex(b[0], '#8c93a3', 0.7) : b[0], c1 = grey ? mixHex(b[1], '#8c93a3', 0.7) : b[1];
    let r = px(X, Y, W, Math.ceil(H / 2), c0) + px(X, Y + Math.ceil(H / 2), W, Math.floor(H / 2), c1);
    if (part === 'night' && !grey) [[6, 3], [21, 8], [37, 4], [55, 9], [72, 3], [90, 7], [108, 4]].forEach(function (p, i) {
      if (p[0] < W && p[1] < H) r += '<rect class="room-star" style="animation-delay:' + (i * 0.4) + 's" x="' + (X + p[0]) + '" y="' + (Y + p[1]) + '" width="1" height="1" fill="#ffffff"/>';
    });
    if (k === 'partly' || grey) r += cloudsArt(part, X, Y, grey, k === 'storm') + cloudsArt(part, X + 40, Y + 1, grey, k === 'storm') + cloudsArt(part, X + 80, Y, grey, k === 'storm');
    if (k === 'rain' || k === 'drizzle' || k === 'storm' || k === 'snow') {
      let d = '';
      for (let i = 0; i < 30; i++) d += px(X + (i * 13) % W, Y + (i * 7) % H, 1, k === 'snow' ? 1 : 2, k === 'snow' ? '#ffffff' : '#dfe9f6', ' opacity=".8"');
      r += '<g class="' + (k === 'snow' ? 'wx-snow' : 'wx-rain') + '">' + d + '<g transform="translate(0,-30)">' + d + '</g></g>';
    }
    const id = 'sp' + Math.floor(Math.random() * 1e7);
    return '<clipPath id="' + id + '"><rect x="' + X + '" y="' + Y + '" width="' + W + '" height="' + H + '"/></clipPath><g clip-path="url(#' + id + ')">' + r + '</g>';
  }
  /** Tapa con pared lo que quede fuera de un círculo (ventana redonda) o de un arco (ventana con arco). */
  function shapeWindow(wallC, frameC, round) {
    let r = '';
    const cx = 22, cy = 24, R = 16.5;
    for (let y = 5; y <= 44; y++) {
      const dy = y + 0.5 - cy;
      let half;
      if (round) half = Math.abs(dy) <= R ? Math.sqrt(R * R - dy * dy) : -1;
      else half = y + 0.5 < cy - 4 ? Math.sqrt(Math.max(0, R * R - Math.pow(y + 0.5 - (cy - 4), 2))) : 17;
      if (!round && y > 41) continue;
      const xl = Math.round(cx - half), xr = Math.round(cx + half);
      if (half < 0) { r += px(1, y, 42, 1, wallC); continue; }
      if (xl > 1) r += px(1, y, xl - 1, 1, wallC);
      if (xr < 43) r += px(xr, y, 43 - xr, 1, wallC);
      r += px(xl - 1, y, 2, 1, frameC) + px(xr - 1, y, 2, 1, frameC);
    }
    if (round) for (let x = 6; x <= 38; x++) { const dx = x + 0.5 - cx; if (Math.abs(dx) <= R) { const h = Math.sqrt(R * R - dx * dx); r += px(x, Math.round(cy - h) - 1, 1, 2, frameC) + px(x, Math.round(cy + h) - 1, 1, 2, frameC); } }
    else for (let x = 6; x <= 38; x++) { const dx = x + 0.5 - cx; if (Math.abs(dx) <= R) { const h = Math.sqrt(R * R - dx * dx); r += px(x, Math.round(cy - 4 - h) - 1, 1, 2, frameC); } }
    return r;
  }
  /** Letras de 3 × 5 píxeles (las del rótulo de la cafetería). */
  const FONT = {
    '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'], '2': ['111', '001', '111', '100', '111'], '3': ['111', '001', '011', '001', '111'],
    '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '111', '001', '111'], '6': ['111', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'],
    '8': ['111', '101', '111', '101', '111'], '9': ['111', '101', '111', '001', '111'],
    A: ['010', '101', '111', '101', '101'], C: ['011', '100', '100', '100', '011'], E: ['111', '100', '110', '100', '111'],
    K: ['101', '110', '100', '110', '101'], L: ['100', '100', '100', '100', '111'], N: ['101', '111', '111', '111', '101'],
    P: ['110', '101', '110', '100', '100'], R: ['110', '101', '110', '101', '101'], T: ['111', '010', '010', '010', '010'], ' ': ['000', '000', '000', '000', '000'],
    B: ['110', '101', '110', '101', '110'], D: ['110', '101', '101', '101', '110'], F: ['111', '100', '110', '100', '100'], G: ['011', '100', '101', '101', '011'],
    H: ['101', '101', '111', '101', '101'], I: ['111', '010', '010', '010', '111'], J: ['001', '001', '001', '101', '010'], M: ['101', '111', '111', '101', '101'],
    O: ['111', '101', '101', '101', '111'], Q: ['111', '101', '101', '111', '001'], S: ['011', '100', '010', '001', '110'], U: ['101', '101', '101', '101', '111'],
    V: ['101', '101', '101', '010', '010'], W: ['101', '101', '111', '111', '101'], X: ['101', '101', '010', '101', '101'], Y: ['101', '101', '010', '010', '010'],
    Z: ['111', '001', '010', '100', '111']
  };
  function pixText(str, x0, y0, c) {
    let r = '';
    str.split('').forEach(function (ch, i) {
      const g = FONT[ch] || FONT[' '];
      g.forEach(function (row, y) { for (let x = 0; x < 3; x++) if (row[x] === '1') r += px(x0 + i * 4 + x, y0 + y, 1, 1, c); });
    });
    return r;
  }
  /** Calcetín de Navidad colgado (esquina superior izquierda en x, y). */
  function stocking(x, y, c) {
    return px(x - 1, y, 6, 2, '#f6f4ee') + px(x, y + 2, 4, 6, c) + px(x, y + 8, 7, 3, c) + px(x + 4, y + 10, 3, 1, shade(c, -0.3)) + px(x + 1, y + 4, 1, 1, shade(c, 0.3));
  }
  /** Bici de carretera colgada de la pared (esquina superior izquierda en x, y). */
  function bikeArt(x, y) {
    let r = px(x + 11, y - 2, 2, 3, '#6b6f7a');   // gancho
    [[x + 5, y + 10], [x + 19, y + 10]].forEach(function (c) {
      for (let a = 0; a < 32; a++) { const t = a / 32 * Math.PI * 2; r += px(Math.round(c[0] + Math.cos(t) * 5), Math.round(c[1] + Math.sin(t) * 5), 1, 1, '#1e1e24'); }
      r += px(c[0], c[1], 1, 1, '#9aa1ad');
    });
    // Cuadro, manillar y sillín
    for (let k = 0; k <= 7; k++) r += px(x + 5 + k, y + 10 - Math.round(k * 0.7), 1, 1, '#d8343f') + px(x + 12 + k, y + 5 + Math.round(k * 0.7), 1, 1, '#d8343f');
    r += px(x + 9, y + 4, 9, 1, '#d8343f') + px(x + 8, y + 2, 4, 1, '#1e1e24') + px(x + 17, y + 2, 1, 3, '#9aa1ad') + px(x + 17, y + 2, 3, 1, '#1e1e24');
    return r;
  }
  /** Librería de madera entera entre X0 y X1: cornisa, zócalo y cuerpos de baldas con libros. */
  function bookcase(X0, X1, ladder) {
    const T = 12, B = 69;
    let r = px(X0, T, X1 - X0, B - T, '#5c3820');
    r += px(X0 - 2, T - 2, X1 - X0 + 4, 3, '#6e4426') + px(X0 - 2, T - 2, X1 - X0 + 4, 1, '#8a5a34') + px(X0 - 1, T + 1, X1 - X0 + 2, 1, '#4a2e1a');
    r += px(X0, B - 3, X1 - X0, 3, '#4a2e1a') + px(X0, B - 3, X1 - X0, 1, '#6e4426');
    const n = Math.max(1, Math.round((X1 - X0) / 24)), bw = (X1 - X0 - 4 - (n - 1) * 3) / n;
    const bays = [];
    for (let b = 0; b < n; b++) { const a0 = Math.round(X0 + 2 + b * (bw + 3)); bays.push([a0, Math.round(a0 + bw - 1)]); }
    const shelves = [T + 2, 23, 34, 45, 56, B - 3];
    const cols = ['#c8232f', '#2a5bd7', '#2e9a5a', '#e0a526', '#7a3fa0', '#e06a2a', '#2b3a5a', '#f2ead8', '#3f8aa8', '#a83a5a', '#6b8e3a', '#d8b07a'];
    bays.forEach(function (bay, bi) {
      r += px(bay[0], T + 2, bay[1] - bay[0] + 1, B - T - 5, '#3e2614');
      if (bi < bays.length - 1) r += px(bay[1] + 1, T + 2, 3, B - T - 5, '#5c3820') + px(bay[1] + 1, T + 2, 1, B - T - 5, '#6e4426');
      for (let si = 0; si < shelves.length - 1; si++) {
        const top = shelves[si], bot = shelves[si + 1] - 2;
        if (si < shelves.length - 2) r += px(bay[0], bot + 1, bay[1] - bay[0] + 1, 2, '#6e4426') + px(bay[0], bot + 1, bay[1] - bay[0] + 1, 1, '#8a5a34');
        const seed = (bay[0] >> 2) + si * 3;
        let x = bay[0] + 1, k = seed;
        const special = bay[1] - bay[0] < 12 ? '' : (seed % 5 === 1) ? 'globe' : (seed % 5 === 3) ? 'stack' : '';
        const sx = special ? bay[1] - 6 : 999;
        while (x < Math.min(bay[1], sx) - 1) {
          const w = 2 + (k * 7) % 2, h = Math.min(bot - top, 6 + (k * 5) % 3);
          const c = cols[(k * 5 + si) % cols.length];
          r += px(x, bot - h + 1, w, h, c) + px(x, bot - h + 2, w, 1, shade(c, 0.35)) + px(x, bot - 1, w, 1, shade(c, -0.2));
          x += w + ((k % 6) === 4 ? 1 : 0);
          k++;
        }
        if (special === 'globe') {
          const gx = bay[1] - 3, gy = bot - 4;
          r += px(gx - 2, bot, 5, 1, '#c9a227') + px(gx, bot - 1, 1, 1, '#c9a227') + px(gx - 2, gy - 2, 5, 5, '#3f8aa8') + px(gx - 1, gy - 3, 3, 1, '#3f8aa8') + px(gx - 1, gy + 3, 3, 1, '#3f8aa8') + px(gx - 1, gy - 1, 2, 2, '#6b8e3a') + px(gx + 1, gy + 1, 1, 1, '#6b8e3a');
        } else if (special === 'stack') {
          [0, 1, 2].forEach(function (q) { const c = cols[(seed + q * 4) % cols.length]; r += px(bay[1] - 6 + (q % 2), bot - q * 2 - 1, 6, 2, c) + px(bay[1] - 6 + (q % 2), bot - q * 2 - 1, 6, 1, shade(c, 0.3)); });
        }
      }
    });
    if (ladder) {
      // Escalera de biblioteca apoyada en el último cuerpo
      const lx = X1 - 16;
      for (let y = 16; y < 69; y++) { const o = Math.round((69 - y) * 0.09); r += px(lx + o, y, 1, 1, '#a8764a') + px(lx + 8 + o, y, 1, 1, '#a8764a'); if (y % 7 === 0) r += px(lx + o, y, 9, 1, '#8a5a34'); }
      r += px(lx - 1, 68, 3, 1, '#3a2a1a') + px(lx + 7, 68, 3, 1, '#3a2a1a');
    }
    return r;
  }
  const SKIN_ART = {
    // Cuarto en la azotea de la pensión (Hey Arnold!): el techo inclinado es todo
    // de cristal, con su retícula, y por él se ve el cielo (y el clima de
    // verdad); paredes azul violeta con friso de madera, el sofá cama azul con
    // la manta a cuadros, el equipo de música en la pared y el mando a distancia.
    arnold: function (part, wx, curtain, flyEl) {
      const wall = '#4e4a8c';
      let r = px(0, 0, RW, 69, wall);
      // Tejado de cristal inclinado: alto a la izquierda, baja hacia la derecha
      const roofY = function (x) { return Math.round(30 - x * 0.12); };
      r += skyPatch(part, wx, 0, 0, RW, 31);
      // Tapa con pared lo que queda por debajo de la pendiente
      for (let x = 0; x < RW; x++) r += px(x, roofY(x), 1, 31 - roofY(x) + 1, wall);
      // Retícula del cristal: montantes que convergen hacia arriba y travesaños
      for (let k = 0; k <= 8; k++) {
        const xb = k * 15;
        for (let y = 0; y < 31; y++) { const x = Math.round(xb + (y - 15) * (k - 4) * 0.05); if (y <= roofY(x)) r += px(x, y, 2, 1, '#2c2a48'); }
      }
      [6, 14, 22].forEach(function (yy) { for (let x = 0; x < RW; x++) if (yy <= roofY(x)) r += px(x, yy, 1, 1, '#2c2a48'); });
      for (let x = 0; x < RW; x++) r += px(x, roofY(x), 1, 3, '#2a2240');   // viga del borde
      r += px(0, 0, RW, 31, '#ffffff', ' opacity=".06"');
      // Friso de madera
      r += px(0, 50, RW, 2, '#6e4426') + px(0, 52, RW, 17, '#8a5a34');
      for (let x = 0; x < RW; x += 8) r += px(x, 52, 1, 17, '#6e4426');
      // La ventana sigue el estilo del tragaluz: marco oscuro, retícula fina y sin cortinas
      r += windowArt(curtain, part, flyEl, wx, { frame: '#2c2a48', grid: true, noCurtains: true, sill: '#4a3a5a' });
      // Equipo de música en la pared, con altavoces y luces
      r += px(48, 34, 26, 10, '#2b2b33') + px(48, 34, 26, 1, '#4a4a56');
      r += px(50, 36, 5, 6, '#55555f') + px(67, 36, 5, 6, '#55555f') + px(51, 37, 3, 4, '#1b1b22') + px(68, 37, 3, 4, '#1b1b22');
      r += px(57, 36, 8, 2, '#1a3a5a') + px(58, 36, 3, 1, '#5ad0ff') + '<g class="room-glint">' + px(57, 40, 1, 1, '#37d399') + px(59, 40, 1, 1, '#ffcf66') + px(61, 40, 1, 1, '#ff5c6c') + '</g>';
      // Sofá cama azul con la manta a cuadros rojos y la almohada
      r += px(80, 52, 38, 6, '#2f4f9a') + px(80, 52, 38, 1, '#4a6fc0') + px(80, 58, 38, 8, '#3a5fb0');
      for (let x = 84; x < 116; x += 4) for (let y = 58; y < 66; y += 4) r += px(x, y, 2, 2, (x + y) % 8 ? '#c83a3a' : '#f2f2ee');
      r += px(108, 55, 9, 4, '#f4f1ea') + px(108, 58, 9, 1, '#cfc8bb');
      r += px(78, 50, 3, 18, '#26407e') + px(117, 50, 3, 18, '#26407e') + px(82, 66, 2, 3, '#3a2a1a') + px(114, 66, 2, 3, '#3a2a1a');
      // El mando a distancia en la pared, con sus botones
      r += px(42, 40, 4, 7, '#c9ced8') + px(43, 41, 2, 1, '#ff5c6c') + px(43, 43, 1, 1, '#37d399') + px(44, 43, 1, 1, '#5ad0ff') + px(43, 45, 2, 1, '#2b2f3a');
      // Suelo de tarima
      r += px(0, 72, RW, 28, '#8a5a34');
      for (let y = 72; y < RH; y += 5) { r += px(0, y, RW, 1, '#6e4426'); for (let x = (y / 5) % 2 ? 0 : 20; x < RW; x += 40) r += px(x, y, 1, 5, '#6e4426'); }
      r += px(0, 69, RW, 3, '#3a2a40');
      return r;
    },
    // Apartamento de Mónica (Friends): paredes moradas con molduras blancas, el
    // ventanal de cuarterones blancos con la barandilla del balcón, la cocina
    // blanca con el remate turquesa y las cazuelas colgadas, la nevera llena de
    // imanes y la puerta morada con el marco dorado de la mirilla.
    monica: function (part, wx, curtain, flyEl) {
      const wall = '#8466b8';
      let r = px(0, 0, RW, 69, wall);
      for (let y = 8; y < 50; y += 7) for (let x = (y / 7) % 2 ? 2 : 6; x < RW; x += 9) r += px(x, y, 1, 1, shade(wall, 0.1));
      r += px(0, 0, RW, 3, '#f4efe6') + px(0, 3, RW, 1, '#cfc6b4');   // moldura del techo
      r += windowArt('#f2c94c', part, flyEl, wx);
      // Ventanal de cuarterones y barandilla del balcón
      r += px(14, 9, 1, 30, '#ffffff') + px(29, 9, 1, 30, '#ffffff') + px(7, 16, 30, 1, '#ffffff') + px(7, 31, 30, 1, '#ffffff');
      r += px(7, 33, 30, 1, '#2b2b33') + px(7, 38, 30, 1, '#2b2b33');
      for (let x = 8; x < 37; x += 3) r += px(x, 33, 1, 6, '#2b2b33');
      // Cocina: armarios blancos con remate turquesa y cazuelas colgadas
      r += px(44, 8, 30, 13, '#f6f3ec') + px(44, 20, 30, 1, '#cfc8bb') + px(44, 8, 30, 1, '#3aa6a0');
      [53, 63].forEach(function (x) { r += px(x, 8, 1, 13, '#cfc8bb'); });
      [48, 58, 68].forEach(function (x) { r += px(x, 14, 2, 1, '#9aa1ad'); });
      r += px(46, 22, 26, 1, '#6b4128');
      [[48, '#c46a2c'], [55, '#b05a24'], [62, '#d07a3a'], [68, '#c46a2c']].forEach(function (c) { r += px(c[0] + 1, 23, 1, 2, '#6b4128') + px(c[0], 25, 4, 3, c[1]) + px(c[0], 25, 4, 1, shade(c[1], 0.25)); });
      r += px(44, 40, 22, 3, '#3aa6a0') + px(44, 43, 22, 26, '#f6f3ec') + px(44, 43, 22, 1, '#cfc8bb') + px(54, 43, 1, 26, '#cfc8bb');
      r += px(47, 36, 4, 4, '#e05a72') + px(53, 37, 6, 3, '#f5d23a') + px(61, 35, 3, 5, '#9fd3ff');
      // Nevera con imanes
      r += px(67, 24, 13, 45, '#eef0f4') + px(67, 24, 13, 1, '#ffffff') + px(79, 24, 1, 45, '#c9ced8') + px(67, 40, 13, 1, '#c9ced8') + px(77, 30, 1, 6, '#9aa1ad') + px(77, 44, 1, 8, '#9aa1ad');
      [[69, 27, '#e05a72'], [72, 33, '#3f72e8'], [70, 45, '#f5d23a'], [73, 50, '#37d399'], [69, 56, '#ff9d2a']].forEach(function (m) { r += px(m[0], m[1], 2, 2, m[2]); });
      r += px(71, 47, 4, 5, '#ffffff');   // una foto
      // Puerta morada con el marco dorado de la mirilla, y percha con chaquetas
      r += px(92, 16, 26, 53, '#f4efe6') + px(94, 18, 22, 51, '#5e3c92') + px(94, 18, 22, 1, '#8466b8');
      r += px(97, 40, 16, 1, '#4a2a7a') + px(97, 55, 16, 1, '#4a2a7a') + px(112, 46, 2, 3, '#d4a531');
      for (let a = 0; a < 36; a++) { const t = a / 36 * Math.PI * 2; r += px(Math.round(105 + Math.cos(t) * 6), Math.round(28 + Math.sin(t) * 8), 1, 1, a % 2 ? '#f2c94c' : '#c9a227'); }
      for (let a = 0; a < 12; a++) { const t = a / 12 * Math.PI * 2; r += px(Math.round(105 + Math.cos(t) * 7.6), Math.round(28 + Math.sin(t) * 10), 1, 1, '#e0b43a'); }
      r += px(104, 27, 2, 2, '#2b2f3a');
      r += px(84, 26, 6, 1, '#6b4128') + px(84, 27, 3, 9, '#3f72e8') + px(87, 27, 3, 11, '#c4405a');
      // Suelo de madera
      r += px(0, 72, RW, 28, '#c4935e');
      for (let y = 72; y < RH; y += 5) { r += px(0, y, RW, 1, '#a97a48'); for (let x = (y / 5) % 2 ? 0 : 15; x < RW; x += 30) r += px(x, y, 1, 5, '#a97a48'); }
      r += px(0, 69, RW, 3, '#f4efe6');
      return r;
    },
    // La cafetería de Friends: ladrillo, el rótulo verde con su nombre, la barra
    // con la cafetera, la pizarra del menú, lámparas que dan luz cálida y el
    // sofá naranja de terciopelo con la mesita y las tazas.
    centralperk: function (part, wx, curtain, flyEl) {
      let r = px(0, 0, RW, 69, '#9a4a32');
      for (let y = 0; y < 69; y += 4) { r += px(0, y, RW, 1, '#b8a48a'); for (let x = (y / 4) % 2 ? 0 : 5; x < RW; x += 10) r += px(x, y, 1, 4, '#b8a48a'); }
      r += px(0, 48, RW, 21, '#6e4426') + px(0, 48, RW, 1, '#8a5a34');
      for (let x = 0; x < RW; x += 10) r += px(x, 49, 1, 20, '#5a361d');
      r += windowArt('#2a6a44', part, flyEl, wx);
      // Rótulo verde con el nombre
      r += px(41, 3, 54, 10, '#1f5b3a') + px(42, 4, 52, 8, '#2a7a4a') + px(41, 3, 54, 1, '#d4a531') + px(41, 12, 54, 1, '#d4a531');
      r += pixText('CENTRAL PERK', 44, 6, '#f6f1e4');
      // Barra con la cafetera y las tazas, y la pizarra del menú
      r += px(44, 16, 16, 12, '#1f2420') + px(45, 17, 14, 10, '#2a302a');
      [19, 21, 23, 25].forEach(function (y) { r += px(47, y, 8 + (y % 3), 1, '#e8e4da'); });
      r += px(44, 34, 24, 2, '#3a2416') + px(44, 36, 24, 12, '#5a361d');
      r += px(47, 26, 8, 8, '#c9ced8') + px(48, 27, 6, 3, '#8a919e') + px(49, 30, 1, 3, '#2b2f3a') + px(52, 30, 1, 3, '#2b2f3a') + px(46, 33, 10, 1, '#9aa1ad');
      [58, 61, 64].forEach(function (x) { r += px(x, 31, 2, 3, '#f6f4ee') + px(x, 32, 2, 1, '#2a7a4a'); });
      // Lámparas colgantes con su luz
      [100, 112].forEach(function (x) { r += px(x, 0, 1, 12, '#2b2b33') + px(x - 3, 12, 7, 3, '#2a7a4a') + px(x - 2, 15, 5, 1, '#ffe8a0') + '<polygon points="' + (x - 2) + ',16 ' + (x + 3) + ',16 ' + (x + 8) + ',40 ' + (x - 7) + ',40" fill="#ffd27a" opacity=".1"/>'; });
      // Sofá naranja: respaldo capitoné, brazos enrollados, cojines
      r += px(80, 42, 38, 11, '#c85a22') + px(80, 42, 38, 1, '#e8844a');
      for (let x = 84; x < 116; x += 6) for (let y = 45; y < 52; y += 4) r += px(x, y, 1, 1, '#9a4416');
      r += px(81, 53, 36, 7, '#e0743a') + px(81, 53, 36, 1, '#f09050') + px(93, 53, 1, 7, '#c85a22') + px(105, 53, 1, 7, '#c85a22');
      r += px(76, 46, 6, 16, '#b0501e') + px(75, 45, 7, 3, '#c85a22') + px(116, 46, 5, 16, '#b0501e') + px(116, 45, 6, 3, '#c85a22');
      r += px(78, 62, 2, 6, '#3a2416') + px(116, 62, 2, 6, '#3a2416');
      // Mesita baja con dos tazas grandes
      r += px(86, 63, 24, 2, '#6e4426') + px(88, 65, 2, 4, '#4a2a1a') + px(106, 65, 2, 4, '#4a2a1a');
      r += px(92, 59, 4, 4, '#f6f4ee') + px(92, 60, 4, 1, '#2a7a4a') + px(100, 59, 4, 4, '#f6f4ee') + px(100, 60, 4, 1, '#2a7a4a');
      r += '<g class="scene-steam">' + px(93, 56, 1, 2, '#ffffff', ' opacity=".6"') + px(101, 55, 1, 2, '#ffffff', ' opacity=".5"') + '</g>';
      // Suelo de madera oscura con alfombra
      r += px(0, 72, RW, 28, '#7a4a2a');
      for (let y = 72; y < RH; y += 6) r += px(0, y, RW, 1, '#5e3820');
      r += px(70, 74, 50, 10, '#8e5a2a') + px(72, 76, 46, 6, '#a86a32');
      r += px(0, 69, RW, 3, '#3a2416');
      return r;
    },
    // Despacho del médico más gruñón de la tele: paredes de cristal con el
    // pasillo detrás, la pizarra del diagnóstico diferencial y la guitarra roja.
    // La habitación roja (Twin Peaks): cortinas rojas por todas partes, el
    // suelo de zigzag blanco y negro, la estatua de mármol, los sillones
    // negros y la lámpara de pie. Sin ventana: aquí no hay ni día ni noche.
    redroom: function (part, wx, curtain, flyEl) {
      let r = px(0, 0, RW, 72, '#8e0f16');
      // Pliegues de las cortinas: franjas de luz y sombra que ondulan
      for (let x = 0; x < RW; x++) {
        const k = (x % 8);
        const c = k < 2 ? '#5e070c' : k < 4 ? '#a5141c' : k < 6 ? '#c21c25' : '#8e0f16';
        r += px(x, 0, 1, 72, c);
      }
      r += '<g class="rr-sway">' + px(0, 0, RW, 72, '#ffffff', ' opacity=".03"') + '</g>';
      // La ventana existe (por si alguien llega volando) pero queda tras la cortina
      if (flyEl !== undefined) r += windowArt('#8e0f16', part, flyEl, wx, { frame: '#5e070c', noCurtains: true, sill: '#5e070c' });
      // Suelo de zigzag
      r += px(0, 72, RW, 28, '#f2efe8');
      for (let y = 72; y < RH; y++) for (let x = 0; x < RW; x++) {
        const v = (x + Math.abs(((y - 72) % 8) - 4) * 1) % 8;
        if (v < 4) r += px(x, y, 1, 1, '#16141a');
      }
      // Estatua de mármol (a la izquierda) y lámpara de pie (a la derecha)
      r += px(10, 58, 8, 14, '#d8d4cc') + px(12, 46, 4, 12, '#ece8e0') + px(11, 42, 6, 5, '#ece8e0') + px(12, 41, 4, 1, '#d8d4cc') + px(9, 52, 3, 6, '#ece8e0') + px(16, 50, 3, 7, '#d8d4cc') + px(8, 70, 12, 2, '#9a958c');
      r += px(108, 34, 2, 38, '#2b2b2b') + px(103, 26, 12, 9, '#e8d9b0') + px(104, 27, 10, 7, '#f6ecc8') + px(104, 70, 10, 2, '#2b2b2b');
      // Sillones negros
      r += px(82, 56, 16, 14, '#1a1a1e') + px(82, 56, 16, 1, '#3a3a40') + px(80, 60, 3, 10, '#121216') + px(97, 60, 3, 10, '#121216') + px(84, 64, 12, 4, '#26262c');
      return r;
    },
    // El salón de los Byers (Stranger Things): friso de madera, papel pintado,
    // el abecedario pintado en la pared con una bombilla de colores sobre cada
    // letra (se encienden y apagan) y el sofá de flores.
    byers: function (part, wx, curtain, flyEl) {
      const wall = '#d9c9a0';
      let r = px(0, 0, RW, 69, wall);
      for (let y = 4; y < 46; y += 6) for (let x = (y / 6) % 2 ? 0 : 4; x < RW; x += 8) r += px(x, y, 2, 2, '#c9a87a') + px(x + 1, y - 1, 1, 1, '#8aa06a');
      r += px(0, 46, RW, 2, '#5c3820') + px(0, 48, RW, 21, '#8a5a34');
      for (let x = 0; x < RW; x += 6) r += px(x, 48, 1, 21, '#6e4426');
      r += windowArt('#8a6a3a', part, flyEl, wx);
      // Abecedario con las luces
      const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
      const cols = ['#ff4a4a', '#4aa0ff', '#ffd24a', '#4ad27a', '#ff8ad0'];
      ABC.forEach(function (ch, i) {
        const row = i < 9 ? 0 : i < 18 ? 1 : 2;
        const col = row === 0 ? i : row === 1 ? i - 9 : i - 18;
        const x = 47 + col * 8 + (row === 2 ? 4 : 0), y = 12 + row * 11;
        r += pixText(ch, x, y, '#1a1a1a');
        r += '<rect class="abc-bulb" style="animation-delay:' + ((i * 0.37) % 5).toFixed(2) + 's" x="' + (x + 1) + '" y="' + (y - 3) + '" width="2" height="2" fill="' + cols[i % 5] + '"/>';
      });
      // Cable de las luces que va de bombilla en bombilla
      for (let row = 0; row < 3; row++) for (let x = 46; x < 118; x++) r += px(x, 8 + row * 11 + (Math.round(Math.sin(x / 2.5)) > 0 ? 1 : 0), 1, 1, '#2a3a2a');
      // Sofá de flores
      r += px(82, 52, 36, 7, '#9a6a3a') + px(82, 59, 36, 8, '#b07a44') + px(80, 54, 3, 14, '#7a4f2a') + px(117, 54, 3, 14, '#7a4f2a');
      for (let x = 84; x < 116; x += 5) r += px(x, 54 + (x % 3), 2, 2, '#d8a04a') + px(x + 1, 61 + (x % 2), 1, 1, '#c44a3a');
      // Moqueta marrón
      r += px(0, 72, RW, 28, '#7a5a3a');
      for (let i = 0; i < 70; i++) r += px((i * 37) % RW, 73 + (i * 13) % 26, 1, 1, i % 2 ? '#6a4a2e' : '#8a6a48');
      r += px(0, 69, RW, 3, '#4a2e1a');
      return r;
    },
    // Una oficina de papelera de los 2000: paredes beis, techo de placas con
    // fluorescentes, mamparas de cubículo, el letrero de la empresa, el
    // dispensador de agua y la moqueta gris.
    dunder: function (part, wx, curtain, flyEl) {
      let r = px(0, 0, RW, 69, '#e4dcc8');
      // Techo de placas y fluorescentes
      r += px(0, 0, RW, 6, '#f2f0ea');
      for (let x = 0; x < RW; x += 15) r += px(x, 0, 1, 6, '#cfcabe');
      [20, 62, 98].forEach(function (x) { r += px(x, 1, 14, 3, '#ffffff') + px(x, 4, 14, 1, '#d8e8f0'); });
      r += px(0, 6, RW, 1, '#bdb6a6');
      // Ventana con persianas
      r += windowArt('#c9c2b0', part, flyEl, wx, { noCurtains: true });
      if (flyEl === undefined) for (let y = 10; y < 26; y += 2) r += px(7, y, 30, 1, '#e8e4da');
      r += px(7, 9, 30, 1, '#9a958c');
      // Letrero de la empresa
      r += px(46, 12, 60, 9, '#2b3a5a') + px(47, 13, 58, 7, '#34466c');
      r += pixText('DUNDER MIFFLIN', 48, 14, '#f2f0ea');
      // Mamparas de cubículo
      r += px(44, 40, 34, 29, '#8a93a6') + px(44, 40, 34, 2, '#6b7384') + px(78, 40, 2, 29, '#6b7384');
      for (let x = 46; x < 78; x += 4) r += px(x, 43, 1, 26, '#7d8698');
      r += px(48, 34, 10, 7, '#2b2f3a') + px(49, 35, 8, 5, '#5ad0ff') + px(52, 41, 2, 1, '#2b2f3a');   // monitor
      // Dispensador de agua
      r += px(100, 44, 10, 25, '#eef0f4') + px(100, 44, 10, 1, '#ffffff') + px(101, 30, 8, 14, '#9fd3ff') + px(102, 31, 3, 12, '#c8e8ff') + px(102, 52, 2, 2, '#3f72e8') + px(106, 52, 2, 2, '#d8343f');
      // Moqueta gris
      r += px(0, 72, RW, 28, '#8a8d96');
      for (let i = 0; i < 80; i++) r += px((i * 41) % RW, 73 + (i * 17) % 26, 1, 1, i % 2 ? '#7a7d86' : '#9a9da6');
      r += px(0, 69, RW, 3, '#5c5f68');
      return r;
    },
    // Apartamento del cómico neoyorquino: paredes crema, la bici colgada, la
    // cocina con las cajas de cereales encima de los armarios y la puerta
    jerry: function (part, wx, curtain, flyEl, door) {
      let r = px(0, 0, RW, 69, '#ece3cf') + px(0, 0, RW, 2, '#f6f0e2');
      r += windowArt(curtain, part, flyEl, wx);
      // Bici colgada en la pared
      r += bikeArt(44, 12);
      // Puerta con la cadena (por donde entra el vecino deslizándose); si
      // has puesto otra puerta de la tienda, esa la sustituye
      if (!door) r += px(72, 26, 16, 43, '#f4efe6') + px(73, 27, 14, 42, '#7a4a2a') + px(74, 29, 12, 18, '#86532f') + px(74, 49, 12, 18, '#86532f');
      if (!door) r += px(84, 46, 2, 2, '#e0b43a') + px(80, 36, 1, 1, '#c9a227') + px(81, 37, 1, 1, '#9aa1ad') + px(82, 38, 1, 1, '#9aa1ad') + px(83, 37, 1, 1, '#9aa1ad');
      // Cocina: armarios blancos con las cajas de cereales encima
      r += px(92, 16, 28, 14, '#f6f4ee') + px(92, 29, 28, 1, '#cfc8bb') + px(105, 16, 1, 14, '#cfc8bb') + px(103, 22, 1, 2, '#9aa1ad') + px(107, 22, 1, 2, '#9aa1ad');
      [[93, 7, '#e8c23a', '#c8232f'], [99, 5, '#3f72e8', '#ffffff'], [105, 8, '#e06a2a', '#f6e27a'], [111, 6, '#2e9a5a', '#f2f0ea'], [116, 9, '#c8232f', '#f2f0ea']].forEach(function (b) {
        r += px(b[0], b[1], 5, 16 - b[1], b[2]) + px(b[0] + 1, b[1] + 2, 3, 2, b[3]) + px(b[0], b[1], 5, 1, shade(b[2], 0.25));
      });
      r += px(92, 46, 28, 23, '#f6f4ee') + px(92, 46, 28, 3, '#9a8a74') + px(105, 49, 1, 20, '#cfc8bb') + px(103, 55, 1, 3, '#9aa1ad') + px(107, 55, 1, 3, '#9aa1ad');
      r += px(95, 40, 6, 6, '#b8b2a6') + px(96, 41, 4, 4, '#2b2f3a') + px(112, 42, 5, 4, '#f6f4ee') + px(113, 40, 3, 2, '#c8232f');   // tostadora y taza
      // Suelo de tarima
      r += px(0, 72, RW, 28, '#a8764a');
      for (let y = 72; y < RH; y += 5) r += px(0, y, RW, 1, '#8a5c36');
      for (let y = 72, k = 0; y < RH; y += 5, k++) for (let x = (k % 2) * 14; x < RW; x += 28) r += px(x, y, 1, 5, '#8a5c36');
      r += px(0, 69, RW, 3, '#6e4426');
      return r;
    },
    // Librería de viajes del barrio: una librería de madera entera, con su
    // cornisa y su zócalo, tres cuerpos de baldas llenos de guías, la
    // escalera apoyada, el letrero azul encima y el escaparate
    libreria: function (part, wx, curtain, flyEl, door) {
      let r = px(0, 0, RW, 69, '#e8dcc2') + px(0, 0, RW, 1, '#f2e8d4') + px(0, 60, RW, 9, '#d8c8a8') + px(0, 60, RW, 1, '#c4b290');
      // Escaparate con marco azul
      r += windowArt(curtain, part, flyEl, wx, { frame: '#2a4a7a', noCurtains: true });
      // Letrero azul con el nombre, centrado sobre la librería
      r += px(50, 1, 61, 8, '#22406e') + px(51, 2, 59, 6, '#2f5590');
      r += pixText('TRAVEL BOOK CO', 53, 3, '#f2e8c8');
      // La librería; si hay puerta, se parte en dos muebles a sus lados
      const segs = door ? [[45, door.x0 - 2], [door.x1 + 2, 116]] : [[45, 116]];
      segs.forEach(function (sg, i) { if (sg[1] - sg[0] >= 10) r += bookcase(sg[0], sg[1], i === segs.length - 1 && sg[1] - sg[0] >= 30); });
      // Una mesita bajo el escaparate con libros expuestos
      r += px(6, 52, 32, 2, '#7a4a2a') + px(8, 54, 2, 15, '#5c3820') + px(34, 54, 2, 15, '#5c3820');
      [[9, '#c8232f'], [17, '#2a5bd7'], [25, '#e0a526']].forEach(function (b) { r += px(b[0], 46, 6, 6, b[1]) + px(b[0] + 1, 47, 4, 2, '#f2ead8') + px(b[0], 51, 6, 1, shade(b[1], -0.3)); });
      // Suelo de madera
      r += px(0, 72, RW, 28, '#9a6a40');
      for (let y = 72; y < RH; y += 4) r += px(0, y, RW, 1, '#7a4e2c');
      for (let y = 72, q = 0; y < RH; y += 4, q++) for (let x = (q % 3) * 9; x < RW; x += 27) r += px(x, y, 1, 4, '#7a4e2c');
      r += px(0, 69, RW, 3, '#4a2e1a');
      return r;
    },
    // Piso de Montmartre: paredes rojas, zócalo verde, lámpara de pantalla
    // verde, los cuadros del perro y del pato con collar sobre la cama roja
    amelie: function (part, wx, curtain, flyEl, door) {
      const night = part === 'night' || part === 'evening';
      let r = px(0, 0, RW, 69, '#a8242a') + px(0, 0, RW, 1, '#c23a3a');
      for (let x = 3; x < RW; x += 6) r += px(x, 2, 1, 56, '#9a1f26');
      r += px(0, 56, RW, 13, '#2f6a4a') + px(0, 56, RW, 1, '#5a9a6a') + px(0, 57, RW, 1, '#24563c');
      r += windowArt('#3f7a54', part, flyEl, wx, { frame: '#2f6a4a' });
      // Lámpara de techo con la pantalla verde
      r += px(52, 0, 1, 6, '#2a2a2a') + px(47, 6, 11, 4, '#3f8a4a') + px(48, 6, 9, 1, '#6aba74') + px(47, 10, 11, 1, '#24563c');
      if (night) r += '<polygon points="47,11 58,11 66,40 39,40" fill="#ffe2a0" opacity=".14" class="scene-glow"/>' + px(49, 10, 7, 1, '#fff2c4');
      // Cama roja con colcha a rayas verdes y el cabecero
      r += px(84, 38, 34, 3, '#5c3820') + px(84, 41, 2, 28, '#5c3820') + px(116, 41, 2, 28, '#5c3820') + px(86, 44, 30, 2, '#4a2e1a');
      r += px(88, 46, 11, 5, '#f2ead8') + px(101, 46, 11, 5, '#f2ead8') + px(86, 51, 30, 18, '#c8232f') + px(86, 51, 30, 1, '#e0404a');
      for (let x = 88; x < 116; x += 5) r += px(x, 52, 2, 17, '#2f6a4a');
      // Los dos cuadros: el perro y el pato, cada uno con su collar de perlas
      const frame = function (x0, y0) { return px(x0, y0, 14, 14, '#c9a227') + px(x0 + 1, y0 + 1, 12, 12, '#3f6a5a'); };
      const pearls = function (x0, y0, n) { let q = ''; for (let k = 0; k < n; k++) q += px(x0 + k, y0 + (k === 0 || k === n - 1 ? -1 : 0), 1, 1, k % 2 ? '#e8e0d0' : '#ffffff'); return q; };
      r += frame(86, 14) + px(89, 18, 7, 6, '#9a6a40') + px(88, 18, 2, 5, '#6e4426') + px(95, 18, 2, 5, '#6e4426') + px(90, 20, 1, 1, '#1a1a1a') + px(94, 20, 1, 1, '#1a1a1a') + px(91, 22, 3, 1, '#1a1a1a') + px(89, 24, 7, 3, '#9a6a40') + pearls(89, 24, 7);
      r += frame(102, 14) + px(107, 17, 4, 4, '#f2f0ea') + px(111, 18, 2, 2, '#e0a526') + px(109, 18, 1, 1, '#1a1a1a') + px(105, 21, 7, 5, '#f2f0ea') + px(104, 22, 2, 2, '#e8e4da') + pearls(106, 21, 5);
      // Tarima oscura
      r += px(0, 72, RW, 28, '#6e4426');
      for (let y = 72; y < RH; y += 4) r += px(0, y, RW, 1, '#5c3820');
      for (let y = 72, q = 0; y < RH; y += 4, q++) for (let x = (q % 2) * 11; x < RW; x += 22) r += px(x, y, 1, 4, '#4a2e1a');
      r += px(0, 69, RW, 3, '#3e2614');
      return r;
    },
    // Vestuario del equipo: taquillas abiertas de madera con las camisetas,
    // el banco, ventana alta y el cartel amarillo de «BELIEVE» pegado encima
    vestuario: function (part, wx, curtain, flyEl, door) {
      let r = px(0, 0, RW, 69, '#d6dce6') + px(0, 0, RW, 2, '#e8ecf2');
      r += windowArt(curtain, part, flyEl, wx, { frame: '#8a93a6', noCurtains: true });
      r += px(0, 50, 42, 19, '#1f3a6e') + px(0, 50, 42, 1, '#c8232f');
      // Taquillas
      const nums = ['2', '5', '7', '9', '1', '8'];
      for (let i = 0; i < 6; i++) {
        const x = 44 + i * 12;
        r += px(x, 18, 12, 42, '#7a4a2a') + px(x + 1, 19, 10, 36, '#1f3a6e') + px(x + 1, 19, 10, 1, '#16305c');
        r += px(x + 5, 21, 2, 1, '#c0c8d4') + px(x + 3, 23, 6, 9, '#c8232f') + px(x + 2, 23, 1, 4, '#c8232f') + px(x + 9, 23, 1, 4, '#c8232f') + px(x + 5, 23, 2, 1, '#f2f0ea');
        r += pixText(nums[i], x + 5, 25, '#f2f0ea');
        r += px(x + 3, 50, 3, 3, '#1a1a1e') + px(x + 6, 51, 3, 2, '#1a1a1e') + px(x, 55, 12, 2, '#9a6a40') + px(x, 55, 12, 1, '#b07a4a');
      }
      r += px(44, 60, 72, 2, '#5c3820');
      // Banco de madera
      r += px(42, 62, 78, 3, '#b07a4a') + px(42, 62, 78, 1, '#c98a55') + px(48, 65, 2, 4, '#6e4426') + px(110, 65, 2, 4, '#6e4426');
      // «BELIEVE» pegado con cinta, encima de las taquillas
      r += DECO.believe('', {}, 58, 4);
      // Suelo de goma azul con la línea roja
      r += px(0, 72, RW, 28, '#3a4a6a');
      for (let i = 0; i < 70; i++) r += px((i * 37) % RW, 73 + (i * 11) % 26, 1, 1, i % 2 ? '#34425e' : '#46587a');
      r += px(0, 84, RW, 1, '#c8232f') + px(0, 69, RW, 3, '#26324a');
      return r;
    },
    // Salón de Nochebuena: papel pintado cálido, la chimenea de ladrillo con
    // el fuego, la repisa con guirnalda y los calcetines, y nieve en la ventana
    chimenea: function (part, wx, curtain, flyEl, door) {
      let r = px(0, 0, RW, 69, '#e9d6ae');
      for (let x = 2; x < RW; x += 8) r += px(x, 0, 2, 69, '#e0c99c');
      r += px(0, 54, RW, 15, '#8a3a2a') + px(0, 54, RW, 2, '#f2ead8');
      r += windowArt('#c8232f', part, flyEl, wx) + px(5, 39, 34, 2, '#ffffff') + px(7, 38, 8, 1, '#ffffff') + px(28, 38, 9, 1, '#ffffff');
      // Chimenea de ladrillo
      const X0 = 70, X1 = 112;
      r += px(X0, 30, X1 - X0, 39, '#a8452a');
      for (let y = 30, q = 0; y < 69; y += 3, q++) { r += px(X0, y, X1 - X0, 1, '#8a3420'); for (let x = X0 + (q % 2) * 3; x < X1; x += 6) r += px(x, y, 1, 3, '#8a3420'); }
      r += px(X0 - 4, 27, X1 - X0 + 8, 3, '#f2ead8') + px(X0 - 4, 30, X1 - X0 + 8, 1, '#c9c0ac');
      r += px(81, 44, 20, 25, '#1a1210') + px(80, 43, 22, 1, '#5a2a1a') + px(79, 44, 1, 25, '#5a2a1a') + px(102, 44, 1, 25, '#5a2a1a');
      r += px(83, 65, 16, 3, '#6e4426') + px(85, 63, 12, 2, '#8a5a34');
      r += '<g class="fire-flick">' + px(84, 56, 14, 7, '#e0502a') + px(86, 52, 10, 6, '#f08a24') + px(88, 49, 6, 5, '#f5c23a') + px(90, 47, 2, 3, '#fff2b0') + '</g>';
      r += '<polygon points="80,69 102,69 116,99 66,99" fill="#ffb060" opacity=".10" class="scene-glow"/>';
      // Guirnalda con bolas sobre la repisa, velas y calcetines
      for (let x = X0 - 4; x < X1 + 4; x++) r += px(x, 26 - (x % 3 === 0 ? 1 : 0), 1, 1, '#2e7a3a');
      [[70, '#c8232f'], [80, '#e0b43a'], [92, '#2a5bd7'], [104, '#c8232f'], [113, '#e0b43a']].forEach(function (b) { r += px(b[0], 26, 2, 2, b[1]); });
      r += px(74, 20, 2, 6, '#f6f4ee') + px(74, 18, 2, 2, '#f5c23a') + px(106, 20, 2, 6, '#f6f4ee') + px(106, 18, 2, 2, '#f5c23a');
      [[75, '#c8232f'], [88, '#2e7a3a'], [101, '#c8232f']].forEach(function (k) { r += stocking(k[0], 31, k[1]); });
      // Tarima con alfombra roja delante del fuego
      r += px(0, 72, RW, 28, '#8a5a34');
      for (let y = 72; y < RH; y += 4) r += px(0, y, RW, 1, '#6e4426');
      r += px(0, 69, RW, 3, '#4a2e1a');
      return r;
    },
    house: function (part, wx, curtain, flyEl) {
      let r = px(0, 0, RW, 69, '#d9e2ea');
      // Paneles de cristal con el pasillo azulado detrás
      for (let x = 44; x < RW; x += 19) r += px(x, 4, 17, 46, '#b9cbdb') + px(x, 4, 17, 1, '#8a9aaa') + px(x + 2, 6, 1, 20, '#ffffff', ' opacity=".6"');
      r += px(44, 22, RW - 44, 1, '#9aaabb') + px(44, 50, RW - 44, 2, '#7d8494');
      r += px(48, 14, 10, 1, '#5a6270') + px(48, 16, 7, 1, '#5a6270');   // letras en el cristal
      r += windowArt('#7d8494', part, flyEl, wx);
      // Pizarra del diagnóstico diferencial
      r += px(64, 8, 30, 18, '#f6f8fa') + px(64, 8, 30, 1, '#9aa1ad') + px(64, 25, 30, 1, '#9aa1ad') + px(64, 26, 30, 1, '#7d8494');
      [[66, 11, 10, '#2a5bd7'], [66, 14, 14, '#2b2f3a'], [66, 17, 8, '#2b2f3a'], [66, 20, 12, '#d8343f'], [82, 11, 9, '#2b2f3a'], [82, 14, 6, '#2b2f3a']].forEach(function (l) { r += px(l[0], l[1], l[2], 1, l[3]); });
      r += px(83, 17, 8, 5, '#d8343f') + px(84, 18, 6, 3, '#f6f8fa');   // «¡Lupus!» rodeado
      // Guitarra roja en su soporte
      r += px(104, 34, 2, 18, '#3a2a1a') + px(102, 52, 7, 8, '#c8232f') + px(101, 55, 9, 6, '#c8232f') + px(103, 56, 3, 2, '#1a1a1a') + px(103, 32, 4, 3, '#2a2a2a');
      // Suelo de moqueta gris
      r += px(0, 72, RW, 28, '#7d8494');
      for (let i = 0; i < 60; i++) r += px((i * 37) % RW, 73 + (i * 13) % 26, 1, 1, i % 2 ? '#6b7280' : '#8a91a0');
      r += px(0, 69, RW, 3, '#4c5260');
      return r;
    },
    bolson: function (part, wx, curtain, flyEl) {
      const wall = '#eadcbd';
      let r = px(0, 0, RW, 69, wall);
      // Techo en arco con vigas
      for (let x = 0; x < RW; x++) {
        const yA = Math.round(3 + Math.pow((x - 60) / 60, 2) * 16);
        r += px(x, 0, 1, yA, '#6e4426') + px(x, yA, 1, 2, '#4a2e1a');
      }
      for (let x = 10; x < RW; x += 25) r += px(x, 0, 2, Math.round(3 + Math.pow((x - 60) / 60, 2) * 16), '#5a361d');
      r += px(0, 50, RW, 2, '#8a5a34') + px(0, 52, RW, 17, '#d8c69c');
      r += windowArt('#3d7a52', part, flyEl, wx);
      r += shapeWindow(wall, '#6e4426', true);
      // Puerta redonda verde
      const cx = 104, cy = 52, R = 15;
      for (let y = cy - R - 2; y <= 69; y++) for (let x = cx - R - 2; x <= cx + R + 2; x++) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        if (d > R + 2) continue;
        r += px(x, y, 1, 1, d > R ? '#6e4426' : (Math.floor((x - cx + R) / 4) % 2 ? '#2f6a3a' : '#38784a'));
      }
      r += px(cx - 1, cy - 1, 3, 3, '#e0b43a') + px(cx, cy - 1, 1, 1, '#fff2b0');
      // Suelo de baldosas de barro
      for (let y = 72; y < RH; y += 7) for (let x = (y / 7) % 2 ? 0 : 4; x < RW; x += 8) r += px(x, y, 8, 7, ((x + y) / 8) % 2 ? '#b8784a' : '#a86a3e') + px(x, y, 8, 1, '#8a5232');
      r += px(0, 69, RW, 3, '#6e4426');
      return r;
    },
    // Gimnasio del instituto: pared blanca con ventanas altas, zócalo de
    // madera, marcador y el suelo de la pista con sus líneas
    gimnasio: function (part, wx, curtain, flyEl) {
      let r = px(0, 0, RW, 69, '#ecebe4');
      for (let x = 46; x < RW; x += 18) r += skyPatch(part, wx, x, 3, 12, 8) + px(x - 1, 2, 14, 1, '#9aa1ad') + px(x - 1, 11, 14, 1, '#9aa1ad') + px(x + 5, 3, 1, 8, '#9aa1ad');
      r += px(0, 40, RW, 29, '#c99a5e');
      for (let y = 43; y < 69; y += 5) r += px(0, y, RW, 1, '#b0844a');
      r += px(0, 40, RW, 2, '#8a5a34');
      r += windowArt('#2a2f40', part, flyEl, wx);
      // Marcador
      r += px(50, 16, 16, 9, '#1f2430') + px(51, 17, 14, 7, '#2b3242');
      [[52, 18], [56, 18], [59, 18], [63, 18]].forEach(function (p, i) { r += px(p[0], p[1], 2, 5, i < 2 ? '#ff9d2a' : '#5ad0ff'); });
      r += px(57, 20, 1, 1, '#ffffff') + px(57, 22, 1, 1, '#ffffff');
      // Suelo de la pista
      r += px(0, 72, RW, 28, '#dba86c');
      for (let y = 72; y < RH; y += 4) r += px(0, y, RW, 1, '#cf9a5c');
      r += px(0, 82, RW, 1, '#f08a24') + px(0, 94, RW, 1, '#ffffff') + px(58, 72, 1, 28, '#ffffff');
      r += px(0, 69, RW, 3, '#6e4426');
      return r;
    },
    // Sala común de un castillo: paredes rojas con remates dorados, ventana
    // con arco, chimenea encendida y alfombra roja
    sala: function (part, wx, curtain, flyEl) {
      const wall = '#7a1e24';
      let r = px(0, 0, RW, 69, wall);
      for (let y = 4; y < 52; y += 6) for (let x = (y / 6) % 2 ? 0 : 6; x < RW; x += 12) r += px(x, y, 1, 1, '#9a3a3a');
      r += px(0, 0, RW, 3, '#4a1216') + px(0, 3, RW, 1, '#d4a531') + px(0, 52, RW, 1, '#d4a531') + px(0, 53, RW, 16, '#5a1418');
      r += windowArt('#d4a531', part, flyEl, wx);
      r += shapeWindow(wall, '#8a6a4a', false);
      // Chimenea de piedra con el fuego
      r += px(86, 30, 32, 39, '#7d7684');
      for (let y = 30; y < 69; y += 4) for (let x = (y / 4) % 2 ? 86 : 90; x < 118; x += 8) r += px(x, y, 7, 3, '#8f8896') + px(x, y + 3, 7, 1, '#5a5562');
      r += px(84, 28, 36, 3, '#5a5562') + px(92, 46, 20, 23, '#1a1012');
      r += '<g class="room-fire">' + px(96, 60, 12, 9, '#e0451f') + px(98, 55, 8, 6, '#f08a24') + px(100, 51, 4, 5, '#ffd25a') + px(95, 63, 3, 4, '#ffb03a') + px(105, 58, 3, 4, '#ffd25a') + '</g>';
      r += px(92, 67, 20, 2, '#3a2a2a');
      r += px(98, 33, 8, 8, '#d4a531') + px(99, 34, 6, 6, '#8e1b23') + px(101, 35, 2, 3, '#d4a531');   // escudo
      // Alfombra roja con ribete dorado
      r += px(0, 72, RW, 28, '#6a6470') + px(4, 74, RW - 8, 24, '#8e1b23') + px(4, 74, RW - 8, 1, '#d4a531') + px(4, 97, RW - 8, 1, '#d4a531') + px(4, 74, 1, 24, '#d4a531') + px(RW - 5, 74, 1, 24, '#d4a531');
      r += px(0, 69, RW, 3, '#3a2a2a');
      return r;
    }
  };
  /** Un cuarto famoso en miniatura (para la tienda). */
  Rooms.skinSvg = function (id, size) {
    const f = SKIN_ART[id];
    if (!f) return '';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + RW + ' ' + RH + '" width="' + size + '" height="' + Math.round(size * RH / RW) + '" shape-rendering="crispEdges" aria-hidden="true">' + f('afternoon', null, Rooms.CURTAINS[0][0]) + '</svg>';
  };

  /* ── Decoración ─────────────────────────────────────────── */
  const DECO = {
    estanteria: function () {
      let r = px(84, 20, 32, 2, '#8a5a34') + px(84, 22, 32, 1, '#5c3820') + px(84, 34, 32, 2, '#8a5a34') + px(84, 36, 32, 1, '#5c3820');
      [[85, 13, 3, '#c4405a'], [88, 12, 2, '#2f5fa8'], [90, 14, 3, '#e0a526'], [93, 12, 2, '#3d7a52'], [96, 15, 4, '#7a4d2c'], [101, 13, 3, '#9b6bd6'], [104, 12, 2, '#2fa59a']]
        .forEach(function (b) { r += px(b[0], b[1], b[2], 20 - b[1], b[3]) + px(b[0], b[1], 1, 20 - b[1], shade(b[3], 0.2)); });
      [[85, 28, 6, '#e9e3d4'], [92, 27, 3, '#c4592c'], [96, 26, 2, '#2f5fa8'], [99, 28, 5, '#3d7a52']].forEach(function (b) { r += px(b[0], b[1], b[2], 34 - b[1], b[3]); });
      r += px(108, 27, 5, 7, '#7a8fb0') + px(109, 25, 3, 2, '#9fd0f0');   // bote de bolis
      return r;
    },
    planta: function () {
      // Planta de interior con hojas en abanico, en su maceta de barro
      const G = grid();
      [[-2.9, 9, 2.4], [-2.45, 11, 2.6], [-2.0, 12, 2.6], [-1.6, 13, 2.6], [-1.2, 12, 2.6], [-0.75, 11, 2.6], [-0.3, 9, 2.4], [-1.85, 8, 2.2], [-1.3, 8, 2.2]].forEach(function (l, i) {
        leaf(G, 108, 78, l[1], l[2], l[0], i % 2 ? GREEN2 : GREEN, 'lanza');
      });
      pot(G, 108, 87, 12, 9, 'barro');
      soil(G, 108, 79, 12);
      return '<g class="room-plant">' + shadowEll(108, 88, 7) + G.svg() + '</g>';
    },
    reloj: function () {
      const t = new Date(), h = t.getHours() % 12, m = t.getMinutes();
      let r = px(70, 8, 9, 9, '#5c3820') + px(71, 9, 7, 7, '#fff8ec') + px(74, 12, 1, 1, '#2b2f3a');
      const ang = function (frac) { return frac * Math.PI * 2 - Math.PI / 2; };
      const hx = Math.round(74 + Math.cos(ang((h + m / 60) / 12)) * 2), hy = Math.round(12 + Math.sin(ang((h + m / 60) / 12)) * 2);
      const mx = Math.round(74 + Math.cos(ang(m / 60)) * 3), my = Math.round(12 + Math.sin(ang(m / 60)) * 3);
      r += px(hx, hy, 1, 1, '#2b2f3a') + px(mx, my, 1, 1, '#c4405a');
      return r;
    },
    poster: function () {
      // Póster de anatomía: un esqueleto
      let r = px(48, 6, 16, 22, '#6e4426') + px(49, 7, 14, 20, '#fbf6e9');
      const b = '#3a4256';
      r += px(55, 9, 3, 3, b) + px(56, 12, 1, 9, b) + px(53, 13, 7, 1, b) + px(54, 15, 5, 1, b) + px(54, 17, 5, 1, b);
      r += px(52, 13, 1, 5, b) + px(60, 13, 1, 5, b) + px(54, 21, 5, 1, b) + px(54, 22, 1, 4, b) + px(58, 22, 1, 4, b);
      r += px(50, 8, 3, 1, '#c4405a');
      return r;
    },
    diploma: function () {
      return px(68, 19, 14, 11, '#c9a227') + px(69, 20, 12, 9, '#fffaf0') + px(71, 22, 8, 1, '#8a7a5a') + px(71, 24, 6, 1, '#b9b09c') + px(76, 26, 3, 3, '#c4405a') + px(77, 29, 1, 1, '#c4405a');
    },
    alfombra: function () {
      let r = px(16, 88, 88, 9, '#9a3256') + px(18, 89, 84, 7, '#c4405a') + px(20, 91, 80, 3, '#e0a526');
      for (let x = 16; x < 104; x += 3) r += px(x, 97, 1, 1, '#e8d8b0');
      return r;
    },
    lampara: function (part) {
      const on = part === 'evening' || part === 'night';
      let r = on ? '<polygon points="76,42 88,42 98,86 66,86" fill="#ffe2a0" opacity=".18" class="scene-glow"/>' : '';
      r += px(81, 42, 2, 42, '#4f5a74') + px(77, 84, 10, 2, '#3a4256');
      r += px(76, 35, 12, 7, '#f2e3c2') + px(77, 35, 10, 1, '#fff4dc') + px(76, 41, 12, 1, '#d6c39a');
      if (on) r += px(77, 42, 10, 1, '#fff2c4');
      return r;
    },
    pizarra: function () {
      let r = px(84, 38, 32, 14, '#8a8f98') + px(85, 39, 30, 12, '#f7f9fb');
      r += px(87, 41, 10, 1, '#2f5fa8') + px(87, 43, 14, 1, '#2f5fa8') + px(87, 45, 8, 1, '#c4405a') + px(103, 41, 9, 7, '#ffe27a', ' opacity=".9"') + px(105, 43, 5, 1, '#8a7a5a');
      r += px(98, 46, 1, 1, '#2b2f3a') + px(100, 47, 1, 1, '#2b2f3a') + px(85, 51, 30, 1, '#6b7080');
      return r;
    },
    luces: function () {
      let r = '';
      const cols = ['#ff5c8a', '#ffcf66', '#5ce0a8', '#7ea5ff', '#c58bff'];
      for (let x = 2; x < RW; x += 2) r += px(x, Math.round(3 + Math.sin(x / 9) * 1.5), 2, 1, '#3a3a3a');
      for (let i = 0, x = 5; x < RW; x += 8, i++) {
        const y = Math.round(4 + Math.sin(x / 9) * 1.5);
        r += '<rect class="room-bulb" style="animation-delay:' + (i % 5) * 0.3 + 's" x="' + x + '" y="' + y + '" width="2" height="2" fill="' + cols[i % cols.length] + '"/>';
      }
      return r;
    },
    pecera: function () {
      let r = px(88, 11, 16, 9, '#9fd8ff', ' opacity=".75"') + px(88, 11, 16, 1, '#dff3ff') + px(88, 19, 16, 1, '#c9a227');
      r += px(87, 11, 1, 9, '#cfe6f7') + px(104, 11, 1, 9, '#cfe6f7') + px(90, 17, 3, 2, '#3d9a5a') + px(100, 16, 2, 3, '#3d9a5a');
      r += '<g class="room-fish">' + px(93, 14, 3, 2, '#ff8a3c') + px(92, 14, 1, 2, '#ff6b1c') + '</g>';
      return r;
    },
    foto: function () {
      // Marco con los dos y un corazón
      let r = px(66, 38, 12, 10, '#e0a526') + px(67, 39, 10, 8, '#cfe9ff');
      r += px(68, 42, 3, 3, '#e8b48a') + px(68, 41, 3, 1, '#4a2e1a') + px(68, 45, 3, 2, '#3f72e8');
      r += px(73, 42, 3, 3, '#c9875e') + px(73, 41, 3, 1, '#2b2326') + px(73, 45, 3, 2, '#9a3256');
      r += px(71, 39, 1, 1, '#ff4d6d') + px(72, 39, 1, 1, '#ff4d6d') + px(71, 40, 2, 1, '#ff4d6d');
      return r;
    },

    /* Orgullo y Prejuicio */
    pemberley: function () {
      // Paisaje con la casa grande junto al lago, en marco dorado
      let r = px(46, 7, 20, 15, '#9a6e22') + px(47, 8, 18, 13, '#d9b45a') + px(48, 9, 16, 11, '#a9c8e8');
      r += px(50, 10, 4, 1, '#ffffff') + px(58, 11, 3, 1, '#eef6ff');
      r += px(48, 14, 16, 6, '#5f8a4a') + px(48, 13, 5, 1, '#6f9a55') + px(59, 13, 5, 1, '#4e7a3c');
      r += px(52, 12, 9, 1, '#7d6a58') + px(53, 13, 7, 3, '#e3d3ac') + px(56, 11, 1, 1, '#7d6a58');
      r += px(54, 14, 1, 1, '#4a5a70') + px(56, 14, 1, 1, '#4a5a70') + px(58, 14, 1, 1, '#4a5a70');
      r += px(48, 17, 16, 2, '#6a9fd0') + px(50, 17, 4, 1, '#bcd8f0') + px(53, 18, 7, 1, '#cbbf9c', ' opacity=".55"');
      r += px(49, 13, 2, 3, '#3d6a32') + px(62, 12, 2, 4, '#3d6a32');
      r += px(54, 22, 4, 1, '#e8d08a');
      return r;
    },
    rosas: function () {
      // Jarrón con rosas inglesas en el alféizar
      let r = px(10, 36, 5, 5, '#e9e3f4') + px(10, 36, 1, 5, '#ffffff') + px(14, 36, 1, 5, '#bdb3d4') + px(11, 35, 3, 1, '#d6cde8');
      r += px(11, 32, 1, 4, '#3d7a3c') + px(13, 31, 1, 5, '#3d7a3c') + px(9, 33, 2, 1, '#4e9a4a') + px(14, 33, 2, 1, '#4e9a4a');
      r += px(9, 30, 3, 2, '#d64a6a') + px(10, 30, 1, 1, '#f08aa0') + px(12, 29, 3, 2, '#f2a0b4') + px(13, 29, 1, 1, '#ffd0dc') + px(15, 31, 2, 2, '#c43a5a');
      return r;
    },
    escoba: function () {
      // Escoba apoyada en la pared, junto al escritorio
      let r = '';
      for (let k = 0; k <= 34; k++) r += px(Math.round(12 - k * 0.15), 50 + k, 2, 1, k % 6 === 0 ? '#6e4426' : '#8a5a34');
      r += px(5, 84, 7, 2, '#7a5a3a') + px(5, 85, 7, 1, '#c9a227');
      // Ramas: en abanico, más anchas abajo
      for (let y = 86; y <= 97; y++) {
        const w = 2 + (y - 86) * 0.42, c = 8.4 - (y - 86) * 0.12;
        for (let x = Math.round(c - w); x <= Math.round(c + w); x++) r += px(x, y, 1, 1, (x + (y > 92 ? 1 : 0)) % 3 === 0 ? '#9a7430' : x % 2 ? '#d9b45a' : '#c7a04a');
      }
      r += px(6, 89, 6, 1, '#7a5a3a');
      r += '<rect class="room-sway" x="1" y="96" width="14" height="1" fill="#000" opacity=".12"/>';
      return r;
    },
    snitch: function () {
      // Pelotita dorada que revolotea por el cuarto
      return '<g class="room-snitch"><g class="room-snitch__wings">' + px(66, 22, 3, 1, '#ffffff', ' opacity=".85"') + px(73, 22, 3, 1, '#ffffff', ' opacity=".85"') +
        px(65, 21, 2, 1, '#e8f0ff', ' opacity=".7"') + px(75, 21, 2, 1, '#e8f0ff', ' opacity=".7"') + '</g>' +
        px(69, 22, 4, 4, '#e0b43a') + px(70, 21, 2, 1, '#f2d06b') + px(69, 22, 2, 2, '#f8e08a') + px(72, 25, 1, 1, '#a8801e') + '</g>';
    },
    /* Piratas */
    bandera: function () {
      // Bandera negra con calavera, huesos cruzados y sombrero de paja
      let r = px(47, 6, 1, 17, '#7a5a3a') + px(48, 7, 17, 13, '#1d1d22') + px(48, 19, 3, 1, '#1d1d22') + px(53, 20, 4, 1, '#1d1d22') + px(60, 19, 5, 1, '#1d1d22');
      [[50, 11], [51, 12], [52, 13], [58, 15], [59, 16], [60, 17], [60, 11], [59, 12], [58, 13], [52, 15], [51, 16], [50, 17]].forEach(function (p) { r += px(p[0], p[1], 2, 1, '#f4f4f0'); });
      r += px(53, 11, 6, 4, '#f4f4f0') + px(54, 15, 4, 2, '#f4f4f0') + px(54, 12, 1, 2, '#1d1d22') + px(57, 12, 1, 2, '#1d1d22') + px(55, 16, 1, 1, '#1d1d22') + px(56, 16, 1, 1, '#1d1d22');
      r += px(52, 10, 8, 1, '#e8c66a') + px(54, 8, 4, 2, '#e8c66a') + px(54, 9, 4, 1, '#c8232f');
      return r;
    },
    timon: function () {
      // Timón de barco colgado en la pared
      const cx = 82, cy = 60;
      let r = '';
      for (let y = cy - 8; y <= cy + 8; y++) for (let x = cx - 8; x <= cx + 8; x++) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy), a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx);
        const spoke = Math.abs(Math.sin(a * 4)) < 0.28 / Math.max(1, d / 2.4);
        if (d >= 4 && d < 5.4) r += px(x, y, 1, 1, y < cy ? '#a86d3c' : '#7a4d2c');
        else if (d < 1.8) r += px(x, y, 1, 1, '#c9a227');
        else if (spoke && d < 6.6) r += px(x, y, 1, 1, '#8a5a34');
        else if (spoke && d < 8) r += px(x, y, 1, 1, '#5c3820');
      }
      return r;
    },
    /* Fútbol */
    estandarte: function (part, ctx) {
      // Estandarte con los colores y el animal de tu casa
      const hc = Avatar.houseColors(ctx && ctx.house);
      const c1 = hc[0], c2 = hc[1];
      let r = px(66, 16, 15, 1, '#7a5a3a') + px(65, 15, 2, 3, '#c9a227') + px(80, 15, 2, 3, '#c9a227');
      r += px(68, 17, 11, 14, c1) + px(68, 17, 11, 1, c2) + px(68, 17, 1, 14, c2) + px(78, 17, 1, 14, c2);
      r += px(69, 18, 1, 12, shade(c1, 0.15)) + px(77, 18, 1, 12, shade(c1, -0.2));
      r += px(68, 31, 4, 2, c1) + px(75, 31, 4, 2, c1) + px(68, 33, 2, 1, c1) + px(77, 33, 2, 1, c1) + px(72, 31, 3, 1, c1);
      const EMB = {
        leon: ['..XXX..', '.XXXXX.', 'XX.X.XX', 'XXXXXXX', 'XX...XX', '.XXXXX.', '..X.X..'],
        serpiente: ['....XX.', '...X.XX', '..X....', '..X....', '...XX..', '.....X.', 'XXXXX..'],
        aguila: ['X..X..X', 'XX.X.XX', 'XXXXXXX', '.XXXXX.', '..XXX..', '..X.X..', '.......'],
        tejon: ['.X...X.', 'XXXXXXX', 'X.X.X.X', 'XXXXXXX', '.XX.XX.', '..XXX..', '.......']
      }[(ctx && ctx.house) || 'leon'] || [];
      EMB.forEach(function (row, y) { for (let x = 0; x < 7; x++) if (row[x] === 'X') r += px(70 + x, 21 + y, 1, 1, c2); });
      return r;
    },
    mapa: function () {
      // Mapa del tesoro: pergamino, islas, ruta de puntos y la X
      let r = px(66, 17, 17, 14, '#c9a86a') + px(67, 18, 15, 12, '#ead7a4');
      r += px(66, 17, 1, 1, '#ead7a4') + px(82, 30, 1, 1, '#ead7a4') + px(65, 20, 1, 3, '#c9a86a') + px(83, 25, 1, 3, '#c9a86a');
      r += px(68, 20, 4, 3, '#7aa65a') + px(69, 19, 2, 1, '#7aa65a') + px(76, 24, 5, 4, '#7aa65a') + px(77, 23, 3, 1, '#7aa65a') + px(78, 25, 1, 1, '#5f8a4a');
      r += px(68, 26, 3, 2, '#9fc4e0') + px(73, 19, 4, 2, '#9fc4e0');
      [[71, 23], [72, 24], [73, 25], [74, 25], [75, 26]].forEach(function (p) { r += px(p[0], p[1], 1, 1, '#a83a2a'); });
      r += px(77, 25, 1, 1, '#c4303a') + px(79, 25, 1, 1, '#c4303a') + px(78, 26, 1, 1, '#c4303a') + px(77, 27, 1, 1, '#c4303a') + px(79, 27, 1, 1, '#c4303a');
      r += px(80, 19, 1, 3, '#6e4426') + px(79, 20, 3, 1, '#6e4426');   // rosa de los vientos
      return r;
    },
    camiseta: function () {
      // Camiseta blanca con la banda roja, enmarcada
      let r = px(65, 15, 18, 18, '#2b2018') + px(66, 16, 16, 16, '#1d1d26');
      const shirt = ['..XX....XX..', '.XXXX..XXXX.', 'XXXXXXXXXXXX', 'XXXXXXXXXXXX', '..XXXXXXXX..', '..XXXXXXXX..', '..XXXXXXXX..', '..XXXXXXXX..', '..XXXXXXXX..', '..XXXXXXXX..', '..XXXXXXXX..', '..XXXXXXXX..'];
      shirt.forEach(function (row, y) {
        for (let x = 0; x < 12; x++) if (row[x] === 'X') {
          const d = (11 - x) - y * 0.85;
          r += px(68 + x, 18 + y, 1, 1, d >= 1 && d < 4 ? '#d81e2c' : (x < 3 || x > 8) && y < 4 ? '#e8e8ec' : '#f6f6f2');
        }
      });
      r += px(72, 18, 4, 1, '#1d1d26') + px(73, 19, 2, 1, '#d81e2c');
      return r;
    },
    cofre: function () {
      // Cofre del tesoro entreabierto, con monedas que brillan
      let r = px(98, 89, 18, 9, '#8a5a34') + px(98, 89, 18, 1, '#5c3820') + px(98, 97, 18, 1, '#5c3820');
      r += px(98, 83, 18, 5, '#a86d3c') + px(99, 82, 16, 1, '#a86d3c') + px(99, 83, 16, 1, '#c4864c');
      r += px(99, 88, 16, 1, '#f2d06b') + px(101, 87, 3, 1, '#f2d06b') + px(107, 87, 4, 1, '#e0b43a');
      r += px(101, 82, 2, 16, '#c9a227') + px(111, 82, 2, 16, '#c9a227') + px(106, 90, 2, 3, '#f2d06b') + px(106, 91, 2, 1, '#5c3820');
      r += '<rect class="room-glint" x="108" y="87" width="1" height="1" fill="#ffffff"/><ellipse cx="107" cy="98.5" rx="10" ry="1" fill="#000" opacity=".15"/>';
      return r;
    },
    banderin: function () {
      // Banderín blanco con banda roja (de arriba a la derecha a abajo a la izquierda)
      let r = px(45, 29, 1, 11, '#7a5a3a');
      for (let y = 30; y <= 38; y++) {
        const len = Math.round(19 * (1 - Math.abs(y - 34) / 4.6));
        for (let x = 46; x < 46 + len; x++) {
          const d = (x - 46) + (y - 30) * 1.4;
          r += px(x, y, 1, 1, d >= 8 && d < 12 ? (d < 9 ? '#ff4a55' : '#d81e2c') : y === 30 ? '#ffffff' : '#ecece6');
        }
      }
      return r;
    },
    pelota: function () {
      // Pelota clásica: blanca con parches negros, sombreada a la derecha
      let r = '<ellipse cx="90" cy="98.6" rx="4" ry="1" fill="#000" opacity=".18"/>';
      const ox = -7, oy = 1;
      const dark = { '97,92': 1, '96,93': 1, '97,93': 1, '98,93': 1, '96,94': 1, '98,94': 1, '93,92': 1, '93,93': 1, '100,91': 1, '101,92': 1, '95,96': 1, '96,97': 1, '99,96': 1, '100,96': 1, '97,90': 1 };
      for (let y = 89; y <= 97; y++) for (let x = 92; x <= 102; x++) {
        const d = Math.hypot(x + 0.5 - 97.5, y + 0.5 - 93.5);
        if (d > 4.4) continue;
        r += px(x + ox, y + oy, 1, 1, dark[x + ',' + y] ? '#26262c' : d > 3.6 ? '#9a9aa6' : (x > 98 && y > 93) ? '#d4d4dc' : (x < 96 && y < 92) ? '#ffffff' : '#ececf0');
      }
      return r;
    },
    estadio: function () {
      // El Monumental de noche: bandejas llenas de gente, techo blanco, focos, césped y papelitos
      let r = px(44, 3, 22, 25, '#3a2416') + px(45, 4, 20, 23, '#0c1430');
      r += px(45, 4, 20, 5, '#0a1028') + px(45, 9, 20, 3, '#121d44');
      [[48, 6], [53, 5], [60, 7], [63, 5]].forEach(function (p) { r += px(p[0], p[1], 1, 1, '#c8d4ff'); });
      // Torres de luz con su halo
      [[46, 0], [61, 0]].forEach(function (t) {
        r += '<polygon points="' + (t[0] + 1) + ',8 ' + (t[0] + 2) + ',8 ' + (t[0] + (t[0] < 56 ? 9 : -6)) + ',20 ' + (t[0] + (t[0] < 56 ? 1 : -1)) + ',20" fill="#fff4c0" opacity=".14"/>';
        r += px(t[0] + 1, 9, 1, 7, '#8a92a6') + px(t[0], 6, 3, 3, '#fff6c0') + px(t[0], 6, 3, 1, '#ffffff');
      });
      const cx = 55, cy = 19;
      for (let y = 10; y <= 26; y++) for (let x = 45; x <= 64; x++) {
        const o = Math.pow((x + 0.5 - cx) / 10.8, 2) + Math.pow((y + 0.5 - cy) / 7, 2);
        const pitch = Math.pow((x + 0.5 - cx) / 6.4, 2) + Math.pow((y + 0.5 - cy - 1) / 3.4, 2);
        if (o > 1 || pitch <= 1) continue;
        const mid = Math.pow((x + 0.5 - cx) / 8.6, 2) + Math.pow((y + 0.5 - cy - 0.5) / 5.2, 2);
        const n = (x * 7 + y * 13) % 9;
        let c;
        if (o > 0.86) c = y < cy ? '#f4f6fa' : '#c8ccd6';                     // techo / borde
        else if (mid > 1) c = n < 3 ? '#d81e2c' : n < 6 ? '#f2f2f4' : '#9aa0b0'; // bandeja alta: gente roja y blanca
        else c = n < 4 ? '#c4182a' : n < 6 ? '#ffffff' : '#e23a46';               // bandeja baja: hinchada en rojo
        r += px(x, y, 1, 1, c);
      }
      // Césped con franjas, líneas y círculo central
      for (let y = 15; y <= 24; y++) for (let x = 49; x <= 62; x++) {
        const i = Math.pow((x + 0.5 - cx) / 6.4, 2) + Math.pow((y + 0.5 - cy - 1) / 3.4, 2);
        if (i > 1) continue;
        r += px(x, y, 1, 1, i > 0.8 ? '#2f7a3a' : x === 55 ? '#e8f6e8' : Math.floor(x / 2) % 2 ? '#3f9a4a' : '#4fae58');
      }
      r += px(54, 19, 3, 1, '#e8f6e8') + px(54, 21, 3, 1, '#e8f6e8') + px(53, 20, 1, 1, '#e8f6e8') + px(57, 20, 1, 1, '#e8f6e8');
      // Bengalas y papelitos
      r += px(47, 17, 1, 1, '#ff8a3c') + px(65, 18, 1, 1, '#ff8a3c') + px(47, 16, 1, 1, '#ffd27a') + px(64, 17, 1, 1, '#ffd27a');
      r += '<g class="room-confetti">';
      [[47, 10, '#fff'], [51, 9, '#d81e2c'], [59, 10, '#fff'], [63, 12, '#d81e2c'], [55, 8, '#fff'], [62, 9, '#fff'], [49, 13, '#d81e2c']].forEach(function (p) { r += px(p[0], p[1], 1, 1, p[2]); });
      r += '</g>';
      // Faja inferior: blanca con la banda roja
      r += px(45, 25, 20, 2, '#f2f2f4');
      for (let x = 45; x < 65; x++) for (let y = 25; y < 27; y++) { const d = (64 - x) - (y - 25) * 1.4; if (d >= 9 && d < 13) r += px(x, y, 1, 1, '#d81e2c'); }
      return r;
    },
    amanecer: function () {
      // Paseo al amanecer: prado entre la niebla, cielo pálido y alguien que
      // camina hacia ti con un abrigo largo oscuro y la camisa abierta
      let r = px(44, 3, 22, 27, '#6e4426') + px(44, 3, 22, 1, '#8a5a34') + px(45, 4, 20, 25, '#cfd2cb');
      r += px(45, 4, 20, 4, '#c3c8c4') + px(45, 8, 20, 2, '#e4d9c6') + px(45, 10, 20, 2, '#f2d2b0') + px(45, 12, 20, 1, '#e8dccb');
      // Árboles entre la niebla
      [[45, 12, 4, 6], [48, 11, 3, 7], [52, 13, 4, 5], [57, 12, 3, 6], [60, 11, 5, 7]].forEach(function (t, i) {
        r += px(t[0], t[1], t[2], t[3], i % 2 ? '#a9b0a6' : '#b8bdb4');
      });
      r += px(45, 16, 20, 3, '#d4d8d0', ' opacity=".85"');
      // Prado
      r += px(45, 19, 20, 10, '#7d9468') + px(45, 19, 20, 2, '#a4b49a') + px(45, 27, 20, 2, '#6a8258');
      [[46, 24], [47, 25], [48, 23], [62, 25], [63, 24]].forEach(function (p) { r += px(p[0], p[1], 1, 1, '#eef0e8'); });
      r += px(61, 21, 3, 3, '#4e6a42') + px(60, 22, 1, 2, '#4e6a42') + px(62, 20, 1, 1, '#5f7a50');   // arbusto
      // La figura: pelo oscuro, camisa blanca abierta, abrigo largo que se abre al andar
      const fx = 54;
      r += px(fx, 12, 3, 1, '#2b2326') + px(fx - 1, 13, 1, 1, '#2b2326') + px(fx, 13, 3, 2, '#d9b494') + px(fx + 1, 15, 1, 1, '#c9a07e');
      r += px(fx - 2, 15, 7, 11, '#26262c') + px(fx - 3, 18, 1, 8, '#26262c') + px(fx + 5, 18, 1, 8, '#2e2e34') + px(fx - 2, 26, 3, 1, '#1d1d22') + px(fx + 2, 26, 3, 1, '#1d1d22');
      r += px(fx, 15, 3, 4, '#f2f2ee') + px(fx + 1, 15, 1, 1, '#d9b494') + px(fx, 19, 3, 1, '#d8d6cc');
      r += px(fx, 20, 1, 6, '#5a4a3a') + px(fx + 2, 20, 1, 6, '#5a4a3a') + px(fx + 1, 20, 1, 3, '#4a3a2c');
      r += px(fx - 3, 21, 1, 1, '#f2f2ee') + px(fx + 5, 21, 1, 1, '#f2f2ee');   // puños de la camisa
      // Niebla por delante, en la parte baja
      r += '<rect x="45" y="22" width="20" height="3" fill="#e8ebe4" opacity=".35"/>';
      return r;
    },
    figuras: function (part, ctx) {
      // Tres figuritas en su peana: capitán con sombrero de paja, espadachín
      // de pelo verde y navegante pelirroja
      const x = ctx.dx;
      let r = px(x - 1, 79, 11, 1, '#3a4256') + px(x - 1, 80, 11, 0.6, '#262c3a');
      // Capitán
      r += px(x - 1, 71, 4, 1, '#e8c66a') + px(x, 70, 2, 1, '#e8c66a') + px(x, 71, 2, 1, '#d0202c');
      r += px(x, 72, 2, 1, '#e8c4a0') + px(x, 73, 2, 2, '#d0202c') + px(x, 75, 2, 2, '#3a5fa8') + px(x, 77, 1, 2, '#e8c4a0') + px(x + 1, 77, 1, 2, '#e8c4a0');
      // Espadachín
      r += px(x + 3, 71, 2, 1, '#4caf50') + px(x + 3, 72, 2, 1, '#d9b494') + px(x + 3, 73, 2, 2, '#f2f2ee') + px(x + 3, 75, 2, 1, '#2e7d32') + px(x + 3, 76, 2, 3, '#26262c');
      r += px(x + 5, 74, 1, 3, '#c9ccd4');
      // Navegante
      r += px(x + 6, 70, 3, 2, '#f08a2c') + px(x + 9, 71, 1, 2, '#f08a2c') + px(x + 7, 72, 2, 1, '#e8c4a0') + px(x + 7, 73, 2, 2, '#4a7ad0') + px(x + 7, 75, 2, 1, '#f2f2ee') + px(x + 7, 76, 1, 3, '#e8c4a0') + px(x + 8, 76, 1, 3, '#e8c4a0');
      return r;
    },
    /* Mesa auxiliar: junto al escritorio, para dejar más cosas */
    darcy: function (part, ctx) {
      // Foto enmarcada: el paseo al amanecer entre la niebla, en pequeño
      const x = ctx.dx;
      let r = px(x + 6, 74, 1, 6, '#7a5a3a');
      r += px(x, 69, 7, 11, '#b8892c') + px(x, 69, 7, 1, '#e8c86a');
      r += px(x + 1, 70, 5, 3, '#d9d6cc') + px(x + 1, 72, 5, 1, '#f2d2b0') + px(x + 1, 73, 5, 2, '#c9cec4') + px(x + 1, 75, 5, 4, '#7d9468');
      r += px(x + 1, 75, 5, 1, '#c9cec4', ' opacity=".7"');
      r += px(x + 3, 72, 1, 1, '#3a2a1a') + px(x + 2, 73, 3, 4, '#26262c') + px(x + 3, 73, 1, 2, '#f4f4f0') + px(x + 3, 75, 1, 2, '#5a4a3a');
      return r;
    },
    te: function (part, ctx) {
      // Tetera de porcelana con flores azules y una taza humeante
      const x = ctx.dx;
      let r = px(x, 75, 5, 5, '#f6f6f8') + px(x, 79, 5, 1, '#d4d4de') + px(x + 1, 74, 3, 1, '#e8e8ee') + px(x + 2, 73, 1, 1, '#7d9bd2');
      r += px(x + 5, 76, 1, 1, '#f6f6f8') + px(x + 6, 75, 1, 1, '#f6f6f8') + px(x - 1, 76, 1, 2, '#d4d4de');
      r += px(x + 1, 76, 1, 1, '#4a6fb8') + px(x + 3, 77, 1, 1, '#4a6fb8') + px(x + 2, 78, 1, 1, '#7d9bd2');
      r += px(x + 6, 78, 3, 2, '#f6f6f8') + px(x + 6, 78, 3, 1, '#a0603a') + px(x + 5, 80, 5, 0.6, '#d4d4de');
      r += '<g class="room-steam">' + px(x + 7, 76, 1, 1, '#ffffff', ' opacity=".6"') + px(x + 8, 74, 1, 1, '#ffffff', ' opacity=".45"') + '</g>';
      return r;
    },
    cartas: function (part, ctx) {
      // Cartas lacradas, tintero y pluma
      const x = ctx.dx;
      let r = px(x - 1, 78, 7, 2, '#f4ecd8') + px(x - 1, 78, 7, 1, '#fffaf0') + px(x, 77, 5, 1, '#e8dcc0') + px(x + 2, 78, 1, 1, '#c4303a');
      r += px(x + 6, 77, 3, 3, '#2b2f3a') + px(x + 6, 76, 3, 1, '#4a5068');
      [[8, 75], [8, 74], [9, 73], [9, 72], [10, 71]].forEach(function (p, i) { r += px(x + p[0], p[1], 1, 1, '#9a8a70') + (i > 0 ? px(x + p[0] - 1, p[1], 1, 1, '#f4f4f0') : ''); });
      return r;
    },
    varita: function (part, ctx) {
      // Libro de hechizos con una varita encima que suelta chispas
      const x = ctx.dx;
      let r = px(x - 1, 77, 9, 3, '#5a2230') + px(x - 1, 77, 9, 1, '#7a3242') + px(x - 1, 79, 9, 1, '#efe6d0') + px(x + 3, 77, 1, 2, '#c9a227');
      for (let k = 0; k <= 8; k++) r += px(x - 1 + k, 76 - Math.floor(k / 3), 1, 1, k > 6 ? '#3a2416' : '#6e4426');
      r += '<g class="room-glint">' + px(x + 9, 72, 1, 1, '#fff6c0') + px(x + 8, 71, 1, 1, '#ffffff') + px(x + 10, 71, 1, 1, '#f2d06b') + '</g>';
      return r;
    },
    carne: function (part, ctx) {
      // Carne con hueso, en su plato
      const x = ctx.dx;
      let r = px(x - 1, 79, 10, 1, '#e8e8ee') + px(x, 80, 8, 0.6, '#b8b8c4');
      r += px(x + 1, 75, 6, 4, '#8a3a1a') + px(x + 2, 74, 4, 1, '#8a3a1a') + px(x + 2, 75, 3, 1, '#b8552a') + px(x + 1, 78, 6, 1, '#6a2a12');
      r += px(x - 1, 76, 2, 1, '#f4efe6') + px(x - 2, 75, 1, 1, '#f4efe6') + px(x - 2, 77, 1, 1, '#f4efe6') + px(x + 7, 76, 2, 1, '#f4efe6') + px(x + 9, 75, 1, 1, '#f4efe6') + px(x + 9, 77, 1, 1, '#f4efe6');
      return r;
    },
    trofeo: function (part, ctx) {
      // Copa dorada con cinta roja y blanca
      const x = ctx.dx;
      let r = px(x + 1, 78, 6, 2, '#5c3820') + px(x + 2, 77, 4, 1, '#c9a227') + px(x + 3, 75, 2, 2, '#c9a227');
      r += px(x + 1, 70, 6, 5, '#e0b43a') + px(x + 2, 74, 4, 1, '#c9a227') + px(x, 71, 1, 2, '#e0b43a') + px(x + 7, 71, 1, 2, '#e0b43a');
      r += px(x + 2, 71, 1, 3, '#fff2b0') + px(x + 1, 70, 6, 1, '#f2d06b');
      r += px(x + 2, 78, 4, 1, '#d81e2c') + px(x + 3, 78, 1, 1, '#ffffff');
      return r;
    },
  };
  Object.keys(PLANTS).forEach(function (k) { DECO[k] = PLANTS[k]; });
  /* ── Vóley ─────────────────────────────────────────────── */
  DECO.voley = function () {
    // Balón de vóley: gajos amarillos y azules con su sombra
    let r = '<ellipse cx="71" cy="98.6" rx="4" ry="1" fill="#000" opacity=".18"/>';
    for (let y = 89; y <= 97; y++) for (let x = 66; x <= 76; x++) {
      const d = Math.hypot(x + 0.5 - 71.5, y + 0.5 - 93.5);
      if (d > 4.4) continue;
      const a = Math.atan2(y + 0.5 - 93.5, x + 0.5 - 71.5);
      const band = Math.floor((a + Math.PI) / (Math.PI / 3)) % 3;
      let c = band === 0 ? '#f5d23a' : band === 1 ? '#2a5bd7' : '#f7f7f2';
      if (d > 3.7) c = shade(c, -0.25); else if (x < 70 && y < 92) c = shade(c, 0.25);
      r += px(x, y, 1, 1, c);
    }
    return r;
  };
  DECO.vuela = function () {
    // Estandarte negro con borde naranja, un cuervo y el lema
    let r = px(47, 3, 18, 1, '#5c3820') + px(48, 4, 16, 26, '#1f1f26') + px(48, 4, 1, 26, '#f08a24') + px(63, 4, 1, 26, '#f08a24');
    r += px(48, 29, 16, 1, '#f08a24') + px(49, 30, 2, 2, '#f08a24') + px(61, 30, 2, 2, '#f08a24');
    // Cuervo con las alas abiertas
    r += px(54, 9, 4, 3, '#05050a') + px(57, 9, 1, 1, '#f08a24') + px(50, 10, 4, 1, '#05050a') + px(58, 10, 4, 1, '#05050a') + px(51, 11, 3, 1, '#05050a') + px(58, 11, 3, 1, '#05050a') + px(55, 12, 2, 2, '#05050a') + px(56, 9, 1, 1, '#ffffff');
    // «¡VUELA!» en vertical, en naranja
    const L = { V: [[0, 0], [2, 0], [0, 1], [2, 1], [1, 2]], U: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]], E: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2], [1, 2], [2, 2]], L: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], A: [[1, 0], [0, 1], [1, 1], [2, 1], [0, 2], [2, 2]] };
    'VUELA'.split('').forEach(function (ch, i) { L[ch].forEach(function (p) { r += px(55 + p[0], 15 + i * 3 + p[1], 1, 1, '#f08a24'); }); });
    return r;
  };
  DECO.camiseta10 = function () {
    // Camiseta negra del 10, enmarcada
    let r = px(65, 15, 18, 18, '#5c3820') + px(66, 16, 16, 16, '#efe8d6');
    r += px(70, 18, 8, 12, '#1f1f26') + px(67, 18, 3, 4, '#1f1f26') + px(78, 18, 3, 4, '#1f1f26') + px(67, 18, 3, 1, '#f08a24') + px(78, 18, 3, 1, '#f08a24') + px(73, 18, 2, 1, '#f08a24');
    r += px(71, 22, 1, 5, '#ffffff') + px(73, 22, 3, 5, '#ffffff') + px(74, 23, 1, 3, '#1f1f26') + px(70, 30, 8, 1, '#f08a24');
    return r;
  };
  /* ── Friends ───────────────────────────────────────────── */
  DECO.mirilla = function () {
    // Trozo de puerta morada con el marco dorado ovalado alrededor de la mirilla
    let r = px(65, 13, 18, 22, '#e8e0d0') + px(66, 14, 16, 20, '#5a3a8a');
    for (let a = 0; a < 28; a++) { const t = a / 28 * Math.PI * 2; r += px(Math.round(74 + Math.cos(t) * 5.4), Math.round(23 + Math.sin(t) * 7), 1, 1, a % 2 ? '#f2c94c' : '#c9a227'); }
    for (let a = 0; a < 8; a++) { const t = a / 8 * Math.PI * 2; r += px(Math.round(74 + Math.cos(t) * 6.6), Math.round(23 + Math.sin(t) * 8.2), 1, 1, '#e0b43a'); }
    r += px(73, 22, 2, 2, '#2b2f3a') + px(73, 22, 1, 1, '#9fb4dc');
    return r;
  };
  DECO.tazaperk = function (part, ctx) {
    // Taza enorme, blanca con la franja verde, humeando
    const x = ctx.dx;
    let r = px(x, 71, 7, 8, '#f6f4ee') + px(x, 74, 7, 2, '#2a7a4a') + px(x + 7, 72, 2, 4, '#e8e4da') + px(x + 7, 72, 1, 1, '#f6f4ee') + px(x, 78, 7, 1, '#cfc8bb') + px(x + 1, 71, 5, 1, '#6b4128');
    r += '<g class="scene-steam">' + px(x + 2, 67, 1, 2, '#ffffff', ' opacity=".6"') + px(x + 4, 65, 1, 2, '#ffffff', ' opacity=".5"') + '</g>';
    return r;
  };
  DECO.hugsy = function (part, ctx) {
    // Pingüino de peluche sentado
    const x = ctx.dx;
    let r = px(x + 1, 70, 6, 9, '#1f2430') + px(x + 2, 72, 4, 6, '#f4f4f2') + px(x + 2, 69, 4, 2, '#1f2430');
    r += px(x + 2, 71, 1, 1, '#ffffff') + px(x + 5, 71, 1, 1, '#ffffff') + px(x + 3, 73, 2, 1, '#f08a24') + px(x, 73, 1, 4, '#1f2430') + px(x + 7, 73, 1, 4, '#1f2430');
    r += px(x + 1, 79, 2, 1, '#f08a24') + px(x + 5, 79, 2, 1, '#f08a24');
    return r;
  };
  DECO.futbolin = function () {
    // Futbolín de madera con el campo verde y las barras
    let r = '<ellipse cx="89" cy="98.6" rx="13" ry="1" fill="#000" opacity=".18"/>';
    r += px(77, 86, 24, 6, '#8a5a34') + px(78, 86, 22, 1, '#b07c45') + px(79, 87, 20, 4, '#2e8a46') + px(89, 87, 1, 4, '#ffffff');
    for (let k = 0; k < 4; k++) { const x = 81 + k * 5; r += px(x, 84, 1, 10, '#c9ced8') + px(x - 1, 88, 3, 2, k % 2 ? '#d8343f' : '#2a5bd7'); }
    r += px(74, 88, 3, 1, '#2b2b33') + px(101, 89, 3, 1, '#2b2b33');
    r += px(78, 92, 2, 7, '#6e4426') + px(98, 92, 2, 7, '#6e4426');
    return r;
  };
  DECO.patopollito = function () {
    // El pollito amarillo y el pato blanco, paseando por el suelo
    const chick = px(0, 2, 4, 3, '#f5d23a') + px(1, 0, 3, 3, '#f5d23a') + px(3, 1, 1, 1, '#1d1410') + px(4, 2, 1, 1, '#f08a24') + px(1, 5, 1, 1, '#f08a24') + px(3, 5, 1, 1, '#f08a24');
    const duck = px(0, 3, 6, 4, '#f6f6f2') + px(3, 0, 3, 4, '#f6f6f2') + px(5, 1, 1, 1, '#1d1410') + px(6, 2, 2, 1, '#f08a24') + px(1, 3, 3, 1, '#d9d9e2') + px(2, 7, 1, 1, '#f08a24') + px(4, 7, 1, 1, '#f08a24');
    return '<g class="room-waddle"><g transform="translate(90,91)">' + duck + '</g><g transform="translate(99,93)">' + chick + '</g></g>';
  };
  DECO.frasco = function (part, ctx) {
    // Frasquito de cristal con la luz de una estrella, que palpita
    const x = ctx.dx;
    let r = '<g class="room-phial"><circle cx="' + (x + 4) + '" cy="74" r="6" fill="#bfe6ff" opacity=".25"/></g>';
    r += px(x + 2, 72, 5, 6, '#e8f6ff') + px(x + 3, 71, 3, 1, '#e8f6ff') + px(x + 3, 69, 3, 2, '#c9ced8') + px(x + 3, 73, 3, 3, '#ffffff') + px(x + 2, 78, 5, 1, '#9fb4cc');
    return r;
  };
  DECO.baston = function () {
    // Bastón de madera retorcida con una piedra que brilla arriba
    let r = '';
    for (let k = 0; k <= 34; k++) r += px(Math.round(63 - k * 0.08), 82 - k, 2, 1, k % 5 === 0 ? '#5c3820' : '#7a5232');
    r += px(59, 44, 3, 3, '#5c3820') + px(64, 44, 2, 3, '#5c3820') + px(61, 45, 3, 3, '#e8f6ff');
    r += '<g class="room-phial">' + px(60, 44, 5, 5, '#bfe6ff', ' opacity=".35"') + '</g>';
    return r;
  };
  DECO.puertaelfica = function (part, ctx) {
    // Puerta de Moria: piedra gris con el dibujo de mithril (ithildin) que se
    // enciende con la luz de la luna: dos columnas con árboles, el arco con la
    // inscripción, la corona de siete estrellas, el yunque y el martillo, y la
    // estrella en el centro. De día apenas se ve; de noche, brilla.
    const night = part === 'night' || part === 'evening';
    const L = night ? '#e6f3ff' : '#a9b2c2', D = night ? '#9fd0ff' : '#8f98a8';
    const X = 62, W = 24, Y = 18;
    let r = '';
    // Muro de roca alrededor y la puerta (dos hojas)
    r += px(X - 2, Y - 2, W + 4, 69 - Y + 2, '#5d5a66');
    for (let y = Y - 2; y < 69; y += 3) for (let x = X - 2 + ((y / 3) % 2 ? 0 : 2); x < X + W + 2; x += 5) r += px(x, y, 2, 1, '#6c6976');
    r += px(X, Y, W, 69 - Y, '#4e4b57') + px(X + W / 2, Y + 10, 1, 69 - Y - 10, '#3e3b46');
    const P = function (x, y, c) { r += px(X + x, Y + y, 1, 1, c || L); };
    // Columnas con su capitel y un árbol que trepa por cada una
    for (let y = 18; y <= 50; y++) { P(2, y); P(W - 3, y); if (y % 4 === 0) { P(3, y, D); P(W - 4, y, D); } }
    [[1, 18], [3, 18], [W - 4, 18], [W - 2, 18], [0, 17], [4, 17], [W - 5, 17], [W - 1, 17]].forEach(function (p) { P(p[0], p[1]); });
    [[1, 13], [3, 14], [0, 15], [4, 12], [2, 11], [W - 2, 13], [W - 4, 14], [W - 1, 15], [W - 5, 12], [W - 3, 11]].forEach(function (p) { P(p[0], p[1], D); });
    // Arco con la inscripción (puntos y rayas)
    for (let a = 0; a <= 28; a++) {
      const t = Math.PI * (1 - a / 28);
      P(Math.round(W / 2 + Math.cos(t) * 9.5), Math.round(17 - Math.sin(t) * 9.5));
      if (a % 2 === 0) P(Math.round(W / 2 + Math.cos(t) * 11), Math.round(17 - Math.sin(t) * 11), D);
    }
    // Corona y siete estrellas
    P(W / 2 - 2, 11); P(W / 2, 10); P(W / 2 + 2, 11); P(W / 2 - 1, 12); P(W / 2 + 1, 12);
    for (let k = 0; k < 7; k++) { const t = Math.PI * (0.15 + k / 6 * 0.7); P(Math.round(W / 2 + Math.cos(t) * 6), Math.round(13 - Math.sin(t) * 5.4), '#ffffff'); }
    // Yunque y martillo
    P(W / 2 - 2, 20); P(W / 2 - 1, 20); P(W / 2, 20); P(W / 2 + 1, 20); P(W / 2 - 1, 21); P(W / 2, 21); P(W / 2 + 2, 18); P(W / 2 + 3, 17);
    // Estrella de ocho puntas en el centro
    const sx = W / 2, sy = 30;
    for (let k = 1; k <= 5; k++) { P(sx, sy - k); P(sx, sy + k); P(sx - k, sy); P(sx + k, sy); if (k <= 3) { P(sx - k, sy - k, D); P(sx + k, sy - k, D); P(sx - k, sy + k, D); P(sx + k, sy + k, D); } }
    P(sx, sy, '#ffffff');
    // Peldaño de piedra
    r += px(X - 3, 67, W + 6, 2, '#6c6976');
    if (night) r += '<g class="room-phial">' + px(X, Y, W, 69 - Y, '#bfe6ff', ' opacity=".14"') + '</g>';
    if (ctx && ctx.entering) r += '<g class="room-door-open">' + px(X + 1, Y + 10, W - 2, 69 - Y - 10, '#fff6d8', ' opacity=".35"') + '</g>';
    return r;
  };
  /* ── Twin Peaks ─────────────────────────────────────────── */
  DECO.twinpeaks = function () {
    // Cartel de madera: montañas, pinos y el nombre del pueblo en dos líneas
    let r = px(44, 4, 22, 22, '#5c3820') + px(45, 5, 20, 20, '#2f5a3a');
    r += px(45, 5, 20, 8, '#8fb8d8') + px(47, 9, 6, 4, '#c9d3e6') + px(50, 7, 3, 2, '#ffffff') + px(55, 8, 8, 5, '#a9b4c8') + px(58, 7, 2, 1, '#ffffff');
    [[46, 10], [51, 11], [56, 10], [61, 11]].forEach(function (t) { r += px(t[0] + 1, t[1], 1, 1, '#1f4a2a') + px(t[0], t[1] + 1, 3, 2, '#1f4a2a') + px(t[0] - 1, t[1] + 3, 5, 1, '#1f4a2a'); });
    r += pixText('TWIN', 47, 15, '#f2e8c8') + pixText('PEAKS', 45, 21 - 1, '#f2e8c8');
    r += px(48, 26, 2, 4, '#5c3820') + px(60, 26, 2, 4, '#5c3820');
    return r;
  };
  DECO.zigzag = function () {
    // Alfombra de zigzag blanca y negra con borde
    let r = px(16, 88, 88, 10, '#16141a');
    for (let y = 89; y < 97; y++) for (let x = 17; x < 103; x++) {
      const v = (x + Math.abs(((y - 89) % 6) - 3)) % 6;
      if (v < 3) r += px(x, y, 1, 1, '#f2efe8');
    }
    return r;
  };
  DECO.cafetarta = function (part, ctx) {
    // Café solo bien caliente y un trozo de tarta de cerezas
    const x = ctx.dx;
    let r = px(x - 1, 78, 9, 1, '#e8e8ee') + px(x, 79, 7, 0.6, '#b8b8c4');
    r += px(x, 75, 4, 3, '#e0c896') + px(x, 74, 4, 1, '#c8984a') + px(x + 1, 75, 1, 1, '#b0202a') + px(x + 3, 76, 1, 1, '#b0202a');
    r += px(x + 4, 72, 4, 6, '#f6f4ee') + px(x + 5, 72, 2, 1, '#2a1a10') + px(x + 8, 73, 1, 3, '#e8e4da');
    r += '<g class="scene-steam">' + px(x + 5, 68, 1, 2, '#ffffff', ' opacity=".6"') + px(x + 6, 66, 1, 2, '#ffffff', ' opacity=".5"') + '</g>';
    return r;
  };
  DECO.grabadora = function (part, ctx) {
    // Grabadora de microcasete (para contarle el día a Diane)
    const x = ctx.dx;
    return px(x + 1, 72, 6, 7, '#2b2b33') + px(x + 1, 72, 6, 1, '#4a4a56') + px(x + 2, 74, 4, 2, '#8a919e') + px(x + 2, 74, 1, 1, '#c9ced8') + px(x + 5, 74, 1, 1, '#c9ced8') +
      px(x + 2, 77, 1, 1, '#d8343f') + px(x + 4, 77, 2, 1, '#55555f') + px(x + 7, 73, 1, 2, '#1a1a1e');
  };
  DECO.leno = function (part, ctx) {
    // El leño, con su corteza y sus anillos
    const x = ctx.dx;
    return px(x, 74, 8, 5, '#6e4a2e') + px(x, 74, 8, 1, '#8a6040') + px(x + 1, 76, 5, 1, '#5a3a22') + px(x + 6, 73, 3, 6, '#c8a070') + px(x + 7, 75, 1, 2, '#9a7048') + px(x + 6, 73, 3, 1, '#d8b484');
  };
  /* ── Stranger Things ────────────────────────────────────── */
  DECO.lucesabc = function () {
    // El abecedario pintado en un trozo de pared, con una bombilla sobre cada letra
    let r = px(44, 3, 25, 30, '#d9c9a0');
    const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const cols = ['#ff4a4a', '#4aa0ff', '#ffd24a', '#4ad27a', '#ff8ad0'];
    ABC.forEach(function (ch, i) {
      const row = Math.floor(i / 6), col = i % 6;
      const x = 45 + col * 4, y = 6 + row * 6;
      r += pixText(ch, x, y, '#1a1a1a') + '<rect class="abc-bulb" style="animation-delay:' + ((i * 0.37) % 5).toFixed(2) + 's" x="' + (x + 1) + '" y="' + (y - 2) + '" width="1" height="1" fill="' + cols[i % 5] + '"/>';
    });
    return r;
  };
  DECO.gofres = function (part, ctx) {
    // Gofres de los congelados, apilados, con su cuadrícula
    const x = ctx.dx;
    let r = px(x - 1, 78, 10, 1, '#e8e8ee');
    [[x, 75], [x + 1, 73]].forEach(function (g) { r += px(g[0], g[1], 7, 2, '#d8a04a') + px(g[0], g[1], 7, 1, '#e8b860'); for (let k = 1; k < 7; k += 2) r += px(g[0] + k, g[1], 1, 2, '#b07a2a'); });
    r += px(x + 3, 72, 2, 1, '#fff2b0');
    return r;
  };
  DECO.walkie = function (part, ctx) {
    // Walkie-talkie con su antena
    const x = ctx.dx;
    return px(x + 2, 72, 5, 7, '#2a2c33') + px(x + 2, 72, 5, 1, '#45474f') + px(x + 3, 73, 3, 2, '#5a5d66') + px(x + 3, 76, 3, 1, '#d8343f') + px(x + 3, 77, 1, 1, '#9aa1ad') + px(x + 5, 77, 1, 1, '#9aa1ad') + px(x + 5, 67, 1, 5, '#1a1a1e');
  };
  /* ── The Office ─────────────────────────────────────────── */
  DECO.gelatina = function (part, ctx) {
    // Una grapadora dentro de un molde de gelatina amarilla
    const x = ctx.dx;
    return px(x - 1, 78, 10, 1, '#e8e8ee') + px(x, 71, 8, 7, '#f5d23a', ' opacity=".85"') + px(x, 71, 8, 1, '#ffe88a') + px(x + 1, 74, 6, 2, '#2b2f3a') + px(x + 1, 73, 5, 1, '#4a4f5a') + px(x + 6, 72, 1, 1, '#fff6c0');
  };
  DECO.dundie = function (part, ctx) {
    // Premio de la oficina: figurita dorada sobre una peana
    const x = ctx.dx;
    return px(x + 1, 77, 6, 2, '#2b2b33') + px(x + 2, 76, 4, 1, '#4a4a56') + px(x + 3, 72, 2, 4, '#e0b43a') + px(x + 3, 70, 2, 2, '#f2c94c') + px(x + 2, 73, 1, 2, '#c9a227') + px(x + 5, 73, 1, 2, '#c9a227') + px(x + 3, 70, 1, 1, '#fff2b0');
  };
  DECO.tazajefe = function (part, ctx) {
    // La taza del «mejor jefe del mundo»
    const x = ctx.dx;
    return px(x + 1, 72, 6, 7, '#f6f4ee') + px(x + 7, 73, 2, 4, '#e8e4da') + px(x + 7, 74, 1, 2, '#f6f4ee') + px(x + 2, 74, 4, 1, '#1a1a1a') + px(x + 2, 76, 3, 1, '#1a1a1a') + px(x + 1, 78, 6, 1, '#cfc8bb') + px(x + 2, 72, 4, 1, '#6b4128');
  };
  /* ── Seinfeld ───────────────────────────────────────────── */
  DECO.bici = function () { return bikeArt(92, 44); };
  DECO.cereales = function (part, ctx) {
    // Dos cajas de cereales de colores
    const x = ctx.dx;
    return px(x, 69, 4, 10, '#e8c23a') + px(x + 1, 71, 2, 2, '#c8232f') + px(x, 69, 4, 1, '#f6e27a') + px(x + 4, 71, 4, 8, '#3f72e8') + px(x + 5, 73, 2, 2, '#ffffff') + px(x + 4, 71, 4, 1, '#7aa2f2');
  };
  DECO.superheroe = function (part, ctx) {
    // Figurita del superhéroe de la capa roja, con los brazos en jarras
    const x = ctx.dx;
    return px(x + 1, 78, 7, 1, '#3a3c44') + px(x + 2, 69, 1, 8, '#c8232f') + px(x + 3, 68, 3, 2, '#efc29b') + px(x + 3, 67, 3, 1, '#1a1a1e') + px(x + 3, 70, 3, 4, '#2a5bd7') + px(x + 4, 71, 1, 1, '#f5d23a') + px(x + 2, 71, 1, 2, '#2a5bd7') + px(x + 6, 71, 1, 2, '#2a5bd7') + px(x + 3, 74, 3, 1, '#c8232f') + px(x + 3, 75, 1, 3, '#2a5bd7') + px(x + 5, 75, 1, 3, '#2a5bd7');
  };
  DECO.muffin = function (part, ctx) {
    // Solo la parte de arriba del muffin, que es la mejor
    const x = ctx.dx;
    return px(x - 1, 78, 10, 1, '#e8e8ee') + px(x + 1, 74, 6, 4, '#8a5232') + px(x, 75, 8, 2, '#8a5232') + px(x + 1, 74, 6, 1, '#a86a3e') + px(x + 2, 75, 1, 1, '#3a1e10') + px(x + 5, 76, 1, 1, '#3a1e10') + px(x + 3, 77, 1, 1, '#3a1e10');
  };
  /* ── Notting Hill ───────────────────────────────────────── */
  DECO.puertaazul = function (part, ctx) {
    // La puerta azul del piso: marco blanco, montante de abanico, aldaba y
    // buzón dorados y los peldaños
    const X = 62, W = 24, Y = 20;
    let r = px(X - 3, Y - 4, W + 6, 69 - Y + 4, '#f4efe6') + px(X - 3, Y - 4, W + 6, 1, '#cfc6b4');
    // Montante en abanico
    r += px(X, Y - 2, W, 7, '#2b3a4a');
    for (let k = 0; k <= 6; k++) { const t = Math.PI * (k / 6); r += px(Math.round(X + W / 2 + Math.cos(t) * 10), Math.round(Y + 4 - Math.sin(t) * 5), 1, 1, '#f4efe6'); }
    r += px(X, Y + 5, W, 1, '#f4efe6');
    // Puerta con sus cuarterones
    r += px(X, Y + 6, W, 69 - Y - 6, '#1f5fa8') + px(X, Y + 6, 1, 69 - Y - 6, '#2c72c0');
    [[3, 10], [13, 10], [3, 26], [13, 26]].forEach(function (q) { r += px(X + q[0], Y + q[1], 8, 13, '#1a5296') + px(X + q[0], Y + q[1], 8, 1, '#3a80cc'); });
    r += px(X + 10, Y + 21, 4, 2, '#e0b43a') + px(X + 11, Y + 16, 2, 3, '#e0b43a') + px(X + 19, Y + 25, 2, 2, '#e0b43a');
    r += px(X - 4, 66, W + 8, 3, '#d8d2c4') + px(X - 4, 66, W + 8, 1, '#ece6d8');
    if (ctx && ctx.entering) r += '<g class="room-door-open">' + px(X + 1, Y + 7, W - 2, 69 - Y - 8, '#fff6d8', ' opacity=".35"') + '</g>';
    return r;
  };
  DECO.helix = function () {
    // Póster de la película de ciencia ficción: fondo negro, espiral azul y
    // el título
    let r = px(93, 4, 23, 28, '#e8e4da') + px(94, 5, 21, 26, '#0f1220');
    for (let a = 0; a < 44; a++) { const t = a / 44 * Math.PI * 4, rr = 1 + a / 6; r += px(Math.round(104 + Math.cos(t) * rr), Math.round(14 + Math.sin(t) * rr), 1, 1, a > 34 ? '#ffffff' : '#5ad0ff'); }
    r += px(96, 7, 1, 1, '#ffffff') + px(112, 9, 1, 1, '#ffffff') + px(97, 21, 1, 1, '#ffffff');
    r += pixText('HELIX', 95, 24, '#f2c94c');
    return r;
  };
  DECO.zumo = function (part, ctx) {
    // Vaso de zumo de naranja (cuidado, que se derrama)
    const x = ctx.dx;
    return px(x + 2, 70, 5, 9, '#e8f2f6', ' opacity=".7"') + px(x + 2, 72, 5, 7, '#f08a24') + px(x + 2, 72, 5, 1, '#f6b04a') + px(x + 3, 73, 1, 4, '#f6c47a') + px(x + 1, 79, 7, 1, '#cfd8dc');
  };
  DECO.guia = function (part, ctx) {
    // Guía de viaje con su cubierta azul y una foto
    const x = ctx.dx;
    return px(x, 76, 9, 3, '#2a5bd7') + px(x, 76, 9, 1, '#4a7ae8') + px(x + 1, 78, 8, 1, '#f2f0ea') + px(x + 1, 72, 6, 4, '#f2f0ea') + px(x + 1, 72, 6, 1, '#2a5bd7') + px(x + 2, 73, 4, 2, '#e0a526') + px(x + 3, 74, 2, 1, '#3f8aa8');
  };
  /* ── Amélie ─────────────────────────────────────────────── */
  DECO.gnomo = function () {
    // Gnomo de jardín viajero: gorro rojo, barba blanca y chaqueta azul
    let r = '<ellipse cx="103" cy="98.4" rx="5" ry="1" fill="#000" opacity=".18"/>';
    r += px(102, 83, 2, 2, '#c8232f') + px(101, 85, 4, 2, '#c8232f') + px(100, 87, 6, 2, '#c8232f') + px(101, 85, 1, 1, '#e0404a');
    r += px(100, 89, 6, 2, '#f2c9a0') + px(101, 89, 1, 1, '#1a1a1a') + px(104, 89, 1, 1, '#1a1a1a') + px(102, 90, 2, 1, '#e8907a');
    r += px(99, 91, 8, 3, '#f6f4ee') + px(100, 94, 6, 1, '#f6f4ee') + px(99, 94, 1, 3, '#2a5bd7') + px(106, 94, 1, 3, '#2a5bd7') + px(100, 95, 6, 2, '#2a5bd7') + px(100, 97, 2, 1, '#5c3820') + px(104, 97, 2, 1, '#5c3820');
    return r;
  };
  DECO.cremebrulee = function (part, ctx) {
    // Crème brûlée con la capa de caramelo y la cucharilla para romperla
    const x = ctx.dx;
    return px(x, 78, 9, 1, '#d8d2c4') + px(x + 1, 74, 7, 4, '#f6f4ee') + px(x + 1, 77, 7, 1, '#d8d2c4') + px(x + 1, 73, 7, 1, '#c98a2a') + px(x + 3, 73, 1, 1, '#8a5a1a') + px(x + 5, 73, 1, 1, '#e8b860') + px(x + 7, 69, 1, 4, '#c0c8d4') + px(x + 7, 69, 1, 1, '#e8ecf2');
  };
  DECO.lamparacerdo = function (part, ctx) {
    // Lámpara de mesilla con forma de cerdito y la pantalla en el lomo
    const x = ctx.dx, on = part === 'evening' || part === 'night';
    let r = on ? '<polygon points="' + (x + 1) + ',72 ' + (x + 7) + ',72 ' + (x + 11) + ',80 ' + (x - 3) + ',80" fill="#ffe2a0" opacity=".2" class="scene-glow"/>' : '';
    r += px(x, 75, 7, 3, '#f4a6b8') + px(x + 1, 74, 5, 1, '#f8c0ce') + px(x + 7, 75, 2, 2, '#e07a94') + px(x + 6, 74, 1, 1, '#e07a94') + px(x + 6, 75, 1, 1, '#1a1a1a');
    r += px(x + 1, 78, 1, 1, '#e07a94') + px(x + 5, 78, 1, 1, '#e07a94') + px(x - 1, 75, 1, 1, '#e07a94');
    r += px(x + 3, 72, 1, 2, '#9aa1ad') + px(x + 1, 68, 5, 4, on ? '#fff2c4' : '#f2e8c8') + px(x, 71, 7, 1, '#d8c890');
    return r;
  };
  DECO.cuadropato = function () {
    // Cuadro del pato con su collar de perlas, en marco dorado
    let r = px(46, 4, 14, 14, '#c9a227') + px(47, 5, 12, 12, '#3f6a5a');
    r += px(51, 7, 4, 4, '#f2f0ea') + px(55, 8, 2, 2, '#e0a526') + px(53, 8, 1, 1, '#1a1a1a') + px(49, 11, 7, 5, '#f2f0ea') + px(48, 12, 2, 2, '#e8e4da');
    for (let k = 0; k < 5; k++) r += px(50 + k, 11 + (k === 0 || k === 4 ? -1 : 0), 1, 1, k % 2 ? '#e8e0d0' : '#ffffff');
    return r;
  };
  DECO.canotiers = function () {
    // Copia del cuadro de la comida en la barca: toldo a rayas rojas y
    // blancas, la mesa con el mantel y la gente alrededor
    let r = px(62, 32, 22, 13, '#c9a227') + px(63, 33, 20, 11, '#5a8a5a');
    for (let x = 63; x < 83; x++) r += px(x, 33, 1, 2, x % 2 ? '#f2f0ea' : '#c8232f');
    r += px(63, 35, 20, 1, '#8a3a2a') + px(68, 40, 10, 2, '#f2f0ea') + px(68, 42, 10, 1, '#c9c0ac');
    [[64, 37, '#2a3a5a'], [66, 38, '#f2c9a0'], [70, 37, '#e0a526'], [73, 37, '#2a2a30'], [76, 38, '#f4a6b8'], [79, 37, '#2a3a5a'], [81, 38, '#f2c9a0']].forEach(function (f) { r += px(f[0], f[1], 2, 3, f[2]) + px(f[0], f[1] - 1, 2, 1, '#f2c9a0'); });
    r += px(70, 39, 1, 1, '#c8232f') + px(74, 39, 1, 1, '#2e9a5a');
    return r;
  };
  DECO.cajatesoros = function (part, ctx) {
    // Caja de lata con los tesoros de un niño: la tapa abierta y juguetes
    const x = ctx.dx;
    return px(x, 74, 8, 5, '#9a7a54') + px(x, 74, 8, 1, '#b8946a') + px(x + 1, 76, 6, 1, '#7a5a3a') + px(x, 70, 8, 2, '#7a5a3a') + px(x, 72, 8, 1, '#5a4028') + px(x + 1, 73, 1, 1, '#c8232f') + px(x + 3, 73, 2, 1, '#2a5bd7') + px(x + 6, 73, 1, 1, '#e0a526');
  };
  DECO.album = function (part, ctx) {
    // Álbum rojo con una tira de fotomatón asomando
    const x = ctx.dx;
    let r = px(x, 75, 9, 4, '#c8232f') + px(x, 75, 9, 1, '#e0404a') + px(x + 1, 78, 8, 1, '#f2ead8');
    r += px(x + 5, 67, 3, 9, '#f6f4ee');
    for (let k = 0; k < 4; k++) r += px(x + 6, 68 + k * 2, 1, 1, k % 2 ? '#8a6a5a' : '#c9a080');
    return r;
  };
  /* ── Ted Lasso ──────────────────────────────────────────── */
  DECO.believe = function (part, ctx, x0, y0) {
    // Folio amarillo con «BELIEVE» en azul, pegado con cinta
    const X = x0 === undefined ? 44 : x0, Y = y0 === undefined ? 4 : y0;
    let r = px(X, Y, 31, 10, '#f5d23a') + px(X, Y + 9, 31, 1, '#e0bd2a') + px(X + 30, Y, 1, 10, '#e0bd2a');
    r += pixText('BELIEVE', X + 2, Y + 3, '#2a4fa8');
    [[X - 1, Y - 1], [X + 28, Y - 1], [X - 1, Y + 8], [X + 28, Y + 8]].forEach(function (t) { r += px(t[0], t[1], 4, 2, '#eef0f4', ' opacity=".85"'); });
    return r;
  };
  DECO.galletas = function (part, ctx) {
    // La caja rosa de galletas caseras para la jefa
    const x = ctx.dx;
    return px(x, 74, 9, 5, '#f4a6b8') + px(x, 74, 9, 1, '#f8c0ce') + px(x + 4, 74, 1, 5, '#f6f4ee') + px(x, 76, 9, 1, '#f6f4ee') + px(x + 1, 72, 3, 2, '#d8a04a') + px(x + 5, 72, 3, 2, '#c98a3a') + px(x + 2, 72, 1, 1, '#8a5a2a') + px(x + 6, 73, 1, 1, '#8a5a2a');
  };
  DECO.diana = function () {
    // Diana de dardos con sus anillos y dos dardos clavados
    const cx = 77, cy = 39;
    let r = '';
    for (let y = cy - 7; y <= cy + 7; y++) for (let x = cx - 7; x <= cx + 7; x++) {
      const d = Math.hypot(x + 0.5 - cx - 0.5, y + 0.5 - cy - 0.5);
      if (d > 7.2) continue;
      const seg = Math.floor((Math.atan2(y - cy, x - cx) + Math.PI) / (Math.PI / 5)) % 2;
      let c = d > 6.2 ? '#1a1a1e' : d > 5.2 ? (seg ? '#c8232f' : '#2e8a4a') : d > 3 ? (seg ? '#1a1a1e' : '#f2e8c8') : d > 2 ? (seg ? '#c8232f' : '#2e8a4a') : d > 1 ? (seg ? '#1a1a1e' : '#f2e8c8') : '#c8232f';
      r += px(x, y, 1, 1, c);
    }
    r += px(78, 36, 3, 1, '#9aa1ad') + px(81, 35, 2, 1, '#e0a526') + px(74, 41, 3, 1, '#9aa1ad') + px(71, 42, 3, 1, '#2a5bd7');
    return r;
  };
  DECO.balon = function () {
    // Balón de fútbol blanco con sus pentágonos negros
    let r = '<ellipse cx="90" cy="98.6" rx="5" ry="1" fill="#000" opacity=".18"/>';
    for (let y = 88; y <= 98; y++) for (let x = 85; x <= 95; x++) {
      const d = Math.hypot(x + 0.5 - 90.5, y + 0.5 - 93.5);
      if (d > 5.2) continue;
      r += px(x, y, 1, 1, d > 4.4 ? '#b8bcc6' : '#f6f6f2');
    }
    [[89, 92, 3, 2], [86, 90, 2, 2], [93, 89, 2, 2], [86, 95, 2, 2], [93, 96, 2, 1], [90, 97, 1, 1]].forEach(function (q) { r += px(q[0], q[1], q[2], q[3], '#1a1a1e'); });
    return r;
  };
  /* ── Mejoras del cuarto ─────────────────────────────────── */
  DECO.escritorio = function () { return ''; };   // lo pinta el puesto de estudio
  DECO.banquero = function () { return ''; };
  ['vmadrid', 'vplaya', 'vmontana', 'vnuevayork', 'vcomarca'].forEach(function (id) { DECO[id] = function () { return ''; }; });
  DECO.persa = function () {
    // Alfombra persa: granate con cenefa dorada y azul y un medallón
    let r = px(14, 87, 92, 11, '#7a1a24') + px(15, 88, 90, 9, '#9a2230');
    for (let x = 15; x < 105; x++) { r += px(x, 88, 1, 1, x % 3 ? '#d4a531' : '#1e3a6e'); r += px(x, 96, 1, 1, x % 3 ? '#d4a531' : '#1e3a6e'); }
    for (let y = 88; y < 97; y++) { r += px(16, y, 1, 1, y % 2 ? '#d4a531' : '#1e3a6e'); r += px(103, y, 1, 1, y % 2 ? '#d4a531' : '#1e3a6e'); }
    r += px(52, 90, 16, 5, '#1e3a6e') + px(55, 89, 10, 7, '#1e3a6e') + px(57, 91, 6, 3, '#d4a531') + px(59, 92, 2, 1, '#9a2230');
    [[26, 91], [36, 92], [80, 91], [92, 92]].forEach(function (p) { r += px(p[0], p[1], 3, 2, '#d4a531') + px(p[0] + 1, p[1] + 1, 1, 1, '#1e3a6e'); });
    for (let x = 14; x < 106; x += 2) { r += px(x, 98, 1, 1, '#e8d8b0'); r += px(x, 86, 1, 1, '#e8d8b0'); }
    return r;
  };
  DECO.mirshelf = function (part, ctx) {
    // Estantería MIR: un libro por asignatura estudiada, más alto cuantas más
    // horas le hayas dedicado (dorado a partir de 50 h)
    const hrs = (ctx && ctx.mir) || [];
    let r = px(84, 46, 34, 2, '#8a5a34') + px(84, 48, 34, 1, '#5c3820') + px(84, 59, 34, 2, '#8a5a34') + px(84, 61, 34, 1, '#5c3820');
    r += px(84, 34, 13, 7, '#2b3a5a') + px(85, 35, 11, 5, '#34466c') + pixText('MIR', 85, 35, '#f2e8c8');
    const cols = ['#c8232f', '#2a5bd7', '#2e9a5a', '#e0a526', '#7a3fa0', '#e06a2a', '#3f8aa8', '#a83a5a', '#6b8e3a', '#2b3a5a', '#d8b07a'];
    let shown = 0;
    hrs.forEach(function (h, i) {
      if (!(h >= 1) || shown >= 22) return;
      const row = shown < 11 ? 0 : 1, k = shown % 11, x = 85 + k * 3, base = row ? 59 : 46;
      const tall = Math.min(11, 5 + Math.floor(Math.sqrt(h)));
      const c = h >= 50 ? '#e0b43a' : cols[i % cols.length];
      r += px(x, base - tall, 2, tall, c) + px(x, base - tall + 1, 2, 1, shade(c, 0.35));
      shown++;
    });
    if (!shown) r += px(86, 43, 10, 3, '#e9e3d4') + px(98, 45, 1, 1, '#9aa1ad');
    return r;
  };
  DECO.neon = function (part) {
    // Neón rosa «MIR 2027», que parpadea un poco al encenderse
    const on = part === 'evening' || part === 'night';
    let r = '<g class="neon-glow">' + px(84, 1, 34, 9, '#ff5ca8', ' opacity="' + (on ? '.22' : '.1') + '"') + '</g>';
    r += pixText('MIR 2027', 86, 3, on ? '#ffd0e8' : '#ff7ab8');
    if (on) r += '<g opacity=".45">' + pixText('MIR 2027', 86, 4, '#ff5ca8') + '</g>';
    return r;
  };
  DECO.lava = function (part, ctx) {
    // Lámpara de lava morada con burbujas naranjas que suben y bajan
    const x = ctx.dx;
    let r = px(x + 1, 77, 7, 2, '#7a8090') + px(x + 2, 76, 5, 1, '#9aa1ad') + px(x + 2, 69, 5, 7, '#6a2a8a') + px(x + 3, 68, 3, 1, '#6a2a8a') + px(x + 3, 66, 3, 2, '#9aa1ad');
    r += '<g class="lava-a">' + px(x + 3, 73, 2, 2, '#ff8a3c') + '</g><g class="lava-b">' + px(x + 4, 70, 2, 1, '#ffb060') + '</g>' + px(x + 2, 70, 1, 5, '#8a4aaa');
    return r;
  };
  /* ── Navidad ─────────────────────────────────────────────── */
  DECO.arbolnav = function () {
    // Árbol de Navidad con luces que parpadean, la estrella y los regalos
    let r = '<ellipse cx="107" cy="98.4" rx="11" ry="1.2" fill="#000" opacity=".16"/>';
    const tiers = [[44, 54, 5], [52, 64, 8], [61, 76, 11]];
    tiers.forEach(function (t) {
      for (let y = t[0]; y < t[1]; y++) { const hw = Math.round((y - t[0] + 2) / (t[1] - t[0] + 2) * t[2]); r += px(107 - hw, y, hw * 2 + 1, 1, y % 3 === 0 ? '#1f6a3a' : '#2e8a4a'); }
    });
    r += px(105, 76, 5, 6, '#6e4426') + px(102, 82, 11, 7, '#c8232f') + px(102, 82, 11, 1, '#e0404a');
    r += px(106, 40, 3, 3, '#f5d23a') + px(107, 39, 1, 5, '#f5d23a') + px(105, 41, 5, 1, '#f5d23a');
    const lights = [[104, 50], [110, 52], [101, 58], [107, 57], [113, 61], [99, 66], [105, 65], [111, 68], [97, 73], [103, 72], [109, 74], [116, 73]];
    const cols = ['#ff5c8a', '#ffcf66', '#5ce0a8', '#7ea5ff'];
    lights.forEach(function (l, i) { r += '<rect class="room-bulb" style="animation-delay:' + (i % 4) * 0.4 + 's" x="' + l[0] + '" y="' + l[1] + '" width="1" height="1" fill="' + cols[i % 4] + '"/>'; });
    [[100, 60], [112, 66], [98, 70]].forEach(function (b, i) { r += px(b[0], b[1], 2, 2, ['#c8232f', '#e0b43a', '#c0c8d4'][i]); });
    r += px(94, 91, 7, 6, '#2a5bd7') + px(97, 91, 1, 6, '#f5d23a') + px(94, 93, 7, 1, '#f5d23a') + px(96, 89, 3, 2, '#f5d23a');
    r += px(112, 92, 7, 5, '#2e9a5a') + px(115, 92, 1, 5, '#f6f4ee') + px(112, 94, 7, 1, '#f6f4ee');
    return r;
  };
  DECO.calcetines = function () {
    // Tres calcetines de Navidad colgados de un cordel
    let r = px(62, 30, 22, 1, '#6e4426') + px(62, 29, 1, 1, '#6e4426') + px(83, 29, 1, 1, '#6e4426');
    [[63, '#c8232f'], [70, '#2e8a4a'], [77, '#c8232f']].forEach(function (k) { r += stocking(k[0], 31, k[1]); });
    return r;
  };
  DECO.corona = function () {
    // Corona de acebo con bayas rojas y un lazo
    const cx = 76, cy = 27;
    let r = '';
    for (let y = cy - 6; y <= cy + 6; y++) for (let x = cx - 6; x <= cx + 6; x++) {
      const d = Math.hypot(x + 0.5 - cx - 0.5, y + 0.5 - cy - 0.5);
      if (d < 3.2 || d > 6.2) continue;
      r += px(x, y, 1, 1, (x * 3 + y) % 4 === 0 ? '#1f6a3a' : '#2e8a4a');
    }
    [[71, 24], [80, 25], [73, 31], [79, 30], [76, 21]].forEach(function (b) { r += px(b[0], b[1], 1, 1, '#d8343f'); });
    r += px(74, 32, 2, 2, '#c8232f') + px(77, 32, 2, 2, '#c8232f') + px(76, 33, 1, 1, '#8e1b23') + px(75, 34, 1, 3, '#c8232f') + px(77, 34, 1, 3, '#c8232f');
    return r;
  };
  DECO.nieve = function () {
    // Nieve de espray en las esquinas del cristal y copos pegados
    let r = '';
    const corner = function (cx, cy, rad) { for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) if (Math.hypot(x, y) <= rad && cx + x >= 7 && cx + x <= 36 && cy + y >= 9 && cy + y <= 38) r += px(cx + x, cy + y, 1, 1, '#ffffff', ' opacity="' + (Math.hypot(x, y) > rad - 1.2 ? '.55' : '.85') + '"'); };
    corner(7, 38, 5); corner(36, 38, 5); corner(7, 9, 3); corner(36, 9, 3); corner(21, 38, 2);
    [[14, 15], [28, 20], [19, 27]].forEach(function (f) { r += px(f[0], f[1] - 1, 1, 3, '#ffffff') + px(f[0] - 1, f[1], 3, 1, '#ffffff'); });
    r += px(5, 39, 34, 2, '#ffffff');
    return r;
  };
  DECO.chocolate = function (part, ctx) {
    // Taza roja de chocolate con nata y una galleta de jengibre al lado
    const x = ctx.dx;
    let r = px(x, 72, 5, 7, '#c8232f') + px(x + 5, 73, 2, 3, '#a81c26') + px(x, 70, 5, 2, '#f6f4ee') + px(x + 1, 69, 3, 1, '#f6f4ee') + px(x + 1, 74, 3, 1, '#f6f4ee');
    r += px(x + 6, 76, 3, 3, '#b8702a') + px(x + 7, 75, 1, 1, '#b8702a') + px(x + 7, 77, 1, 1, '#f6f4ee');
    r += '<g class="scene-steam">' + px(x + 2, 66, 1, 2, '#ffffff', ' opacity=".6"') + '</g>';
    return r;
  };
  DECO.muneco = function () {
    // Muñeco de nieve con sombrero, bufanda roja y nariz de zanahoria
    let r = '<ellipse cx="8" cy="98.6" rx="7" ry="1" fill="#000" opacity=".16"/>';
    const ball = function (cx, cy, rad) { for (let y = cy - rad; y <= cy + rad; y++) for (let x = cx - rad; x <= cx + rad; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d <= rad) r += px(x, y, 1, 1, d > rad - 1 ? '#c8d4e4' : x < cx - 1 && y < cy - 1 ? '#ffffff' : '#eef3fa'); } };
    ball(8, 93, 5.5); ball(8, 85, 4.2); ball(8, 78.5, 3.2);
    r += px(5, 75, 7, 1, '#1a1a1e') + px(6, 71, 5, 4, '#1a1a1e') + px(6, 74, 5, 1, '#c8232f');
    r += px(6, 78, 1, 1, '#1a1a1e') + px(9, 78, 1, 1, '#1a1a1e') + px(8, 79, 3, 1, '#f08a24');
    r += px(4, 82, 9, 2, '#c8232f') + px(10, 84, 2, 4, '#c8232f') + px(8, 86, 1, 1, '#1a1a1e') + px(8, 89, 1, 1, '#1a1a1e') + px(8, 92, 1, 1, '#1a1a1e');
    r += px(1, 83, 3, 1, '#6e4426') + px(13, 84, 3, 1, '#6e4426') + px(0, 82, 1, 1, '#6e4426') + px(16, 83, 1, 1, '#6e4426');
    return r;
  };
  /* ── Series de médicos ─────────────────────────────────── */
  DECO.bola = function () {
    // Pelota gigante de dos colores (rojo y gris), con su sombra
    let r = '<ellipse cx="11" cy="98.6" rx="8" ry="1.2" fill="#000" opacity=".2"/>';
    for (let y = 82; y <= 98; y++) for (let x = 3; x <= 19; x++) {
      const d = Math.hypot(x + 0.5 - 11, y + 0.5 - 90);
      if (d > 8.2) continue;
      let c = (x + 0.5 - 11) + (y + 0.5 - 90) * 0.4 < 0 ? '#c8232f' : '#9aa1ad';
      if (d > 7.2) c = shade(c, -0.3); else if (x < 9 && y < 87) c = shade(c, 0.3);
      r += px(x, y, 1, 1, c);
    }
    return r;
  };
  DECO.guitarra = function () {
    // Guitarra eléctrica roja apoyada en la pared
    let r = px(68, 50, 2, 3, '#2a2a2a') + px(68, 53, 2, 16, '#6e4426') + px(68, 53, 1, 16, '#8a5a34');
    for (let y = 69; y <= 82; y++) { const w = y < 72 ? 6 : y < 76 ? 8 : y < 80 ? 9 : 7; r += px(69 - Math.floor(w / 2), y, w, 1, y === 82 ? '#8e1b23' : '#c8232f'); }
    r += px(66, 74, 6, 2, '#f2f2ee') + px(67, 78, 4, 1, '#2a2a2a') + px(69, 70, 1, 1, '#ffffff');
    return r;
  };
  DECO.rowdy = function () {
    // Perro disecado dorado, sentado muy tieso (el del conserje)
    let r = '<ellipse cx="9" cy="98.6" rx="6" ry="1" fill="#000" opacity=".18"/>';
    r += px(5, 86, 8, 11, '#c99a5e') + px(6, 88, 5, 8, '#e3c08a') + px(4, 94, 3, 4, '#c99a5e') + px(11, 94, 3, 4, '#c99a5e');
    r += px(6, 79, 8, 7, '#c99a5e') + px(12, 82, 4, 3, '#e3c08a') + px(15, 82, 1, 1, '#1d1410') + px(5, 80, 2, 5, '#8a5a34') + px(9, 81, 1, 1, '#1d1410');
    r += px(13, 92, 3, 1, '#c99a5e') + px(5, 97, 9, 1, '#5c3820') + px(2, 97, 14, 1, '#6e4426');
    return r;
  };
  /* ── La Tierra Media ───────────────────────────────────── */
  DECO.anillo = function (part, ctx) {
    // El anillo, en una cadena sobre un cojincito, con un brillo que va y viene
    const x = ctx.dx;
    let r = px(x, 77, 8, 2, '#7a1e24') + px(x + 1, 76, 6, 1, '#9a2e34');
    r += px(x + 2, 72, 4, 1, '#f2c94c') + px(x + 1, 73, 1, 3, '#f2c94c') + px(x + 6, 73, 1, 3, '#d4a531') + px(x + 2, 76, 4, 0.6, '#d4a531') + px(x + 2, 73, 1, 1, '#fff2b0');
    r += '<g class="room-glint">' + px(x + 3, 70, 1, 1, '#ffd98a') + px(x + 7, 71, 1, 1, '#ffe8b0') + px(x - 1, 74, 1, 1, '#ff9d4a') + '</g>';
    return r;
  };
  DECO.mapatm = function () {
    // Pergamino con montañas, un río, el bosque y el volcán al este
    let r = px(44, 5, 22, 20, '#d9c08a') + px(45, 6, 20, 18, '#ecdcb0') + px(44, 5, 22, 1, '#b9955a') + px(44, 24, 22, 1, '#b9955a');
    [[47, 10], [49, 9], [51, 10], [56, 8], [58, 9]].forEach(function (m) { r += px(m[0], m[1], 2, 1, '#7a6a52') + px(m[0] - 1, m[1] + 1, 4, 1, '#8a7a62'); });
    r += px(61, 12, 3, 2, '#3a2a2a') + px(62, 11, 1, 1, '#d8343f') + px(61, 10, 1, 1, '#f08a24');   // volcán
    for (let k = 0; k < 12; k++) r += px(46 + k, 17 + Math.round(Math.sin(k / 2) * 1), 1, 1, '#6a8ab0');   // río
    [[48, 20], [50, 21], [52, 20]].forEach(function (t) { r += px(t[0], t[1], 2, 2, '#5a7a4a'); });   // bosque
    r += px(46, 14, 1, 1, '#c43a3a') + px(55, 14, 1, 1, '#c43a3a');
    return r;
  };
  DECO.espada = function () {
    // Espada élfica colgada: hoja larga con un brillo azul
    let r = px(66, 14, 16, 2, '#5c3820') + px(66, 14, 1, 4, '#5c3820') + px(81, 14, 1, 4, '#5c3820');
    for (let k = 0; k < 18; k++) r += px(73, 17 + k, 2, 1, k > 15 ? '#c0c8d4' : '#dfe6ee') + px(75, 17 + k, 1, 1, '#9aa6b8');
    r += px(70, 15, 8, 2, '#b08a3e') + px(73, 12, 2, 3, '#3a2a1a') + px(73, 11, 2, 1, '#b08a3e');
    r += '<g class="room-blade">' + px(72, 18, 1, 16, '#7fc8ff', ' opacity=".7"') + px(76, 18, 1, 16, '#7fc8ff', ' opacity=".7"') + px(73, 35, 2, 1, '#bfe6ff') + '</g>';
    return r;
  };
  // Orden de pintado: lo de la pared antes que lo del suelo
  const ORDER = ['luces', 'poster', 'pemberley', 'amanecer', 'bandera', 'estadio', 'reloj', 'diploma', 'estandarte', 'mapa', 'camiseta', 'foto', 'banderin', 'estanteria', 'pecera', 'pizarra',
    'puertaelfica', 'puertaazul', 'helix', 'bici', 'cuadropato', 'canotiers', 'believe', 'diana', 'mirshelf', 'neon', 'calcetines', 'corona', 'nieve', 'twinpeaks', 'lucesabc', 'vuela', 'mapatm', 'camiseta10', 'espada', 'mirilla', 'timon', 'rosas', 'suculentas', 'orquidea', 'lavanda', 'potus', 'alfombra', 'zigzag', 'persa'];
  // Lo que se puede colocar a mano (todo lo que cuelga de la pared)
  Rooms.MOVABLE = ORDER.filter(function (id) { return ['rosas', 'suculentas', 'orquidea', 'lavanda', 'alfombra', 'zigzag', 'persa', 'nieve'].indexOf(id) < 0; });
  const FLOOR_BACK = ['guitarra', 'baston', 'escoba', 'lampara', 'planta', 'monstera', 'cactus', 'kentia', 'ficus', 'sansevieria', 'olivo', 'arbolnav'];
  const FLOOR_FRONT = ['futbolin', 'patopollito', 'cofre', 'pelota', 'voley', 'bola', 'rowdy', 'gnomo', 'balon', 'muneco'];

  /** Mesa auxiliar pegada al escritorio (en el cuarto). */
  function deskExt(noble) {
    if (noble) {
      // A juego con el escritorio de nogal: madera oscura y tirador de latón
      let q = px(74, 80, 24, 1, '#8a5a3a') + px(74, 81, 24, 2, '#6a3e24') + px(74, 83, 24, 1, '#3e2414');
      q += px(76, 84, 20, 16, '#4e2c18') + px(76, 84, 20, 1, '#3e2414') + px(95, 84, 1, 16, '#2e1a0e') + px(76, 84, 1, 16, '#3e2414');
      q += px(79, 87, 14, 6, '#5e3620') + px(80, 88, 12, 4, '#6a3e24') + px(79, 93, 14, 1, '#3e2414') + px(85, 89, 3, 2, '#e0b43a') + px(80, 96, 12, 1, '#3e2414');
      return q;
    }
    let r = px(74, 80, 24, 1, '#c48a55') + px(74, 81, 24, 2, '#a96f40') + px(74, 83, 24, 1, '#6e4426');
    r += px(76, 84, 20, 16, '#8a5a34') + px(76, 84, 20, 1, '#6e4426') + px(95, 84, 1, 16, '#5a361d') + px(76, 84, 1, 16, '#6e4426');
    r += px(79, 87, 14, 6, '#9a6a40') + px(79, 93, 14, 1, '#6e4426') + px(85, 89, 3, 1, '#e3c08a') + px(80, 96, 12, 1, '#7d5130');
    return r;
  }

  /**
   * El cuarto entero, con el puesto de estudio dentro. unit: opciones para
   * Scene.unit (modo, cara…). Devuelve un SVG.
   */
  Rooms.svg = function (cfg, deco, unit, size) {
    const d = Rooms.normal(deco);
    const part = Scene.daypart();
    const wall = Rooms.WALLS[d.wall][0];
    const flyEl = unit && (unit.mode === 'fly' || unit.mode === 'rocket') && unit.flyStart ? Math.max(0, (Date.now() - unit.flyStart) / 1000) : undefined;
    const wx = unit && unit.weather && unit.weather.k ? unit.weather : null;
    const skin = d.skin && SKIN_ART[d.skin];
    // Si hay una puerta de la tienda, el cuarto le deja hueco (librería, cocina…)
    const doorId = ['puertaazul', 'puertaelfica'].filter(function (id) { return d.items.indexOf(id) >= 0; })[0];
    const door = doorId ? { x0: 58 + ((d.pos && d.pos[doorId]) || [0])[0], x1: 90 + ((d.pos && d.pos[doorId]) || [0])[0] } : null;
    curView = d.items.filter(function (id) { return Rooms.SLOT[id] === 'v'; }).pop() || '';
    let r = skin ? skin(part, wx, Rooms.CURTAINS[d.curtain][0], flyEl, door) : wallArt(wall) + windowArt(Rooms.CURTAINS[d.curtain][0], part, flyEl, wx) + floorArt(Rooms.FLOORS[d.floor][0], wall);
    const items = d.items.filter(function (id) { return DECO[id]; });
    // Si dos objetos comparten sitio, gana el último que se puso
    const used = {};
    for (let i = items.length - 1; i >= 0; i--) {
      const sl = Rooms.SLOT[items[i]] === 'a' || Rooms.SLOT[items[i]] === 'b' ? null : Rooms.SLOT[items[i]];
      if (sl && used[sl]) items.splice(i, 1); else if (sl) used[sl] = true;
    }
    const mir = Array.isArray(d.mir) ? d.mir : unit && unit.who === 'peer' ? [] : Rooms.mirLocal();
    const ctx = { mir: mir, house: (cfg && cfg.house) || 'leon', entering: !!(unit && (unit.mode === 'step' || unit.mode === 'stand') && unit.noProps) };
    // Lo de la pared, cada cosa donde la hayas colocado
    const pos = d.pos || {};
    ORDER.forEach(function (id) {
      if (items.indexOf(id) < 0) return;
      if (Rooms.MOVABLE.indexOf(id) < 0) { r += DECO[id](part, ctx); return; }
      const p = pos[id] || [0, 0];
      r += '<g class="deco-w" data-deco="' + id + '"' + (p[0] || p[1] ? ' transform="translate(' + p[0] + ',' + p[1] + ')"' : '') + '>' + DECO[id](part, ctx) + '</g>';
    });
    // Lo que va en el suelo, detrás del puesto
    FLOOR_BACK.forEach(function (id) { if (items.indexOf(id) >= 0 && !(id === 'escoba' && unit && unit.mode === 'fly')) r += DECO[id](part, ctx); });
    // Mesa auxiliar con lo que tengas encima (hasta 3 cosas)
    r += deskExt(items.indexOf('escritorio') >= 0);
    items.filter(function (id) { return Rooms.DESK.indexOf(id) >= 0; }).slice(-3).forEach(function (id, i) {
      r += DECO[id](part, { house: ctx.house, dx: DESK_X[i] });
    });
    // Un plato de comida por cada mascota, junto a la pared de la derecha
    const nPets = global.Scene && Scene.petsOf ? Scene.petsOf(cfg).length : 0;
    for (let i = 0; i < nPets; i++) {
      const bx = 110 - i * 8, cols = ['#e05a72', '#3f72e8', '#2e9a5a', '#e0a526'];
      r += '<ellipse cx="' + (bx + 3) + '" cy="98.4" rx="4" ry=".8" fill="#000" opacity=".15"/>' + px(bx, 95, 7, 3, cols[i % 4]) + px(bx + 1, 98, 5, 1, shade(cols[i % 4], -0.3)) + px(bx + 1, 94, 5, 1, '#a0673a') + px(bx + 2, 93, 1, 1, '#c4893f') + px(bx + 4, 93, 1, 1, '#8a5a34');
    }
    FLOOR_FRONT.forEach(function (id) { if (items.indexOf(id) >= 0) r += DECO[id](part, ctx); });
    // Sombra del puesto en el suelo
    r += '<ellipse cx="54" cy="98" rx="46" ry="3" fill="#000" opacity=".12"/>';
    r += Scene.unit(cfg, Object.assign({ part: part }, unit, { nest: { x: 10, y: 14, w: 100 }, room: !(unit && unit.still), items: items, pos: d.pos }));
    if (items.indexOf('snitch') >= 0 && !(unit && unit.event && unit.event.kind === 'snitch')) r += DECO.snitch(part);
    // De noche, el cuarto se oscurece un poco (salvo la luz de las lámparas)
    // (más oscuro si la luz aún está apagada: alguien está entrando)
    const off = unit && unit.lamp === false;
    if (part === 'night') r += px(0, 0, RW, RH, '#0b1030', ' pointer-events="none" opacity="' + (off ? '.5' : '.22') + '"');
    if (part === 'evening') r += px(0, 0, RW, RH, '#3b2c6e', ' pointer-events="none" opacity="' + (off ? '.35' : '.1') + '"');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + RW + ' ' + RH + '" width="' + (size || 360) + '" height="' + Math.round((size || 360) * RH / RW) +
      '" shape-rendering="crispEdges" class="room-art room-art--' + part + '" aria-hidden="true">' + r + '</svg>';
  };

  /** Un objeto suelto, sobre un trozo de pared (para la tienda). */
  Rooms.itemSvg = function (id, size) {
    const b = BOX[id];
    if (!b || !DECO[id]) return '';
    const wall = Rooms.WALLS[Rooms.config().wall][0];
    const desk = Rooms.DESK.indexOf(id) >= 0;
    const bg = wallArt(wall) + (b[1] + b[3] > 70 ? floorArt('madera', wall) : '') + (id === 'rosas' ? px(3, 41, 38, 3, '#e8e0d0') + px(3, 43, 38, 1, '#bfb5a2') : '') + (desk ? deskExt() : '');
    const av = Avatar.config();
    let art = DECO[id]('midday', { house: (av && av.house) || 'leon', dx: 82, mir: [4, 12, 30, 60, 2, 8, 20, 1, 3, 15, 6, 9, 25, 2, 40] });
    if (Rooms.SLOT[id] === 'v') { curView = id; art = windowArt(Rooms.CURTAINS[0][0], 'afternoon'); curView = ''; }
    if (id === 'escritorio') art = deskExt(true);
    if (id === 'banquero') art = deskExt() + px(80, 78, 10, 2, '#c9a227') + px(81, 77, 8, 1, '#e0b43a') + px(84, 72, 2, 5, '#c9a227') + px(79, 69, 13, 3, '#1f7a4a') + px(80, 68, 11, 1, '#2e9a5a') + px(80, 69, 11, 1, '#5ac08a') + px(79, 71, 13, 1, '#145a34');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + b.join(' ') + '" width="' + size + '" height="' + Math.round(size * b[3] / b[2]) +
      '" shape-rendering="crispEdges" aria-hidden="true">' + bg + art + '</svg>';
  };

  /* ── En el temporizador ─────────────────────────────────── */
  /**
   * Pinta los cuartos. list: [{ cfg, deco, mode, mood, name, away, fx, bubble }].
   * El primero va a la izquierda; el segundo, a la derecha y en espejo.
   */
  Rooms.render = function (box, list) {
    // La aparición con zoom, solo la primera vez (no en cada fotograma)
    const had = {};
    box.querySelectorAll('.room').forEach(function (r) { had[r.dataset.i] = true; });
    U.clear(box);
    list.forEach(function (it, i) {
      const el = U.el('div', { class: 'room room--' + (i ? 'right' : 'left') + (had[i] ? '' : ' room--in') + (it.away ? ' is-away' : '') + (it.fx ? ' is-peerhit' : ''), title: 'Toca para volver a la vista pequeña' });
      el.dataset.i = i;
      const frame = U.el('div', { class: 'room__frame' });
      const art = U.el('div', { class: 'room__art' + (i ? ' is-mirror' : '') });
      art.innerHTML = Rooms.svg(it.mode === 'empty' ? null : it.cfg, it.deco, { mode: it.mode, mood: it.mood, x: it.x, y: it.y, k: it.k, flyStart: it.flyStart, armPose: it.armPose, lamp: it.lamp, noProps: it.noProps, placing: it.placing, mess: it.mess, event: it.event, weather: it.weather, brk: it.brk, who: i ? 'peer' : 'me' }, 400);
      frame.appendChild(art);
      el.appendChild(frame);
      if (it.fx) el.appendChild(U.el('span', { class: 'room__tag room__tag--hit', text: it.fx.badge }));
      else if (it.bubble) el.appendChild(U.el('span', { class: 'room__tag', text: it.bubble }));
      el.appendChild(U.el('span', { class: 'room__name', text: it.away ? it.name + ' · fuera' : it.name }));
      box.appendChild(el);
    });
  };

  /* ── Editor del cuarto ──────────────────────────────────── */
  Rooms.editor = function () {
    const wrap = U.el('div', { class: 'room-editor' });
    const preview = U.el('div', { class: 'room-editor__preview' });
    const rows = U.el('div', { class: 'avatar-editor__rows' });
    wrap.appendChild(U.el('h4', { class: 'room-editor__title', text: 'Tu cuarto' }));
    wrap.appendChild(U.el('p', { class: 'room-editor__hint', text: 'Toca la escena del temporizador para ver los cuartos en grande, a cada lado del reloj. Parte de la decoración se desbloquea subiendo de nivel.' }));
    const tools = U.el('div', { class: 'room-editor__tools' });
    const left = U.el('div', { class: 'room-editor__left' }, [preview, tools]);
    const body = U.el('div', { class: 'room-editor__body' }, [left, rows]);
    wrap.appendChild(body);
    const cfg = Rooms.config();

    // Arrastrar lo de la pared (con ratón o con el dedo)
    let drag = null;
    preview.addEventListener('pointerdown', function (e) {
      if (!preview.classList.contains('is-moving')) return;
      const g = e.target.closest && e.target.closest('[data-deco]');
      const svg = preview.querySelector('svg');
      if (!g || !svg) return;
      e.preventDefault();
      const id = g.getAttribute('data-deco');
      const bb = g.getBBox();
      const rect = svg.getBoundingClientRect();
      drag = { id: id, g: g, x0: e.clientX, y0: e.clientY, k: 120 / rect.width, base: (cfg.pos && cfg.pos[id]) || [0, 0], bb: bb, cur: null };
      try { preview.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      g.classList.add('is-dragging');
    });
    preview.addEventListener('pointermove', function (e) {
      if (!drag) return;
      const b = drag.bb;
      const lim = function (v, lo, hi) { return hi < lo ? 0 : Math.max(lo, Math.min(hi, v)); };
      // Que no se salga de la pared (de 0 a 120 de ancho y hasta el rodapié)
      const nx = lim(Math.round(drag.base[0] + (e.clientX - drag.x0) * drag.k), -b.x, 120 - b.x - b.width);
      const ny = lim(Math.round(drag.base[1] + (e.clientY - drag.y0) * drag.k), -b.y, 69 - b.y - b.height);
      drag.cur = [nx, ny];
      drag.g.setAttribute('transform', 'translate(' + nx + ',' + ny + ')');
    });
    const endDrag = function () {
      if (!drag) return;
      const d = drag; drag = null;
      if (!d.cur) { d.g.classList.remove('is-dragging'); return; }
      cfg.pos = Object.assign({}, cfg.pos);
      cfg.pos[d.id] = d.cur;
      save();
    };
    preview.addEventListener('pointerup', endDrag);
    preview.addEventListener('pointercancel', endDrag);
    preview.addEventListener('dblclick', function (e) {
      if (!preview.classList.contains('is-moving')) return;
      const g = e.target.closest && e.target.closest('[data-deco]');
      if (!g) return;
      cfg.pos = Object.assign({}, cfg.pos);
      delete cfg.pos[g.getAttribute('data-deco')];
      save();
    });

    function save() {
      Store.setSetting('room', JSON.parse(JSON.stringify(cfg)));
      paint();
      if (global.Scene) Scene.invalidate();
      if (global.Room && Room.joined()) Room.pushNow();
    }
    function row(label, content) {
      return U.el('div', { class: 'avatar-editor__row' }, [U.el('span', { class: 'avatar-editor__label', text: label }), content]);
    }
    function swatches(list, key) {
      const sw = U.el('div', { class: 'swatches' });
      list.forEach(function (c, i) {
        sw.appendChild(U.el('button', {
          class: 'swatch' + (cfg[key] === i ? ' is-active' : ''), type: 'button', style: { background: c[0] }, title: c[1], 'aria-label': c[1],
          onclick: function () { cfg[key] = i; save(); }
        }));
      });
      return sw;
    }
    let moving = false;
    function paint() {
      const av = Avatar.config();
      preview.innerHTML = Rooms.svg(av, cfg, { mode: 'desk', mood: 'happy' }, moving ? 480 : 300);
      preview.classList.toggle('is-moving', moving);
      body.classList.toggle('is-moving', moving);
      U.clear(tools);
      tools.appendChild(U.el('button', { class: 'btn btn--sm ' + (moving ? 'btn--primary' : 'btn--ghost'), type: 'button', text: moving ? '✓ Listo' : '✋ Colocar lo de la pared',
        onclick: function () { moving = !moving; paint(); } }));
      if (moving) {
        tools.appendChild(U.el('small', { class: 'hint', text: 'Arrastra los cuadros, la estantería, el reloj, los pósteres… Doble toque en uno para devolverlo a su sitio.' }));
        if (Object.keys(cfg.pos || {}).length) tools.appendChild(U.el('button', { class: 'btn btn--sm btn--ghost', type: 'button', text: 'Volver todo a su sitio', onclick: function () { cfg.pos = {}; save(); } }));
      }
      U.clear(rows);
      const ownSkins = Rooms.SKINS.filter(function (k) { return !k[2] || Avatar.unlocked(k[2]); });
      if (ownSkins.length > 1) {
        const sk = U.el('div', { class: 'chips' });
        ownSkins.forEach(function (k) {
          sk.appendChild(U.el('button', { class: 'chip' + ((cfg.skin || '') === k[0] ? ' is-active' : ''), type: 'button', text: k[1], onclick: function () { cfg.skin = k[0]; save(); } }));
        });
        rows.appendChild(row('Cuarto', sk));
      }
      rows.appendChild(row('Pared', swatches(Rooms.WALLS, 'wall')));
      const fl = U.el('div', { class: 'chips' });
      Rooms.FLOORS.forEach(function (f, i) {
        fl.appendChild(U.el('button', { class: 'chip' + (cfg.floor === i ? ' is-active' : ''), type: 'button', text: f[1], onclick: function () { cfg.floor = i; save(); } }));
      });
      rows.appendChild(row('Suelo', fl));
      rows.appendChild(row('Cortinas', swatches(Rooms.CURTAINS, 'curtain')));
      // Decoración, agrupada por dónde va
      const zoneOf = function (id) {
        if (Rooms.DESK.indexOf(id) >= 0) return 'mesa';
        if (Rooms.SLOT[id] === 'w' || Rooms.SLOT[id] === 'v' || id === 'rosas' || id === 'nieve') return 'ventana';
        if (Rooms.SLOT[id] === 'p' || FLOOR_BACK.indexOf(id) >= 0 || FLOOR_FRONT.indexOf(id) >= 0 || Rooms.SLOT[id] === 'r') return 'suelo';
        return 'pared';
      };
      const zones = { pared: U.el('div', { class: 'chips' }), ventana: U.el('div', { class: 'chips' }), mesa: U.el('div', { class: 'chips' }), suelo: U.el('div', { class: 'chips' }) };
      Rooms.ITEMS.forEach(function (o) {
        if (/^shop:/.test(o[2] || '') && !Avatar.unlocked(o[2])) return;   // de la tienda: solo si es tuyo
        const on = cfg.items.indexOf(o[0]) >= 0;
        const lock = o[2] && !Avatar.unlocked(o[2]) ? o[2] : null;
        zones[zoneOf(o[0])].appendChild(U.el('button', {
          class: 'chip' + (on ? ' is-active' : '') + (lock ? ' is-locked' : ''), type: 'button',
          text: (lock ? '🔒 ' : '') + o[1], title: lock ? 'Se desbloquea con ' + Progress.unlockLabel(lock) : o[1],
          'aria-pressed': on ? 'true' : 'false',
          onclick: function () {
            if (lock) { UI.toast('🔒 ' + o[1].replace(/^\S+ /, '') + ': se desbloquea con ' + Progress.unlockLabel(lock)); return; }
            if (on) cfg.items = cfg.items.filter(function (x) { return x !== o[0]; });
            else cfg.items = Rooms.place(cfg.items, o[0]);
            save();
          }
        }));
      });
      [['pared', 'En la pared'], ['ventana', 'En la ventana'], ['mesa', 'Mesa auxiliar (hasta 3)'], ['suelo', 'En el suelo']].forEach(function (z) {
        if (zones[z[0]].childNodes.length) rows.appendChild(row(z[1], zones[z[0]]));
      });
      if (global.Shop) {
        rows.appendChild(row('Tienda', U.el('button', { class: 'chip chip--shop', type: 'button', text: '🛍️ Más objetos en la tienda · ' + Shop.points().toLocaleString('es-ES') + ' 🪙',
          onclick: function () { Shop.open({ onChange: function () { Object.assign(cfg, Rooms.config()); paint(); } }); } })));
      }
    }
    paint();
    return wrap;
  };

  global.Rooms = Rooms;
})(window);
