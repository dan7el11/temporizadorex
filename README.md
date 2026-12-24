# MIR 2027 · Temporizador de estudio

Temporizador programable por bloques encadenados, pensado para preparar el examen MIR 2027:
montas el día (2 h de estudio → 1 h de ANKI → 1 h de repaso con Claude…), le das a empezar y la
pantalla completa se va **vaciando** conforme pasa el tiempo. Cada pausa se registra como
distracción y al final tienes el recuento para ir bajándolo día a día.

No necesita instalación, ni servidor, ni cuenta: es HTML, CSS y JavaScript sin dependencias, y
todos los datos se guardan en tu navegador.

## Cómo usarlo

La aplicación entera vive en la carpeta **`docs/`**, que es la que se publica.

**Opción A — como página web (recomendada).** En *Settings → Pages → Deploy from a branch*, elige la
rama y la carpeta **`/docs`**. Al abrirla puedes **instalarla como aplicación** (Chrome/Edge: menú →
«Instalar»; iOS: Compartir → «Añadir a pantalla de inicio»), y a partir de ahí funciona sin conexión.

El archivo `docs/.nojekyll` hace que Pages publique los archivos tal cual, sin pasarlos por Jekyll.

**Opción B — en local.** Descarga el repositorio y levanta un servidor mínimo dentro de `docs/`:

```bash
cd docs
python3 -m http.server 8000      # o:  npx http-server -p 8000
```

y abre `http://localhost:8000`.

> Abrir `docs/index.html` con doble clic también funciona, pero Chrome bloquea el almacenamiento
> local en archivos `file://`: la app irá bien durante la sesión y **no guardará** la biblioteca ni
> el historial. Para uso diario, usa la opción A o B.

## Cómo está organizada

- **Plan de hoy.** Arriba, tres tarjetas con cómo va el día: *Estudio de hoy* (tiempo efectivo frente
  a tu objetivo diario, con barra de progreso), *Tiempo perdido* (lo que queda sin justificar y un
  botón para registrarlo) y *Estudiar acompañado*. Debajo, los bloques para añadir, la sesión de hoy
  con el botón de iniciar y las plantillas. En el móvil, la sesión va justo después de los bloques.
- **Ajustes por secciones.** Temporizador, Distracciones, Objetivos, Horario, Temas, Pausas guiadas,
  Miniatura, Sincronizar y Datos. Se ve una sección cada vez, con un menú lateral en el ordenador y una
  fila deslizable en el móvil; la app recuerda la última que abriste. Los botones que llevan a
  Ajustes (por ejemplo «Horario» en la tarjeta de tiempo perdido) abren directamente su sección.
- **En el móvil**, las cuatro pantallas se cambian desde una barra fija abajo, al alcance del pulgar.

## Qué hace

### Biblioteca de bloques
Cada tipo de temporizador se guarda con **nombre, color y duración habitual** (Estudio profundo,
Repaso ANKI, Repaso con Claude, Simulacro, Descanso…). Se crean, editan, duplican y borran desde la
pestaña *Biblioteca*.

### Plan del día
Vas añadiendo bloques desde la biblioteca a la *Sesión de hoy* y ajustas **el tiempo de cada uno**
(campo de minutos o botones rápidos: 25, 45, 60, 90, 120). Arriba ves el tiempo total y **a qué
hora terminarías**.

Para **reordenar** hay dos formas: arrastrar desde el asa de la izquierda —una línea azul marca
dónde va a caer el bloque— o los botones de subir y bajar, que se quedan enfocados en el bloque que
mueves para poder pulsarlos varias veces seguidas y se desactivan en los extremos. El tercer botón
lo quita del día. En el móvil no hay arrastre (no existe de forma nativa), pero los botones son más
grandes.

A cada bloque le puedes poner un **tema o asignatura** (Cardiología, Digestivo…). El catálogo viene
con las asignaturas del MIR y se edita en *Ajustes → Temas y asignaturas*. Si al montar el día
todavía no sabes qué vas a dar, lo dejas en blanco: al terminar el bloque la app te lo pregunta, y
siempre se puede corregir después desde el historial.

El botón **Descansos** intercala descansos automáticamente: dices cada cuántos minutos de estudio y
de cuánto, y los coloca entre bloques sin partir ninguno. Es repetible —si cambias el día y vuelves
a pulsarlo, los recoloca en vez de duplicarlos— y el botón *Quitar los descansos* los retira. Los
bloques marcados como descanso en la biblioteca **no cuentan como tiempo de estudio**: el total del
día los muestra aparte.

Un día montado se puede guardar como **plantilla** y recargarlo otro día con un clic. Desde el
historial también puedes «repetir» un día ya hecho.

### El temporizador
- Pantalla completa del **color del bloque**, que se **vacía proporcionalmente**: al 50 % del tiempo
  la pantalla está al 50 % llena, y lo vaciado queda en negro.
- El tiempo se muestra **grande y centrado**, dibujado en dos capas: sobre el color lleva el tono de
  máximo contraste (blanco o casi negro, según el color) y sobre la parte negra una versión aclarada
  del mismo color, así se lee igual de bien a un lado y otro de la línea.
- **Sonidos** de inicio y de fin de bloque, y cuenta atrás opcional en los últimos 5 segundos.
  Nunca suenan dos a la vez: si coinciden (fin de un bloque e inicio del siguiente), van uno detrás
  de otro; y al terminar un bloque solo suena su aviso (las misiones, logros o niveles que salten en
  ese momento se ven, pero no suenan encima).
- **Aviso antes del final del bloque** (1 minuto por defecto; se cambia o se quita en *Ajustes →
  Temporizador*): con la app delante, un aviso discreto («⏳ Queda 1 minuto: …») y un tono suave; en
  segundo plano, una notificación con el bloque siguiente (hay que tener activadas las
  notificaciones). No sale en las pausas guiadas ni en bloques de menos de 3 minutos. En el móvil, si
  el sistema ha congelado la app (pantalla apagada mucho rato), puede llegar tarde o no llegar.
- Los bloques se encadenan solos (o esperan tu confirmación, si lo prefieres).
- La pantalla no se apaga durante la sesión (Wake Lock, donde el navegador lo permite).
- Opcionalmente, **aviso del sistema** al terminar un bloque cuando la pestaña está en segundo
  plano. Se activa en *Ajustes* (el navegador pedirá permiso).

### Tiempo perdido antes de encender el temporizador
En *Ajustes → Horario habitual* declaras las franjas en las que deberías estar estudiando (por
ejemplo, de lunes a viernes de 6:00 a 8:00). A partir de ahí la app compara esa franja con lo que el
temporizador estuvo realmente encendido, y la diferencia es **tiempo perdido**: si tenías que
empezar a las 6:00 y arrancaste a las 6:30, son 30 minutos.

Viene **desactivado** hasta que pongas tus horas, para no inventarse un horario que no es el tuyo.

- En la **pantalla principal**, antes de empezar, una tira dice tu franja de hoy, a qué hora
  arrancaste, cuánto llevas fuera del temporizador y cuánto está sin justificar.
- Al pulsar **Iniciar sesión** con tiempo perdido pendiente, pregunta a qué se fue: eliges la causa
  (pacientes, trabajo administrativo, visitas no planificadas, transporte…), los minutos y un
  detalle. Las causas se editan en *Ajustes*. Si respondes «ahora no», no vuelve a preguntar en todo
  el día.
- En *Historial* hay un apartado propio: total fuera del temporizador, cuánto tiene causa apuntada,
  cuánto sigue sin justificar, la media por día, **el desglose por causa** y los últimos días uno a
  uno, con un botón para apuntar lo que falte.

Solo se cuenta desde el día en que configuraste el horario: no se inventa tiempo perdido de antes.

**Objetivo por franja.** Cada franja puede llevar un objetivo en minutos. Sin objetivo se reclama la
franja entera, que para una franja corta (6:00–8:00) es lo natural, pero para tu jornada completa
(7:00–19:00) diría que pierdes diez horas todos los días. Con un objetivo de, pongamos, 120 minutos,
solo cuenta como perdido **lo que falte para cumplirlo**, y en cuanto lo cumples la tarjeta lo dice.

**Huecos que no cuentan.** Los ratos sueltos por debajo del umbral de *Ajustes* (5 minutos por
defecto) no se cuentan: cambiar de bloque o ir al baño no es tiempo perdido.

**Va contigo.** La tarjeta se actualiza al empezar cada bloque, al cerrarlo, al terminar la sesión y
una vez por minuto, así que lo que llevas hecho se descuenta según lo haces.

**Justificar sin duplicar.** Cada justificación queda atada a su rato concreto (07:00–07:30,
08:30–10:00…). Un rato ya justificado deja de ofrecerse, así que no se puede apuntar dos veces:

- Eliges causa y rato; si pones menos minutos que el rato, el resto queda pendiente para otra causa.
  «Todos» apunta todos los ratos pendientes con la misma causa; «Otro rato, sin hora» sirve para
  tiempo que no cae en tus franjas.
- Tras registrar, el diálogo sigue abierto con lo que quede, para repartirlo entre causas, y se
  cierra solo cuando todo está justificado.
- Abajo aparece lo ya apuntado ese día, con papelera para borrar un error. Desde *Historial*, el botón
  de cada día abre el mismo diálogo.
