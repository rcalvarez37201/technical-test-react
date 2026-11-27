# Posts Explorer

App en React + TypeScript sobre la API pública [JSONPlaceholder](https://jsonplaceholder.typicode.com): lista de usuarios con búsqueda, publicaciones de cada usuario y alta de publicaciones con formulario validado.

**Demo:** https://rcalvarez37201.github.io/technical-test-react/ · **APK de Android:** en [Actions](https://github.com/rcalvarez37201/technical-test-react/actions/workflows/android.yml) (ver [cómo descargarla](#cómo-ejecutarlo)).

[![CI](https://github.com/rcalvarez37201/technical-test-react/actions/workflows/ci.yml/badge.svg)](https://github.com/rcalvarez37201/technical-test-react/actions/workflows/ci.yml)
[![Android APK](https://github.com/rcalvarez37201/technical-test-react/actions/workflows/android.yml/badge.svg)](https://github.com/rcalvarez37201/technical-test-react/actions/workflows/android.yml)

| Escritorio                            | Modo oscuro                                          | Móvil                            |
| ------------------------------------- | ---------------------------------------------------- | -------------------------------- |
| ![Escritorio](docs/desktop-light.png) | ![Modal en modo oscuro](docs/desktop-dark-modal.png) | ![Móvil](docs/mobile-search.png) |

> La interfaz está en inglés porque todos los datos de la API lo están (nombres, ciudades, empresas y textos en _lorem ipsum_). Mezclar la UI en español con esos datos quedaba raro.

## Índice

- [Cómo ejecutarlo](#cómo-ejecutarlo)
- [Qué hace](#qué-hace)
- [Decisiones](#decisiones)
- [Qué haría con más tiempo](#qué-haría-con-más-tiempo)
- [Cómo usé la IA](#cómo-usé-la-ia)

## Cómo ejecutarlo

Requisitos: **Node ≥ 22.12** y npm.

```bash
npm ci
npm run dev          # http://localhost:5173
```

| Comando                             | Qué hace                                                                                                                                                                                |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                          | Tests unitarios y de integración (Vitest + Testing Library + MSW). 31 tests en 9 ficheros                                                                                               |
| `npm run check`                     | Typecheck + lint + formato + tests. Lo mismo que ejecuta CI                                                                                                                             |
| `npm run build` / `npm run preview` | Build de producción y servidor para probarlo                                                                                                                                            |
| `npm run test:e2e`                  | E2E con Playwright contra la API real, en escritorio y en móvil. Usa el Google Chrome instalado; sin Chrome: `npx playwright install chromium` y `PW_CHANNEL=chromium npm run test:e2e` |

**APK de Android:** la genera GitHub Actions (workflow _Android APK_) en cada push a `main`. Se descarga desde la pestaña _Actions_ → la última ejecución → _Artifacts_ → `posts-explorer-apk`. Al crear una etiqueta `v*` también se adjunta a una _release_. Para compilarla en local, con JDK 21 y el Android SDK: `npm run build && npx cap add android && npx capacitor-assets generate --android && cd android && ./gradlew assembleDebug`. Todos los iconos (PWA, Android y pantalla de arranque) salen del logo del header con `npm run icons`.

## Qué hace

### Lo que pedía el enunciado

1. **Lista de usuarios con búsqueda.**
   - La búsqueda no distingue mayúsculas ni tildes.
   - Además del nombre, busca en usuario, empresa, email, ciudad, teléfono y web.
   - Si el texto tiene varias palabras, cada una debe aparecer en algún campo: `leanne romaguera` encuentra a Leanne, de la empresa Romaguera-Crona.
   - Si la coincidencia está en un campo que no se ve en la fila, una etiqueta lo indica (por ejemplo _City: Gwenborough_).
   - Las coincidencias se resaltan, hay contador de resultados y orden A–Z / Z–A.
2. **Publicaciones del usuario elegido.**
   - Buscador por título y texto, y orden por recientes o antiguas.
   - El formulario de alta se abre en un modal.
   - Título y texto son obligatorios: no cuentan los espacios en blanco y hay longitud máxima con contador.
   - Los errores aparecen al salir del campo o al enviar, y el foco va al primer campo con error.
   - La nueva publicación aparece la primera, con la etiqueta _New_.
3. **Estados de carga y de error.**
   - Mientras cargan los datos, esqueletos con la forma del contenido.
   - Los botones muestran _Publishing…_ / _Saving…_ / _Deleting…_ y se bloquean mientras la API responde, para evitar envíos dobles.
   - Los errores son visibles, con botón _Try again_.
   - Las peticiones que se cuelgan fallan a los 10 s en lugar de dejar el esqueleto para siempre.
   - Avisos (toasts) arriba a la derecha, por encima de todo.
4. **Tests:** 31 de Vitest + Testing Library, más 5 e2e con Playwright.

### Extras

- Editar y borrar publicaciones. El borrado pide confirmación y el foco empieza en _Cancel_, para que pulsar Enter sin querer no borre nada.
- Comentarios de cada publicación, que solo se cargan al desplegarlos.
- Ficha del usuario: email, teléfono, web, ciudad y empresa.
- Usuario seleccionado en la URL (`?user=3`): recargar o compartir el enlace mantiene la vista, y el botón _atrás_ del navegador o del móvil vuelve a la lista.
- Tema claro, oscuro o el del sistema. Se recuerda y no parpadea al cargar.
- Responsive: dos columnas en escritorio. En móvil, lista y detalle funcionan como dos páginas y el formulario se abre como hoja desde abajo.
- Accesibilidad:
  - Etiquetas en todos los campos, con `aria-invalid`, `aria-describedby` y `aria-required`.
  - El modal mantiene el foco dentro y lo devuelve al cerrarse.
  - Los contadores de resultados se anuncian a lectores de pantalla (`role="status"`).
  - Se respeta `prefers-reduced-motion`.
- PWA instalable que funciona sin conexión con los últimos datos cargados.
- APK de Android con Capacitor, generada en CI.
- GitHub Actions: checks, build, e2e, APK y despliegue de la demo en GitHub Pages.

## Decisiones

**Stack**

- **Vite + React 19 + TypeScript estricto** (incluido `noUncheckedIndexedAccess`). Es una SPA sin SEO ni servidor, así que Next.js no aportaba nada.
- **TanStack Query** para los datos del servidor. Da caché, estados de carga y error, reintento, cancelación y mutaciones sin escribirlo a mano. No usé Redux ni un store global porque casi todo el estado viene del servidor.
- **Tailwind v4.** Tokens de color propios y modo oscuro controlado con una clase, para que el usuario pueda elegir un tema distinto al del sistema.
- **Componentes de UI propios** (botón, modal, campo de búsqueda…) en vez de una librería de componentes: son pocos y así controlo la accesibilidad y el peso. Solo `sonner` para los toasts y `lucide-react` para los iconos.
- **Sin librería de formularios:** son dos campos. La validación es una función pura (`validatePost`), fácil de testear y compartida entre crear y editar.
- **Sin router:** el único estado de navegación es el usuario elegido, así que un hook pequeño sobre la History API basta.
- **Sin login:** no lo pide el enunciado y la API no tiene autenticación. Un login falso añadiría una pantalla sin valor.

**Lo que obliga JSONPlaceholder** (lo probé con `curl` antes de escribir código)

- **No guarda nada.** Las altas, ediciones y borrados viven solo en la caché de React Query. Por eso la caché está configurada con `staleTime` y `gcTime` en `Infinity` y sin refetch al volver a la pestaña: un refetch en segundo plano borraría sin avisar lo que creó el usuario ([`queryClient.ts`](src/lib/queryClient.ts)).
- **Toda publicación creada vuelve con `id: 101`.** Con dos altas habría dos claves iguales y editar o borrar una afectaría a la otra. Cada publicación nueva recibe un id local único, mayor que cualquier id del servidor, así que además sale la primera al ordenar por recientes.
- **Editar o borrar una publicación creada en local da 404** (`PATCH /posts/101`), porque en el servidor no existe. Esas publicaciones se marcan con `isLocal` y solo se modifican en la caché, sin llamar a la API.
- **No hay fechas.** "Recientes" ordena por id.

**Búsqueda en el navegador y no con `?q=` de la API:** son 10 usuarios y unas 10 publicaciones por usuario. Así puedo buscar en campos anidados (ciudad, empresa), ignorar tildes y resaltar coincidencias sin esperar a la red. Los resultados se calculan a partir de la consulta; no se guardan en un estado aparte. Con miles de registros pasaría la búsqueda al servidor, con _debounce_ y paginación.

**Modal propio en lugar de `<dialog>.showModal()`:** el diálogo nativo se dibuja por encima de todo lo demás y dejaría los toasts detrás del fondo oscuro. El modal propio se monta fuera del árbol de la app, que queda `inert` mientras está abierto. Eso mantiene el foco dentro y oculta el resto de la página a los lectores de pantalla. Se cierra con Esc o con clic fuera, salvo mientras hay una petición en curso.

**Tests**

- Prueban lo que hace el usuario, no la implementación: renderizan la app completa y buscan elementos por rol y por nombre accesible.
- La red se simula a nivel HTTP con **MSW**, sin mockear `fetch`. El simulador reproduce las rarezas reales de la API, como el `id: 101`.
- Los estados de carga se comprueban reteniendo la respuesta y soltándola cuando el test lo decide, sin temporizadores.
- Los e2e usan la API real a propósito, como prueba de humo de verdad. Por eso tienen esperas más amplias y un reintento en CI.

**Organización:** `api/` (cliente y endpoints tipados), `hooks/` (queries y mutaciones), `features/users` y `features/posts`, `components/ui` (piezas reutilizables) y `lib/` (búsqueda, validación, tema y URL). El código está comentado en inglés, explicando sobre todo el porqué.

**Android:** el proyecto nativo `android/` no se sube al repo. CI lo genera desde `capacitor.config.ts`, así el repo queda limpio. Desde Android 15 las apps se dibujan de borde a borde: el header y el contenido respetan las barras del sistema con las variables `--safe-area-inset-*` que inyecta el plugin `SystemBars` de Capacitor, y el color de los iconos de la barra de estado sigue al tema de la app. Dentro de la app nativa no se registra el service worker de la PWA: los ficheros ya van en la APK y el worker solo provocaba una recarga al arrancar.

## Qué haría con más tiempo

- **Guardar en `localStorage`** las publicaciones creadas, editadas y borradas, para que sobrevivan a una recarga, que es la limitación más visible de una API que no persiste.
- **Actualizaciones optimistas** al editar y borrar, con vuelta atrás si falla. Ahora la UI espera a la respuesta, que con esta API es rápida y más sencillo de razonar.
- **E2E deterministas:** un conjunto con la API simulada (`page.route`) para CI y dejar solo una prueba de humo contra la API real. Hoy un pico de latencia de JSONPlaceholder puede ponerlos en rojo; ya hay reintento y esperas amplias.
- **Huecos conocidos:**
  - Pulsar _atrás_ mientras se envía una publicación cierra el modal. Los datos quedan bien, pero se pierde el borrador.
  - El modo "System" no tiene test de cambio en vivo, porque `matchMedia` está simulado en jsdom.
- **Calidad:** tests de regresión visual (Playwright con capturas), auditoría con axe en los e2e y Storybook para los componentes de UI.
- **Android:** firmar una versión _release_, poner icono y pantalla de arranque propios y probar en dispositivos reales.
- **Escala:** si crecieran los datos, búsqueda y paginación en el servidor y lista virtualizada. Si crecieran las pantallas, React Router e i18n (sacar los textos a ficheros de traducción).
- **Dependencias:** `npm audit` marca vulnerabilidades moderadas en herramientas de build (minimatch dentro de workbox-build). No llegan al bundle; las revisaría al salir versiones nuevas.

## Cómo usé la IA

Trabajé con **Claude Code (modelo Claude Opus) dentro de VS Code** como pareja de programación durante toda la prueba. Yo marqué el alcance y las decisiones de producto y revisé cada fase. La IA escribió la mayor parte del código, los tests y este README, que revisé y ajusté, y lo verificó con tests, capturas de Playwright y un emulador Android. El historial de commits refleja el proceso real, paso a paso.

**Qué le pedí**

- Analizar el enunciado y proponer un plan por fases antes de escribir código.
- Investigar qué permite la API, con `curl`, para encontrar sus rarezas y ver qué se podía añadir sin disparar el tiempo.
- Revisar una prueba técnica mía anterior que usaba la misma API, para aprender de ella sin reutilizar código.
- Implementar fase a fase, con un commit por paso y tests en cada fase.
- Revisar la UI con Playwright en escritorio, tablet, móvil y modo oscuro, y probar la APK en un emulador Android.
- Una revisión de código independiente: otro agente leyó el código sin conocer mis conclusiones.

**Qué acepté**

- La arquitectura: TanStack Query, MSW, validación como función pura y búsqueda en el navegador.
- Cómo resolver las rarezas de la API: ids locales, la marca `isLocal` y la configuración de la caché.
- Casi todo el código de UI y de tests, después de leerlo y probarlo.

**Qué corregí o cambié**

Decisiones mías que cambiaron la propuesta inicial:

- Tailwind en vez de CSS a mano.
- El formulario de alta en un **modal** y no dentro de la página.
- Toda la UI **en inglés**, al ver que los datos lo están.
- Añadir modo claro/oscuro.
- Que la APK se generara **en GitHub Actions** y no en mi máquina.
- Descartar el login.
- No reutilizar nada de la prueba anterior.

Errores de la IA detectados por el camino, ya corregidos:

- **Un commit se coló con un error de tipos:** MSW 3 había renombrado una opción y el script lo ocultaba. Lo arreglamos y añadimos `npm run check`, que falla de verdad.
- **Fallos en los propios tests:**
  - Una aserción no podía fallar nunca: `queryByRole('form')` sobre un formulario sin nombre accesible.
  - Un test leía el texto de una fila incluyendo las iniciales del avatar.
  - Una expresión regular perdió una barra invertida al editarla.
- **Fallos de accesibilidad:**
  - Dos botones tenían el mismo nombre accesible.
  - Los botones de orden tenían un nombre que no coincidía con su texto visible.
  - Faltaba `aria-required` en los campos.
  - Los errores del formulario se anunciaban dos veces.
- **Los toasts de un test aparecían en el siguiente:** sonner guarda su estado a nivel de módulo.
- **El `<dialog>` nativo dejaba los toasts detrás del fondo** (motivo del modal propio).
- **El resaltado de la búsqueda se descuadraba después de un emoji.**
- **El foco se perdía** tras borrar, tras un envío fallido y al cambiar de pantalla en móvil.
- **El historial hacía un bucle en móvil:** lista → usuario → lista.
- **Faltaba timeout en las peticiones:** se descubrió porque un e2e falló durante un pico de latencia de la API.
- **En la APK, "atrás" cerraba la app y el arranque se quedaba en blanco unos segundos.**

**Tiempo:** ≈ 2 h en total, medidas a partir de la conversación con la IA y de los commits, sin multiplicadores. Lo que pedía el enunciado estaba completo y con tests a los ~38 min; el resto son los extras, la revisión y la documentación. Detalle por tarea en [docs/TIEMPOS.md](docs/TIEMPOS.md).
