react-leaflet-easyprint Changelog
=========================


## 3.0.0 (2026-12-16)

* Add React 18/19 and React-Leaflet v4/v5 compatibility
* Replace legacy `MapControl` and `withLeaflet` APIs with `useMap` and `forwardRef`
* Preserve the imperative `ref.printMap(size, filename)` helper and `ref.leafletElement`, fixing the size mapping so `Current` (and its legacy `'Current page'` alias) now resolves to `CurrentSize` (A4 sizes still map to the `'<size> page'` class names leaflet-easyPrint registers)
* Add `onEasyPrintStart` and `onEasyPrintFinished` props for the `easyPrint-start` and `easyPrint-finished` map events
* Replace Babel, Jest, and Webpack with a Rollup build (ESM and CJS bundles) and Vitest/Playwright tests; remove the `lib` build
* Modernize package metadata (`type`, `exports`, `main`/`module`, `files`, `sideEffects`) and peer dependencies (`leaflet ^1.9.4`, `react ^18 || ^19`, `react-leaflet ^4 || ^5`)
* Breaking: remove the UMD bundles. Browser/CDN users should load the ESM bundle via an import map or an `+esm` CDN URL (see the standalone react-leaflet v5 example) instead of the `ReactLeafletEasyprint` global
* Breaking: drop support for `react-leaflet` v1 and v2, React 16, and Leaflet 1.4
* Keep the legacy react-leaflet v1/v2 example pages unchanged for reference; they are pinned to the removed 2.0.0 UMD build on CDN


## 2.0.0 (2019-02-02)

* Make compatible with `react-leaflet@2.x`
* Update dependencies
* Update README
* Add example
* Add test