- Solo puede haber un diálogo abierto a la vez (antes, la tarjeta y el aviso al iniciar podían abrir
  dos y registrar lo mismo dos veces).
- Al cargar la app y al sincronizar se quitan los duplicados que ya hubiera: dos registros del mismo
  rato (por ejemplo, desde el móvil y el ordenador) o el mismo registro sin hora repetido en la
  media hora siguiente. Lo quitado queda marcado como borrado para que no reaparezca en otro
  dispositivo.
- «Ahora no» sin haber apuntado nada silencia el aviso hasta el día siguiente; si ya apuntaste algo,
  al próximo inicio vuelve a preguntar por lo que falte.

**Cada minuto se cuenta una sola vez.** El resumen une franjas y registros en lugar de sumarlos:

- Una franja repetida o dos que se solapan no duplican el tiempo perdido (Ajustes avisa del solape).
- Cada minuto perdido se atribuye a **un solo registro**, el más antiguo que lo cubra. Un registro
  repetido, uno hecho en otro dispositivo para el mismo rato o uno que cubre horas en las que sí
  estudiaste (apuntado antes de que llegaran tus sesiones) no suma de más: en *Ya apuntado* aparece
  marcado («no cuenta» o «solo cuentan X min») para que lo borres si quieres.
- Los registros sin hora se descuentan de los primeros ratos libres, y esos ratos ya no se vuelven a
  ofrecer para justificar.
- Con la sincronización activa, antes de abrir el registro se traen las sesiones y registros del otro
  dispositivo, para no apuntar como perdido un rato que allí consta como estudio.

### Tiempo efectivo
Las distracciones que anotas **sin parar el reloj** ahora cuestan. Al terminar el bloque la app te
las lista y te pregunta cuántos minutos te llevó cada una (por defecto dos, configurable), y ese
tiempo **se resta del tiempo efectivo**, porque el reloj siguió corriendo mientras estabas a otra
cosa. Las pausas no descuentan: durante ellas el reloj ya estaba parado.

El resumen de la sesión y el historial muestran ahora el **tiempo efectivo** como cifra principal,
con el tiempo de reloj al lado, y el CSV lleva ambas columnas.

### Pausas guiadas
Pausas cortas con su propio motivo, su duración y **su forma de presentarse**. Se editan en
*Ajustes → Pausas guiadas*. Vienen doce de serie:

| Pausa | Para qué |
|---|---|
| Respiración 4-7-8 | Bajar revoluciones; 6 ciclos |
| Respiración en caja | Cuatro tiempos iguales; 8 ciclos |
| Pausa activa | Ejercicios distintos cada vez |
| Descanso visual 20-20-20 | Descansar la vista |
| **Suspiro fisiológico** | Dos inhalaciones (la segunda, corta) y una exhalación larga: la forma más rápida de bajar la tensión |
| **Coherencia cardíaca 5-5** | Seis respiraciones por minuto, sin retener: calma sin dar sueño |
| **Anclaje 5-4-3-2-1** | Cuando la cabeza no para: 5 cosas que ves, 4 que tocas, 3 que oyes… |
| **Escaneo corporal** | Recorrer el cuerpo y soltar la tensión acumulada |
| **Tensar y soltar** | Relajación muscular progresiva, versión corta |
| **Descarga mental** | Escribir lo pendiente y su siguiente paso para que deje de dar vueltas |
| **Pausa de autocompasión** | Para los días en que todo pesa |
| **Tres logros de hoy** | Recuperar la sensación de avance que el agotamiento borra |

Las ocho nuevas, pensadas para rachas de agotamiento, se añaden solas a quien ya usaba la app; si
borras alguna, no vuelve.

Hay tres formas de presentación:

- **Respiración guiada**, con dos figuras. El **círculo** se abre y se cierra marcando las fases. El
  **cuadrado** —pensado para la respiración en caja— se expande y se contrae, y un punto recorre su
  perímetro: sube por la izquierda al inhalar, **cruza en horizontal por arriba mientras sostienes**,
  baja por la derecha al exhalar y vuelve por abajo en el vacío. El movimiento sigue una curva suave,
  despacio al empezar y al acabar cada fase, como una respiración real. Bajo el reloj van la
  instrucción y sus segundos («Inhala · 3 s») y el ciclo en el que vas («ciclo 3 de 8»). Las fases son
  inhala, segunda inhalación, sostén, exhala y vacío; con 0 se salta una.
- **Pasos.** Instrucciones que van pasando, cada una con sus segundos, y el número de ejercicio.
- **Solo el reloj.** La pantalla de siempre con el texto que tú escribas.

**La duración se mide en ciclos o rondas, no en minutos**, para que ningún ejercicio se corte a
medias: «8 ciclos» de respiración en caja duran exactamente 8 ciclos (128 s), tanto en el plan del día
como al meterla durante la sesión. Si una respiración se configura por minutos, se redondea al número
de ciclos completos más cercano, así que tampoco acaba a mitad de una fase.

Las **pausas activas** pueden sortear ejercicios distintos cada vez: eliges de qué tipos
(estiramientos, movimiento, postura, vista, o mezclados) y cuántos por ronda, y la app los saca del
catálogo de *Ajustes → Pausas guiadas* sin repetir los de la vez anterior.

**Dónde aparecen.**

- **En mitad de un bloque**: botón **«Pausa guiada»** del temporizador (o tecla <kbd>G</kbd>). Eliges
  la pausa y sus ciclos (viene marcada la última que usaste) y el bloque se detiene en ese punto. Al
  terminar la pausa vuelves **al mismo bloque, sin ninguna pregunta**, con el tiempo exacto que le
  quedaba. El bloque queda partido en dos en el historial («pausa guiada en medio» y «continuación»),
  pero cuenta como uno solo en *Tu día*.
- **Al terminar un bloque**, en el mismo diálogo de las distracciones, para meterla antes del siguiente.
- **En el plan del día**, desde *Pausas guiadas*, ajustando ciclos o rondas en vez de minutos.

Cuentan como **descanso**, no como distracción ni como estudio.

### Animaciones de la pantalla de color
Cada tipo de bloque puede tener su animación, que se elige en la *Biblioteca*:

- **Ola**: el borde del color ondula despacio mientras baja. Es la automática para estudiar.
- **Aurora**: luces suaves que se desplazan dentro del color.
- **Pulso**: el color se ilumina y se apaga como una respiración lenta. Es la automática para descansos.
- **Calma**: un brillo que sube y baja muy despacio. La de las pausas por pasos.
- **Ninguna**: color liso.

En las **respiraciones guiadas** el color deja de vaciarse con el tiempo y **sube al inhalar y baja
al exhalar**, junto con el círculo o el cuadrado. Todas las animaciones se pueden apagar en
*Ajustes → Temporizador*, y se desactivan solas si el sistema tiene activada la reducción de movimiento.

### Los bloques, con la sesión ya empezada
Bajo la cabecera hay una **tira con todos los bloques del día** a escala según su duración: los
hechos rellenos, el actual con su progreso y borde blanco, los que vienen en gris. Pulsándola —o con
el botón *Bloques*, o la tecla `B`— se abre el panel de la sesión, donde puedes:

- **cambiar el tiempo** del bloque en curso y de los siguientes, escribiéndolo o con −5 / +5 / +15;
  el bloque en curso **no se reinicia**, solo cambia lo que le queda (y si lo dejas por debajo de lo
  ya transcurrido, se da por terminado);
- **reordenar** y **quitar** los que aún no han empezado;
- **añadir** otro bloque de la biblioteca al final, a media sesión;
- **saltar** el bloque en curso, con confirmación, que se guarda como saltado.

Abajo ves cuánto queda de sesión y a qué hora terminarías, recalculado a cada cambio.

### Distracciones
- **Un bloque iniciado no se puede reiniciar: solo pausar.** Cada pausa se registra como una
  distracción con **su propio cronómetro**, que se va sumando.
- **Pausar cuesta a propósito.** Al pulsar pausa aparece una confirmación en la que el botón tarda
  unos segundos en habilitarse —mientras el reloj sigue corriendo— y la opción destacada es *seguir
  estudiando*; así una pausa impulsiva da tiempo a pensarla. También puedes fijar un **tope de pausas
  por bloque**: al llegar, el aviso es más insistente y el contador de la cabecera se pone en rojo
  (no te impide pausar, pero lo ves). Ambas cosas se ajustan o se desactivan en *Ajustes*, y en la
  ventana miniatura la confirmación son dos toques sobre el mismo botón.
- Al reanudar eliges la razón: puedes marcar varias y añadir un detalle escrito. Lo que marques se
  guarda aunque cierres con Esc.
- Botón **+ Distracción** para anotar una sin parar el reloj (también pregunta la razón, y eso se
  puede desactivar en *Ajustes* si prefieres que sea un solo toque).
- Al terminar cada bloque, la app **pregunta por las distracciones que no se registraron** (cuántas,
  cuánto tiempo aproximado y por qué).
- **Las razones las defines tú.** En *Ajustes → Razones de distracción* se crean, renombran,
  reordenan y borran; también puedes crear una sobre la marcha desde el propio diálogo. Al
  renombrar una, el cambio se ve en todo el historial.
- Nada queda cerrado: en el historial puedes **cambiar la razón de una distracción, corregir su
  tiempo, borrarla o añadir la que se te olvidó** en su momento.

