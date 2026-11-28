# PocketHead: hoja de proyecto

## Qué es
App web de la familia Sampled Head para crear presets del **Sonicake Pocket Master** (firmware 1.3.x) a partir de una descripción en texto. Usa **Google Gemini** (plan gratuito, con la clave del usuario) para no gastar uso de Claude. Genera archivos `.prst` que se importan con Sonicake Manager o SONICLINK.

## Dónde está
- Repositorio: `sampledhead-dot/pockethead` (rama `main`). Web en GitHub Pages: https://sampledhead-dot.github.io/pockethead/
- Instalable como app (PWA): `manifest.webmanifest`, `sw.js` (primero la red y, sin conexión, la caché `pockethead-v<versión>`), iconos 192, 512 y maskable.
- Dada de alta en **SH-apps** (id `pockethead`): portal (`app.js`, `portal-standalone.html`, `icons/pockethead.png`), escritorio y Android (`desktop/apps.json`, `desktop/icons/pockethead.png`, `android/icons/pockethead`, ajuste en `make-icons.py`).
- Subir una versión nueva = commit en `main` de `pockethead`; subir también `C` en `sw.js` y `VERSION` en `index.html`. Las apps instaladas (Windows, Mac y Android) la descargan solas.
- Sin sh-core todavía: no aparece en «Enviar a…» ni en «Copia de tus datos» de las demás apps. Su biblioteca se exporta e importa en `.json` desde la propia app.

## Funciones (v1.3)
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

## Formato .prst (resumen)
515 bytes. Cabecera «Pocket Master», CRC-8 (polinomio 0x07) de 0x15 al final, nombre de 16 bytes y registros `[idx][grupo][longitud u16][datos]`. Los datos son: volumen, máscara de encendido, orden de la cadena, 10 × [id, 0, 0, tipo] y 10 × 8 float32. Detalle completo en `PocketMaster_efectos_y_presets.md` del proyecto.

## Reglas permanentes
- La afinación base del usuario es Re abierto (D A D F# A D). Toda transposición se calcula desde la afinación guardada.
- La IA es Gemini (gratuita), no Claude, para no gastar el uso del usuario.
- Entrega numerada en zip (`PocketHead-vN.zip`) más una versión standalone; la versión aparece en el pie de página.
- El catálogo de efectos va incrustado en `index.html`. Se genera con `catalog.js` desde `PocketMaster_catalog.json`: en el repo solo está el resultado.
- No abrir IndexedDB con versión fija (regla de SH-apps). PocketHead usa `localStorage` con claves `pockethead.*`.

## Límites conocidos
- **Safari con file://** cortó la llamada a Gemini en el iMac; con **Chrome** sí llega. Recomendado: Chrome.
- **No envía al Pocket** por USB ni Bluetooth: el protocolo no está descifrado. Hace falta una captura (USBPcap en Windows o registro HCI de Bluetooth en Android).
- Los IR de altavoz solo se conocen por número (17, 19, 32 y 36 vistos en presets de fábrica).
- Plan gratuito de Gemini: cupo diario limitado, y Google puede usar las peticiones para mejorar sus productos.
- El nombre de modelo por defecto (`gemini-flash-latest`) puede cambiar. Si falla, usar «Cargar modelos de mi cuenta».
- En el entorno de desarrollo las llamadas a Gemini solo se probaron con respuestas simuladas. El usuario confirmó en su iMac (Chrome, file://) que la clave y la conexión llegan a Google: el primer intento devolvió 503 por saturación.

## Historial
- **v1.4** (28-11-2026): icono nuevo con el estilo del logo de Sampled Head (círculo naranja con sombra, aparato en crema con huecos naranjas y pegatina negra inclinada con el nombre), como FuzzHead, GlitchHead y TapeHead. Archivos `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` y `favicon-32.png` (los iconos ya no van incrustados en base64 en el HTML ni en el manifiesto). Fuente: `gen.py` del chat (SVG → PNG con Chrome).
- **v1.3** (28/11/2026): publicada en GitHub (`pockethead`, Pages) como PWA instalable y añadida a SH-apps (portal, Windows, Mac y Android). Icono propio.
- **v1.2** (28/11/2026): segundo informe del usuario. En Safari, abriendo la app como archivo, la petición se quedó colgada más de 2 min y acabó en «Load failed» (la lista de modelos sí cargó). Se añaden límite de tiempo, reintento y reserva ante fallos de red, bloqueo de peticiones simultáneas y aviso de Safari.
- **v1.1** (28/11/2026): reintentos automáticos ante «modelo saturado» (503, primer informe de error del usuario en el iMac) y cambio a modelos de reserva. La lista de modelos queda guardada. Estos errores ya no descargan el informe automáticamente.
- **v1.0** (28/11/2026): primera versión. Crear por texto con Gemini, afinación y calculadora, editor, biblioteca, `.prst` de entrada y salida e informe de error.
