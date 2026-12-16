import { describe, expect, it, vi } from 'vitest';
import L from 'leaflet';
import '../src/vendor/leaflet-easyPrint';

// A stub map that exposes the layer iteration and container used by the
// easyPrint control when collecting tile layers and checking for pending
// images.
function makeStubMap(layers) {
	const map = {
		eachLayer: function (fn) {
			layers.forEach(fn);
		},
		getContainer: function () {
			return {
				querySelectorAll: function () {
					return [];
				}
			};
		}
	};
	return map;
}

function makeControl(options) {
	return L.easyPrint(options);
}

describe('EasyPrint tile wait (vendored fork)', () => {
	it('collects the tileLayer option plus map layers that expose isLoading()', () => {
		const layerA = { isLoading: () => false };
		const layerB = { isLoading: () => false };
		const control = makeControl({ tileLayer: layerA });
		control._map = makeStubMap([layerB]);

		expect(control._getTileLayers()).toEqual([layerA, layerB]);
	});

	it('supports tileLayer as an array', () => {
		const layerA = { isLoading: () => false };
		const layerB = { isLoading: () => false };
		const control = makeControl({ tileLayer: [layerA, layerB] });
		control._map = makeStubMap([]);

		expect(control._getTileLayers()).toEqual([layerA, layerB]);
	});

	it('proceeds to the capture immediately when nothing is loading', () => {
		const control = makeControl({ tileLayer: { isLoading: () => false } });
		control._map = makeStubMap([]);
		const printSpy = vi.spyOn(control, '_printOpertion').mockImplementation(() => {});

		control._waitForReady('A4Portrait page');

		expect(printSpy).toHaveBeenCalledWith('A4Portrait page');
	});

	it('waits for a tile layer to finish loading before capturing', async () => {
		let loading = true;
		const layer = { isLoading: () => loading };
		const control = makeControl({ tileLayer: layer, tileWait: 10 });
		control._map = makeStubMap([]);
		const printSpy = vi.spyOn(control, '_printOpertion').mockImplementation(() => {});

		control._waitForReady('A4Portrait page');

		expect(printSpy).not.toHaveBeenCalled();

		loading = false;
		await new Promise((resolve) => setTimeout(resolve, 50));

		expect(printSpy).toHaveBeenCalledWith('A4Portrait page');
	});

	it('gives up after tileTimeout even if a layer never finishes loading', async () => {
		const layer = { isLoading: () => true };
		const control = makeControl({ tileLayer: layer, tileWait: 10, tileTimeout: 50 });
		control._map = makeStubMap([]);
		const printSpy = vi.spyOn(control, '_printOpertion').mockImplementation(() => {});

		control._waitForReady('A4Portrait page');

		await new Promise((resolve) => setTimeout(resolve, 150));

		expect(printSpy).toHaveBeenCalledWith('A4Portrait page');
	});
});
