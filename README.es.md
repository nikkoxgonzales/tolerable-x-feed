<div align="center">

<h1><img src="docs/banner.jpg" width="100%" alt="Tolerable X Feed: contrae el cebo, las promociones, los anuncios, la política y la farándula en X"></h1>

**Contrae las publicaciones de X que solo quieren su respuesta, su dinero o su indignación.**

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · **Español** · [Português (Brasil)](README.pt-BR.md)

[![Versión](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnikkoxgonzales%2Ftolerable-x-feed%2Fmain%2Ftolerable-x-feed.user.js&search=%40version%5Cs%2B%28%5B%5Cd.%5D%2B%29&replace=%241&label=versi%C3%B3n&color=1D9BF0&style=flat)](https://raw.githubusercontent.com/nikkoxgonzales/tolerable-x-feed/main/tolerable-x-feed.user.js)
[![Último cambio](https://img.shields.io/github/last-commit/nikkoxgonzales/tolerable-x-feed?style=flat&label=actualizado)](https://github.com/nikkoxgonzales/tolerable-x-feed/commits/main)
[![Licencia: MIT](https://img.shields.io/github/license/nikkoxgonzales/tolerable-x-feed?style=flat&label=licencia)](LICENSE)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-userscript-00485B?style=flat&logo=tampermonkey&logoColor=white)](#install)
[![IA: Jev de TypeSafe](https://img.shields.io/badge/IA-Jev-7C5CFF?style=flat)](https://docs.typesafe.ai)

**5 filtros** · un solo script · **alrededor de 1 centavo de dólar por cada 1000 publicaciones** · **su propia clave** · **sin telemetría**

[**Instalación**](#install) ·
[Qué oculta](#what-it-hides) ·
[Funciones](#features) ·
[Limitaciones](#known-limits) ·
[Todos los detalles (en inglés)](README.md)

</div>

Los ajustes del script están solo en inglés. Las correcciones de hablantes nativos son bienvenidas: [abra un issue](https://github.com/nikkoxgonzales/tolerable-x-feed/issues).

<a id="install"></a>

## Instalación

1. Instale **[Tampermonkey](https://www.tampermonkey.net/)** (o Violentmonkey) en su navegador. En Chrome y Edge necesita un permiso: haga clic con el botón derecho en su icono, abra la administración de la extensión (*Manage extension*) y active *Allow User Scripts*.
2. Haga clic en este botón y luego en **Instalar** en la página que se abre:

   [![Instalar Tolerable X Feed](https://img.shields.io/badge/Instalar-Tolerable%20X%20Feed-1D9BF0?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://raw.githubusercontent.com/nikkoxgonzales/tolerable-x-feed/main/tolerable-x-feed.user.js)

3. Abra [x.com](https://x.com). Los ajustes aparecen solos. Pegue una [clave de OpenRouter](https://openrouter.ai/settings/keys) (la cuenta necesita un pequeño saldo), haga clic en **Test connection** y luego en **Save**.

Tampermonkey instala las actualizaciones por su cuenta. ¿No aparece *Allow User Scripts*? Active en su lugar el modo de desarrollador en la página de extensiones ([ayuda de Tampermonkey, en inglés](https://www.tampermonkey.net/faq.php?q=Q209)).

<p align="center"><img src="docs/screenshots/feed.png" width="600" alt="Un feed de X en modo oscuro: tres publicaciones normales y, entre ellas, seis contraídas en una sola línea, como «Bait (94%) hidden», con el autor y un botón Show"></p>

<p align="center"><sub>La imagen muestra el script real con publicaciones, cuentas y puntuaciones inventadas.</sub></p>

<a id="what-it-hides"></a>

## Qué oculta

| Filtro | Detecta | Cómo |
|---|---|---|
| **Bait** | Preguntas que solo buscan respuestas: «Nombra un…», «Despiertas en 1999…», «Sé sincero:…» | IA |
| **Promo** | Lanzamientos, precios, códigos de descuento, seminarios web, enlaces de «pruébelo ahora» | IA |
| **Politics** | Política: elecciones, políticos, partidos, leyes, geopolítica, guerras | IA |
| **Showbiz** | Chismes de famosos, cine, series, música, streamers, entregas de premios | IA |
| **Ad** | Publicaciones pagadas («Ad» y «Boosted»), en todos los idiomas de X | Se lee de la página, gratis |

<a id="features"></a>

## Funciones

- **Entiende el significado, no solo palabras clave:** el modelo [Jev](https://docs.typesafe.ai) puntúa cada publicación de 0 a 1 para cada filtro.
- **Contraídas, no borradas:** **Show** abre una publicación y **Hide** la vuelve a contraer. Si lo prefiere, desaparecen por completo.
- **Usted pone el límite:** cada filtro tiene su propio interruptor, y cada filtro de IA también un control deslizante. *Score badges* muestra las puntuaciones de todas las publicaciones.
- **Número de seguidores:** aparece en cada publicación, junto al @usuario. X ya carga esas cifras, así que no se envían más solicitudes a X.
- **Tres formas de usar la IA:** OpenRouter, la API de TypeSafe o un servidor propio.
- **Gasta poco:** guarda las puntuaciones, también después de recargar la página. Los anuncios pagados nunca llegan a la IA.
- **Privacidad:** el texto de la publicación, el nombre visible del autor y el tipo de verificación se envían al proveedor que usted elija. No se envían su cuenta ni su actividad de navegación.

Abra los ajustes en el menú de Tampermonkey, en *Settings*. *Pause / resume* apaga y enciende todo.

<a id="known-limits"></a>

## Limitaciones conocidas

- El número de seguidores sale de datos que X usa para su propia página. Si X los cambia, las cifras desaparecen y el script solo reconoce los anuncios pagados y sus propias publicaciones cuando X está en inglés.
- Solo hemos probado los filtros de IA con publicaciones en inglés.
- Una publicación nueva puede verse un momento antes de que llegue su puntuación.
- La IA solo lee el texto, no las imágenes ni los videos.

## Más información

Los proveedores, los ajustes, el funcionamiento, los costos, la privacidad y la comparación con otros proyectos están en el [README en inglés](README.md).

## Desinstalación

Elimine *Tolerable X Feed* en el panel de Tampermonkey (*Dashboard*).

## Licencia

[MIT](LICENSE) © 2026 Nikko Gonzales
