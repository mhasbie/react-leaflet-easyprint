import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import './leafletGlobal';
import 'leaflet-easyprint';

const EVENT_BINDINGS = [
	['easyPrint-start', 'onEasyPrintStart'],
	['easyPrint-finished', 'onEasyPrintFinished']
];

function normalizePrintSize(size) {
	// 'Current page' was produced by the legacy wrapper, which appended
	// ' page' to every size; accept it as an alias for 'CurrentSize'.
	if (size === 'Current' || size === 'CurrentSize' || size === 'Current page') {
		return 'CurrentSize';
	}
	if (size === 'A4Portrait' || size === 'A4Landscape') {
		// Upstream registers A4 sizes under class names like 'A4Portrait page'.
		return `${size} page`;
	}
	return size;
}

function cloneOptions(options) {
	const cloned = { ...options };

	if (Array.isArray(cloned.sizeModes)) {
		cloned.sizeModes = cloned.sizeModes.map((sizeMode) =>
			sizeMode && typeof sizeMode === 'object' ? { ...sizeMode } : sizeMode
		);
	}
	if (Array.isArray(cloned.hideClasses)) {
		cloned.hideClasses = [...cloned.hideClasses];
	}
	if (cloned.defaultSizeTitles && typeof cloned.defaultSizeTitles === 'object') {
		cloned.defaultSizeTitles = { ...cloned.defaultSizeTitles };
	}

	Object.keys(cloned).forEach((key) => {
		if (cloned[key] === undefined) {
			delete cloned[key];
		}
	});

	return cloned;
}

const PrintControl = forwardRef(function PrintControl(props, ref) {
	const map = useMap();
	const controlRef = useRef(null);
	const propsRef = useRef(props);
	propsRef.current = props;

	useImperativeHandle(ref, () => ({
		printMap: (size, filename) => {
			controlRef.current?.printMap(normalizePrintSize(size), filename);
		},
		get leafletElement() {
			return controlRef.current;
		}
	}), []);

	const { onEasyPrintStart, onEasyPrintFinished, ...options } = props;

	delete options.leaflet;
	const { tileLayer, ...serializableOptions } = options;
	const optionKey = JSON.stringify(serializableOptions);

	useEffect(() => {
		const control = L.easyPrint(cloneOptions(options));
		controlRef.current = control;
		control.addTo(map);

		const handlers = {};
		EVENT_BINDINGS.forEach(([eventName, propName]) => {
			handlers[eventName] = (event) => {
				const handler = propsRef.current[propName];
				if (typeof handler === 'function') handler(event);
			};
			map.on(eventName, handlers[eventName]);
		});

		return () => {
			EVENT_BINDINGS.forEach(([eventName]) => {
				map.off(eventName, handlers[eventName]);
			});
			control.remove();
			if (controlRef.current === control) {
				controlRef.current = null;
			}
		};
		// Recreate only when Leaflet easyPrint options change.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [map, optionKey, tileLayer]);

	return null;
});

export default PrintControl;
