import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { menuButton } from './edit-entry';

/* The Settings button at the rail's foot and the menu it opens. */

const HEARTH_FILE = new URL('./fixture/data/hearth.yaml', import.meta.url);
const HEARTH_FIXTURE = readFileSync(HEARTH_FILE, 'utf8');

test.afterEach(() => writeFileSync(HEARTH_FILE, HEARTH_FIXTURE));

async function open(page: Page) {
	await page.goto('/');
	await expect(page.getByRole('button', { name: /Desk lamp/ })).toBeVisible();
}

/** Opens the menu and checks that it sits inside the screen and next to its button. */
async function expectMenuBesideButton(page: Page) {
	const button = menuButton(page);
	await button.click();
	const menu = page.locator('.menu');
	await expect(menu).toBeInViewport({ ratio: 1 });
	await expect(async () => {
		const from = (await button.boundingBox())!;
		const to = (await menu.boundingBox())!;
		const gap = from.y - (to.y + to.height);
		expect(gap).toBeGreaterThanOrEqual(0);
		expect(gap).toBeLessThan(40);
		expect(to.x).toBeLessThan(from.x + from.width);
		expect(to.x + to.width).toBeGreaterThan(from.x);
	}).toPass({ timeout: 3000 });
}

test('the menu closes on Escape and on a tap outside', async ({ page }) => {
	await open(page);
	const button = page.locator('.edit-entry').getByRole('button', { name: 'Settings', exact: true });
	const entry = page.getByRole('button', { name: 'Edit dashboard' });
	await expect(entry).toHaveCount(0);

	await button.click();
	await expect(entry).toBeVisible();
	await expect(button).toHaveAttribute('aria-expanded', 'true');
	await page.keyboard.press('Escape');
	await expect(entry).toBeHidden();
	await expect(button).toHaveAttribute('aria-expanded', 'false');
	await expect(button).toBeFocused();

	await button.click();
	await expect(entry).toBeVisible();
	await page.mouse.click(900, 20);
	await expect(entry).toBeHidden();
});

test('both entries work from the keyboard', async ({ page }) => {
	await open(page);
	const button = menuButton(page);
	const screen = page.getByRole('button', { name: 'Screen settings' });
	await button.focus();
	await page.keyboard.press('Enter');
	await expect(screen).toBeVisible();
	await screen.focus();
	await page.keyboard.press('Enter');
	const sheet = page.getByRole('dialog', { name: 'This screen' });
	await expect(sheet).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(sheet).toBeHidden();

	await button.focus();
	await page.keyboard.press('Enter');
	const edit = page.getByRole('button', { name: 'Edit dashboard' });
	await edit.focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeVisible();
});

for (const side of ['left', 'right']) {
	test(`the button is a full touch target and its menu fits with the sidebar ${side}`, async ({
		page
	}) => {
		writeFileSync(
			HEARTH_FILE,
			HEARTH_FIXTURE.replace('rail:\n', `rail_position: ${side}\nrail:\n`)
		);
		await open(page);
		const box = (await menuButton(page).boundingBox())!;
		expect(box.width).toBeGreaterThanOrEqual(44);
		expect(box.height).toBeGreaterThanOrEqual(44);
		await expectMenuBesideButton(page);
	});
}

for (const screen of [
	{ name: 'tablet', width: 1280, height: 800 },
	{ name: 'phone', width: 390, height: 844 }
]) {
	test(`the menu stays beside its button with pixel shifting on a ${screen.name}`, async ({
		page
	}) => {
		await page.setViewportSize({ width: screen.width, height: screen.height });
		await page.addInitScript(() =>
			localStorage.setItem(
				'hearthScreen',
				JSON.stringify({ pixel_shift: true, screensaver_minutes: 0, reduce_motion: true })
			)
		);
		await page.clock.install();
		await open(page);
		const before = (await menuButton(page).boundingBox())!;
		await page.clock.fastForward('01:00');
		await expect(page.locator('.frame')).toHaveCSS('--h-shift-x', 'calc(-4px / 1)');
		const after = (await menuButton(page).boundingBox())!;
		expect(after.x - before.x).toBeCloseTo(-4, 1);
		expect(after.y - before.y).toBeCloseTo(4, 1);
		await expectMenuBesideButton(page);
	});
}
