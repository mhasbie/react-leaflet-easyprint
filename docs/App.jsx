import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import PrintControl from '../dist/index.js';

const markerIcon = L.icon({
	iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
	shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
	iconSize: [25, 41],
	iconAnchor: [12, 41],
	popupAnchor: [1, -34],
	shadowSize: [41, 41],
});

const SIZE_MODES = ['Current', 'A4Portrait', 'A4Landscape'];

const DEFAULT_OPTIONS = {
	position: 'topleft',
	sizeModes: ['Current', 'A4Portrait', 'A4Landscape'],
	title: 'Print map',
	filename: 'map',
	exportOnly: false,
	hideControlContainer: false
};

const USAGE_EXAMPLE = `import { useRef } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import PrintControl from 'react-leaflet-easyprint';

function Example() {
  const printControlRef = useRef(null);

  return (
    <MapContainer center={[2.938926, 101.483459]} zoom={12}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; <a href=\\"http://osm.org/copyright\\">OpenStreetMap</a> contributors"
      />
      <PrintControl
        ref={printControlRef}
        position="topleft"
        sizeModes={['Current', 'A4Portrait', 'A4Landscape']}
        hideControlContainer={false}
        title="Export as PNG"
        exportOnly
        onEasyPrintStart={(event) => console.log('Print started', event)}
        onEasyPrintFinished={() => console.log('Print finished')}
      />
      <button
        onClick={() => printControlRef.current?.printMap('A4Portrait', 'MyFileName')}
      >
        Print Map
      </button>
    </MapContainer>
  );
}`;

function cloneOptions(options) {
	return { ...options, sizeModes: [...options.sizeModes] };
}

