# Third-party files

| File | What | Licence | Notice |
|---|---|---|---|
| `site/inter.woff2` | Inter, latin subset, weights 400 to 700 (from Google Fonts) | SIL Open Font License 1.1 | Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter). The licence notice is also inside the font file |
| `site/space-grotesk.woff2` | Space Grotesk, latin subset, weights 500 to 700 (from Google Fonts) | SIL Open Font License 1.1 | Copyright 2020 The Space Grotesk Project Authors (https://github.com/floriankarsten/space-grotesk). The licence notice is also inside the font file |
| `site/logo.svg` | The BAWES Universe logo, ink colour, copied from Orbit's `public/assets/logo-300x150.svg` with its embedded metadata removed | Universe's own mark | Not covered by the AGPL grant for code; use it only to refer to Universe |
| `site/favicon.svg` | The emblem part of `site/logo.svg`, used as the browser tab icon | Universe's own mark | Same as the logo |

Arabic and other scripts fall back to the system font. The fonts are served from this site, so no font is loaded from another site. (The only outside file the page can load is the error-report script from Sentry, and only when telemetry is switched on as `site/sentry-config.js` describes.)

The SIL Open Font License 1.1 text: https://openfontlicense.org/open-font-license-official-text/
