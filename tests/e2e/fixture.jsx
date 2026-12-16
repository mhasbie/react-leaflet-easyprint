import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import PrintControl from '../../dist/index.js';

// Issue #1 regression: the icon image loads, but its shadow image 404s
// (the test server has no /marker-shadow.png route). Exporting the map
// must not abort just because this decorative image cannot be fetched.
const brokenShadowIcon = L.icon({
	iconUrl: '/leaflet/images/marker-icon.png',
	shadowUrl: '/marker-shadow.png',
	iconSize: [25, 41],
	iconAnchor: [12, 41],
	shadowSize: [41, 41],
});

// Control case: a marker whose shadow image loads successfully must be
// exported as-is (the placeholder only applies to failed fetches).
const validShadowIcon = L.icon({
	iconUrl: '/leaflet/images/marker-icon.png',
	shadowUrl: '/leaflet/images/marker-shadow.png',
	iconSize: [25, 41],
	iconAnchor: [12, 41],
	shadowSize: [41, 41],
});

function App() {
	const printControlRef = useRef(null);
	const [printEvent, setPrintEvent] = useState('idle');
	const [printSize, setPrintSize] = useState('none');
	const exportOnly = new URLSearchParams(window.location.search).get('exportOnly') !== 'false';

	return (
		<>
			<h1>Print fixture</h1>
			<div className="controls">
				<button onClick={() => printControlRef.current?.printMap('A4Portrait', 'fixture-file')}>
					Print programmatically
				</button>
				<button onClick={() => printControlRef.current?.printMap('A4Landscape', 'fixture-file')}>
					Print landscape programmatically
				</button>
				<button onClick={() => printControlRef.current?.printMap('Current', 'fixture-file')}>
					Print current programmatically
				</button>
				<output data-testid="print-event">{printEvent}</output>
				<output data-testid="print-size">{printSize}</output>
			</div>
			<div className="map-frame">
				<MapContainer
					center={[0, 0]}
					zoom={4}
					minZoom={1}
					maxZoom={5}
					className="map"
				>
					<TileLayer url="/tile/{z}/{x}/{y}.png" />
					<Marker position={[0, 0]} icon={brokenShadowIcon} />
					<Marker position={[0.5, 0.5]} icon={validShadowIcon} />
					<PrintControl
						ref={printControlRef}
						position="topleft"
						sizeModes={['Current', 'A4Portrait', 'A4Landscape']}
						hideControlContainer={false}
						exportOnly={exportOnly}
						onEasyPrintStart={(event) => {
							setPrintEvent('started');
							// Pointer events from control clicks carry the size in target.className.
							setPrintSize(String(event.event?.target?.className ?? event.event));
						}}
						onEasyPrintFinished={() => setPrintEvent('finished')}
					/>
				</MapContainer>
			</div>
		</>
	);
}

createRoot(document.getElementById('root')).render(<App />);
