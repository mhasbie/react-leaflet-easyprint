import React, { createRef } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MapContainer, useMap } from 'react-leaflet';
import L from 'leaflet';
import PrintControl from '../src/PrintControl';

const mapOptions = {
	center: [0, 0],
	zoom: 1,
	minZoom: 1,
	maxZoom: 22,
	style: { height: '400px', width: '600px' },
};

const MapCapture = ({ onMap }) => {
	onMap(useMap());
	return null;
};

describe('PrintControl', () => {
	afterEach(() => {
		vi.restoreAllMocks();
		cleanup();
	});

	it('renders with the provided options and position', () => {
		const printOptions = {
			position: 'topleft',
			sizeModes: ['Current', 'A4Portrait', 'A4Landscape'],
			hideControlContainer: false,
		};
		const printControlRef = createRef();
		const printFactory = vi.spyOn(L, 'easyPrint');
		const { container } = render(
			<MapContainer {...mapOptions}>
				<PrintControl ref={printControlRef} {...printOptions} />
			</MapContainer>
		);

		expect(printFactory).toHaveBeenCalledWith(printOptions);
		// The options handed to leaflet-easyPrint are clones, so upstream
		// rewriting sizeModes in onAdd cannot mutate the caller's props.
		expect(printFactory.mock.calls[0][0].sizeModes).not.toBe(printOptions.sizeModes);
		expect(printOptions.sizeModes).toEqual(['Current', 'A4Portrait', 'A4Landscape']);
		expect(printControlRef.current.leafletElement.options.position).toEqual('topleft');
		expect(printControlRef.current.leafletElement.options.sizeModes.map((sizeMode) => sizeMode.className))
			.toEqual(['CurrentSize', 'A4Portrait page', 'A4Landscape page']);

		const printControl = container.querySelector('.leaflet-control-easyPrint');
		expect(printControl).toBeInTheDocument();
		expect(printControl).toHaveClass('leaflet-control');
		expect(printControl.parentElement).toHaveClass('leaflet-top', 'leaflet-left');
	});

	it('forwards easyPrint events to the corresponding callbacks', () => {
		const onEasyPrintStart = vi.fn();
		const onEasyPrintFinished = vi.fn();
		let map;

		render(
			<MapContainer {...mapOptions}>
				<PrintControl
					onEasyPrintStart={onEasyPrintStart}
					onEasyPrintFinished={onEasyPrintFinished}
				/>
				<MapCapture onMap={(instance) => { map = instance; }} />
			</MapContainer>
		);

		act(() => {
			map.fire('easyPrint-start', { event: 'A4Portrait page' });
			map.fire('easyPrint-finished');
		});

		expect(onEasyPrintStart).toHaveBeenCalledWith(
			expect.objectContaining({ type: 'easyPrint-start', event: 'A4Portrait page' })
		);
		expect(onEasyPrintFinished).toHaveBeenCalledWith(
			expect.objectContaining({ type: 'easyPrint-finished' })
		);
	});

	it('uses updated event callbacks without recreating the control', () => {
		const firstOnEasyPrintStart = vi.fn();
		const secondOnEasyPrintStart = vi.fn();
		const printFactory = vi.spyOn(L, 'easyPrint');
		let map;
		const renderMap = (onEasyPrintStart) => (
			<MapContainer {...mapOptions}>
				<PrintControl onEasyPrintStart={onEasyPrintStart} />
				<MapCapture onMap={(instance) => { map = instance; }} />
			</MapContainer>
		);
		const { rerender } = render(renderMap(firstOnEasyPrintStart));

		rerender(renderMap(secondOnEasyPrintStart));

		act(() => {
			map.fire('easyPrint-start', { event: 'CurrentSize' });
		});

		expect(firstOnEasyPrintStart).not.toHaveBeenCalled();
		expect(secondOnEasyPrintStart).toHaveBeenCalledWith(
			expect.objectContaining({ type: 'easyPrint-start', event: 'CurrentSize' })
		);
		expect(printFactory).toHaveBeenCalledTimes(1);
	});

	it('recreates the Leaflet control when options change and removes it on unmount', () => {
		const printFactory = vi.spyOn(L, 'easyPrint');
		const renderMap = (position) => (
			<MapContainer {...mapOptions}>
				<PrintControl position={position} />
			</MapContainer>
		);
		const { container, rerender, unmount } = render(renderMap('topleft'));
		const firstControl = printFactory.mock.results[0].value;
		const firstRemove = vi.spyOn(firstControl, 'remove');

		rerender(renderMap('bottomright'));

		const secondControl = printFactory.mock.results[1].value;
		const secondRemove = vi.spyOn(secondControl, 'remove');
		expect(firstRemove).toHaveBeenCalledTimes(1);
		expect(printFactory).toHaveBeenCalledTimes(2);
		expect(container.querySelector('.leaflet-control-easyPrint').parentElement)
			.toHaveClass('leaflet-bottom', 'leaflet-right');

		unmount();

		expect(secondRemove).toHaveBeenCalledTimes(1);
	});

	it('passes the tileLayer option through and recreates the control when it changes', () => {
		const printFactory = vi.spyOn(L, 'easyPrint');
		const firstTileLayer = { isLoading: () => false };
		const secondTileLayer = { isLoading: () => false };
		const renderMap = (tileLayer) => (
			<MapContainer {...mapOptions}>
				<PrintControl tileLayer={tileLayer} />
			</MapContainer>
		);
		const { rerender } = render(renderMap(firstTileLayer));

		expect(printFactory).toHaveBeenCalledWith(expect.objectContaining({ tileLayer: firstTileLayer }));

		rerender(renderMap(secondTileLayer));

		expect(printFactory).toHaveBeenCalledTimes(2);
		expect(printFactory).toHaveBeenLastCalledWith(expect.objectContaining({ tileLayer: secondTileLayer }));
	});

	it('maps printMap sizes to the class names leaflet-easyPrint registers', () => {
		const printControlRef = createRef();
		const printFactory = vi.spyOn(L, 'easyPrint');
		render(
			<MapContainer {...mapOptions}>
				<PrintControl ref={printControlRef} />
			</MapContainer>
		);

		const control = printFactory.mock.results[0].value;
		expect(printControlRef.current.leafletElement).toBe(control);
		const printMap = vi.spyOn(control, 'printMap').mockImplementation(() => {});

		act(() => {
			printControlRef.current.printMap('Current', 'current-file');
			printControlRef.current.printMap('CurrentSize', 'current-size-file');
			printControlRef.current.printMap('Current page', 'current-page-file');
			printControlRef.current.printMap('A4Portrait', 'portrait-file');
			printControlRef.current.printMap('A4Landscape', 'landscape-file');
			printControlRef.current.printMap('A4Portrait page', 'portrait-page-file');
			printControlRef.current.printMap('A4Landscape page', 'landscape-page-file');
			printControlRef.current.printMap('customClass', 'custom-file');
		});

		expect(printMap.mock.calls).toEqual([
			['CurrentSize', 'current-file'],
			['CurrentSize', 'current-size-file'],
			['CurrentSize', 'current-page-file'],
			['A4Portrait page', 'portrait-file'],
			['A4Landscape page', 'landscape-file'],
			['A4Portrait page', 'portrait-page-file'],
			['A4Landscape page', 'landscape-page-file'],
			['customClass', 'custom-file'],
		]);
	});

	it('restores hidden controls when cleaning up after a failed print (issue #1)', () => {
		const printControlRef = createRef();
		const { container } = render(
			<MapContainer {...mapOptions}>
				<PrintControl ref={printControlRef} hideControlContainer />
			</MapContainer>
		);
		const control = printControlRef.current.leafletElement;
		const controlContainer = container.querySelector('.leaflet-control-container');
		controlContainer.style.display = 'none';

		act(() => {
			control._restoreAfterPrint();
		});

		expect(controlContainer.style.display).toBe('block');
	});

	it('removes the outer container after a failed first snapshot, with no placeholder div yet (issue #1)', () => {
		const printControlRef = createRef();
		const { container } = render(
			<MapContainer {...mapOptions}>
				<PrintControl ref={printControlRef} />
			</MapContainer>
		);
		const control = printControlRef.current.leafletElement;
		const mapContainer = control._map.getContainer();
		control.originalState = {
			mapWidth: '600px',
			widthWasAuto: false,
			widthWasPercentage: false,
			mapHeight: '400px',
			zoom: 1,
			center: L.latLng([0, 0]),
		};
		control.outerContainer = control._createOuterContainer(mapContainer);
		control.blankDiv = undefined;

		act(() => {
			control._restoreAfterPrint();
		});

		expect(container.contains(control.outerContainer)).toBe(false);
		expect(container.contains(mapContainer)).toBe(true);
		expect(mapContainer.style.width).toBe('600px');
	});
});