### Tu día: en qué se fue el tiempo
En la tarjeta *Estudio de hoy* de la pantalla principal aparecen los tipos de bloque con más tiempo y
el botón **«En qué se fue el día»**, que abre la vista completa del día:

- **Cifras**: estudio efectivo (y % del objetivo), descansos, distracciones y bloques, o el tiempo
  fuera del temporizador si tienes horario.
- **Reparto del día**: una barra con el estudio efectivo de cada tipo de bloque (Estudio profundo,
  Repaso ANKI…) con sus colores, más descansos, distracciones y tiempo fuera del temporizador. Debajo,
  cada tramo con su tiempo y su porcentaje.
- **Por materia**: el estudio efectivo de cada tema, de más a menos; «Sin tema» va al final.
- **Línea del día**: cada bloque en su hora, para ver los huecos de un vistazo.
- **Bloques**: la lista en orden, con hora, tema, distracciones y tiempo efectivo.

Incluye la sesión en curso y se actualiza sola mientras estudias. Con las flechas se pasa a días
anteriores, y en *Historial* cada día tiene un botón «Ver el día» que abre la misma vista.

### Modo juego: avatar y vidas
Un empujón de videojuego, que se puede apagar en *Ajustes → Avatar y vidas*.

- **Avatar** en **pixel art**, al estilo de los retratos de Stardew Valley: un médico o una médica con
  pijama o bata (con placa y bolígrafo) y el fonendo colgado del cuello. Retrato de 48 × 52 píxeles con
  luz desde arriba a la izquierda, sombras más frías y brillos más cálidos, contorno suave del lado de
  la luz, mechones y brillo en el pelo, y ojos con iris y destello.
  Se elige hombre o mujer, tono de piel, **peinado** (con miniatura de cada uno), color de pelo y de
  ojos, ropa y gafas. Los peinados van **por género**:
  - Hombre: corto, raya al lado, tupé, hacia atrás, degradado, pinchos, rizado, afro, rapado, con
    entradas, calvo, media melena y moño.
  - Mujer: melena lisa, melena ondulada, con flequillo, media melena, bob, pixie, coleta alta, moño,
    dos trenzas, trenza de lado, rizos largos, afro, rapado, ondas largas con raya, ondas cortas,
    rizos a los hombros, rizos cortos, ondas medias con volumen y rizos con volumen.
  - Ropa: pijama azul, verde, granate o **morado**, bata blanca o negro.
  - **Pijama rosa** y personalización del uniforme: escote (pico, redondo o mao), ribete de color,
    bolsillo con bolígrafos, linterna, libreta o tijeras, camiseta de manga larga debajo, color del
    pantalón y tarjeta identificativa con cinta de color.
  - **Vello facial** en el hombre: afeitado, barba de 3 días, bigote, perilla, candado, barba corta o
    completa.
  Su cara cambia: contento, con dolor al perder una vida o KO sin vidas. En tamaños pequeños (cabecera
  del temporizador, sala) se muestra solo la cabeza. Los avatares guardados con peinados antiguos se
  pasan solos al equivalente nuevo. Los corazones también son de 8 bits.
- **Vidas por día** (10 por defecto; de 1 a 10). El día de estudio empieza a las 4:00, así que una
  noche larga no lo corta. **Lo que pierdes en una sesión sigue perdido en la siguiente.** Hay
  **medios corazones**:
  - **Pausa**: ½ al empezarla (**la primera del día es gratis**) y, **mientras dura, ½ más cada 3 min**
    (en modo amable, cada 6). En la pantalla de pausa se ve cuánto falta para el siguiente («−½ ❤ en
    2:10») y sale una etiqueta junto a los corazones cada vez que resta. Los minutos se cambian (o se
    quita, con 0) en Ajustes.
  - **Distracción rápida**: 1.
  - **Distracciones declaradas** al terminar un bloque: 1 cada una, o ½ si duraron menos de un
    minuto de media.
  - Las pausas guiadas, los descansos y el tiempo entre sesiones no cuestan.
- **Recuperar vidas** (se puede desactivar):
  - **Pausa guiada completa**: +½. Descansar bien cura.
  - **Regeneración**: +1 por cada **45 min de estudio efectivo seguidos sin perder vidas**. La
    tarjeta dice cuánto falta.
  - **Regalo de tu pareja**: en el diálogo de ánimos, *Regalar una vida* (una al día). Cuenta aunque
    tengas la app cerrada; la animación sale al abrirla.
- **Escena del golpe**: al pulsar *Pausar* o *+ Distracción* (y al declarar distracciones), antes del
  registro el avatar aparece **de cuerpo entero** y recibe el golpe: algo le cae encima según la razón
  (📱 móvil, 💤 sueño, 🗣️ ruido…), retrocede parpadeando, un corazón sale volando y se rompe en
  píxeles y aparece el «−1» o «−½». Con la pausa se sienta en el suelo, agotado. Con la última vida
  cae **KO** al suelo con estrellitas. Se salta con un toque y se puede desactivar en Ajustes. Al
  recuperar una vida sale un aviso pequeño con el avatar celebrándolo, sin interrumpir.
- En el temporizador, arriba a la izquierda, el avatar y los corazones del día (en dos filas de 5).
  **Sin vidas, el reloj no se para.**
- Al terminar, el resumen dice con cuántas vidas empezaste y con cuántas te quedas para hoy, las
  perdidas, las recuperadas y los bloques perfectos. La tarjeta *Modo juego* de la pantalla principal
  enseña las vidas de hoy.
- Las vidas se guardan como un **registro de pérdidas y ganancias**, no como un contador: si estudias
  en el móvil y en el ordenador el mismo día, se suman bien al sincronizar.
- En la sala, tu pareja ve tu avatar y tus vidas («❤️ 6½/10»), y tú los suyos.
- **Escena de estudio**: durante el bloque, debajo del reloj, tu avatar estudia sentado a su mesa con
  el libro abierto delante y las manos encima: cada pocos segundos la mano derecha coge la esquina y
  **pasa la página**. Respira y parpadea, con el móvil boca abajo y un subrayador al lado. **Lo que hay
  en la mesa cambia con la hora**: por la mañana, zumo de naranja y un rayo de sol; a mediodía, una
  manzana y agua; **por la tarde, un café humeante**; por la noche, el flexo encendido y una infusión
  caliente; de madrugada, agua y un despertador. En pausa se levanta (⏸️), en los descansos se estira (☕), entre
  bloques espera de pie (✔️) y en el último minuto aparece 🏁. **Si estáis en la misma sala, tu
  pareja estudia en la mesa de al lado**, con lo que esté haciendo en ese momento. Se desactiva en
  Ajustes.
- **El reloj no se mueve**: sigue en la mitad de la pantalla. La escena va en el hueco entre el
  subtítulo y los controles; si no cabe (pantallas anchas y bajas), pasa a la esquina inferior
  (izquierda o derecha, la que tenga más sitio) junto a los controles, tan grande como quepa; si
  tampoco, en pequeño bajo el subtítulo; y si tampoco hay sitio (móvil en
  horizontal), se oculta. Nunca tapa el reloj. En las pausas guiadas se oculta para dejar la
  respiración en el centro.
- **La escena del golpe sale de la mesa**: el avatar está sentado, se levanta y recibe el golpe (o se
  estira con los ojos cerrados y se queda tranquilo con un café ☕ si es una pausa, o cae KO al lado de
  la mesa), siempre en el centro de la pantalla.

- **Causa antes del golpe**: al pulsar *+ Distracción* sale un menú pequeño encima de los controles
  con las causas (📱 Móvil, 🔔 Redes, 🗣️ Ruido, 💭 Pensamientos, 🍔 Hambre, 🚽 Baño, 💤 Sueño, 💢 Otro,
  Sin causa). Un toque y lo elegido es lo que golpea al avatar; no hay más preguntas después. Si no
  eliges nada en 8 s, se cierra solo y el golpe es genérico (⚡). Se puede desactivar: entonces el
  golpe va primero y la razón se pregunta después, como antes.
- **Levantarse de la mesa**: la escena del golpe va por fotogramas: sentado → se incorpora detrás de
  la mesa → dos pasos hacia fuera → de pie en el centro → golpe.
- **Golpes de tu pareja**: si tu pareja se distrae o pausa, en tu pantalla su avatar lo recibe en su
  puesto de la escena (tiembla, se estira o cae KO) con una etiqueta pequeña al lado («−1 📱»). Sin
  mensajes ni ventanas. Fuera del temporizador, tiembla su avatar de la tira de la sala.

### Misiones, racha y logros
- **Misiones del día**: 3 cada día (las mismas en tus dispositivos), por ejemplo «Termina 2 bloques sin
  distraerte con el móvil», «Haz una pausa guiada completa», «Empieza antes de las 9:00» o «Suma 3 h de
  estudio efectivo». Cada una cumplida da **+1 vida**, y no se cobra dos veces aunque uses dos
  dispositivos. Se ven en la tarjeta *Modo juego* con su progreso.
- **Racha** 🔥: días seguidos con tu objetivo de horas efectivas (5 h por defecto; se cambia en Ajustes).
  **Un día fallado por semana se perdona** (comodín).
- **Logros** 🏅: 16 insignias que se desbloquean solas (primer bloque, sesión perfecta, 10/100/500 h,
  jornada maratón, especialista en una materia, rachas de 7 y 30, al alba, búho, 10 pausas guiadas, 10
  misiones, meta conjunta, revivir a tu pareja, saber parar). Al conseguir uno suena una fanfarria.
