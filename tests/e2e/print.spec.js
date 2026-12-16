import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

// The map starts at 800x500; an A4 export is 715x1045 (portrait) or 1045x715
// (landscape). Count tile pixels only in rows below the original map height,
// i.e. rows that only exist after the A4 resize.
async function countTilePixelsBelow(page, dataUrl, minY) {
	return await page.evaluate(async ({ dataUrl, minY }) => {
		const img = new Image();
		await new Promise((resolve, reject) => {
			img.onload = resolve;
			img.onerror = reject;
			img.src = dataUrl;
		});
		const canvas = document.createElement('canvas');
		canvas.width = img.width;
		canvas.height = img.height;
		const ctx = canvas.getContext('2d');
		ctx.drawImage(img, 0, 0);
		const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
		const width = canvas.width;
		let count = 0;
		for (let i = 0; i < data.length; i += 4) {
			const y = Math.floor(i / 4 / width);
			if (y >= minY && data[i] === 60 && data[i + 1] === 120 && data[i + 2] === 200) {
				count++;
			}
		}
		return count;
	}, { dataUrl, minY });
}

async function countMarkerIconPixels(page, dataUrl) {
	return await page.evaluate(async (dataUrl) => {
		const icon = new Image();
		await new Promise((resolve, reject) => {
			icon.onload = resolve;
			icon.onerror = reject;
			icon.src = '/leaflet/images/marker-icon.png';
		});
		const iconCanvas = document.createElement('canvas');
		iconCanvas.width = icon.width;
		iconCanvas.height = icon.height;
		const iconContext = iconCanvas.getContext('2d');
		iconContext.drawImage(icon, 0, 0);
		const iconPixels = iconContext.getImageData(0, 0, icon.width, icon.height).data;
		const colors = new Map();
		for (let i = 0; i < iconPixels.length; i += 4) {
			if (iconPixels[i + 3] !== 255) continue;
			const color = `${iconPixels[i]},${iconPixels[i + 1]},${iconPixels[i + 2]}`;
			colors.set(color, (colors.get(color) || 0) + 1);
		}
		const markerColor = [...colors.entries()].sort((a, b) => b[1] - a[1])[0][0];
		const [red, green, blue] = markerColor.split(',').map(Number);

		const exported = new Image();
		await new Promise((resolve, reject) => {
			exported.onload = resolve;
			exported.onerror = reject;
			exported.src = dataUrl;
		});
		const canvas = document.createElement('canvas');
		canvas.width = exported.width;
		canvas.height = exported.height;
		const context = canvas.getContext('2d');
		context.drawImage(exported, 0, 0);
		const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
		let count = 0;
		for (let i = 0; i < pixels.length; i += 4) {
			if (pixels[i] === red && pixels[i + 1] === green && pixels[i + 2] === blue) {
				count++;
			}
		}
		return count;
	}, dataUrl);
}

async function exportA4AndCountTilePixels(page, buttonName, minY) {
	await page.evaluate(() => {
		window.__mapHeightsDuringPrint = [];
		const map = document.querySelector('.leaflet-container');
		const observer = new MutationObserver(() => {
			window.__mapHeightsDuringPrint.push(map.getBoundingClientRect().height);
		});
		observer.observe(map, { attributes: true, attributeFilter: ['style'] });
		window.__mapHeightObserver = observer;
	});
	const downloadPromise = page.waitForEvent('download', { timeout: 20000 });
	await page.getByRole('button', { name: buttonName }).click();
	await expect(page.getByTestId('print-event')).toHaveText('finished', { timeout: 20000 });
	const download = await downloadPromise;
	const filePath = await download.path();
	const buffer = await readFile(filePath);
	const dataUrl = 'data:image/png;base64,' + buffer.toString('base64');
	return {
		tilePixels: await countTilePixelsBelow(page, dataUrl, minY),
		markerPixels: await countMarkerIconPixels(page, dataUrl),
		mapHeights: await page.evaluate(() => window.__mapHeightsDuringPrint)
	};
}

test.beforeEach(async ({ page }) => {
	const pageErrors = [];
	page.on('pageerror', (error) => pageErrors.push(error.message));
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'Print fixture' })).toBeVisible();
	await expect(page.locator('.leaflet-container')).toBeVisible();
	test.info().annotations.push({ type: 'pageErrors', description: pageErrors.join('\n') });
});

