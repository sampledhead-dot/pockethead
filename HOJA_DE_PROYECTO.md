# PocketHead: hoja de proyecto

## Qué es
App web de la familia Sampled Head para crear presets del **Sonicake Pocket Master** (firmware 1.3.x) a partir de una descripción en texto. Usa **Google Gemini** (plan gratuito, con la clave del usuario) para no gastar uso de Claude. Genera archivos `.prst` que se importan con Sonicake Manager o SONICLINK.

## Dónde está
- Repositorio: `sampledhead-dot/pockethead` (rama `main`). Web en GitHub Pages: https://sampledhead-dot.github.io/pockethead/
- Instalable como app (PWA): `manifest.webmanifest`, `sw.js` (primero la red y, sin conexión, la caché `pockethead-v<versión>`), iconos 192, 512 y maskable.
- Dada de alta en **SH-apps** (id `pockethead`): portal (`app.js`, `portal-standalone.html`, `icons/pockethead.png`), escritorio y Android (`desktop/apps.json`, `desktop/icons/pockethead.png`, `android/icons/pockethead`, ajuste en `make-icons.py`).
- Subir una versión nueva = commit en `main` de `pockethead`; subir también `C` en `sw.js` y `VERSION` en `index.html`. Las apps instaladas (Windows, Mac y Android) la descargan solas.
- Sin sh-core todavía: no aparece en «Enviar a…» ni en «Copia de tus datos» de las demás apps. Su biblioteca se exporta e importa en `.json` desde la propia app.

## Funciones (v1.8)
- **Emular un sonido desde audio (v1.8):** tarjeta en Crear. Se sube un audio o vídeo, o se graba con el micrófono (MediaRecorder sin cancelación de eco ni control de ganancia), y se elige el inicio y la duración (3–30 s). Se recorta y se pasa a mono a 16 kHz (OfflineAudioContext) y `analyzeAudio()` mide en el dispositivo:
  - nivel y factor de cresta (distorsión o compresión);
  - reparto espectral en 6 bandas, centroide y planitud entre 1 y 5 kHz;
  - caída en dB/s tras los golpes y cola hasta −20 dB (reverb o sustain);
  - repeticiones de los ataques entre 80 y 1000 ms (delay o ritmo);
  - trémolo de 2,5 a 12 Hz y filtro modulado de 0,8 a 6 Hz (wah o phaser);
  - estéreo (correlación L/R) y tono con YIN a 8 kHz: tonalidad (Krumhansl) y nota más grave.
  **Gemini** recibe el WAV de 16 kHz (`inline_data`) más el análisis. **Claude** recibe solo el análisis («no puedes oír el audio»). La IA devuelve además `detectado` y `confianza`. Probado con señales sintéticas: detecta el delay de 350 ms frente al ritmo de 600 ms, el trémolo de 5 Hz, la distorsión (cresta de 2,5 dB frente a 13) y Re mayor con D2 como nota más grave. Con música real no se ha probado.