- **Fin de jornada** 🌙: resumen del día contado línea a línea con sonido (horas efectivas, materias,
  vidas, misiones, racha, meta conjunta y logros de hoy). Desde la tarjeta, o solo al terminar una
  sesión pasadas las 21:00 (una vez al día).
- **Sonidos 8 bits**: golpe, corazón roto, pasos, curación, misión, logro, recuento y golpe de tu
  pareja (muy suave). Se silencian aparte en Ajustes.
- **Modo amable** 🌱: si un día te quedas sin vidas dos veces (o pierdes 7), la app no te castiga más:
  te propone una pausa de recuperación y, el resto del día, las pausas no cuestan y las distracciones
  cuestan la mitad. También se activa a mano con *Día amable*.

### Bloques flexibles
El temporizador no te ata a lo planeado:
- **⏱ Tiempo** (o la tecla T, o doble clic en el reloj): un panel con lo que **queda** del bloque en un
  **deslizador** (de 0 a varias horas, a 0 lo termina), atajos −15/−5/+5/+15/+30/+1 h, los **minutos de
  los bloques siguientes escritos directamente** y el interruptor del **modo flow**.
- **Modo flow**: al llegar a 0 el bloque no se corta; el reloj sigue en **tiempo extra** («+05:12 ·
  tiempo extra») hasta que pulses **✓ Hecho**. Se activa en cada bloque o para todos en Ajustes.
- **✓ Hecho** (o H): termina el bloque ya, como hecho (no saltado), cuando acabas antes.
- Los botones secundarios del temporizador (⏱ Tiempo, 💭 Anotar, pausa guiada, ⧉ miniatura y ☰ bloques)
  son solo iconos con su descripción al pasar el ratón; en pantallas muy anchas llevan también el texto.
- Ya **no se ofrece una pausa** al terminar cada bloque (se puede volver a activar en Ajustes).

### Descansos largos (almuerzo, comida…)
- En **⏱ Tiempo → Descanso largo**: nombre (Almuerzo, Comida, Cena, Café, Siesta, Recado) y minutos,
  **ahora** o **programado a una hora** (a esa hora se mete solo). El bloque en curso se parte y, al
  volver, sigue con lo que le quedaba.
- Al terminar el descanso **no arranca solo**: sale un aviso con un **contador de retraso** (y una
  notificación a los 5 min). Si vuelves con más de 1 minuto de retraso, ese tiempo va al tiempo
  perdido y cuesta vida (½ por cada 5 min); si vuelves a tu hora, «¡Puntual!».
- Los bloques de descanso del plan de 10 min o más funcionan igual.

### Contra el tiempo perdido
- **💭 Aparcar pensamientos** (botón o tecla N): anotas en segundos lo que te ronda («llamar al
  banco») sin parar el reloj y sin coste. En el menú de causas también está «Era un pensamiento:
  anotarlo», que no cuenta como distracción. Se repasan (con casilla de hecho) en el resumen de la
  sesión y en el fin de jornada.
- **💸 Deuda de tiempo**: el tiempo perdido del día (pausas, distracciones, vueltas tardías) es deuda;
  se salda estudiando por encima de tu objetivo diario. La tarjeta *Modo juego* la muestra con su barra
  y, si ya llegaste al objetivo, ofrece un bloque para saldarla. **La que quede sin saldar resta vidas
  al día siguiente** (½ por cada 15 min, hasta 3).
- **😩 Cansancio visible**: con muchas distracciones el avatar tiene ojeras; más aún, párpados caídos y
  pelo revuelto; y la mesa se llena de bolas de papel, envoltorios y folios por el suelo. Se recupera
  con bloques limpios y pausas guiadas. Tu pareja lo ve en tu puesto.
- **⏰ A tu hora**: con el horario activado (Tiempo perdido), la primera sesión de cada franja: si
  empiezas a tu hora (5 min de margen), +30 XP; si llegas tarde, ½ vida por cada 10 min (hasta 2).
- **⚔️ Reto del día con ruleta y liga semanal** (en la sala): durante el día **nadie sabe qué reto
  toca**; se sortea **al terminar el día con una ruleta que giráis los dos**. Cada giro es un número
  al azar que se publica en la sala, y el reto sale de mezclar la fecha con los dos giros: ninguno
  puede saberlo antes ni elegirlo. No sale ninguno de los **3 últimos** y no sigue ningún patrón
  semanal. Los días se sortean en orden; uno sin sortear en 7 días se anula.
  - **Retos** (9): 🧼 pomodoros limpios (cada 25 min seguidos sin pausas ni distracciones cuentan 1:
    un tramo limpio de 2 h son 4, igual que dos de 50 min), 🎯 tramo limpio más largo, ⏱️ más horas,
    ✅ pomodoros de estudio (cada 25 min efectivos dentro de un bloque), ☕ menos descanso por hora,
    🧘 menos distracciones por hora (estos dos, con 2 h mínimo), 🌅 empezar antes, 📵 más tiempo sin
    móvil (minutos en bloques sin distracciones de móvil o redes) y 📈 más horas con estudio (horas
    del reloj con 20 min o más: premia repartir el estudio).
  - **Puntuación**: ganar el reto del día da **3 puntos** de liga y **40 monedas**; empate, 1 punto
    cada uno; si nadie llega al mínimo, nadie puntúa. La liga suma de lunes a domingo.
  - Cada uno calcula sus números en todos los retos y publica los de los días pasados (los de hoy
    no). Cuando hay un día por sortear, sale el botón **🎡 Girar la ruleta** (y un aviso cuando tu
    pareja ya ha girado).
  - En la tira de la sala: la liga con una casilla por día (verde ganado, rojo perdido, amarillo
    empate, 🎡 por sortear), ⓘ con las reglas, corona 👑 para quien va ganando y el **premio pactado**.
  - **📊 Ver puntuación** (en la tira de la sala o en *Ajustes → Sala*, aunque no estés conectado):
    las ligas de las últimas semanas y el detalle de cada día: reto, tu valor, el de tu pareja y los
    puntos.

### Modo habitación
- **Colocar lo de la pared a tu gusto**: en *Cuarto → ✋ Colocar lo de la pared*, arrastra (con el ratón
  o con el dedo) los cuadros, pósteres, la estantería, el reloj, la pecera, la puerta de Moria… a donde
  quieras, sin salirse de la pared. Doble toque en uno lo devuelve a su sitio, y hay un botón para
  devolverlo todo. Ahora las cosas de la pared ya no se quitan unas a otras: puedes tener a la vez el
  póster y el cuadro, o el diploma y la camiseta, y colocarlos donde quieras. Tu pareja ve tu cuarto
  tal como lo colocaste (y si mueves la estantería, el búho se posa donde esté).
- **Encuentros entre mascotas** (con dos o más): cada 4,5 minutos, por turnos, dos se juntan en la
  alfombra medio minuto y hacen algo amistoso según quiénes son. Perros: juegan a perseguirse, se
  saludan nariz con nariz o se echan juntos. Gatos: uno acicala al otro, se saludan o duermen
  acurrucados. Perro y gato: toque de nariz con corazón, siesta pegaditos o juego de pillar. Búho: se
  posa encima del otro y ulula contento.
- **Personalización por pestañas** (*Ajustes → Avatar y vidas*): 👤 Cara y pelo · 👕 Ropa (y los detalles
  del uniforme) · 🎒 Complementos (médico, lo de la tienda y el fondo) · 🐾 Mascotas · 🏠 Cuarto (estilo,
  pared, suelo, cortinas, decoración agrupada por dónde va —pared, ventana, mesa auxiliar, suelo— y el
  clima), con el botón de la tienda siempre a mano.
- **Tienda por secciones**: 🎭 Colecciones (una fila con cada saga o serie), 🏠 Cuartos enteros, 💇 Peinados,
  🪴 Plantas y 🐾 Mascotas; dentro, agrupado en «para tu avatar», «para tu cuarto», «cuarto entero» y
  «para tu mascota», con filtro Todo / Por comprar / Lo mío.