function App() {
	const printControlRef = useRef(null);
	const [options, setOptions] = useState(() => cloneOptions(DEFAULT_OPTIONS));
	const [appliedOptions, setAppliedOptions] = useState(() => cloneOptions(DEFAULT_OPTIONS));
	const [printKey, setPrintKey] = useState(0);
	const [events, setEvents] = useState([]);

	const applyOptions = (event) => {
		event.preventDefault();
		setAppliedOptions(cloneOptions(options));
		setPrintKey((current) => current + 1);
		setEvents([]);
	};

	const resetOptions = () => {
		setOptions(cloneOptions(DEFAULT_OPTIONS));
		setAppliedOptions(cloneOptions(DEFAULT_OPTIONS));
		setPrintKey((current) => current + 1);
		setEvents([]);
	};

	const updateOption = (event) => {
		const { name, type, value, checked } = event.target;
		setOptions((current) => ({
			...current,
			[name]: type === 'checkbox' ? checked : value
		}));
	};

	const toggleSizeMode = (event) => {
		const { value, checked } = event.target;
		setOptions((current) => {
			const sizeModes = checked
				? SIZE_MODES.filter((mode) => mode === value || current.sizeModes.includes(mode))
				: current.sizeModes.filter((mode) => mode !== value);
			// leaflet-easyPrint needs at least one size mode to show.
			return { ...current, sizeModes: sizeModes.length ? sizeModes : ['Current'] };
		});
	};

	const logEvent = (name, detail) => {
		setEvents((current) => [{
			time: new Date().toLocaleTimeString(),
			name,
			detail
		}, ...current]);
	};

	const handleEasyPrintStart = (event) => {
		const raw = event?.event;
		const size = raw && typeof raw === 'object'
			? (raw.target?.className ?? raw.type)
			: raw;
		logEvent('easyPrint-start', size === undefined ? {} : { size: String(size) });
	};

	const handleEasyPrintFinished = () => {
		logEvent('easyPrint-finished', {});
	};

	const printSize = (size) => {
		printControlRef.current?.printMap(size, appliedOptions.filename);
	};

	return (
		<>
			<section id="demo" className="row mb-4">
				<div className="col-md-8 mb-4">
					<div className="card h-100">
						<div className="card-body">
							<div className="d-flex justify-content-between align-items-center mb-3">
								<h2 className="h4 mb-0">Interactive demo</h2>
								<button type="button" className="btn btn-sm btn-outline-info" onClick={resetOptions}>
									<i className="fa fa-undo"></i> Reset
								</button>
							</div>
							<div className="print-actions mb-3" aria-label="Print controls">
								<button type="button" className="btn btn-sm btn-primary" onClick={() => printSize('Current')}>
									Print Current
								</button>
								<button type="button" className="btn btn-sm btn-primary" onClick={() => printSize('A4Portrait')}>
									Print A4 Portrait
								</button>
								<button type="button" className="btn btn-sm btn-primary" onClick={() => printSize('A4Landscape')}>
									Print A4 Landscape
								</button>
							</div>
							<div className="map-frame">
								<MapContainer center={[2.938926, 101.483459]} zoom={12}>
									<TileLayer
										attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
										url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
									/>
									<PrintControl
										key={printKey}
										ref={printControlRef}
										{...appliedOptions}
										onEasyPrintStart={handleEasyPrintStart}
										onEasyPrintFinished={handleEasyPrintFinished}
									/>
									<Marker position={[2.938926, 101.483459]} icon={markerIcon}>
										<Popup>Marker one</Popup>
									</Marker>
									<Marker position={[2.945, 101.495]} icon={markerIcon}>
										<Popup>Marker two</Popup>
									</Marker>
								</MapContainer>
							</div>
							<p className="small text-muted mt-3 mb-0">
								Hover the print button in the top-left corner of the map to reveal the size modes,
								or use the buttons above to print programmatically. Applying options recreates
								the control and clears the event log. The filename is taken from the applied options.
							</p>
						</div>
					</div>
				</div>

				<div className="col-md-4 mb-4">
					<div className="card h-100">
						<div className="card-body">
							<h2 className="h4"><i className="fa fa-cogs"></i> Options</h2>
							<hr />
							<form onSubmit={applyOptions}>
								<div className="form-group">
									<label htmlFor="position">Position</label>
									<select className="form-control" id="position" name="position" value={options.position} onChange={updateOption}>
										<option value="topleft">Top left</option>
										<option value="topright">Top right</option>
										<option value="bottomleft">Bottom left</option>
										<option value="bottomright">Bottom right</option>
									</select>
								</div>
								<fieldset className="form-group">
									<legend className="col-form-label pt-0">Size modes</legend>
									{SIZE_MODES.map((mode) => (
										<div className="form-check" key={mode}>
											<input
												className="form-check-input"
												id={`size-mode-${mode}`}
												type="checkbox"
												value={mode}
												checked={options.sizeModes.includes(mode)}
												onChange={toggleSizeMode}
											/>
											<label className="form-check-label" htmlFor={`size-mode-${mode}`}>{mode}</label>
										</div>
									))}
								</fieldset>
								<div className="form-group">
									<label htmlFor="title">Title</label>
									<input className="form-control" id="title" name="title" type="text" value={options.title} onChange={updateOption} />
								</div>
								<div className="form-group">
									<label htmlFor="filename">Filename</label>
									<input className="form-control filename-input" id="filename" name="filename" type="text" value={options.filename} onChange={updateOption} />
								</div>
								<div className="form-group form-check">
									<input className="form-check-input" id="export-only" name="exportOnly" type="checkbox" checked={options.exportOnly} onChange={updateOption} />
									<label className="form-check-label" htmlFor="export-only">Export only (download PNG instead of printing)</label>
								</div>
								<div className="form-group form-check">
									<input className="form-check-input" id="hide-control-container" name="hideControlContainer" type="checkbox" checked={options.hideControlContainer} onChange={updateOption} />
									<label className="form-check-label" htmlFor="hide-control-container">Hide control container in printout</label>
								</div>
								<button type="submit" className="btn btn-primary btn-block">Apply options</button>
							</form>
						</div>
					</div>
				</div>
			</section>

			<section className="row mb-4" aria-labelledby="event-log-heading">
				<div className="col-12">
					<div className="card">
						<div className="card-body">
							<div className="d-flex justify-content-between align-items-center">
								<h2 id="event-log-heading" className="h4 mb-0">Event log</h2>
								<button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setEvents([])}>Clear</button>
							</div>
							<p className="small text-muted mt-2">Print/export events are listed newest first with available event details.</p>
							<ol className="list-group list-group-flush event-log" aria-live="polite">
								{events.map((entry, index) => (
									<li className="list-group-item small event-log-item" key={`${entry.time}-${entry.name}-${index}`}>
										{entry.time} - {entry.name}: {JSON.stringify(entry.detail)}
									</li>
								))}
							</ol>
						</div>
					</div>
				</div>
			</section>

			<section id="codepen" className="row mb-4">
				<div className="col-12">
					<div className="card">
						<div className="card-body">
							<h2 className="h4">CodePen demo</h2>
							<hr />
							<iframe height="420" style={{ width: '100%' }} scrolling="no" title="react-leaflet-easyprint example for react-leaflet@5.x" src="https://codepen.io/editor/m_hasbie/embed/01a27d34-9ac4-72aa-aa11-e0b128b99146?default-tab=js%2Cresult&theme-id=-2" frameborder="no" loading="lazy" allowtransparency="true">
							See the Pen <a href="https://codepen.io/editor/m_hasbie/pen/01a27d34-9ac4-72aa-aa11-e0b128b99146">
							react-leaflet-easyprint example for react-leaflet@5.x</a> by M. Hasbie (<a href="https://codepen.io/m_hasbie">@m_hasbie</a>)
							on <a href="https://codepen.io">CodePen</a>.
							</iframe>
						</div>
					</div>
				</div>
			</section>

			<section id="installation" className="row mb-4">
				<div className="col-12">
					<div className="card">
						<div className="card-body">
							<h2 className="h4">Installation</h2>
							<hr />
							<p>Install the package, alongside React, React-Leaflet, and Leaflet.</p>
							<div className="card bg-dark text-white">
								<div className="card-body">
									<code className="text-white">npm install react-leaflet-easyprint --save</code>
								</div>
							</div>
							<p className="small text-muted mt-3 mb-0">
								The <code>leaflet-easyprint</code> plugin (including its styles) is bundled into this
								package, so there is nothing extra to install or import. There is no UMD/global build;
								for browser use without a bundler, load the ESM bundle via an import map or an
								<code>+esm</code> CDN URL, as in the{' '}
								<a href="https://github.com/mhasbie/react-leaflet-easyprint/blob/master/example/react-leaflet-v5.html">
									standalone react-leaflet v5 example
								</a>.
							</p>
						</div>
					</div>
				</div>
			</section>

			<section id="usage" className="row mb-4">
				<div className="col-12">
					<div className="card">
						<div className="card-body">
							<h2 className="h4">Usage</h2>
							<hr />
							<p>Render <code>PrintControl</code> as a child of a React-Leaflet map.</p>
							<pre className="card bg-dark text-white p-3 mb-0"><code className="text-white">{USAGE_EXAMPLE}</code></pre>
						</div>
					</div>
				</div>
			</section>

			<section id="options" className="row mb-4">
				<div className="col-12">
					<div className="card">
						<div className="card-body">
							<h2 className="h4">Options</h2>
							<hr />
							<p>
								Any props passed to PrintControl are passed down to leaflet-easyPrint.
								Refer to the{' '}
								<a href="https://github.com/rowanwins/leaflet-easyPrint#options">leaflet-easyPrint options</a>{' '}
								for a complete list of options supported. Changing an option recreates the control.
							</p>
							<div className="table-responsive">
								<table className="table table-hover table-striped table-bordered">
									<thead className="thead-dark">
										<tr><th>Option</th><th>Type</th><th>Default</th><th>Description</th></tr>
									</thead>
									<tbody>
										<tr><td><code>title</code></td><td>string</td><td><code>'Print map'</code></td><td>Sets the text which appears as the tooltip of the print/export button.</td></tr>
										<tr><td><code>position</code></td><td>string</td><td><code>'topleft'</code></td><td>Positions the print button.</td></tr>
										<tr><td><code>sizeModes</code></td><td>array</td><td><code>['Current']</code></td><td>Options available include <code>Current</code>, <code>A4Portrait</code>, <code>A4Landscape</code> or a custom size object.</td></tr>
										<tr><td><code>defaultSizeTitles</code></td><td>object</td><td><code>{'{Current: \'Current Size\', A4Landscape: \'A4 Landscape\', A4Portrait: \'A4 Portrait\'}'}</code></td><td>Button tooltips for the default page sizes.</td></tr>
										<tr><td><code>exportOnly</code></td><td>boolean</td><td><code>false</code></td><td>If set to <code>true</code> the map is exported to a png file.</td></tr>
										<tr><td><code>tileLayer</code></td><td>object</td><td><code>null</code></td><td>A tile layer that you can wait for to draw (helpful when resizing). Tile/grid layers are also auto-detected from the map, so this is optional.</td></tr>
										<tr><td><code>tileWait</code></td><td>integer</td><td><code>500</code></td><td>How often (ms) to re-check tile/image loading while waiting for tiles and images to finish (helpful when resizing).</td></tr>
										<tr><td><code>tileTimeout</code></td><td>integer</td><td><code>10000</code></td><td>Give up waiting for tiles/images to load after this many ms and proceed with the capture best-effort.</td></tr>
										<tr><td><code>filename</code></td><td>string</td><td><code>'map'</code></td><td>Name of the file if export only option set to true.</td></tr>
										<tr><td><code>hidden</code></td><td>boolean</td><td><code>false</code></td><td>Set to true if you don&apos;t want to display the toolbar. Instead you can create your own buttons or fire print events programmatically. You still need to add the control to the map.</td></tr>
										<tr><td><code>hideControlContainer</code></td><td>boolean</td><td><code>true</code></td><td>Hides the leaflet controls like the zoom buttons and the attribution on the print out.</td></tr>
										<tr><td><code>hideClasses</code></td><td>array</td><td><code>[]</code></td><td>Hides classes on the print out.</td></tr>
										<tr><td><code>customWindowTitle</code></td><td>string</td><td>Defaults to title of map window</td><td>A title for the print window which will get added the printed paper.</td></tr>
										<tr><td><code>spinnerBgColor</code></td><td>string</td><td><code>'#0DC5C1'</code></td><td>A valid css colour for the spinner background color.</td></tr>
										<tr><td><code>customSpinnerClass</code></td><td>string</td><td><code>'epLoader'</code></td><td>A class for a custom css spinner to use while waiting for the print.</td></tr>
									</tbody>
								</table>
							</div>
						</div>
					</div>
				</div>
			</section>

			<section id="methods" className="row mb-4">
				<div className="col-12">
					<div className="card">
						<div className="card-body">
							<h2 className="h4">Methods</h2>
							<hr />
							<p>
								Use a React ref to call <code>printMap(size, filename)</code> programmatically.
								The <code>size</code> argument is required and accepts <code>'Current'</code>,{' '}
								<code>'CurrentSize'</code>, or <code>'Current page'</code>,{' '}
								<code>'A4Portrait'</code>, <code>'A4Landscape'</code>, or the <code>className</code> of a
								custom size, and is translated to the size names leaflet-easyPrint registers internally.
								The underlying leaflet-easyPrint control instance is also available as{' '}
								<code>ref.current.leafletElement</code>; calling it directly bypasses that translation
								and requires the upstream spellings (e.g. <code>'CurrentSize'</code>).
							</p>
							<div className="table-responsive">
								<table className="table table-hover table-striped table-bordered mb-0">
									<thead className="thead-dark">
										<tr><th>Method / property</th><th>Description</th></tr>
									</thead>
									<tbody>
										<tr><td><code>printMap(size, filename)</code></td><td>Print the map at the given size, or export it as a PNG named <code>filename</code> when <code>exportOnly</code> is set. Refer to the <a href="https://github.com/rowanwins/leaflet-easyPrint#methods--using-programmatically">leaflet-easyPrint documentation</a> for parameters accepted by its <code>printMap()</code>.</td></tr>
										<tr><td><code>leafletElement</code></td><td>The underlying leaflet-easyPrint control instance.</td></tr>
									</tbody>
								</table>
							</div>
						</div>
					</div>
				</div>
			</section>

			<section id="events" className="row mb-5">
				<div className="col-12">
					<div className="card">
						<div className="card-body">
							<h2 className="h4">Events</h2>
							<hr />
							<div className="table-responsive">
								<table className="table table-hover table-striped table-bordered mb-0">
									<thead className="thead-dark">
										<tr><th>Prop</th><th>Leaflet event</th><th>Data</th><th>Description</th></tr>
									</thead>
									<tbody>
										<tr><td><code>onEasyPrintStart</code></td><td><code>easyPrint-start</code></td><td><code>{'{ event }'}</code></td><td>Fired when a print/export starts.</td></tr>
										<tr><td><code>onEasyPrintFinished</code></td><td><code>easyPrint-finished</code></td><td>-</td><td>Fired when a print/export finishes.</td></tr>
									</tbody>
								</table>
							</div>
						</div>
					</div>
				</div>
			</section>
		</>
	);
}

createRoot(document.getElementById('container')).render(<App />);