- **Respaldo automático (v1.7):** «Si la IA elegida falla, probar con la otra» viene **activado por defecto** (`cfg.aiFallback !== false`). En la v1.6 venía desactivado y el usuario, con la clave de Claude puesta y probada en Android, se quedó sin preset cuando Gemini agotó el cupo.
- **Cupo diario de Gemini (v1.7):** ante un 429 «per day», el modelo se guarda en `pockethead.agotados` hasta la hora que indica Google (RetryInfo o «retry in…») y se salta en las peticiones siguientes. Si no queda ningún modelo con cupo, falla al momento (o pasa a Claude) diciendo a qué hora vuelve.
- El informe incluye `proveedor`, `usar_la_otra_si_falla`, `clave_gemini`, `clave_claude` (sí o no, nunca la clave) y `modelo_claude`. Si falla y no hay otra clave, el mensaje lo aconseja y recuerda que cada app guarda sus ajustes por separado.
- **Dos IA (v1.6):** en Ajustes, «IA que crea los presets» permite elegir **Gemini** (gratis, por defecto) o **Claude** (de pago, con la clave de la API del usuario). Claude usa `POST https://api.anthropic.com/v1/messages` con `anthropic-dangerous-direct-browser-access: true` y `anthropic-version: 2023-06-01`, `max_tokens` 4096 y el mismo prompt de sistema. Modelos: `claude-haiku-5-5` (por defecto), `claude-sonnet-5-5` y `claude-opus-5-5`. Límite de 90 s y reintentos ante 429, 529 y 5xx (esperas de 3 y 6 s) o fallos de red. Mensajes claros para clave incorrecta, falta de crédito o modelo no disponible. Opción «Si la IA elegida falla, probar con la otra» (si tiene clave). El prompt de sistema ocupa unos 11 000 caracteres; con Haiku un preset cuesta unos 0,1 céntimos, con Sonnet unos 2 y con Opus unos 4. La clave de Claude (`cfg.claudeKey`) va en la copia de ajustes y nunca aparece en el informe.
- **Guitarra y Bajo (v1.5):** selector en la cabecera. Cada instrumento tiene su afinación guardada (`pockethead.tuning` para la guitarra, Re abierto por defecto; `pockethead.tuningBass` para el bajo, estándar E A D G por defecto) y sus afinaciones predefinidas (bajo de 4 y 5 cuerdas). La IA recibe un prompt distinto para el bajo: A BassVT o Voks Bass, Bass Drive con Blend, Bass EQ, compresor y CAB apagado mientras no se conozca un IR de bajo. La calculadora admite distinto número de cuerdas.
- **Biblioteca organizada (v1.5):** muestra los presets del instrumento elegido, agrupados por **estilo** y, dentro de cada estilo, por **banda** cuando hay 2 o más basados en la misma (grupos plegables que recuerdan si están abiertos). La IA devuelve `estilo` y `banda` reutilizando los nombres ya usados, y se pueden editar en el Editor (Instrumento, Estilo, Banda). «Clasificar con IA los presets sin estilo» ordena los antiguos (en tandas de 30). Los presets antiguos se migran solos: el instrumento se deduce del ampli o EQ de bajo.
- **Clave persistente (v1.5):** en la web y en las apps instaladas se queda al actualizar (mismo origen). «Copia de ajustes» (Ajustes) descarga `PocketHead_ajustes.json` con la clave, el modelo, las afinaciones y los altavoces, y «Cargar copia de ajustes» la restaura. Si no hay clave, Crear muestra un aviso con ese botón. La «Copia completa» de la biblioteca también incluye los ajustes (con o sin clave, según se elija).
- **Crear:** se describe el sonido («Jack White con fuzz bajado a Do») y Gemini devuelve el preset. Opción «Modificar el preset del editor» para retocar uno existente por texto.
- **Afinación:** Re abierto (D A D F# A D) por defecto. Se puede elegir entre 12 afinaciones predefinidas o ajustar cuerda a cuerda. Se guarda en el navegador y se le pasa siempre a la IA.
- **Calculadora de afinación:** dice si la afinación objetivo se consigue transponiendo (mismos intervalos) o no, y aplica la transposición al preset.
- **Transposición:** con `shift` en semitonos (de -12 a 12 desde el editor, de -24 a 24 internamente). Pone el módulo Pitch en FX2 (Dry 0, una sola voz a 100) y lo coloca antes del drive.
- **Editor:** los 10 módulos con su efecto, encendido y apagado y deslizadores con los rangos reales del firmware; nombre, volumen y orden de la cadena.
- **Mis presets:** guardar, buscar, abrir, duplicar, borrar y descargar `.prst`. Importar `.prst` y exportar o importar la biblioteca en `.json`.
- **Reintentos y modelos de reserva (v1.1):** si Gemini devuelve 500/502/503/504 (saturado), reintenta 2 veces con esperas de 4 y 8 s y después pasa a otro modelo. Con 429 (sin cupo) o 404 cambia de modelo directamente. Prueba hasta 4 modelos: el elegido y luego los flash, los flash-lite y, al final, los pro, sacados de la lista guardada de «Cargar modelos». El estado se ve en pantalla y el mensaje final dice qué modelo respondió.
- **Red (v1.2):** cada llamada tiene un límite de 60 s. Ante un fallo de red o un tiempo agotado reintenta una vez y luego pasa al siguiente modelo. Solo puede haber una petición a la vez. En Safari con file:// sale un aviso para usar Chrome. Los modelos omni, image, robotics, computer y nano quedan fuera de la reserva.
- **Instalar (v1.3):** en navegadores que lo permiten, Ajustes muestra «Instalar app».
- **Ajustes:** clave y modelo de Gemini («Cargar modelos de mi cuenta» los lista desde la API), prueba de conexión y nombres de los IR de altavoz.
- **Informe de error:** se captura `window.onerror`, `unhandledrejection` y los errores de cada acción. El `.txt` se descarga automáticamente salvo en errores de uso (falta la clave, límite de cupo…). El botón «Descargar informe (.txt)» está en el aviso de error y en Ajustes. La clave de API nunca aparece en el informe.

## Arquitectura
- Un solo `index.html` sin dependencias. El catálogo de efectos va incrustado (`CATALOG`, 73 efectos con tipo, id y parámetros: nombre, posición, mínimo, máximo y valor por defecto), sacado del firmware 1.3.3.
- Generador y lector de `.prst` en JavaScript, port de `pocketmaster.py`. Comprobado byte a byte contra la versión de Python.
- Datos en `localStorage` (`pockethead.tuning`, `pockethead.library`, `pockethead.cfg`, `pockethead.cabs`).
- Gemini: `POST v1beta/models/{modelo}:generateContent` con la cabecera `x-goog-api-key`, `systemInstruction` (catálogo, afinación y reglas) y `responseMimeType: application/json`. La respuesta pasa por `normalize()`: los efectos inexistentes se sustituyen y se avisa, los valores se recortan a su rango y la cadena se completa.

## Preescucha (26.12.84)
- Tarjeta «Preescucha» en el Editor, botón flotante ▶ y ▶ en cada preset de la biblioteca. Suena en bucle y los mandos se oyen al moverlos.
- **Motor aparte**: `PocketHead_motor_1.wasm` (70 efectos). **No subirlo a este repositorio, que es público**: parte de su código sale del firmware de Sonicake. Está en `sampledhead-recursos/pocket-motor/` (privado). Se carga una vez por dispositivo y se guarda en IndexedDB `pockethead-motor` (almacén `f`, clave `motor`; abierta sin versión fija).
- ABI 1 del motor: `find(código)`, `pick(hueco, efecto)`, `set(hueco, posición, valor)`, `init`, `process`, `buf()` (64 muestras estéreo a 44,1 kHz) y `side()`, la guitarra de entrada: **la puerta de ruido mide `side`**, no lo que le llega. Código = tipo << 24 | id. `set` usa la posición del parámetro en el .prst, no su nombre.
- Un hilo (Worker creado desde la propia página) calcula bloques de 4096 y la página los encadena con unos 0,3 s de adelanto. Cambiar un mando llama a `set`; cambiar efecto, orden o encendido rehace la cadena.
- Guitarra y bajo de prueba sintetizados en la afinación guardada (Karplus-Strong), o un audio propio (hasta 30 s). Limitador a −0,7 dB.

## Formato .prst (resumen)
515 bytes. Cabecera «Pocket Master», CRC-8 (polinomio 0x07) de 0x15 al final, nombre de 16 bytes y registros `[idx][grupo][longitud u16][datos]`. Los datos son: volumen, máscara de encendido, orden de la cadena, 10 × [id, 0, 0, tipo] y 10 × 8 float32. Detalle completo en `PocketMaster_efectos_y_presets.md` del proyecto.

## Reglas permanentes
- **Móvil y zoom (regla de todas las apps de Sampled Head, desde 26.12.7)**: toda zona que se pueda ampliar (rejillas, piano roll, formas de onda, secuenciadores…) se amplía pellizcando con dos dedos y se desplaza con dos dedos; un dedo sigue editando. En el móvil (desde 360 px de ancho): una vista cada vez con pestañas grandes abajo, botones de ~44 px, textos de 12 px o más, etiquetas estrechas, lo poco usado tras «⋯ Más» y nada cortado. Probar con tamaños de móvil y gestos de dos dedos. Detalle en la hoja de SH-apps («Móvil y zoom — REGLA»).
- La afinación base del usuario es Re abierto (D A D F# A D). Toda transposición se calcula desde la afinación guardada.
- La IA es Gemini (gratuita), no Claude, para no gastar el uso del usuario.
- Entrega numerada en zip (`PocketHead-vN.zip`) más una versión standalone; la versión aparece en el pie de página.
- El catálogo de efectos va incrustado en `index.html`. Se genera con `catalog.js` desde `PocketMaster_catalog.json`: en el repo solo está el resultado.
- No abrir IndexedDB con versión fija (regla de SH-apps). PocketHead usa `localStorage` con claves `pockethead.*`.

## Límites conocidos
- Emular desde audio: con una canción entera el resto de instrumentos confunde el análisis; un ritmo regular puede parecer un delay; el audio gasta más cupo de Gemini que el texto.
- Ninguno de los 15 altavoces de fábrica lleva nombre de bajo: los presets de bajo salen con CAB apagado. La alternativa es un IR propio (User IR 1–5).
- **Preescucha**: aproximados los altavoces (filtros propios, sin medir), A-Chorus, Plate 1 y 2, Eng Power, Bog XT y el delay Reverse; el Clone (NAM) no suena. Sin comparar todavía con el pedal real. No funciona sin el archivo del motor.
- **Safari con file://** cortó la llamada a Gemini en el iMac; con **Chrome** sí llega. Recomendado: Chrome.
- **No envía al Pocket** por USB ni Bluetooth, pero la comunidad ya documentó el protocolo (ver `PocketMaster_firmware_abierto_y_GitHub.md` del proyecto).
- Plan gratuito de Gemini: cupo diario limitado, y Google puede usar las peticiones para mejorar sus productos.
- El nombre de modelo por defecto (`gemini-flash-latest`) puede cambiar. Si falla, usar «Cargar modelos de mi cuenta».
- En el entorno de desarrollo las llamadas a Gemini solo se probaron con respuestas simuladas. El usuario confirmó en su iMac (Chrome, file://) que la clave y la conexión llegan a Google: el primer intento devolvió 503 por saturación.

## Historial
- **26.12.88** (23-12-2026): botón **«Añadir los de dos amplis (bajo)»** en «Mis presets» (`PACK_TH`): la pedalera de dos caminos de Tus Hermanas en
  cuatro presets, uno por camino, en afinación normal y dos semitonos abajo. Medidos con el motor del pedal; sin probar en el pedal.
- **26.12.84.1** (22/12/2026): **bajo y guitarra reales dentro de la app** para la preescucha. Solo cambia PocketHead: la versión común de las demás sigue en 26.12.84.
  - `sonidos-1.js` (4,3 MB; notas en MP3 dentro de un script, para que funcione también abriendo el archivo sin servidor): guitarra Hofner Club (32 notas, Mi2–Si4, ecualizada
    para acercarse al brillo medido en una Telecaster directa), Jazz Bass con púa (30) y bajo de cuerda redonda (16). Todo CC0, de Karoryfer Samples. Se carga al primer ▶ y
    queda en la caché `phsonidos-1`, que no se borra al actualizar. Si no carga, suena la cuerda sintética de antes y se avisa. **Si cambia el contenido, cambiar el nombre a sonidos-2.js.**
  - Frases en la afinación del usuario; una cuerda no suena dos veces a la vez y las notas repetidas alternan muestras vecinas.
  - Bajo: «Jazz Bass con púa», «Bajo redondo» y «Agudo, tipo Hook». Casilla «Oír por un altavoz de bajo» (activada; aproximado, solo para escuchar, no va en el preset; no actúa si el preset lleva CAB).
  - «Sin efectos» suena al mismo volumen que el preset. Texto «Fuerza del bajo».
- **26.12.84** (22-12-2026): **preescucha en directo** de los presets, sin el pedal. **Corregido el catálogo**: en A BassVT estaban cambiados Bass y Gain, y en Voks Bass, Bass y VOL (comprobado con tres proyectos independientes). Los presets de la biblioteca se guardan por nombre, así que quedan bien solos; los `.prst` de bajo descargados antes hay que volver a descargarlos. Los 15 altavoces de fábrica ya tienen nombre. Probado en Chrome a 360, 412 y 1280 px con 31 presets; el motor da lo mismo que la versión nativa en 130 comprobaciones. Sin probar en un móvil real.
- **26.12.0** (01-12-2026): **versión común de Sampled Head.** Todas las apps (web, escritorio, plataforma, Android y portal) llevan el mismo número AA.MM.N y avanza en todas con cada entrega (`SH-apps/scripts/version.py --next`). Los plugins VST y MPC siguen con su número.
- **v1.8** (30/11/2026): «Emular un sonido desde audio» (subir o grabar, análisis propio y Gemini escuchando el fragmento). Pendiente: recibir audio desde SampledHead Editor (stems) con «Enviar a…»; exige integrar sh-core.
- **v1.7** (28/11/2026): uso de la otra IA activado por defecto, modelos de Gemini sin cupo diario recordados hasta que se renueva y más datos en el informe (informe de Android: Gemini 429 «20 peticiones al día» en todos los modelos, sin pasar a Claude).
- **v1.6** (28/11/2026): Claude como segunda IA, opcional y con la clave del usuario (Gemini tardaba y a veces no conectaba), y uso de la otra IA si la elegida falla.
- **v1.5** (28/11/2026): pestañas Guitarra y Bajo con afinación propia (bajo estándar por defecto), biblioteca por instrumento, estilo y banda, clasificación con IA de los presets antiguos, copia de ajustes con la clave y copia completa con los ajustes.
- **v1.4** (28-11-2026): icono nuevo con el estilo del logo de Sampled Head (círculo naranja con sombra, aparato en crema con huecos naranjas y pegatina negra inclinada con el nombre), como FuzzHead, GlitchHead y TapeHead. Archivos `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` y `favicon-32.png` (los iconos ya no van incrustados en base64 en el HTML ni en el manifiesto). Fuente: `gen.py` del chat (SVG → PNG con Chrome).
- **v1.3** (28/11/2026): publicada en GitHub (`pockethead`, Pages) como PWA instalable y añadida a SH-apps (portal, Windows, Mac y Android). Icono propio.
- **v1.2** (28/11/2026): segundo informe del usuario. En Safari, abriendo la app como archivo, la petición se quedó colgada más de 2 min y acabó en «Load failed» (la lista de modelos sí cargó). Se añaden límite de tiempo, reintento y reserva ante fallos de red, bloqueo de peticiones simultáneas y aviso de Safari.
- **v1.1** (28/11/2026): reintentos automáticos ante «modelo saturado» (503, primer informe de error del usuario en el iMac) y cambio a modelos de reserva. La lista de modelos queda guardada. Estos errores ya no descargan el informe automáticamente.
- **v1.0** (28/11/2026): primera versión. Crear por texto con Gemini, afinación y calculadora, editor, biblioteca, `.prst` de entrada y salida e informe de error.
