import { expect, type Page } from '@playwright/test';

/*
 * Edit and screen settings share one menu. Settings opens it at the rail's foot
 * on a wide screen, More opens it in the bottom bar once the layout folds.
 * Class selectors rather than names, so a test running in another language
 * finds them too, and edit mode's own Settings button never matches.
 */

export function menuButton(page: Page) {
	return page.locator('.edit-entry .trigger, .phone-bar .trigger');
}

export async function clickEditEntry(page: Page) {
	await menuButton(page).click();
	await page.locator('.menu .edit-toggle').click();
	// open until edit mode has loaded, and its buttons would match "Settings" too
	await expect(page.locator('.menu')).toBeHidden();
}

export async function clickScreenEntry(page: Page) {
	await menuButton(page).click();
	await page.locator('.menu .screen-toggle').click();
}
