import L from 'leaflet';

// leaflet-easyprint's UMD bundle attaches to the global L rather than
// importing leaflet, so expose the resolved leaflet module as global L
// before that bundle is evaluated.
globalThis.L = L;

export default L;