test('places the print control and reveals size modes on hover', async ({ page }) => {
	const printControl = page.locator('.leaflet-control-easyPrint');
	await expect(printControl).toHaveCount(1);
	await expect(page.locator('.leaflet-top.leaflet-left > .leaflet-control-easyPrint'))
		.toBeVisible();

	const holder = printControl.locator('.easyPrintHolder');
	await expect(holder.locator('.easyPrintSizeMode')).toHaveCount(3);

	await printControl.locator('a#leafletEasyPrint').hover();
	await expect(holder).toBeVisible();
	const titles = await holder.locator('.easyPrintSizeMode').evaluateAll(
		(elements) => elements.map((element) => element.title)
	);
	expect(titles).toEqual(['Current Size', 'A4 Portrait', 'A4 Landscape']);
});

test('prints programmatically through the ref and reports easyPrint events', async ({ page }) => {
	await page.getByRole('button', { name: 'Print programmatically' }).click();

	await expect(page.getByTestId('print-event')).toHaveText('started');
	await expect(page.getByTestId('print-size')).toHaveText('A4Portrait page');
	await expect(page.getByTestId('print-event')).toHaveText('finished', { timeout: 15000 });
});

test('prints current size programmatically through the ref (issue #4 regression)', async ({ page }) => {
	await page.getByRole('button', { name: 'Print current programmatically' }).click();

	await expect(page.getByTestId('print-event')).toHaveText('started');
	await expect(page.getByTestId('print-size')).toHaveText('CurrentSize');
	await expect(page.getByTestId('print-event')).toHaveText('finished', { timeout: 15000 });
});

test('starts a print from the control Current Size button', async ({ page }) => {
	const printControl = page.locator('.leaflet-control-easyPrint');
	await printControl.locator('a#leafletEasyPrint').hover();
	await printControl.locator('.easyPrintSizeMode .CurrentSize').click();

	await expect(page.getByTestId('print-event')).toHaveText('started');
	await expect(page.getByTestId('print-size')).toHaveText('CurrentSize');
});

test('exports a PNG even when a marker shadow image cannot be fetched (issue #1 regression)', async ({ page }) => {
	await expect(page.locator('img.leaflet-marker-shadow[src="/marker-shadow.png"]')).toBeVisible();
	const downloadPromise = page.waitForEvent('download', { timeout: 15000 });
	await page.getByRole('button', { name: 'Print programmatically' }).click();

	await expect(page.getByTestId('print-event')).toHaveText('finished', { timeout: 15000 });
	const download = await downloadPromise;
	expect(download.suggestedFilename()).toBe('fixture-file.png');
});

test('exports A4 portrait with tiles that finish loading after the resize', async ({ page }) => {
	// Original map is 800x500; A4 portrait export is 715x1045.
	const pixels = await exportA4AndCountTilePixels(page, 'Print programmatically', 500);
	expect(pixels.tilePixels).toBeGreaterThan(0);
	expect(pixels.markerPixels).toBeGreaterThan(0);
	expect(pixels.mapHeights).toContain(1045);
});

test('exports A4 landscape with tiles that finish loading after the resize', async ({ page }) => {
	// Original map is 800x500; A4 landscape export is 1045x715.
	const pixels = await exportA4AndCountTilePixels(page, 'Print landscape programmatically', 500);
	expect(pixels.tilePixels).toBeGreaterThan(0);
	expect(pixels.markerPixels).toBeGreaterThan(0);
	expect(pixels.mapHeights).toContain(715);
});

test('prints A4 portrait with tiles and markers in the print image', async ({ page }) => {
	await page.goto('/?exportOnly=false');
	await page.evaluate(() => {
		window.__printWrites = [];
		window.open = () => ({
			resizeTo() {},
			document: {
				body: { innerHTML: '' },
				write(content) {
					window.__printWrites.push(content);
				},
				close() {}
			}
		});
	});

	await page.getByRole('button', { name: 'Print programmatically' }).click();
	await expect(page.getByTestId('print-event')).toHaveText('finished', { timeout: 20000 });

	const printHtml = await page.evaluate(() => window.__printWrites.at(-1));
	const dataUrl = printHtml.match(/<img src="([^"]+)"/)?.[1];
	expect(dataUrl).toMatch(/^data:image\/png;base64,/);
	expect(await countTilePixelsBelow(page, dataUrl, 500)).toBeGreaterThan(0);
	expect(await countMarkerIconPixels(page, dataUrl)).toBeGreaterThan(0);
});

test('starts a print from the control size-mode buttons', async ({ page }) => {
	const printControl = page.locator('.leaflet-control-easyPrint');
	await printControl.locator('a#leafletEasyPrint').hover();
	await printControl.locator('.easyPrintSizeMode .A4Landscape').click();

	await expect(page.getByTestId('print-event')).toHaveText('started');
	await expect(page.getByTestId('print-size')).toHaveText('A4Landscape page');
});
