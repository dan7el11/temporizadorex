/*
 * Tienda: monedas 🪙 que salen de la experiencia ganada desde que se abrió la
 * tienda (la experiencia de antes no cuenta). 2 XP nuevas = 1 moneda.
 *
 * Objetos temáticos para el avatar, el cuarto y la mascota, en cuatro
 * colecciones. Lo comprado se guarda en los ajustes (viaja con la sincronización).
 *
 * Ajuste «shop»: { e2 (ganadas), x2 (experiencia ya pagada), spent, lost (por quedarte sin vidas), ko: { day, n }, owned: [ids], since }
 * Se paga la experiencia que supera la más alta ya pagada (x2). Si la XP baja
 * (una distracción apuntada, una sesión borrada) no se quitan monedas, y al
 * volver a subir tampoco se pagan otra vez.
 */
(function (global) {
  'use strict';

  const Shop = {};
  Shop.RATE = 0.5;   // monedas por punto de experiencia

  Shop.THEMES = [
    ['oyp', 'Orgullo y Prejuicio', '🌹'],
    ['hp', 'Mundo mágico', '🪄'],
    ['op', 'One Piece', '🏴‍☠️'],
    ['river', 'River Plate', '⚽'],
    ['haikyuu', 'Haikyuu', '🏐'],
    ['lotr', 'El Señor de los Anillos', '💍'],
    ['friends', 'Friends', '☕'],
    ['twinpeaks', 'Twin Peaks', '🌲'],
    ['stranger', 'Stranger Things', '💡'],
    ['office', 'The Office', '📎'],
    ['seinfeld', 'Seinfeld', '🥨'],
    ['nottinghill', 'Notting Hill', '📘'],
    ['amelie', 'Amélie', '🎠'],
    ['tedlasso', 'Ted Lasso', '🍪'],
    ['navidad', 'Navidad', '🎄'],
    ['mejoras', 'Mejoras del cuarto', '🛋️'],
    ['medicas', 'Series de médicos', '🩺'],
    ['cuartos', 'Cuartos famosos', '🏠'],
    ['peinados', 'Peinados famosos', '💇'],
    ['deco', 'Decoración', '🪴'],
    ['mascotas', 'Mascotas', '🐾']
  ];

  /*
   * kind: avatar (key/val en el avatar), room (objeto del cuarto), pet (chompa).
   * outfit: clave de la ropa en Avatar.OUTFITS.
   */
  Shop.ITEMS = [
    // Orgullo y Prejuicio
    { id: 'shop:out-regencia', theme: 'oyp', kind: 'avatar', outfit: 'regencia', name: 'Vestido de la Regencia', icon: '👗', price: 450, desc: 'Talle alto, cinta azul y encaje: listo para el baile de Netherfield.' },
    { id: 'shop:hat-bonete', theme: 'oyp', kind: 'avatar', key: 'hat', val: 'bonete', off: '', name: 'Bonete con lazo', icon: '👒', price: 300, desc: 'Para pasear hasta Meryton aunque llueva.' },
    { id: 'shop:mk-colorete', theme: 'oyp', kind: 'avatar', key: 'makeup', val: 'colorete', off: '', name: 'Colorete', icon: '🍑', price: 120, desc: 'Mejillas sonrosadas, como después de un paseo por el campo.' },
    { id: 'shop:room-pemberley', theme: 'oyp', kind: 'room', room: 'pemberley', name: 'Cuadro de Pemberley', icon: '🖼️', price: 350, desc: 'La casa grande junto al lago. Ocupa el sitio del póster.' },
    { id: 'shop:room-rosas', theme: 'oyp', kind: 'room', room: 'rosas', name: 'Rosas en la ventana', icon: '🌹', price: 200, desc: 'Un jarrón de rosas inglesas en el alféizar.' },
    { id: 'shop:room-cartas', theme: 'oyp', kind: 'room', room: 'cartas', name: 'Cartas, pluma y tintero', icon: '✒️', price: 250, desc: 'Cartas lacradas en tu mesa, por si alguien se declara por escrito.' },
    { id: 'shop:room-darcy', theme: 'oyp', kind: 'room', room: 'darcy', name: 'Foto de Mr Darcy', icon: '🖼️', price: 300, desc: 'Para la mesa: el paseo al amanecer entre la niebla, en pequeño. «Me has embrujado en cuerpo y alma».' },
    { id: 'shop:room-amanecer', theme: 'oyp', kind: 'room', room: 'amanecer', name: 'Cuadro: paseo al amanecer', icon: '🌅', price: 400, desc: 'El prado con niebla al amanecer y él caminando hacia ti con el abrigo largo y la camisa abierta. Ocupa el sitio del póster.' },
    { id: 'shop:room-te', theme: 'oyp', kind: 'room', room: 'te', name: 'Juego de té', icon: '🫖', price: 250, desc: 'Tetera de porcelana y una taza humeante en tu mesa.' },
    { id: 'shop:out-levita', theme: 'oyp', kind: 'avatar', outfit: 'levita', name: 'Levita de caballero', icon: '🤵', price: 500, desc: 'Levita azul noche, chaleco marfil y corbatín blanco.' },
    { id: 'shop:hat-copa', theme: 'oyp', kind: 'avatar', key: 'hat', val: 'copa', off: '', name: 'Sombrero de copa', icon: '🎩', price: 300, desc: 'Para presentarse en Pemberley como es debido.' },
    // Mundo mágico
    { id: 'shop:out-tunica', theme: 'hp', kind: 'avatar', outfit: 'tunica', name: 'Túnica de mago', icon: '🧥', price: 500, desc: 'Túnica negra con camisa blanca y corbata a rayas con los colores de tu casa.' },
    { id: 'shop:hat-mago', theme: 'hp', kind: 'avatar', key: 'hat', val: 'mago', off: '', name: 'Sombrero de mago', icon: '🧙', price: 350, desc: 'Puntiagudo, remendado y con la punta doblada.' },
    { id: 'shop:glasses-redondas', theme: 'hp', kind: 'avatar', key: 'roundGlasses', val: true, off: false, name: 'Gafas redondas', icon: '👓', price: 250, desc: 'Montura redonda y fina.' },
    { id: 'shop:scarf-casas', theme: 'hp', kind: 'avatar', key: 'scarf', val: 'casa', off: '', name: 'Bufandas de las cuatro casas', icon: '🧣', price: 300, desc: 'Con los colores de tu casa: escarlata y oro, verde y plata, azul y bronce o amarillo y negro. La casa se elige aquí arriba o en tu avatar.' },
    { id: 'shop:mark-rayo', theme: 'hp', kind: 'avatar', key: 'mark', val: 'rayo', off: '', name: 'Cicatriz del rayo', icon: '⚡', price: 200, desc: 'En la frente, asomando bajo el flequillo. Se ve de frente y de perfil.' },
    { id: 'shop:room-escoba', theme: 'hp', kind: 'room', room: 'escoba', name: 'Escoba voladora', icon: '🧹', price: 300, desc: 'Apoyada junto al escritorio. Con ella en el cuarto, llegas a estudiar volando por la ventana.' },
    { id: 'shop:room-estandarte', theme: 'hp', kind: 'room', room: 'estandarte', name: 'Estandarte de casa', icon: '🚩', price: 300, desc: 'Con los colores y el animal de tu casa. Ocupa el sitio del diploma.' },
    { id: 'shop:room-varita', theme: 'hp', kind: 'room', room: 'varita', name: 'Varita y libro de hechizos', icon: '🪄', price: 300, desc: 'En tu mesa, soltando chispas.' },
    { id: 'shop:room-snitch', theme: 'hp', kind: 'room', room: 'snitch', name: 'Pelotita dorada con alas', icon: '✨', price: 450, desc: 'Revolotea por tu cuarto y, cada pocos minutos, pasa por delante: tu avatar se levanta a atraparla (a veces lo consigue).' },
    { id: 'shop:pet-casa', theme: 'hp', kind: 'pet', val: 'casa', name: 'Chompa de casa para tu mascota', icon: '🐾', price: 200, desc: 'A rayas con los colores de tu casa.' },
    // One Piece
    { id: 'shop:out-chaleco', theme: 'op', kind: 'avatar', outfit: 'chaleco', name: 'Chaleco rojo pirata', icon: '🦺', price: 450, desc: 'Chaleco rojo abierto y pantalón corto azul.' },
    { id: 'shop:hat-paja', theme: 'op', kind: 'avatar', key: 'hat', val: 'paja', off: '', name: 'Sombrero de paja', icon: '👒', price: 400, desc: 'Con su cinta roja. Es tu tesoro: no lo pierdas.' },
    { id: 'shop:mark-ojo', theme: 'op', kind: 'avatar', key: 'mark', val: 'ojo', off: '', name: 'Cicatriz bajo el ojo', icon: '🩹', price: 200, desc: 'Con sus puntos, bajo el ojo izquierdo: recuerdo de una promesa.' },
    { id: 'shop:room-bandera', theme: 'op', kind: 'room', room: 'bandera', name: 'Bandera pirata', icon: '🏴‍☠️', price: 300, desc: 'Calavera con sombrero de paja. Ocupa el sitio del póster.' },
    { id: 'shop:room-cofre', theme: 'op', kind: 'room', room: 'cofre', name: 'Cofre del tesoro', icon: '💰', price: 400, desc: 'Entreabierto y lleno de monedas que brillan.' },
    { id: 'shop:room-mapa', theme: 'op', kind: 'room', room: 'mapa', name: 'Mapa del tesoro', icon: '🗺️', price: 300, desc: 'Con la ruta marcada y la X. Ocupa el sitio del diploma.' },
    { id: 'shop:room-carne', theme: 'op', kind: 'room', room: 'carne', name: 'Carne con hueso', icon: '🍖', price: 200, desc: 'En tu mesa. Cada pocos minutos, el brazo se estira como si fuera de goma y vuelve con un bocado.' },
    { id: 'shop:room-figuras', theme: 'op', kind: 'room', room: 'figuras', name: 'Figuritas de la tripulación', icon: '🧸', price: 350, desc: 'Capitán con sombrero de paja, espadachín de pelo verde y navegante pelirroja, en su peana. Para tu mesa.' },
    { id: 'shop:room-timon', theme: 'op', kind: 'room', room: 'timon', name: 'Timón de barco', icon: '☸️', price: 300, desc: 'Rumbo a la plaza MIR.' },
    // River Plate
    { id: 'shop:out-banda', theme: 'river', kind: 'avatar', outfit: 'banda', name: 'Camiseta de la banda roja', icon: '👕', price: 450, desc: 'Blanca, con la banda roja cruzada y pantalón negro.' },
    { id: 'shop:scarf-river', theme: 'river', kind: 'avatar', key: 'scarf', val: 'river', off: '', name: 'Bufanda roja y blanca', icon: '🧣', price: 250, desc: 'Para alentar desde el escritorio.' },
    { id: 'shop:room-banderin', theme: 'river', kind: 'room', room: 'banderin', name: 'Banderín', icon: '🚩', price: 200, desc: 'Blanco con la banda roja, colgado en la pared.' },
    { id: 'shop:room-pelota', theme: 'river', kind: 'room', room: 'pelota', name: 'Pelota de fútbol', icon: '⚽', price: 200, desc: 'En el suelo, junto a la planta.' },
    { id: 'shop:room-estadio', theme: 'river', kind: 'room', room: 'estadio', name: 'Póster del Monumental', icon: '🏟️', price: 350, desc: 'El estadio lleno de noche, con las gradas rojas y blancas y los papelitos. Ocupa el sitio del póster.' },
    { id: 'shop:room-camiseta', theme: 'river', kind: 'room', room: 'camiseta', name: 'Camiseta enmarcada', icon: '👕', price: 350, desc: 'La de la banda roja, en un marco. Ocupa el sitio del diploma.' },
    { id: 'shop:room-trofeo', theme: 'river', kind: 'room', room: 'trofeo', name: 'Trofeo', icon: '🏆', price: 300, desc: 'Una copa dorada con cinta roja y blanca para tu mesa.' },
    { id: 'shop:pet-banda', theme: 'river', kind: 'pet', val: 'banda', name: 'Camiseta de la banda para tu mascota', icon: '🐾', price: 250, desc: 'Blanca con la banda roja.' },
    // Haikyuu
    { id: 'shop:out-equipo', theme: 'haikyuu', kind: 'avatar', outfit: 'equipo', name: 'Camiseta de vóley negra y naranja', icon: '🏐', price: 450, desc: 'Negra con los hombros naranjas y el 10 en el pecho, como el pequeño gigante.' },
    { id: 'shop:hat-cinta', theme: 'haikyuu', kind: 'avatar', key: 'hat', val: 'cinta', off: '', name: 'Cinta de deporte', icon: '🏐', price: 200, desc: 'Negra con una raya naranja, para que el sudor no te nuble la vista en el último set.' },
    { id: 'shop:room-voley', theme: 'haikyuu', kind: 'room', room: 'voley', name: 'Balón de vóley', icon: '🏐', price: 200, desc: 'Amarillo y azul, en el suelo junto a la mesa.' },
    { id: 'shop:room-vuela', theme: 'haikyuu', kind: 'room', room: 'vuela', name: 'Estandarte «¡Vuela!»', icon: '🐦‍⬛', price: 350, desc: 'Negro con el borde naranja, un cuervo y el lema del equipo. Ocupa el sitio del póster.' },
    { id: 'shop:room-camiseta10', theme: 'haikyuu', kind: 'room', room: 'camiseta10', name: 'Camiseta del 10 enmarcada', icon: '🖼️', price: 300, desc: 'La negra del 10, en un marco. Ocupa el sitio del diploma.' },
    // El Señor de los Anillos
    { id: 'shop:out-capa', theme: 'lotr', kind: 'avatar', outfit: 'capa', name: 'Capa élfica', icon: '🍃', price: 500, desc: 'Verde bosque, con túnica clara y el broche de hoja en el cuello.' },
    { id: 'shop:hat-diadema', theme: 'lotr', kind: 'avatar', key: 'hat', val: 'diadema', off: '', name: 'Diadema élfica', icon: '💎', price: 350, desc: 'Un aro fino de plata con una gema azul en la frente.' },
    { id: 'shop:room-anillo', theme: 'lotr', kind: 'room', room: 'anillo', name: 'El anillo único', icon: '💍', price: 400, desc: 'En su cojín de terciopelo, sobre la mesa auxiliar. A veces brilla solo…' },
    { id: 'shop:room-mapatm', theme: 'lotr', kind: 'room', room: 'mapatm', name: 'Mapa de la Tierra Media', icon: '🗺️', price: 350, desc: 'Montañas, el río, el bosque y el volcán al este. Ocupa el sitio del póster.' },
    { id: 'shop:room-espada', theme: 'lotr', kind: 'room', room: 'espada', name: 'Espada élfica que brilla', icon: '🗡️', price: 350, desc: 'Colgada en la pared; su hoja brilla en azul de vez en cuando. Ocupa el sitio del diploma.' },
    { id: 'shop:room-frasco', theme: 'lotr', kind: 'room', room: 'frasco', name: 'Frasco con la luz de una estrella', icon: '✨', price: 300, desc: 'Una luz para los lugares oscuros, cuando todas las demás se apagan. Palpita en tu mesa auxiliar.' },
    { id: 'shop:room-baston', theme: 'lotr', kind: 'room', room: 'baston', name: 'Bastón del mago', icon: '🪄', price: 300, desc: 'Madera retorcida con una piedra que brilla, apoyado junto a la mesa.' },
    { id: 'shop:room-puertaelfica', theme: 'lotr', kind: 'room', room: 'puertaelfica', name: 'Puerta de Moria', icon: '🚪', price: 500, desc: 'La puerta de tu cuarto pasa a ser la de las minas: piedra gris con los árboles, el arco, la corona de siete estrellas y la estrella en el centro, en mithril que se enciende de noche. Al llegar a estudiar entras por ella. Va en la pared, en el sitio del diploma.' },
    // Cuartos famosos (cambian todo el fondo del cuarto)
    { id: 'shop:skin-arnold', theme: 'cuartos', kind: 'skin', skin: 'arnold', name: 'Cuarto con tragaluz', icon: '🌆', price: 900, desc: 'El de Hey Arnold!: el tejado inclinado todo de cristal (con el cielo y el clima de verdad), paredes azul violeta, el sofá cama azul con la manta a cuadros, el equipo de música y el mando en la pared.' },
    // Friends
    { id: 'shop:skin-monica', theme: 'friends', kind: 'skin', skin: 'monica', name: 'Apartamento de Mónica', icon: '🟣', price: 950, desc: 'Paredes moradas, la puerta morada con el marco dorado de la mirilla, la cocina blanca y la ventana del balcón.' },
    { id: 'shop:skin-centralperk', theme: 'friends', kind: 'skin', skin: 'centralperk', name: 'La cafetería del sofá naranja', icon: '🛋️', price: 950, desc: 'Ladrillo visto, el letrero con la taza, lámparas colgantes y el sofá naranja de terciopelo.' },
    { id: 'shop:room-mirilla', theme: 'friends', kind: 'room', room: 'mirilla', name: 'Marco amarillo de la mirilla', icon: '🟡', price: 300, desc: 'Un trozo de puerta morada con el marco dorado ovalado. Ocupa el sitio del diploma.' },
    { id: 'shop:room-tazaperk', theme: 'friends', kind: 'room', room: 'tazaperk', name: 'Taza gigante de la cafetería', icon: '☕', price: 200, desc: 'Blanca con la franja verde, humeando en tu mesa auxiliar.' },
    { id: 'shop:room-hugsy', theme: 'friends', kind: 'room', room: 'hugsy', name: 'Pingüino de peluche', icon: '🐧', price: 250, desc: 'El compañero de cama que nadie te puede quitar. Para la mesa auxiliar.' },
    { id: 'shop:room-futbolin', theme: 'friends', kind: 'room', room: 'futbolin', name: 'Futbolín', icon: '⚽', price: 350, desc: 'El de los chicos, con el campo verde y los jugadores rojos y azules. En el suelo, delante de la mesa.' },
    { id: 'shop:room-patopollito', theme: 'friends', kind: 'room', room: 'patopollito', name: 'El pollito y el pato', icon: '🐥', price: 400, desc: 'Los compañeros de piso más famosos: pasean por el suelo del cuarto.' },
    { id: 'shop:out-delantal', theme: 'friends', kind: 'avatar', outfit: 'delantal', name: 'Delantal de la cafetería', icon: '☕', price: 350, desc: 'Camisa blanca y delantal verde con su bolsillo: para servir cafés entre bloque y bloque.' },
    // Twin Peaks
    { id: 'shop:skin-redroom', theme: 'twinpeaks', kind: 'skin', skin: 'redroom', name: 'La habitación roja', icon: '🟥', price: 1000, desc: 'Cortinas rojas por todas partes, el suelo de zigzag blanco y negro, la estatua de mármol, los sillones negros y la lámpara de pie. Aquí no hay ventana, ni día ni noche.' },
    { id: 'shop:out-agente', theme: 'twinpeaks', kind: 'avatar', outfit: 'agente', name: 'Traje de agente especial', icon: '🕴️', price: 450, desc: 'Traje oscuro, camisa blanca y corbata negra estrecha, impecable para investigar.' },
    { id: 'shop:eye-jacoby', theme: 'twinpeaks', kind: 'avatar', key: 'eyewear', val: 'jacoby', off: '', name: 'Gafas de un cristal rojo y otro azul', icon: '👓', price: 250, desc: 'Las del psiquiatra del pueblo: un cristal de cada color.' },
    { id: 'shop:eye-parche', theme: 'twinpeaks', kind: 'avatar', key: 'eyewear', val: 'parche', off: '', name: 'Parche en el ojo', icon: '🏴', price: 200, desc: 'Negro, con su cinta cruzando la frente.' },
    { id: 'shop:mk-rojo', theme: 'twinpeaks', kind: 'avatar', key: 'makeup', val: 'rojo', off: '', name: 'Labial rojo clásico', icon: '💋', price: 150, desc: 'Rojo intenso, de chica misteriosa del instituto del pueblo.' },
    { id: 'shop:room-twinpeaks', theme: 'twinpeaks', kind: 'room', room: 'twinpeaks', name: 'Cartel de bienvenida al pueblo', icon: '🌲', price: 350, desc: 'De madera, con las montañas, los pinos y el nombre del pueblo. En la pared.' },
    { id: 'shop:room-zigzag', theme: 'twinpeaks', kind: 'room', room: 'zigzag', name: 'Alfombra de zigzag', icon: '⚫', price: 300, desc: 'Blanca y negra, como el suelo de la habitación roja. Sustituye a la alfombra.' },
    { id: 'shop:room-cafetarta', theme: 'twinpeaks', kind: 'room', room: 'cafetarta', name: 'Café y tarta de cerezas', icon: '🍒', price: 250, desc: 'Un café condenadamente bueno, bien caliente, y un trozo de tarta de cerezas. Para la mesa auxiliar.' },
    { id: 'shop:room-grabadora', theme: 'twinpeaks', kind: 'room', room: 'grabadora', name: 'Grabadora de bolsillo', icon: '📼', price: 200, desc: 'Para dictarle a Diane cómo va el estudio. Para la mesa auxiliar.' },
    { id: 'shop:room-leno', theme: 'twinpeaks', kind: 'room', room: 'leno', name: 'El leño', icon: '🪵', price: 250, desc: 'Un leño que sabe cosas. Para la mesa auxiliar.' },
    // Stranger Things
    { id: 'shop:skin-byers', theme: 'stranger', kind: 'skin', skin: 'byers', name: 'El salón del abecedario', icon: '🎄', price: 1000, desc: 'Friso de madera, papel pintado y el abecedario pintado en la pared con una bombilla de colores sobre cada letra, que se encienden y se apagan. Con el sofá de flores.' },
    { id: 'shop:out-hellfire', theme: 'stranger', kind: 'avatar', outfit: 'hellfire', name: 'Camiseta del club de rol', icon: '🎲', price: 400, desc: 'Negra, con las mangas rojas y el escudo rojo y blanco del club.' },
    { id: 'shop:hat-gorra', theme: 'stranger', kind: 'avatar', key: 'hat', val: 'gorra', off: '', name: 'Gorra de camionero', icon: '🧢', price: 300, desc: 'Rejilla azul, frente blanco con su parche y visera: para ir en bici a investigar.' },
    { id: 'shop:mk-ahumado', theme: 'stranger', kind: 'avatar', key: 'makeup', val: 'ahumado', off: '', name: 'Ojos ahumados', icon: '🖤', price: 180, desc: 'Sombra oscura de los ochenta alrededor de los ojos.' },
    { id: 'shop:room-lucesabc', theme: 'stranger', kind: 'room', room: 'lucesabc', name: 'Abecedario con luces', icon: '💡', price: 400, desc: 'Un trozo de pared con las letras pintadas y sus bombillas que parpadean. En la pared.' },
    { id: 'shop:room-gofres', theme: 'stranger', kind: 'room', room: 'gofres', name: 'Plato de gofres', icon: '🧇', price: 200, desc: 'Gofres congelados, recién tostados. Para la mesa auxiliar.' },
    { id: 'shop:room-walkie', theme: 'stranger', kind: 'room', room: 'walkie', name: 'Walkie-talkie', icon: '📻', price: 200, desc: 'Para hablar con la pandilla. Cambio. Para la mesa auxiliar.' },
    // The Office
    { id: 'shop:skin-dunder', theme: 'office', kind: 'skin', skin: 'dunder', name: 'La oficina de la papelera', icon: '🏢', price: 900, desc: 'Paredes beis, techo de placas con fluorescentes, ventana con persianas, el letrero de la empresa, mamparas de cubículo, dispensador de agua y moqueta gris.' },
    { id: 'shop:eye-pasta', theme: 'office', kind: 'avatar', key: 'eyewear', val: 'pasta', off: '', name: 'Gafas de pasta', icon: '🤓', price: 200, desc: 'Montura gruesa marrón, de vendedor de papel muy serio.' },
    { id: 'shop:room-gelatina', theme: 'office', kind: 'room', room: 'gelatina', name: 'Grapadora en gelatina', icon: '🟨', price: 250, desc: 'La broma clásica a tu compañero de mesa. Para la mesa auxiliar.' },
    { id: 'shop:room-dundie', theme: 'office', kind: 'room', room: 'dundie', name: 'Premio de la oficina', icon: '🏆', price: 250, desc: 'La figurita dorada de los premios anuales de la oficina. Para la mesa auxiliar.' },
    { id: 'shop:room-tazajefe', theme: 'office', kind: 'room', room: 'tazajefe', name: 'Taza del mejor jefe del mundo', icon: '☕', price: 200, desc: 'Blanca, con la frase en letras negras. Para la mesa auxiliar.' },
    // Seinfeld
    { id: 'shop:skin-jerry', theme: 'seinfeld', kind: 'skin', skin: 'jerry', name: 'El apartamento del cómico', icon: '🥣', price: 1000, desc: 'Paredes crema, la bici de carretera colgada en la pared, la cocina con las cajas de cereales encima de los armarios y la puerta por la que el vecino entra sin llamar.' },
    { id: 'shop:out-chorreras', theme: 'seinfeld', kind: 'avatar', outfit: 'chorreras', name: 'Camisa con chorreras', icon: '👚', price: 450, desc: 'Blanca, abullonada y con volantes en el pecho. No querías ponértela, pero aquí estás.' },
    { id: 'shop:hair-kramer', theme: 'seinfeld', kind: 'avatar', key: 'style', val: 'kramer', name: 'Tupé eléctrico del vecino', icon: '⚡', price: 350, desc: 'Pelo altísimo y alborotado hacia arriba, como si acabaras de entrar deslizándote por la puerta.' },
    { id: 'shop:room-bici', theme: 'seinfeld', kind: 'room', room: 'bici', name: 'Bici colgada en la pared', icon: '🚲', price: 350, desc: 'Una bici de carretera roja colgada de un gancho. En la pared.' },
    { id: 'shop:room-cereales', theme: 'seinfeld', kind: 'room', room: 'cereales', name: 'Cajas de cereales', icon: '🥣', price: 200, desc: 'Para cenar cereales a cualquier hora. Para la mesa auxiliar.' },
    { id: 'shop:room-superheroe', theme: 'seinfeld', kind: 'room', room: 'superheroe', name: 'Figurita del superhéroe', icon: '🦸', price: 250, desc: 'El de la capa roja, con los brazos en jarras. Para la mesa auxiliar.' },
    { id: 'shop:room-muffin', theme: 'seinfeld', kind: 'room', room: 'muffin', name: 'La parte de arriba del muffin', icon: '🧁', price: 200, desc: 'Solo la parte de arriba, que es la mejor. Para la mesa auxiliar.' },
    // Notting Hill
    { id: 'shop:skin-libreria', theme: 'nottinghill', kind: 'skin', skin: 'libreria', name: 'La librería de viajes', icon: '📚', price: 1000, desc: 'Una librería de madera entera, con su cornisa y tres cuerpos de baldas llenos de guías, la bola del mundo, la escalera apoyada, el letrero azul encima, el escaparate y una mesita con libros expuestos.' },
    { id: 'shop:eye-sol', theme: 'nottinghill', kind: 'avatar', key: 'eyewear', val: 'sol', off: '', name: 'Gafas de sol de incógnito', icon: '🕶️', price: 200, desc: 'Para pasar desapercibido por el mercadillo del barrio.' },
    { id: 'shop:mk-rosa', theme: 'nottinghill', kind: 'avatar', key: 'makeup', val: 'rosa', off: '', name: 'Brillo de labios rosa', icon: '🌸', price: 120, desc: 'Rosa suave y brillante, de estrella de cine en día libre.' },
    { id: 'shop:room-puertaazul', theme: 'nottinghill', kind: 'room', room: 'puertaazul', name: 'La puerta azul', icon: '🚪', price: 450, desc: 'La puerta de tu cuarto pasa a ser la azul del piso: marco blanco, montante en abanico, aldaba dorada y peldaños. Al llegar a estudiar entras por ella. No se puede tener a la vez que la de Moria.' },
    { id: 'shop:room-helix', theme: 'nottinghill', kind: 'room', room: 'helix', name: 'Póster de la película de ciencia ficción', icon: '🎞️', price: 300, desc: 'La película de la actriz famosa: fondo negro, espiral azul y el título en dorado. En la pared.' },
    { id: 'shop:room-zumo', theme: 'nottinghill', kind: 'room', room: 'zumo', name: 'Zumo de naranja', icon: '🍊', price: 150, desc: 'Un vaso lleno; con cuidado al doblar la esquina. Para la mesa auxiliar.' },
    { id: 'shop:room-guia', theme: 'nottinghill', kind: 'room', room: 'guia', name: 'Guía de viaje', icon: '📘', price: 150, desc: 'Comprada en la librería del barrio, con la foto en la portada. Para la mesa auxiliar.' },
    // Amélie
    { id: 'shop:skin-amelie', theme: 'amelie', kind: 'skin', skin: 'amelie', name: 'El piso rojo y verde de Montmartre', icon: '🎠', price: 1000, desc: 'Paredes rojas, zócalo verde, la lámpara de pantalla verde, la cama roja con colcha de rayas y, encima, los cuadros del perro y del pato con collar de perlas.' },
    { id: 'shop:out-amelie', theme: 'amelie', kind: 'avatar', outfit: 'amelie', name: 'Vestido rojo y rebeca verde', icon: '👗', price: 450, desc: 'El vestido rojo con una rebeca verde abierta por encima.' },
    { id: 'shop:hair-amelie', theme: 'amelie', kind: 'avatar', key: 'style', val: 'amelie', name: 'Bob con flequillo cortito', icon: '💇', price: 350, desc: 'Bob oscuro a la barbilla con el flequillo muy corto y recto, por encima de las cejas.' },
    { id: 'shop:room-gnomo', theme: 'amelie', kind: 'room', room: 'gnomo', name: 'Gnomo de jardín viajero', icon: '🧙', price: 350, desc: 'Gorro rojo, barba blanca y chaqueta azul. Cualquier día manda fotos desde otro país. En el suelo.' },
    { id: 'shop:room-cremebrulee', theme: 'amelie', kind: 'room', room: 'cremebrulee', name: 'Crème brûlée', icon: '🍮', price: 200, desc: 'Con su capa de caramelo, lista para romperla con la cucharilla. Para la mesa auxiliar.' },
    { id: 'shop:room-lamparacerdo', theme: 'amelie', kind: 'room', room: 'lamparacerdo', name: 'Lámpara del cerdito', icon: '🐷', price: 300, desc: 'La lámpara de mesilla con forma de cerdito rosa; de noche se enciende. Para la mesa auxiliar.' },
    { id: 'shop:room-cuadropato', theme: 'amelie', kind: 'room', room: 'cuadropato', name: 'Cuadro del pato con collar', icon: '🦆', price: 300, desc: 'Un pato blanco con su collar de perlas, en marco dorado. En la pared.' },
    { id: 'shop:room-canotiers', theme: 'amelie', kind: 'room', room: 'canotiers', name: 'Cuadro de la comida en la barca', icon: '🖼️', price: 350, desc: 'La copia del cuadro que el vecino de cristal pinta cada año: el toldo a rayas rojas y blancas y la gente alrededor de la mesa. En la pared.' },
    { id: 'shop:room-cajatesoros', theme: 'amelie', kind: 'room', room: 'cajatesoros', name: 'Caja de los tesoros', icon: '📦', price: 250, desc: 'La vieja caja de lata con los juguetes de un niño, escondida detrás de un azulejo. Para la mesa auxiliar.' },
    { id: 'shop:room-album', theme: 'amelie', kind: 'room', room: 'album', name: 'Álbum de fotomatón', icon: '📸', price: 200, desc: 'El álbum rojo con las fotos rotas de fotomatón. Para la mesa auxiliar.' },
    // Ted Lasso
    { id: 'shop:skin-vestuario', theme: 'tedlasso', kind: 'skin', skin: 'vestuario', name: 'El vestuario del equipo', icon: '⚽', price: 950, desc: 'Taquillas de madera con las camisetas rojas, el banco, la ventana alta, el suelo de goma azul y el cartel amarillo de «BELIEVE» pegado encima.' },
    { id: 'shop:out-entrenador', theme: 'tedlasso', kind: 'avatar', outfit: 'entrenador', name: 'Chaqueta del entrenador', icon: '🧥', price: 400, desc: 'Azul marino, con el cuello rojo y blanco, cremallera y el escudo del club.' },
    { id: 'shop:hat-visera', theme: 'tedlasso', kind: 'avatar', key: 'hat', val: 'visera', off: '', name: 'Visera del entrenador', icon: '🧢', price: 250, desc: 'Azul marino. Combina con el bigote.' },
    { id: 'shop:room-believe', theme: 'tedlasso', kind: 'room', room: 'believe', name: 'Cartel «BELIEVE»', icon: '📒', price: 300, desc: 'Un folio amarillo con «BELIEVE» en azul, pegado con cinta. En la pared.' },
    { id: 'shop:room-galletas', theme: 'tedlasso', kind: 'room', room: 'galletas', name: 'Caja de galletas para la jefa', icon: '🍪', price: 200, desc: 'La cajita rosa de galletas caseras de cada mañana. Para la mesa auxiliar.' },
    { id: 'shop:room-diana', theme: 'tedlasso', kind: 'room', room: 'diana', name: 'Diana de dardos', icon: '🎯', price: 300, desc: 'Con sus anillos y dos dardos clavados: «sé curioso, no juzgues». En la pared.' },
    { id: 'shop:room-balon', theme: 'tedlasso', kind: 'room', room: 'balon', name: 'Balón de fútbol', icon: '⚽', price: 200, desc: 'Blanco con sus pentágonos negros. En el suelo.' },
    // Mejoras del cuarto
    { id: 'shop:up-escritorio', theme: 'mejoras', kind: 'room', room: 'escritorio', name: 'Escritorio de nogal', icon: '🪵', price: 800, desc: 'Tu escritorio y la mesa auxiliar pasan a ser de nogal oscuro, con tablero de cuero verde, molduras y tiradores de latón.' },
    { id: 'shop:up-banquero', theme: 'mejoras', kind: 'room', room: 'banquero', name: 'Lámpara verde de banquero', icon: '💚', price: 450, desc: 'Sustituye al flexo: base de latón y pantalla de cristal verde que de noche ilumina el libro.' },
    { id: 'shop:up-persa', theme: 'mejoras', kind: 'room', room: 'persa', name: 'Alfombra persa', icon: '🟥', price: 500, desc: 'Granate con cenefa dorada y azul y un medallón en el centro. Sustituye a la alfombra.' },
    { id: 'shop:up-mirshelf', theme: 'mejoras', kind: 'room', room: 'mirshelf', name: 'Estantería MIR', icon: '📚', price: 600, desc: 'Se llena sola: un libro por cada asignatura con al menos 1 h de estudio, más alto cuantas más horas le dediques, y dorado al llegar a 50 h. Tu pareja ve la tuya. En la pared.' },
    { id: 'shop:up-neon', theme: 'mejoras', kind: 'room', room: 'neon', name: 'Neón «MIR 2027»', icon: '💗', price: 400, desc: 'Rosa, en la pared; al atardecer y de noche brilla de verdad.' },
    { id: 'shop:up-lava', theme: 'mejoras', kind: 'room', room: 'lava', name: 'Lámpara de lava', icon: '🫧', price: 300, desc: 'Morada, con burbujas naranjas que suben y bajan. Para la mesa auxiliar.' },
    { id: 'shop:up-vmadrid', theme: 'mejoras', kind: 'room', room: 'vmadrid', name: 'Vistas a Madrid', icon: '🏙️', price: 600, desc: 'Por la ventana: tejados, la cúpula con su estatua y las cuatro torres al fondo. Con el clima real y de noche con luces.' },
    { id: 'shop:up-vplaya', theme: 'mejoras', kind: 'room', room: 'vplaya', name: 'Vistas al mar', icon: '🏖️', price: 600, desc: 'Por la ventana: el mar con sus olas, la arena y una palmera. Con el clima real.' },
    { id: 'shop:up-vmontana', theme: 'mejoras', kind: 'room', room: 'vmontana', name: 'Vistas a la montaña', icon: '🏔️', price: 600, desc: 'Por la ventana: cumbres nevadas y pinos. Con el clima real.' },
    { id: 'shop:up-vnuevayork', theme: 'mejoras', kind: 'room', room: 'vnuevayork', name: 'Vistas a Nueva York', icon: '🗽', price: 600, desc: 'Por la ventana: rascacielos con el de la aguja en el centro; de noche, mil ventanas encendidas.' },
    { id: 'shop:up-vcomarca', theme: 'mejoras', kind: 'room', room: 'vcomarca', name: 'Vistas a la aldea de los hobbits', icon: '🌳', price: 600, desc: 'Por la ventana: colinas verdes con puertas redondas, un árbol grande y humo de chimenea.' },
    // Navidad
    { id: 'shop:skin-chimenea', theme: 'navidad', kind: 'skin', skin: 'chimenea', name: 'El salón de Nochebuena', icon: '🔥', price: 1000, desc: 'Papel pintado cálido, la chimenea de ladrillo con el fuego encendido, la repisa con guirnalda, velas y calcetines, y nieve en la ventana.' },
    { id: 'shop:nav-arbol', theme: 'navidad', kind: 'room', room: 'arbolnav', name: 'Árbol de Navidad', icon: '🎄', price: 500, desc: 'Con la estrella, bolas, luces que parpadean y dos regalos debajo. Va en el rincón de la planta grande.' },
    { id: 'shop:nav-calcetines', theme: 'navidad', kind: 'room', room: 'calcetines', name: 'Calcetines colgados', icon: '🧦', price: 250, desc: 'Tres calcetines rojos y verdes de un cordel. En la pared.' },
    { id: 'shop:nav-corona', theme: 'navidad', kind: 'room', room: 'corona', name: 'Corona de Navidad', icon: '🎍', price: 250, desc: 'De acebo, con bayas rojas y un lazo. En la pared.' },
    { id: 'shop:nav-nieve', theme: 'navidad', kind: 'room', room: 'nieve', name: 'Nieve en la ventana', icon: '❄️', price: 200, desc: 'Nieve de espray en las esquinas del cristal, copos pegados y el alféizar nevado.' },
    { id: 'shop:nav-chocolate', theme: 'navidad', kind: 'room', room: 'chocolate', name: 'Chocolate y galletas de jengibre', icon: '☕', price: 150, desc: 'Taza roja de chocolate caliente con nata y un muñequito de jengibre. Para la mesa auxiliar.' },
    { id: 'shop:nav-muneco', theme: 'navidad', kind: 'room', room: 'muneco', name: 'Muñeco de nieve', icon: '⛄', price: 300, desc: 'Con sombrero, bufanda roja, nariz de zanahoria y brazos de rama. En el suelo.' },
    { id: 'shop:nav-gorro', theme: 'navidad', kind: 'avatar', key: 'hat', val: 'papanoel', off: '', name: 'Gorro de Papá Noel', icon: '🎅', price: 250, desc: 'Rojo, con la punta caída, ribete blanco y pompón.' },
    { id: 'shop:nav-jersey', theme: 'navidad', kind: 'avatar', outfit: 'jersey', name: 'Jersey de Navidad', icon: '🧶', price: 400, desc: 'Rojo, con copos de nieve, una franja blanca en zigzag y otra verde.' },
    // Series de médicos
    { id: 'shop:skin-house', theme: 'medicas', kind: 'skin', skin: 'house', name: 'Despacho del diagnóstico', icon: '🩺', price: 950, desc: 'Paredes de cristal con el pasillo detrás, la pizarra del diagnóstico diferencial (con el lupus rodeado) y la guitarra roja.' },
    { id: 'shop:room-bola', theme: 'medicas', kind: 'room', room: 'bola', name: 'Pelota gigante roja y gris', icon: '🔴', price: 250, desc: 'La que se lanza contra la pared para pensar el diagnóstico. En el suelo, a la izquierda.' },
    { id: 'shop:room-guitarra', theme: 'medicas', kind: 'room', room: 'guitarra', name: 'Guitarra roja', icon: '🎸', price: 300, desc: 'Eléctrica, apoyada en la pared junto a la mesa auxiliar.' },
    { id: 'shop:room-rowdy', theme: 'medicas', kind: 'room', room: 'rowdy', name: 'Perro disecado del conserje', icon: '🐕', price: 300, desc: 'Dorado, sentado y muy tieso, como en Scrubs. En el suelo, delante de la mesa.' },
    { id: 'shop:skin-bolson', theme: 'cuartos', kind: 'skin', skin: 'bolson', name: 'Agujero hobbit', icon: '🚪', price: 900, desc: 'Como Bolsón Cerrado: techo de vigas en arco, ventana redonda y la gran puerta verde con el pomo en el centro.' },
    { id: 'shop:skin-gimnasio', theme: 'cuartos', kind: 'skin', skin: 'gimnasio', name: 'Gimnasio de vóley', icon: '🏐', price: 800, desc: 'Como el de Haikyuu!!: ventanas altas, zócalo de madera, marcador y la pista con sus líneas.' },
    { id: 'shop:skin-sala', theme: 'cuartos', kind: 'skin', skin: 'sala', name: 'Sala común del castillo', icon: '🏰', price: 850, desc: 'Paredes rojas con remates dorados, ventana en arco, chimenea encendida y alfombra roja.' },
    // Peinados famosos (para cualquiera)
    { id: 'shop:hair-rachel', theme: 'peinados', kind: 'avatar', key: 'style', val: 'rachel', name: 'The Rachel', icon: '💁', price: 400, desc: 'El corte más copiado de los 90 (Friends): por los hombros, a capas, con volumen y las puntas hacia fuera.' },
    { id: 'shop:hair-leia', theme: 'peinados', kind: 'avatar', key: 'style', val: 'leia', name: 'Dos moños de princesa', icon: '🌀', price: 350, desc: 'Raya al medio y un moño enrollado sobre cada oreja, como la princesa rebelde de la galaxia.' },
    { id: 'shop:hair-mia', theme: 'peinados', kind: 'avatar', key: 'style', val: 'mia', name: 'Bob con flequillo recto', icon: '💃', price: 350, desc: 'Bob recto a la barbilla con flequillo de cortina, el de Mia Wallace en Pulp Fiction.' },
    { id: 'shop:hair-marilyn', theme: 'peinados', kind: 'avatar', key: 'style', val: 'marilyn', name: 'Rizos de diva', icon: '💋', price: 350, desc: 'Rizos cortos y esponjosos con un bucle sobre la frente, al estilo Marilyn Monroe.' },
    { id: 'shop:hair-elvis', theme: 'peinados', kind: 'avatar', key: 'style', val: 'elvis', name: 'Tupé del rey del rock', icon: '🎸', price: 400, desc: 'Tupé alto y brillante con patillas largas, como Elvis.' },
    { id: 'shop:hair-beatles', theme: 'peinados', kind: 'avatar', key: 'style', val: 'beatles', name: 'Flequillo casco', icon: '🎵', price: 350, desc: 'El corte de los Beatles en 1964: casco con flequillo hasta las cejas y las orejas tapadas.' },
    { id: 'shop:hair-goku', theme: 'peinados', kind: 'avatar', key: 'style', val: 'goku', name: 'Pinchos de guerrero', icon: '🐉', price: 450, desc: 'Pinchos enormes en todas direcciones y tres mechones sobre la frente, como Goku.' },
    { id: 'shop:hair-mullet', theme: 'peinados', kind: 'avatar', key: 'style', val: 'mullet', name: 'Mullet ochentero', icon: '🕺', price: 300, desc: 'Corto por delante, fiesta por detrás: el de MacGyver y los 80.' },
    { id: 'shop:mk-delineado', theme: 'peinados', kind: 'avatar', key: 'makeup', val: 'delineado', off: '', name: 'Delineado de gato', icon: '🐈‍⬛', price: 180, desc: 'Raya negra con la punta hacia arriba en cada ojo.' },
    { id: 'shop:mk-pecas', theme: 'peinados', kind: 'avatar', key: 'makeup', val: 'pecas', off: '', name: 'Pecas', icon: '✨', price: 120, desc: 'Unas cuantas pecas por la nariz y las mejillas.' },
    { id: 'shop:mk-purpurina', theme: 'peinados', kind: 'avatar', key: 'makeup', val: 'purpurina', off: '', name: 'Purpurina en las mejillas', icon: '💫', price: 150, desc: 'Brillitos dorados, rosas y azules sobre los pómulos.' },
    // Mascotas: cada plato de comida es una mascota más (la primera es gratis)
    { id: 'shop:bowl-2', theme: 'mascotas', kind: 'bowl', name: 'Segundo plato de comida', icon: '🥣', price: 500, desc: 'Con otro plato puedes adoptar una segunda mascota (perro, gato o búho), con su nombre y su raza. Llega de cachorro y crece.' },
    { id: 'shop:bowl-3', theme: 'mascotas', kind: 'bowl', name: 'Tercer plato de comida', icon: '🥣', price: 800, desc: 'Una tercera mascota en casa.' },
    { id: 'shop:bowl-4', theme: 'mascotas', kind: 'bowl', name: 'Cuarto plato de comida', icon: '🥣', price: 1200, desc: 'La casa llena: una cuarta mascota.' },
    // Decoración general: plantas
    { id: 'shop:deco-monstera', theme: 'deco', kind: 'room', room: 'monstera', name: 'Monstera', icon: '🌿', price: 300, desc: 'Hojas grandes con sus cortes característicos, en maceta blanca. Va en el rincón de la planta.' },
    { id: 'shop:deco-kentia', theme: 'deco', kind: 'room', room: 'kentia', name: 'Palmera kentia', icon: '🌴', price: 300, desc: 'Hojas largas que se arquean, en maceta gris. Va en el rincón de la planta.' },
    { id: 'shop:deco-ficus', theme: 'deco', kind: 'room', room: 'ficus', name: 'Ficus lira', icon: '🌳', price: 280, desc: 'Tallo alto y hojas anchas en forma de violín. Va en el rincón de la planta.' },
    { id: 'shop:deco-olivo', theme: 'deco', kind: 'room', room: 'olivo', name: 'Olivo en maceta', icon: '🫒', price: 400, desc: 'Tronco retorcido, copa plateada y alguna aceituna. Va en el rincón de la planta.' },
    { id: 'shop:deco-potus', theme: 'deco', kind: 'room', room: 'potus', name: 'Potus en la estantería', icon: '🍃', price: 220, desc: 'Arriba de la estantería, con las ramas colgando por un lado.' },
    { id: 'shop:deco-orquidea', theme: 'deco', kind: 'room', room: 'orquidea', name: 'Orquídea en la ventana', icon: '🌸', price: 200, desc: 'Flores blancas con el centro fucsia, en el alféizar (al lado de las rosas, si las tienes).' },
    { id: 'shop:deco-lavanda', theme: 'deco', kind: 'room', room: 'lavanda', name: 'Lavanda en la ventana', icon: '💜', price: 160, desc: 'Una jardinera de madera con espigas moradas en el alféizar.' },
    { id: 'shop:deco-bonsai', theme: 'deco', kind: 'room', room: 'bonsai', name: 'Bonsái', icon: '🌲', price: 260, desc: 'Un arbolito en bandeja azul para tu mesa auxiliar.' }
  ];

  /** Plantas que se desbloquean por nivel: [objeto, id de desbloqueo, nombre, icono, descripción]. */
  Shop.LEVEL_DECO = [
    ['cactus', 'room:cactus', 'Cactus con flor', '🌵', 'Un cactus con brazos y una flor rosa arriba, sobre grava. Va en el rincón de la planta.'],
    ['suculentas', 'room:suculentas', 'Suculentas en la ventana', '🪴', 'Tres macetitas de colores en el alféizar.'],
    ['cactusmesa', 'room:cactusmesa', 'Cactus de mesa', '🌵', 'Redondito y con flor, para la mesa auxiliar.'],
    ['sansevieria', 'room:sansevieria', 'Sansevieria', '🌿', 'Hojas rectas como espadas con el borde amarillo. Va en el rincón de la planta.']
  ];

  function byId(id) { return Shop.ITEMS.filter(function (x) { return x.id === id; })[0] || null; }
  Shop.item = byId;

  /*
   * Cuenta de monedas (desde el 31 dic 2026):
   * - e2: monedas ganadas; x2: la experiencia más alta ya pagada (nunca baja,
   *   así que si la experiencia baja un rato y vuelve a subir no se paga dos
   *   veces). Se usa la experiencia que da monedas (Progress.coinXp), que es
   *   la misma en todos los dispositivos.
   * - La primera vez se recalcula todo: lo estudiado desde que abrió la tienda
   *   (10 nov) más los premios de los retos. Las compras no se tocan.
   * (earned y lastXp son de la cuenta antigua, que tenía un fallo; se dejan
   * por si queda algún dispositivo con una versión anterior.)
   */
  const SHOP_OPENED = '2026-11-10';
  function bonusSum(s) { return Object.keys(s.bonus || {}).reduce(function (t, k) { return t + (+s.bonus[k] || 0); }, 0); }
  function state() {
    let s = Store.data.settings.shop;
    if (!global.Progress) return s || { e2: 0, spent: 0, owned: [] };
    // Sin historial todavía (p. ej. un dispositivo recién sincronizando): espera.
    if (!s && !(Store.data.sessions || []).length) return { pending: true, e2: 0, spent: 0, owned: [] };
    const cx = Progress.coinXp();
    if (!s) {
      s = { e2: 0, x2: cx, spent: 0, owned: [], since: U.dayKey() };
      Store.setSetting('shop', s, true);
    } else if (typeof s.e2 !== 'number' || typeof s.x2 !== 'number') {
      const base = Progress.coinXp(SHOP_OPENED);
      const e2 = Math.round((Math.max(0, cx - base) * Shop.RATE + bonusSum(s)) * 100) / 100;
      const before = Math.max(0, Math.floor((s.earned || 0) - (s.spent || 0) - (s.lost || 0)));
      s = Object.assign({}, s, { e2: e2, x2: cx, recalc: { at: Date.now(), oldEarned: s.earned || 0 } });
      Store.setSetting('shop', s, true);
      const after = Math.max(0, Math.floor(e2 - (s.spent || 0) - (s.lost || 0)));
      if (before !== after) setTimeout(function () { UI.toast('🪙 Monedas recalculadas: tenías ' + before.toLocaleString('es-ES') + ', ahora ' + after.toLocaleString('es-ES'), 6000); }, 1500);
    } else if (cx > s.x2) {
      // 1 moneda por cada 2 XP nueva (solo la que supera lo ya pagado)
      s = Object.assign({}, s, { e2: Math.round((s.e2 + (cx - s.x2) * Shop.RATE) * 100) / 100, x2: cx });
      Store.setSetting('shop', s, true);
    }
    return checkKo(s);
  }
  Shop.init = function () { state(); };
  /** Monedas extra (p. ej. por ganar un reto). id evita cobrarlas dos veces. */
  Shop.bonus = function (id, amount) {
    const s = state();
    if (s.pending) return false;
    const bonus = Object.assign({}, s.bonus || {});
    if (bonus[id]) return false;
    bonus[id] = amount;
    Store.setSetting('shop', Object.assign({}, s, { e2: (s.e2 || 0) + amount, bonus: bonus }), true);
    return true;
  };

  /**
   * Quedarte sin vidas cuesta 100 monedas (cada vez que llegas a 0 en el día;
   * si tienes menos, pierdes las que tengas). Se cuenta con el registro de
   * vidas, que se sincroniza: no se cobra dos veces aunque uses dos dispositivos.
   */
  Shop.KO_COST = 100;
  function checkKo(s) {
    if (!global.Game || !Game.today || s.pending) return s;
    const t = Game.today();
    const day = t.day;
    // La primera vez (al estrenar esto) no se cobra lo que ya hubiera pasado hoy
    if (!s.ko) { s = Object.assign({}, s, { ko: { day: day, n: t.kos } }); Store.setSetting('shop', s, true); return s; }
    const seen = s.ko.day === day ? s.ko.n : 0;
    if (t.kos > seen) {
      let lost = 0;
      for (let i = seen; i < t.kos; i++) {
        const have = Math.max(0, Math.floor((s.e2 || 0) - (s.spent || 0) - (s.lost || 0) - lost));
        lost += Math.min(Shop.KO_COST, have);
      }
      s = Object.assign({}, s, { lost: (s.lost || 0) + lost, ko: { day: day, n: t.kos } });
      Store.setSetting('shop', s, true);
      if (lost > 0) setTimeout(function () { UI.toast('💸 Sin vidas: −' + lost + ' monedas'); }, 1800);
    } else if (s.ko.day !== day) {
      s = Object.assign({}, s, { ko: { day: day, n: 0 } });
      Store.setSetting('shop', s, true);
    }
    return s;
  }

  /** Monedas disponibles. */
  Shop.points = function () {
    const s = state();
    return Math.max(0, Math.floor((s.e2 || 0) - (s.spent || 0) - (s.lost || 0)));
  };
  /** Monedas ganadas en total desde que abrió la tienda. */
  Shop.earned = function () { return Math.floor(state().e2 || 0); };
  Shop.owns = function (id) { const s = state(); return (s.owned || []).indexOf(id) >= 0; };

  function save(s) {
    Store.setSetting('shop', JSON.parse(JSON.stringify(s)));
  }
  function refreshWorld() {
    if (global.Scene) { Scene.invalidate(); try { Scene.render(global.Runner && Runner.getState ? Runner.getState() : null); } catch (e) { /* noop */ } }
    if (global.Room && Room.joined && Room.joined()) Room.pushNow();
    if (global.Game && Game.renderTile) { try { Game.renderTile(); } catch (e) { /* noop */ } }
  }

  /* ── Ponerse / quitarse ─────────────────────────────────── */
  function avatarCfg() { return Object.assign({}, Store.data.settings.avatar || {}); }
  function outfitIndex(key) { return Avatar.OUTFITS.findIndex(function (o) { return o[0] === key; }); }

  Shop.wearing = function (it) {
    const a = avatarCfg();
    if (it.kind === 'room') return Rooms.config().items.indexOf(it.room) >= 0;
    if (it.kind === 'skin') return Rooms.config().skin === it.skin;
    if (it.kind === 'pet') { const ps = Scene.petsOf(a); return !!ps[0] && ps[0].sweater === it.val; }
    if (it.kind === 'bowl') return Shop.owns(it.id);
    if (it.outfit) return a.outfit === outfitIndex(it.outfit);
    if (it.key === 'scarf' && it.id === 'shop:scarf-casas') return ['casa', 'leon', 'serpiente', 'aguila', 'tejon'].indexOf(a.scarf) >= 0;
    return a[it.key] === it.val;
  };
  /** Pone o quita el objeto. Devuelve false si no se puede (p. ej. sin mascota). */
  Shop.toggle = function (it) {
    const on = Shop.wearing(it);
    if (it.kind === 'bowl') { UI.toast('🥣 Ya puedes adoptar otra mascota: Ajustes → Avatar → Mascotas'); return true; }
    if (it.kind === 'skin') {
      const r = Rooms.config();
      r.skin = on ? '' : it.skin;
      Store.setSetting('room', JSON.parse(JSON.stringify(r)));
      refreshWorld();
      return true;
    }
    if (it.kind === 'room') {
      const r = Rooms.config();
      r.items = on ? r.items.filter(function (x) { return x !== it.room; }) : Rooms.place(r.items, it.room);
      Store.setSetting('room', JSON.parse(JSON.stringify(r)));
    } else {
      const a = avatarCfg();
      if (!a.sex) { UI.toast('Primero crea tu avatar'); return false; }
      if (it.kind === 'pet') {
        const ps = Scene.petsOf(a).map(function (x) { return Object.assign({}, x); });
        if (!ps.length) { UI.toast('🐾 Primero adopta una mascota en tu avatar'); return false; }
        ps[0].sweater = on ? '' : it.val;
        a.pets = ps; a.petSweater = ps[0].sweater;
      } else if (it.outfit) {
        a.outfit = on ? 0 : outfitIndex(it.outfit);
      } else if (it.key === 'style') {
        // Peinado: al quitarlo vuelve el que tenías
        if (on) { a.style = a.prevStyle || ''; delete a.prevStyle; }
        else { if (!Avatar.STYLES_POP.some(function (x) { return x[0] === a.style; })) a.prevStyle = a.style; a.style = it.val; }
      } else {
        a[it.key] = on ? it.off : it.val;
      }
      Store.setSetting('avatar', a);
    }
    refreshWorld();
    return true;
  };

  Shop.buy = function (it) {
    const s = state();
    if (Shop.owns(it.id)) return true;
    if (Shop.points() < it.price) { UI.toast('🪙 Te faltan ' + (it.price - Shop.points()).toLocaleString('es-ES') + ' monedas'); return false; }
    s.spent = (s.spent || 0) + it.price;
    s.owned = (s.owned || []).concat([it.id]);
    save(s);
    if (global.Sound && Sound.mission) { try { Sound.mission(); } catch (e) { /* noop */ } }
    UI.toast(it.icon + ' ¡' + it.name + ' es tuyo!');
    if (it.kind !== 'pet' || Scene.petsOf(Store.data.settings.avatar || {}).length) Shop.toggle(it);   // y te lo pones (o usas el cuarto)
    return true;
  };

  /* ── Vista previa ───────────────────────────────────────── */
  function preview(it) {
    const box = U.el('div', { class: 'shop-card__art' });
    if (it.kind === 'room') {
      box.innerHTML = Rooms.itemSvg(it.room, 84);
      return box;
    }
    if (it.kind === 'bowl') {
      box.innerHTML = '<svg viewBox="0 0 12 8" width="64" height="43" shape-rendering="crispEdges"><rect x="1" y="3" width="10" height="4" fill="#e05a72"/><rect x="2" y="7" width="8" height="1" fill="#9a2f45"/><rect x="2" y="2" width="8" height="1" fill="#a0673a"/><rect x="3" y="1" width="2" height="1" fill="#c4893f"/><rect x="6" y="1" width="2" height="1" fill="#8a5a34"/></svg>';
      return box;
    }
    if (it.kind === 'skin') {
      box.classList.add('shop-card__art--wide');
      return box;
    }
    const base = Avatar.config() || { sex: 'f', skin: 1, hair: 1, eyes: 0, outfit: 0, style: 'melena' };
    if (it.kind === 'pet') {
      const hc = Avatar.houseColors(base.house);
      const bg = it.val === 'casa' ? 'repeating-linear-gradient(180deg,' + hc[0] + ' 0 4px,' + hc[1] + ' 4px 8px)' : (Scene.PET_SWEATERS.filter(function (p) { return p[0] === it.val; })[0] || [])[3] || '#ccc';
      box.appendChild(U.el('span', { class: 'shop-card__swatch', style: { background: bg } }));
      box.appendChild(U.el('span', { class: 'shop-card__emoji', text: base.pet === 'perro' ? '🐕' : base.pet === 'buho' ? '🦉' : '🐈' }));
      return box;
    }
    const cfg = Object.assign({}, base);
    if (it.outfit) cfg.outfit = outfitIndex(it.outfit); else cfg[it.key] = it.val;
    box.innerHTML = Avatar.svg(cfg, 'happy', 84);
    box.className += Avatar.bgClass(cfg);
    return box;
  }

  /** Elegir casa (gratis): cambia los colores de lo mágico. */
  function houseCard() {
    const a = avatarCfg();
    const box = U.el('div', { class: 'shop-card shop-card--house' });
    box.appendChild(U.el('div', { class: 'shop-card__body' }, [
      U.el('strong', { text: '🏰 Tu casa' }),
      U.el('small', { text: 'Sus colores salen en la bufanda, la corbata de la túnica, el estandarte y la chompa de tu mascota.' })
    ]));
    const chips = U.el('div', { class: 'chips' });
    Avatar.HOUSES.forEach(function (h) {
      const on = (a.house || 'leon') === h[0];
      const chip = U.el('button', { class: 'chip chip--house' + (on ? ' is-active' : ''), type: 'button', onclick: function () {
        const c = avatarCfg(); if (!c.sex) { UI.toast('Primero crea tu avatar'); return; }
        c.house = h[0]; if (/^(leon|serpiente|aguila|tejon)$/.test(c.scarf || '')) c.scarf = 'casa';
        Store.setSetting('avatar', c); refreshWorld(); repaint();
      } });
      chip.appendChild(U.el('span', { class: 'chip__swatch', style: { background: 'linear-gradient(90deg,' + h[2][0] + ' 50%,' + h[2][1] + ' 50%)' } }));
      chip.appendChild(document.createTextNode(h[3] + ' ' + h[1]));
      chips.appendChild(chip);
    });
    box.appendChild(chips);
    return box;
  }
  let repaint = function () {};

  /* ── La tienda ──────────────────────────────────────────── */
  let lastTheme = 'oyp';
  let lastSection = 'colecciones';
  let lastFilter = 'all';
  // Secciones de la tienda: colecciones (por saga o serie) y lo general
  Shop.SECTIONS = [
    ['colecciones', '🎭 Colecciones'], ['cuartos', '🏠 Cuartos enteros'], ['peinados', '💇 Peinados y maquillaje'], ['deco', '🪴 Plantas'], ['mejoras', '🛋️ Mejoras'], ['mascotas', '🐾 Mascotas']
  ];
  const COLLECTIONS = ['oyp', 'hp', 'op', 'river', 'haikyuu', 'lotr', 'friends', 'twinpeaks', 'stranger', 'office', 'seinfeld', 'nottinghill', 'amelie', 'tedlasso', 'navidad', 'medicas'];
  function sectionItems(sec, theme) {
    if (sec === 'colecciones') return Shop.ITEMS.filter(function (x) { return x.theme === theme; });
    if (sec === 'cuartos') return Shop.ITEMS.filter(function (x) { return x.kind === 'skin'; });
    if (sec === 'mascotas') return Shop.ITEMS.filter(function (x) { return x.theme === 'mascotas' || x.kind === 'pet'; });
    return Shop.ITEMS.filter(function (x) { return x.theme === sec; });
  }
  const KIND_GROUPS = [['skin', '🏠 Cuarto entero'], ['avatar', '👤 Para tu avatar'], ['room', '🪑 Para tu cuarto'], ['bowl', '🥣 Platos (una mascota más cada uno)'], ['pet', '🐾 Para tu mascota']];
  /**
   * Abre la tienda. opts.onChange: se llama tras comprar o ponerse algo (para
   * que el editor que la abrió recoja los cambios).
   */
  Shop.open = function (opts) {
    const o = opts || {};
    if (o.theme) {
      if (COLLECTIONS.indexOf(o.theme) >= 0) { lastSection = 'colecciones'; lastTheme = o.theme; }
      else lastSection = Shop.SECTIONS.some(function (x) { return x[0] === o.theme; }) ? o.theme : lastSection;
    }
    state();
    UI.modal({
      title: '🛍️ Tienda',
      wide: true,
      build: function () {
        const wrap = U.el('div', { class: 'shop' });
        const head = U.el('div', { class: 'shop__head' });
        const tabs = U.el('div', { class: 'shop__tabs' });
        const grid = U.el('div', { class: 'shop__grid' });
        wrap.appendChild(head); wrap.appendChild(tabs); wrap.appendChild(grid);

        function paint() {
          const s = state();
          U.clear(head);
          head.appendChild(U.el('span', { class: 'shop__coins', text: '🪙 ' + Shop.points().toLocaleString('es-ES') }));
          head.appendChild(U.el('small', { class: 'shop__hint', text: s.pending
            ? 'Las monedas empiezan a contar con tu primera sesión.'
            : '1 moneda por cada 2 puntos de experiencia' + (s.since ? ' que ganes desde el ' + U.fmtDate(new Date(s.since + 'T12:00').getTime()) + ' (la experiencia de antes no cuenta)' : '') + '. Llevas ' +
              Math.floor(s.e2 || 0).toLocaleString('es-ES') + ' ganadas' + (s.lost ? ' y ' + s.lost.toLocaleString('es-ES') + ' perdidas por quedarte sin vidas' : '') + '. Quedarte sin vidas cuesta ' + Shop.KO_COST + ' monedas.' }));
          U.clear(tabs);
          // Secciones
          const nav = U.el('div', { class: 'shop__nav', role: 'tablist' });
          Shop.SECTIONS.forEach(function (t) {
            const n = t[0] === 'colecciones' ? Shop.ITEMS.filter(function (x) { return COLLECTIONS.indexOf(x.theme) >= 0; }) : sectionItems(t[0]);
            const have = n.filter(function (x) { return Shop.owns(x.id); }).length;
            nav.appendChild(U.el('button', { class: 'shop__sec' + (lastSection === t[0] ? ' is-active' : ''), type: 'button', role: 'tab', 'aria-selected': lastSection === t[0] ? 'true' : 'false',
              onclick: function () { lastSection = t[0]; paint(); } }, [U.el('span', { text: t[1] }), U.el('small', { text: have + '/' + n.length })]));
          });
          tabs.appendChild(nav);
          // Colecciones: una fila con cada saga o serie
          if (lastSection === 'colecciones') {
            const sub = U.el('div', { class: 'chips shop__sub' });
            Shop.THEMES.filter(function (t) { return COLLECTIONS.indexOf(t[0]) >= 0; }).forEach(function (t) {
              const n = sectionItems('colecciones', t[0]);
              const have = n.filter(function (x) { return Shop.owns(x.id); }).length;
              sub.appendChild(U.el('button', { class: 'chip' + (lastTheme === t[0] ? ' is-active' : ''), type: 'button',
                text: t[2] + ' ' + t[1] + (have ? ' · ' + have + '/' + n.length : ''), onclick: function () { lastTheme = t[0]; paint(); } }));
            });
            tabs.appendChild(sub);
          }
          // Filtro
          const filt = U.el('div', { class: 'chips shop__filter' });
          [['all', 'Todo'], ['buy', 'Por comprar'], ['mine', 'Lo mío']].forEach(function (f) {
            filt.appendChild(U.el('button', { class: 'chip chip--sm' + (lastFilter === f[0] ? ' is-active' : ''), type: 'button', text: f[1], onclick: function () { lastFilter = f[0]; paint(); } }));
          });
          tabs.appendChild(filt);
          U.clear(grid);
          if (lastSection === 'colecciones' && lastTheme === 'hp') grid.appendChild(houseCard());
          const list = sectionItems(lastSection, lastTheme).filter(function (x) {
            return lastFilter === 'all' || (lastFilter === 'mine' ? Shop.owns(x.id) : !Shop.owns(x.id));
          });
          if (!list.length) grid.appendChild(U.el('p', { class: 'shop__empty', text: lastFilter === 'mine' ? 'Aún no tienes nada de aquí.' : '¡Ya lo tienes todo!' }));
          KIND_GROUPS.forEach(function (g) {
            const items = list.filter(function (x) { return x.kind === g[0]; });
            if (!items.length) return;
            grid.appendChild(U.el('p', { class: 'shop__group', text: g[1] }));
            items.forEach(function (it) {
            const mine = Shop.owns(it.id);
            const on = mine && Shop.wearing(it);
            const can = Shop.points() >= it.price;
            const btn = mine
              ? U.el('button', { class: 'btn btn--sm ' + (on ? 'btn--ghost' : 'btn--primary'), type: 'button', text: it.kind === 'bowl' ? '🐾 Adoptar' : on ? 'Quitar' : it.kind === 'room' ? 'Poner en el cuarto' : it.kind === 'skin' ? 'Usar este cuarto' : 'Ponérmelo',
                onclick: function () { if (Shop.toggle(it)) { paint(); if (o.onChange) o.onChange(); } } })
              : U.el('button', { class: 'btn btn--sm ' + (can ? 'btn--primary' : 'btn--ghost'), type: 'button', text: 'Comprar · ' + it.price.toLocaleString('es-ES') + ' 🪙',
                'aria-disabled': can ? 'false' : 'true',
                onclick: function () { if (Shop.buy(it)) { paint(); if (o.onChange) o.onChange(); } } });
            grid.appendChild(U.el('div', { class: 'shop-card' + (mine ? ' is-mine' : '') + (on ? ' is-on' : '') }, [
              preview(it),
              U.el('div', { class: 'shop-card__body' }, [
                U.el('strong', { text: it.icon + ' ' + it.name }),
                U.el('small', { text: it.desc }),
                U.el('span', { class: 'shop-card__tag', text: mine ? (it.kind === 'bowl' ? 'Es tuyo' : on ? '✓ Puesto' : 'Es tuyo') : (it.kind === 'room' ? 'Cuarto' : it.kind === 'skin' ? 'Cuarto entero' : it.kind === 'pet' || it.kind === 'bowl' ? 'Mascota' : 'Avatar') })
              ]),
              btn
            ]));
          }); });
          // Plantas que se ganan subiendo de nivel (no se compran)
          if (lastSection === 'deco' && lastFilter !== 'buy') {
            grid.appendChild(U.el('p', { class: 'shop__note', text: '🌱 Y estas se ganan subiendo de nivel:' }));
            Shop.LEVEL_DECO.forEach(function (d) {
              const ok = global.Progress ? Progress.unlocked(d[1]) : true;
              const on = Rooms.config().items.indexOf(d[0]) >= 0;
              const btn = ok
                ? U.el('button', { class: 'btn btn--sm ' + (on ? 'btn--ghost' : 'btn--primary'), type: 'button', text: on ? 'Quitar' : 'Poner en el cuarto',
                  onclick: function () {
                    const r = Rooms.config();
                    r.items = on ? r.items.filter(function (x) { return x !== d[0]; }) : Rooms.place(r.items, d[0]);
                    Store.setSetting('room', JSON.parse(JSON.stringify(r)));
                    refreshWorld(); paint(); if (o.onChange) o.onChange();
                  } })
                : U.el('button', { class: 'btn btn--sm btn--ghost', type: 'button', text: '🔒 Con ' + Progress.unlockLabel(d[1]), 'aria-disabled': 'true',
                  onclick: function () { UI.toast('🔒 Se desbloquea con ' + Progress.unlockLabel(d[1])); } });
              const art = U.el('div', { class: 'shop-card__art' });
              art.innerHTML = Rooms.itemSvg(d[0], 84);
              grid.appendChild(U.el('div', { class: 'shop-card' + (ok ? ' is-mine' : ' is-locked') + (on ? ' is-on' : '') }, [
                art,
                U.el('div', { class: 'shop-card__body' }, [
                  U.el('strong', { text: d[3] + ' ' + d[2] }),
                  U.el('small', { text: d[4] }),
                  U.el('span', { class: 'shop-card__tag', text: on ? '✓ Puesto' : ok ? 'Es tuyo' : 'Por nivel' })
                ]),
                btn
              ]));
            });
          }
        }
        repaint = function () { paint(); if (o.onChange) o.onChange(); };
        paint();
        return wrap;
      },
      actions: function (close) { return [U.el('button', { class: 'btn btn--primary', text: 'Cerrar', onclick: function () { close(true); } })]; }
    });
  };

  /** Botón para la tarjeta del juego. */
  Shop.button = function () {
    return U.el('button', { class: 'btn btn--ghost btn--sm', type: 'button', text: '🛍️ Tienda · ' + Shop.points().toLocaleString('es-ES') + ' 🪙',
      title: 'Gasta las monedas que ganas con la experiencia', onclick: function () { Shop.open(); } });
  };

  global.Shop = Shop;
})(window);
