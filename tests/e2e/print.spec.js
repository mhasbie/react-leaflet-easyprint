import { test, expect } from '@playwright/test';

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

test('starts a print from the control size-mode buttons', async ({ page }) => {
	const printControl = page.locator('.leaflet-control-easyPrint');
	await printControl.locator('a#leafletEasyPrint').hover();
	await printControl.locator('.easyPrintSizeMode .A4Landscape').click();

	await expect(page.getByTestId('print-event')).toHaveText('started');
	await expect(page.getByTestId('print-size')).toHaveText('A4Landscape page');
});
