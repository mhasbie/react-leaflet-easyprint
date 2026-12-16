import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MapContainer } from 'react-leaflet';
import PrintControl from '../../dist/index.js';

function App() {
	const printControlRef = useRef(null);
	const [printEvent, setPrintEvent] = useState('idle');
	const [printSize, setPrintSize] = useState('none');

	return (
		<>
			<h1>Print fixture</h1>
			<div className="controls">
				<button onClick={() => printControlRef.current?.printMap('A4Portrait', 'fixture-file')}>
					Print programmatically
				</button>
				<button onClick={() => printControlRef.current?.printMap('Current', 'fixture-file')}>
					Print current programmatically
				</button>
				<output data-testid="print-event">{printEvent}</output>
				<output data-testid="print-size">{printSize}</output>
			</div>
			<MapContainer
				center={[0, 0]}
				zoom={4}
				minZoom={1}
				maxZoom={5}
				className="map"
			>
				<PrintControl
					ref={printControlRef}
					position="topleft"
					sizeModes={['Current', 'A4Portrait', 'A4Landscape']}
					hideControlContainer={false}
					exportOnly
					onEasyPrintStart={(event) => {
						setPrintEvent('started');
						// Pointer events from control clicks carry the size in target.className.
						setPrintSize(String(event.event?.target?.className ?? event.event));
					}}
					onEasyPrintFinished={() => setPrintEvent('finished')}
				/>
			</MapContainer>
		</>
	);
}

createRoot(document.getElementById('root')).render(<App />);