- **Clima real en la ventana** (opcional, en *Ajustes → Avatar y vidas → Clima en tu ventana*): con
  tu ubicación (si das permiso) o una ciudad escrita, la ventana enseña el tiempo que hace donde
  estudias: nubes que se mueven, lluvia (inclinada si hay viento, con gotas en el cristal), llovizna,
  nieve, niebla o tormenta con relámpagos, de día y de noche (solo en el dibujo: ni la ciudad ni la
  temperatura aparecen escritas). Se consulta en [Open-Meteo](https://open-meteo.com) (gratis y sin clave) cada 20 min
  con las coordenadas redondeadas (~1 km). En la sala solo se comparte el tipo de cielo y la
  temperatura: tu pareja ve tu clima en tu ventana y tú el suyo, pero nunca la ubicación.
- **Descansos con su animación**: el avatar hace lo que dice el descanso. ☕ *Café* (o *Descanso*,
  con la botella de agua): pasea de perfil con la taza, se para junto a la ventana a beber y vuelve.
  🏃 *Ejercicio* (o la pausa activa): saltos de tijera y sentadillas detrás de la mesa. 🧘 *Meditar*
  (o las respiraciones): sentado en el suelo con los ojos cerrados. 🍽️ *Almuerzo, comida, merienda*:
  come en la mesa. 😴 *Siesta*: echa una cabezada sobre el libro. 👀 *Descanso visual*: mira por la
  ventana. 🚶 *Paseo* o *Recado*: ha salido. Hay descansos nuevos en la biblioteca (Café, Ejercicio,
  Meditar, Merienda, Siesta y Paseo) y más opciones en «Descanso largo».
- **Varias mascotas a la vez** 🐾: cada una con su especie (gato, perro o búho), su raza, su nombre y sus
  complementos. **Llegan de cachorro y crecen**: cachorro la primera semana, joven hasta las tres y luego
  adulto (se ven más pequeñas y el editor dice cuánto les falta). La primera es gratis; para cada
  mascota más hay que comprar **otro plato de comida** en la tienda (pestaña Mascotas), y los platos
  aparecen en el suelo del cuarto. Cada una sigue su propio horario de paseos.
- **Perfil de cada avatar**: de lado (la escoba, el vuelo y los paseos del descanso) la cabeza es redonda,
  con frente, nariz, labios, barbilla, ojo grande con brillo, ceja y oreja; y cada avatar lleva
  su peinado: melenas, ondas, rizos, afro, coleta, moño, trenzas, bob, pixie, tupé, pinchos, rapado…
- **Gestos en la mesa** (ciclo de unos 1,5 min, cada avatar a su ritmo): escribe con el bolígrafo
  (sale la línea en el libro), se queda pensando con la mano en la barbilla, coge la taza y da un
  sorbo, y se estira con los brazos arriba; además de respirar, parpadear y pasar página.
- **Mascotas más vivas**: andan en cuatro fotogramas (patas en diagonal, el lomo sube y baja y la
  cola se mueve), el perro respira y el búho se balancea; y el gato, cuando va a la ventana, se
  sienta mirando fuera, mueve la cola, parpadea y a ratos se gira hacia el cuarto.
- **Toca la escena** del temporizador y los puestos pasan a ser **cuartos en grande a cada lado del
  reloj**: el tuyo a la izquierda y el de tu pareja a la derecha, **en espejo**. Toca un cuarto para
  volver a la vista pequeña. El reloj sigue centrado (algo más contenido para dejar sitio). Si la
  pantalla no tiene sitio a los lados (móvil), se queda la vista pequeña.
- Cada cuarto va en su **ventana-marco de cristal**: deja pasar el color del bloque y los bordes del
  cuarto se funden con él, para que no choque con el temporizador ni quede «flotando» sobre el color.
- Dentro: pared con friso y rodapié, suelo, **ventana con el cielo de la hora** (sol por la mañana,
  nubes a mediodía, atardecer naranja, cielo morado por la noche, luna y estrellas de madrugada, y la
  ciudad con luces encendidas), tu mesa con todo lo de la escena y tu mascota.
- **Personalizable** en *Ajustes → Avatar y vidas → Tu cuarto*: color de pared (6), suelo (madera,
  baldosa, moqueta), cortinas (5) y decoración: estantería, planta y reloj de pared (con la hora de
  verdad) desde el principio; y desbloqueables: póster de anatomía (nivel 3), diploma (8), alfombra
  (11), lámpara de pie (15, se enciende de noche), pizarra con apuntes (16), guirnalda de luces (20),
  pecera con pez (22) y foto de los dos (logro «Equipo»). Tu pareja ve tu cuarto tal como lo decores.
- **Entrada en la sesión**: al empezar una sesión, el cuarto está vacío (y en penumbra si es de noche),
  tu avatar entra andando, enciende el flexo, deja su bebida en la mesa y se sienta a estudiar
  (unos 3 s). Cuando tu pareja empieza la suya, en tu pantalla ves lo mismo en su cuarto. También en la
  vista pequeña. Al recuperar una sesión tras recargar no se repite.

### Experiencia, niveles y desbloqueables
- **Experiencia (XP)**, calculada a partir de tu historial (igual en todos tus dispositivos): **1 XP por
  minuto de estudio efectivo**, +20 por bloque sin distracciones, +15 por pausa guiada completa, +100
  por logro y +25 por misión cumplida (las misiones se cuentan en cada dispositivo).
- **Niveles** con título (en femenino o masculino según el avatar): Estudiante de 6º, Aspirante MIR,
  Opositor/a, Opositor/a de hierro, Repasador/a incansable, Máquina de test, Residente en potencia,
  Futuro/a R1, Top 1000, Top 500, Top 100 y Número 1 del MIR. Cada nivel cuesta algo más que el
  anterior: unas 6 h efectivas al día llevan al nivel 30 en unos 4 meses.
- En la tarjeta *Modo juego*: insignia con el nivel, barra de XP, XP de hoy y el próximo desbloqueo. En
  el temporizador, «Nv 7» junto a los corazones (en ordenador). Al subir de nivel suena una fanfarria
  y se anuncia lo que desbloqueas.
- **Desbloqueables** (en el editor del avatar, con candado hasta conseguirlos; la lista está en
  *Logros*):

  | Nivel | Desbloqueas |
  |---|---|
  | 2 | Gorro de quirófano |
  | 4 | Fondo del retrato: biblioteca |
  | 5 | Mascarilla al cuello |
  | 6 | Mascota: gato (duerme sobre tus libros) |
  | 7 | Pijama turquesa |
  | 9 | Fondo: hospital de noche |
  | 10 | Bata con nombre bordado |
  | 12 | Pijama de corazones |
  | 14 | Mascota: perro (se sienta delante de tu mesa) |
  | 18 | Fondo: habitación |
  | 25 | Pijama dorado |
  | 30 | Fonendo dorado |
  | Logro «Búho» | Mascota: búho (posado en el flexo) |
  | Logro «Equipo» | Pin de corazón |

  Tu pareja ve tus desbloqueables (y tu mascota) en la mesa de al lado.

  Las **mascotas tienen su rutina**, animada por fotogramas:
  - **Gato**: duerme respirando, mueve una oreja, levanta la cabeza, abre los ojos y mira a un lado,
    mueve la cola, **se lame la pata**, bosteza, **se estira** y se vuelve a dormir.
  - **Perro**: jadea, mueve la cola, parpadea, mira por la ventana, inclina la cabeza, **ladra**, **se
    rasca la oreja** con la pata de atrás y **se tumba a echar la siesta** (con sus «Zzz»).
  - **Búho**: parpadea, gira la cabeza, **ulula** y bate las alas con un saltito.

  **Razas** (desbloqueables): gato naranja, negro (nivel 8), gris atigrado (10), siamés (17) y calicó
  (23); perro dorado, dálmata (16), carlino (19) y husky (26). **Complementos**: collar (rojo, azul,
  verde o rosa; con cascabel o chapita), **chompa** (granate, azul, verde o a rayas; nivel 13), **lazo**
  (nivel 21) y **nombre** (sale junto a tu nombre en el modo habitación). Se eligen en el editor del
  avatar al escoger mascota.

### Pantalla de inicio

Las tarjetas de «Hoy» se reparten según el ancho: en móvil, una debajo de otra; en tablet, estudio y
tiempo perdido lado a lado, y la sala y el modo juego a lo ancho; en pantallas grandes, tres columnas
arriba y el modo juego a lo ancho debajo (tú y tus vidas · nivel y racha · misiones). Estudio y tiempo
perdido llevan una gráfica de los **últimos 7 días** (con la línea del objetivo; en verde los días
cumplidos). En pantallas estrechas el nombre de cada bloque ocupa su fila entera, sin partirse letra a
letra.

### Tienda 🛍️

Monedas 🪙 para gastar en objetos temáticos. **Salen de la experiencia ganada desde que se abrió la
tienda** (2 XP = 1 moneda); la experiencia de antes no cuenta. **Quedarte sin vidas cuesta 100 monedas**
(cada vez que llegas a 0 en el día; si tienes menos, pierdes las que tengas, sin quedarte en negativo). Si la experiencia baja (porque borras
una sesión o se recorta el historial antiguo), no pierdes monedas. Al cerrar el resumen de una sesión
avisa de cuántas has ganado. Se abre desde la tarjeta del modo juego (**🛍️ Tienda**) y desde los
editores del avatar y del cuarto. Al comprar algo te lo pones al momento; luego se quita y se pone
desde la tienda o desde los editores (lo comprado aparece allí, sin candado).

- **Orgullo y Prejuicio** 🌹: vestido de la Regencia (escote cuadrado con encaje, mangas abullonadas,
  cinta bajo el pecho y falda larga con pliegues), bonete de paja con forro, ramillete y lazo, levita de
  caballero con corbatín, sombrero de copa, cuadro de Pemberley, rosas en la ventana y, para la mesa,
  foto de Mr Darcy, juego de té y cartas con pluma y tintero.
- **Mundo mágico** 🪄: eliges tu **casa** (escarlata y oro, verde y plata, azul y bronce o amarillo y
  negro) y sus colores salen en la bufanda, la corbata de la túnica, el estandarte (con su animal) y
  la chompa de la mascota. Además: sombrero de mago, gafas redondas, escoba voladora, pelotita dorada
  con alas que revolotea por el cuarto y varita con libro de hechizos para la mesa.
- **One Piece** 🏴‍☠️: chaleco rojo con pantalón corto azul, sombrero de paja con su cinta roja,
  bandera pirata, cofre del tesoro, timón, mapa del tesoro y carne con hueso para la mesa.
- **River Plate** ⚽: camiseta blanca con la banda roja (de arriba a la derecha a abajo a la izquierda,
  vista de frente), bufanda roja y blanca, banderín, pelota, póster del Monumental de noche, camiseta
  enmarcada, trofeo para la mesa y camiseta de la banda para la mascota.
- **Haikyuu** 🏐: camiseta de vóley negra y naranja con el 10, balón de vóley, estandarte «¡Vuela!»
  con el cuervo y la camiseta del 10 enmarcada.
- **El Señor de los Anillos** 💍: capa élfica con el broche de hoja, el anillo único en su cojín, mapa de la
  Tierra Media, espada élfica que brilla azul, frasco con la luz de una estrella (palpita en la mesa),
  bastón del mago y la **puerta de Moria**: va en la pared como la puerta del cuarto (en el sitio del
  diploma), con los árboles, el arco, la corona de siete estrellas y la estrella en mithril que se enciende
  de noche; al llegar a estudiar entras por ella.
- **Cuartos famosos** 🏠: cambian todo el fondo del cuarto (pared, suelo, ventana y lo fijo), con tus
  objetos encima. Se cambian en *Tu cuarto → Cuarto*. **Cuarto con tragaluz** (Hey Arnold!: tejado
  inclinado de cristal con el cielo y el clima reales, ventana a juego (marco oscuro y retícula, sin cortinas), paredes azul violeta, sofá cama azul con la manta
  a cuadros, equipo de música y el mando en la pared), **agujero hobbit**, **gimnasio de vóley** y
  **sala común del castillo**.
- **Friends** ☕: **apartamento de Mónica** (paredes moradas con molduras, ventanal de cuarterones con la
  barandilla del balcón, cocina blanca con remate turquesa y cazuelas colgadas, nevera con imanes y la
  puerta con el marco dorado de la mirilla) y **la cafetería del sofá naranja** (rótulo con su nombre,
  barra con cafetera, pizarra del menú, lámparas de luz cálida, sofá capitoné con mesita y tazas); y
  para cualquier cuarto: marco de la mirilla, taza gigante, pingüino de peluche, futbolín y el pollito y
  el pato, que pasean por el suelo.
- **Amélie** 🎠: **el piso rojo y verde de Montmartre** (zócalo verde, lámpara verde, cama roja y los
  cuadros del perro y del pato con collar), vestido rojo con rebeca verde, bob con flequillo cortito,
  gnomo de jardín viajero, crème brûlée, lámpara del cerdito, cuadro del pato, cuadro de la comida en la
  barca, caja de los tesoros y álbum de fotomatón.
- **Ted Lasso** 🍪: **el vestuario del equipo** (taquillas con camisetas, banco y «BELIEVE»), chaqueta y
  visera del entrenador, cartel «BELIEVE», caja de galletas, diana de dardos y balón.
- **Navidad** 🎄: **el salón de Nochebuena** (chimenea con fuego, guirnalda, velas y calcetines), árbol con
  luces y regalos, calcetines, corona, nieve en la ventana, chocolate con galleta de jengibre, muñeco de
  nieve, gorro de Papá Noel y jersey navideño.
- **Mejoras del cuarto** 🛋️: escritorio de nogal (también la mesa auxiliar), lámpara verde de banquero
  (sustituye al flexo), alfombra persa, estantería MIR (un libro por asignatura con al menos 1 h, más
  alto con más horas y dorado desde 50 h; tu pareja ve la tuya), neón «MIR 2027», lámpara de lava y
  vistas para la ventana (Madrid, mar, montaña, Nueva York y la aldea de los hobbits), con el clima real.
- **Para el avatar, en las colecciones** (v61): cicatriz del rayo (mundo mágico), cicatriz bajo el ojo
  (piratas), cinta de deporte (vóley), diadema élfica (Tierra Media), delantal de la cafetería (Friends),
  gafas de un cristal rojo y otro azul, parche y labial rojo (Twin Peaks), gorra de camionero y ojos
  ahumados (Stranger Things), gafas de pasta (The Office), tupé eléctrico del vecino (Seinfeld), gafas
  de sol y brillo rosa (Notting Hill) y colorete (Orgullo y prejuicio). En «Peinados y maquillaje»,
  además: delineado de gato, pecas y purpurina. Todo se ve de frente y de perfil.
- **Twin Peaks** 🌲: **la habitación roja** (cortinas rojas, suelo de zigzag, estatua de mármol, sillones
  negros y lámpara de pie; sin ventana), traje de agente especial, cartel de bienvenida al pueblo, alfombra
  de zigzag, café y tarta de cerezas, grabadora de bolsillo y el leño.
- **Stranger Things** 💡: **el salón del abecedario** (friso de madera, papel pintado y el abecedario con
  una bombilla de colores sobre cada letra que se enciende y se apaga, sofá de flores), camiseta del club
  de rol, abecedario con luces para cualquier pared, plato de gofres y walkie-talkie.
- **The Office** 📎: **la oficina de la papelera** (techo de placas con fluorescentes, persianas, letrero,
  cubículos, dispensador de agua y moqueta gris), grapadora en gelatina, premio de la oficina y la taza
  del mejor jefe del mundo.
- **Seinfeld** 🥨: **el apartamento del cómico** (paredes crema, la bici colgada, la cocina con las
  cajas de cereales encima de los armarios y la puerta), camisa con chorreras, bici colgada para cualquier
  pared, cajas de cereales, figurita del superhéroe y la parte de arriba del muffin.
- **Notting Hill** 📘: **la librería de viajes** (una librería de madera entera con cornisa, tres cuerpos
  de baldas, bola del mundo, escalera, letrero azul, escaparate y mesita con libros), la puerta azul (sustituye a la puerta del cuarto y entras por ella; no a la vez que la de
  Moria), póster de la película de ciencia ficción, zumo de naranja y guía de viaje.
- **Series de médicos** 🩺: **despacho del diagnóstico** (paredes de cristal, pizarra del diagnóstico
  diferencial con el lupus rodeado, guitarra roja), pelota gigante roja y gris, guitarra roja y el perro
  disecado del conserje.
- **Peinados famosos** 💇 (para cualquiera, de frente y de perfil): The Rachel (Friends), dos moños de
  princesa (Leia), bob con flequillo recto (Mia Wallace), rizos de diva (Marilyn), tupé del rey del rock
  (Elvis), flequillo casco (Beatles), pinchos de guerrero (Goku) y mullet ochentero. Al quitarlo vuelve
  el peinado que tenías.
- **Decoración** 🪴: plantas para el cuarto. En la tienda: monstera, palmera kentia, ficus lira y olivo
  (rincón de la planta), potus colgando de la estantería, orquídea y lavanda en la ventana, y bonsái
  para la mesa. Por nivel: cactus con flor (5), suculentas en la ventana (9), cactus de mesa (13) y
  sansevieria (17); aparecen también en la pestaña, con su candado hasta que llegas al nivel.
  - Sitios: una planta grande en el rincón (poner otra cambia la que había), una en el lado derecho
    del alféizar (las rosas van a la izquierda y caben a la vez), el potus arriba de la estantería y
    las de mesa en la mesa auxiliar (hasta 3 cosas).

**Nuevos en esta versión**: cuadro «paseo al amanecer» (el prado con niebla y él caminando con el
abrigo largo y la camisa abierta; la foto de Mr Darcy de la mesa es esa misma escena en pequeño) y
figuritas de la tripulación para la mesa (capitán con sombrero de paja, espadachín y navegante).

**Objetos que se animan** (en el modo habitación):
- **Escoba**: al empezar la sesión la ventana se abre, llegas volando —de perfil, sentado de lado en el
  mango y con las dos manos agarrándolo, el pelo y la bufanda al viento—, la ventana se cierra a tu espalda
  y aterrizas junto a la mesa.
- **Pelotita dorada**: cada 6 minutos cruza por delante y tu avatar se levanta a atraparla; una vez lo
  consigue («✨ ¡Atrapada!») y la siguiente se le escapa.
- **Carne con hueso** (en la mesa auxiliar): cada 6 minutos el avatar separa el brazo derecho hacia el
  lado (abducción), desde ahí lo estira como goma hasta la carne, cierra el puño y vuelve de golpe; se
  queda un momento con la carne en la mano y luego come («🍖»).
- **Llegada pirata** (con el sombrero de paja, la bandera, el timón o las figuritas): la ventana se abre,
  dos manos estiradas desde lejos agarran el marco y el avatar entra **de cabeza, volando como un
  superhéroe** —de perfil, con los dos puños por delante y las piernas estiradas detrás—, toca suelo con
  un bote y la ventana se cierra. Si también tienes la escoba, se alternan.

**Mascotas que pasean**: cada una sigue un horario de 20–25 minutos. El gato duerme y se acicala en la
mesa, baja, se echa en la alfombra, se va del cuarto, vuelve cruzando por delante, se sienta junto a la
ventana y sube otra vez; el perro pasa de su sitio a la alfombra para una siesta larga, sale, vuelve y
se sienta junto a la ventana; el búho vuela del flexo a la estantería y a la ventana, sale a dar una
vuelta y regresa. En la vista pequeña se queda en su sitio (salvo cuando ha salido).

**Mesa auxiliar**: el cuarto tiene una mesita pegada al escritorio donde caben hasta 3 cosas (foto de
Mr Darcy, té, cartas, varita, carne con hueso, trofeo); al poner una cuarta se quita la más antigua.

Algunos objetos del cuarto comparten sitio en la pared (póster de anatomía, Pemberley, bandera pirata
y Monumental; diploma, estandarte, mapa del tesoro y camiseta enmarcada): al poner uno se quita el otro. Las compras se guardan en los
ajustes, así que viajan con la sincronización.

### Modo cooperativo (en la sala)
- **Meta conjunta**: horas de estudio efectivo entre los dos cada día (12 h por defecto; se cambia en
  *Ajustes → Avatar y vidas*). En la tira *Estudiar acompañado* hay una barra a dos colores con lo de
  cada uno, y en el temporizador, una línea («Juntos hoy: 7 h 20 min de 12 h»). Al cumplirla sale una
  celebración.
- **Racha conjunta** 🔥: días seguidos con la meta cumplida. Cada uno publica sus minutos de los
  últimos días y el móvil guarda lo que ha visto del otro, así la racha no se pierde aunque un día no
  coincidáis conectados.
- **Revivir**: si tu pareja se queda sin vidas te llega un aviso, y en *Ánimo* el regalo de vida pasa a
  ser «💔 Revivir a …».

### Tiempo entre sesiones
Desde que termina una sesión hasta que empieza otra, la tarjeta *Estudio de hoy* va contando
(«40 min desde tu última sesión»). **Al empezar la siguiente**, la app pregunta qué fue ese rato:

- **Seguí estudiando**: es una **ampliación** del cronómetro anterior; se añade como continuación del
  último bloque y cuenta como estudio.
- **Descanso**: cuenta como descanso.
- **Distracción**: va a tus distracciones (con su razón, si la pones) y justifica ese rato en el
  tiempo perdido con la causa «Distracción entre sesiones».

Se puede repartir: por ejemplo 15 minutos de ampliación, 10 de descanso y el resto de distracción
(en ese orden: primero lo que seguiste estudiando). «Ahora no» lo deja para luego: queda en la
tarjeta con un botón *¿Qué fue?*. Solo se pregunta por huecos del mismo día y a partir de 3 minutos
(ajustable en *Ajustes → Distracciones*, donde también se puede desactivar).

### Historial
La pestaña *Historial* se agrupa **por día o por semana**, y eliges el periodo (7, 14, 30, 90 días o
todo). Con eso tienes:

- Un **resumen**: estudio del periodo, media por día activo, distracciones y tiempo perdido,
  distracciones por hora de estudio, **racha de días seguidos** y lo que llevas hoy frente al
  objetivo.
- Un **gráfico** por día o por semana, con el tiempo de distracción apilado en rojo, la **línea del
  objetivo** y en verde los días (o semanas) que lo cumplen.
- **Causas de las distracciones**, **reparto por tipo de bloque** y **horas por tema**, para ver
  dónde se va el tiempo. Arriba puedes **filtrar por tema** y quedarte solo con una asignatura.
- **Cuándo te distraes**: distracciones por hora del día, útil para colocar los bloques duros en tus
  mejores horas.
- Cada día o semana muestra sus totales, y cada sesión se **despliega** para ver bloque a bloque sus
  distracciones, con la hora, el tipo (pausa, sin parar el reloj, añadida) y la razón.

Los **objetivos** diario y semanal se ponen en *Ajustes*. Y desde *Historial* puedes exportar a CSV
(para Excel) tanto los bloques como las distracciones, una fila por cada una.

### Ventana miniatura (Picture in Picture)
Con el botón *Miniatura* o la tecla `P` sacas una ventana pequeña, siempre visible sobre las demás
aplicaciones, con el reloj, la pantalla de color que se vacía, el botón de pausa y el contador de
distracciones cuando está pausado.

- En Chrome y Edge de escritorio usa *Document Picture-in-Picture*: la miniatura es interactiva.
- En el resto, se usa un vídeo en PiP: el **botón de pausa del reproductor pausa el temporizador**.

**Se puede configurar qué se ve en ella**, desde *Ajustes → Ventana miniatura* o con el botón `☰` de
la cabecera del temporizador (útil a mitad de sesión, porque los cambios se aplican al momento con
la miniatura abierta). Puedes quitar el reloj, el nombre del bloque, el cronómetro de la pausa, el
contador de distracciones o el botón de pausa, añadir el «Bloque X de N», y elegir el fondo: que se
vacíe con el tiempo, color fijo o solo negro. Si quitas el botón de pausa y las distracciones,
desaparece también la barra inferior y la miniatura queda limpia del todo.

### Estudiar acompañado
Opcional, encima de la sincronización: una **sala** donde dos personas ven en qué anda la otra y
acuerdan descansos a la misma hora.

Los dos tenéis que usar **el mismo proyecto** de Supabase (le pasas la URL y la clave *anon*), cada
uno con su cuenta. Se ejecuta una vez más de SQL —el botón *Ver el SQL de la sala* lo da hecho— que
crea `room_presence` con sus reglas: **solo puedes escribir tu propia fila**.

Después se entra **desde la pantalla principal**: arriba del todo hay una tira *Estudiar
acompañado* con el botón para entrar en una sala; los dos ponéis el mismo código. Esa misma tira
muestra quién está dentro y qué está haciendo, y lleva los botones de proponer descanso, cambiar tu
nombre y salir. **El nombre se recuerda**, así que solo lo escribes la primera vez: sigue ahí al
recargar, al salir de la sala y al volver a entrar (que además te propone el último código usado).
En *Ajustes → Estudiar acompañado* está lo mismo junto al SQL, por si prefieres tenerlo allí.

- **Durante la sesión** aparece arriba una píldora con lo que está haciendo el otro («Ana · Repaso
  ANKI · 24:40»), y un botón **Descanso juntos**.
- **Proponer un descanso**: eliges cuándo (en 1, 5, 10 o 15 minutos) y cuánto dura. Al otro le llega
  un aviso —con sonido y, si tiene la pestaña detrás, notificación— para **aceptar o rechazar**.
- Si acepta, el descanso se coloca en los dos a la **misma hora exacta**: se guarda el instante
  absoluto, así que da igual que el aviso tarde unos segundos. Si el bloque en curso terminaba más
  tarde, **se parte**: acaba justo a la hora acordada y el resto se retoma después del descanso, sin
  perder tiempo de estudio.
- En el plan del día también ves una barra con el estado del otro.

**Lo que se comparte y lo que no.** En la sala solo se publica el estado mínimo: nombre, bloque
actual, cuándo termina, si estás en pausa y las propuestas. Tu historial, tus temas y tus
distracciones se quedan en tu fila privada de la sincronización, que nadie más puede leer.

**Límites.** Cada app consulta la sala cada 8 segundos (4 mientras hay una propuesta en el aire), así
que un aviso puede tardar ese poco en aparecer. Si el móvil del otro se duerme o pierde cobertura,
su estado envejece y pasa a mostrarse como **desconectado**. Y ojo con la regla de lectura: cualquiera
con cuenta **en tu proyecto** y que sepa el código puede leer la presencia de esa sala; con dos
personas de confianza no es problema, pero no pongas el código a la vista de nadie más.

### Ánimos (como los guiños de MSN)
Dentro de la sala podéis mandaros **mensajes cortos de ánimo** con emoji y un efecto en pantalla.
Se envían con el botón **Ánimo** de la tarjeta de la sala, con el corazón de la cabecera del
temporizador o con la tecla <kbd>A</kbd>.

- **Doce predefinidos que salen con un toque**: «¡Tú puedes!», «Estoy contigo», «El MIR es tuyo»,
  «Abrazo virtual», «Te estoy viendo… ¡a estudiar!», «¡Zumbido!»…
- **O uno propio**: emoji, texto (hasta 80 caracteres), efecto y color, con un botón *Probar aquí*
  para verlo antes de mandarlo. Los últimos que escribes quedan a mano para repetirlos.
- **Efectos**: *destello* (la pantalla se tiñe un momento del color elegido), *lluvia* de emojis,
  *latido* (el emoji late en grande), *confeti* y *zumbido*, que hace temblar la pantalla y vibrar
  el móvil, como el de MSN. Cada uno con su sonido.

**Si la app está a la vista**, la animación sale al momento, también encima del temporizador a
pantalla completa. **Si está minimizada**, llega una notificación (hay que activarlas en ese
dispositivo; el diálogo lo ofrece) y las animaciones **esperan a que vuelvas**: al abrir la app se
reproducen en orden, como los guiños que te encontrabas al volver al ordenador. Al que lo envió le
aparece un aviso cuando el otro lo ha **visto**.

Para que no se conviertan en spam hay un margen de unos segundos entre envíos. Un ánimo sigue
publicado 12 horas, así que llega aunque el otro abra la app más tarde; un dispositivo recién
conectado no reproduce los antiguos. Viajan por la misma sala (la fila de presencia de cada uno),
así que no hace falta nada nuevo en Supabase.

Con las **notificaciones push** (siguiente apartado) los ánimos y las propuestas de descanso llegan
aunque la app esté cerrada o el móvil bloqueado. Sin ellas, la app solo recibe mientras está abierta
(en segundo plano en el ordenador, con hasta un minuto de retraso); en el móvil, si el sistema la
congela, el ánimo aparece al volver a abrirla.

### Notificaciones push
Para que los avisos lleguen **con la app cerrada** hace falta una pequeña función en vuestro proyecto
de Supabase. Se instala **una sola vez por proyecto** (basta con que lo haga uno de los dos) y no hay
que crear ni copiar claves: la función genera las suyas la primera vez.

1. **SQL.** En Supabase → *SQL Editor*, ejecuta el SQL de *Ajustes → Sincronizar → Notificaciones
   push → Ver el SQL*. Crea dos tablas privadas (`push_subscriptions` y `push_config`) con RLS
   activo y sin reglas: solo la función puede leerlas.
2. **Función.** En Supabase → *Edge Functions* → *Deploy a new function* → *Via Editor*: nómbrala
   **`mir-push`**, pega el código de *Ver el código* (es `docs/supabase/functions/mir-push/index.ts`)
   y pulsa *Deploy*. Deja activada la verificación de JWT, que viene por defecto.
   Con la línea de comandos de Supabase también vale: desde `docs/`,
   `supabase functions deploy mir-push --project-ref <tu-proyecto>`.
3. **Cada dispositivo.** En *Ajustes → Sincronizar → Notificaciones push*, **Activar en este
   dispositivo** y **Enviar una prueba**.

Qué se envía por push: los **ánimos** y las **propuestas de descanso**, solo a la otra persona de la
sala y solo si quien lo envía está en ella. Si la app está a la vista no sale la notificación (ya
está la animación en pantalla) pero la app consulta la sala al instante. Si llegan el push y el
aviso de la propia app, el segundo sustituye al primero sin volver a sonar.

**iPhone y iPad:** el push solo funciona con la app **añadida a la pantalla de inicio** (Compartir →
Añadir a pantalla de inicio, iOS 16.4 o posterior) y abierta desde ahí; en Safari normal no está
disponible.

Por dentro: la función no tiene dependencias; cifra cada mensaje según el estándar Web Push
(RFC 8291, `aes128gcm`) y lo firma con VAPID (RFC 8292) usando WebCrypto. Solo envía a los servicios
push de los navegadores (Google, Mozilla, Apple, Microsoft), borra las suscripciones que el navegador
da de baja y recorta los mensajes a un tamaño seguro.

### Atajos durante la sesión
| Tecla | Acción |
|---|---|
| `Espacio` | Pausar / reanudar (la pausa cuenta como distracción) |
| `F` | Modo flow: al llegar a 0 el bloque sigue contando |
| `H` | Hecho: terminar el bloque ya |
| `+` / `↑` | Sumar 5 minutos al bloque |
| `−` / `↓` | Quitar 5 minutos al bloque |
| `T` | Ajustar el tiempo del bloque |
| `D` | Registrar distracción sin parar el reloj |
| `N` | Aparcar un pensamiento para luego |
| `G` | Pausa guiada ahora; después sigue el mismo bloque |
| `B` | Bloques de la sesión: tiempos, orden, añadir y saltar |
| `A` | Enviar un ánimo (con la sala abierta) |
| `M` | Silenciar / activar el sonido |
| `P` | Abrir o cerrar la miniatura |
| `C` | Pantalla completa |
| `?` | Ver la lista de atajos (en cualquier momento) |

Cada atajo muestra un **aviso emergente** arriba con la tecla y lo que ha hecho (por ejemplo,
«Modo flow activado» o «+5 min · quedan 35 min»), encima incluso de los diálogos y la pantalla completa.

### Tus datos
Todo se guarda en el `localStorage` del navegador. Si cierras la pestaña a media sesión, al volver te
ofrece **continuarla** (y si estaba en pausa, ese tiempo sigue contando como distracción). En
*Ajustes* puedes **exportar e importar** una copia en `.json`; al importar eliges entre **fusionar**
(lo habitual: añade lo que falte sin tocar lo de aquí) y reemplazar.

### Sincronizar entre dispositivos
Opcional y desactivado mientras no lo configures. Usa un proyecto gratuito de **Supabase** como
buzón: la app no lleva ninguna clave dentro, las introduces tú y se quedan en tu navegador.

1. Crea un proyecto en [supabase.com](https://supabase.com) (plan gratuito).
2. En *Project Settings → API* copia la **Project URL** y la clave **anon public**.
3. Pégalas en *Ajustes → Sincronizar entre dispositivos*.
4. Pulsa **Ver el SQL de la tabla**, copia lo que sale y ejecútalo una vez en el *SQL Editor* de
   Supabase. Crea la tabla `sync_data` y la regla que hace que **cada cuenta solo pueda leer y
   escribir sus propios datos**.
5. Crea una cuenta con correo y contraseña desde la propia app. Si Supabase te pide confirmar el
   correo, confírmalo (o desactiva la confirmación en *Authentication → Providers → Email*).
6. Repite los pasos 3 y 5 en el otro dispositivo, **con la misma cuenta**.

A partir de ahí sincroniza sola al abrir la aplicación y al terminar cada sesión, y tienes un botón
para hacerlo a mano. Si no hay conexión, avisa y lo reintenta la próxima vez; nada se pierde.

**Cómo se resuelven los choques.** No se pisa nada: las sesiones, los bloques de la biblioteca, los
temas, las razones y las plantillas se **unen por identificador**; si el mismo elemento se editó en
los dos sitios gana la edición más reciente; lo que borras en un dispositivo **queda borrado** en el
otro (se guarda constancia del borrado, así no reaparece); el plan del día se toma del dispositivo
que guardó más tarde. Los **ajustes** (horario, avatar, sala, etc.) se resuelven **uno por uno**:
gana el que editaste a mano más tarde, y si ninguno lleva marca, el del servidor. Lo que la app
escribe sola al abrirse (poner al día las monedas o las vidas) no cuenta como edición, así que un
dispositivo con una copia vieja, o con la sesión cerrada un tiempo, ya no puede pisar lo bueno al
volver a entrar. La **tienda** nunca pierde nada: se queda con lo máximo ganado y la unión de las
compras de los dos dispositivos. La sesión que esté corriendo en ese momento es local y no se
sincroniza hasta que termina.

**Sobre la seguridad.** La clave *anon* está pensada para vivir en el cliente: lo que protege tus
datos es la regla de acceso del paso 4, que ata cada fila a tu usuario. Tu sesión se guarda en el
navegador, como la de cualquier web. Si usas un equipo compartido, usa *Cerrar sesión* al terminar.

## Estructura

```
docs/                         Lo que se publica en GitHub Pages
  index.html                  Estructura de la app y de la pantalla del temporizador
  assets/styles.css           Estilos, incluido el vaciado en dos capas
  src/utils.js                Formato de tiempo, contraste de color e iconos
  src/store.js                Persistencia (biblioteca, plantillas, historial, sesión en curso)
  src/audio.js                Sonidos sintetizados con WebAudio (sin archivos)
  src/ui.js                   Modales, avisos y selector de color
  src/reasons.js              Catálogo de razones de distracción y su selector
  src/topics.js               Catálogo de temas o asignaturas y su selector
  src/pauses.js               Pausas guiadas: catálogo, editor, ejercicios y motor de fases
  src/lost.js                 Horario habitual y tiempo perdido fuera del temporizador
  src/notify.js               Avisos del sistema cuando la pestaña no está a la vista
  src/sync.js                 Sincronización con Supabase por API REST, sin dependencias
  src/room.js                 Sala compartida: estado del compañero y descansos acordados
  src/cheers.js               Ánimos entre los dos de la sala: mensajes, efectos y notificaciones
  src/push.js                 Notificaciones push: suscripción del dispositivo y avisos al otro
  src/avatar.js               Avatar en pixel art (SVG) y su editor
  src/game.js                 Modo juego: vidas, recompensas y marcador
  src/between.js              Tiempo entre sesiones: ampliación, descanso o distracción
  supabase/functions/mir-push Función de Supabase que envía los avisos push
  src/library.js              Biblioteca de tipos de temporizador
  src/day.js                  «Tu día»: en qué se fue el tiempo de un día
  src/planner.js              Plan del día: orden, tiempos y plantillas
  src/runner.js               Motor del temporizador y pantalla completa
  src/pip.js                  Ventana miniatura (dos implementaciones)
  src/history.js              Historial agrupado, estadísticas y exportación a CSV
  src/settings.js             Ajustes, miniatura y copias de seguridad
  src/app.js                  Arranque, navegación y atajos
  sw.js                       Service worker: sin conexión, sin quedarse en versiones viejas
  .nojekyll                   Pages publica los archivos sin procesarlos con Jekyll
tools/make-icons.js           Genera los iconos PNG (opcional, sin dependencias)
```

Los iconos ya están en `docs/assets/`. Si cambias el diseño, `node tools/make-icons.js` regenera los
PNG (192, 512 y 180 px) a partir del mismo dibujo, sin dependencias.

**Sobre las actualizaciones:** el service worker pide siempre los archivos a la red y guarda una
copia solo como respaldo para cuando no hay conexión, así que al publicar una versión nueva se ve
con recargar la página. Si además cambias mucho de golpe, sube el número de `VERSION` en
`docs/sw.js` y el `?v=` de las etiquetas `<script>` y `<link>` de `docs/index.html` (los dos tienen
que coincidir).

## Compatibilidad

Probado en Chromium. Pantalla completa, sonido e historial funcionan en cualquier navegador
moderno. La miniatura interactiva requiere Chrome/Edge de escritorio; en los demás se usa la
alternativa con vídeo. Mantener la pantalla encendida depende del soporte de Wake Lock.
