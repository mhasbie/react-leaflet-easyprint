react-leaflet-easyprint Changelog
=========================


## 3.0.1 (2026-12-16)

* Fix missing tiles and markers in A4 demo output when forced `height: 100% !important` styles collapse the map inside EasyPrint's temporary wrapper; add regression coverage for resized tile and marker output.

## 3.0.0 (2026-12-16)

* Wait for tile/grid layers (auto-detected from the map, or via the `tileLayer` option) and for every image in the map container to finish loading before capturing a resized (A4/custom size) export, so tiles and markers that come into view with the resize are present in the print/export PNG. `tileWait` is now the polling interval and a new `tileTimeout` option (default 10000 ms) bounds the wait.
* Fix the portrait/landscape orientation detection, which compared the CSS width/height strings instead of their numeric values.
* Vendor leaflet-easyPrint as a local fork (`src/vendor/leaflet-easyPrint.js`, bundling `dom-to-image` and `file-saver` directly) instead of bundling the upstream UMD build
* Fix print/export aborting when a map image cannot be fetched — e.g. a marker shadow whose default Leaflet asset path 404s in a bundled app (issue #1): failed images are replaced with a transparent placeholder so the export completes, and the map/controls are restored after a failed export instead of being left resized or hidden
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
