import { test, expect } from '@playwright/test';
import { mount, events, lastEmitted } from './helpers.js';

/**
 * DateField: frappe-ui's DatePicker in the user's date format, refusing dates after today unless
 * allowed (nvg-ui#232). The harness fixes today at 2026-12-15.
 */

const SITE = { dateFormat: 'dd-mm-yyyy', today: '2026-12-15' };
const input = page => page.getByRole('combobox', { name: 'Date' });

test.describe('DateField', () => {
  test('shows the value in the user date format', async ({ page }) => {
    await mount(page, 'DateField', { modelValue: '2026-12-10', label: 'Date' }, SITE);
    await expect(input(page)).toHaveValue('10-12-2026');

    await mount(
      page,
      'DateField',
      { modelValue: '2026-12-10', label: 'Date' },
      { dateFormat: 'mm/dd/yyyy', today: SITE.today }
    );
    await expect(input(page)).toHaveValue('12/10/2026');
  });

  test('reads a typed date in the user format and emits it as YYYY-MM-DD', async ({ page }) => {
    await mount(page, 'DateField', { modelValue: '2026-12-10', label: 'Date' }, SITE);

    await input(page).fill('03-11-2026');
    await input(page).press('Enter');

    expect(await lastEmitted(page, 'update:modelValue')).toEqual(['2026-11-03']);
    await expect(input(page)).toHaveValue('03-11-2026');
  });

  test('refuses a typed date after today', async ({ page }) => {
    await mount(page, 'DateField', { modelValue: '2026-12-10', label: 'Date' }, SITE);

    await input(page).fill('20-12-2026');
    await input(page).press('Enter');

    expect(await events(page, 'update:modelValue')).toHaveLength(0);
    await expect(input(page)).toHaveValue('10-12-2026');
  });

  test('takes a date after today with allowFutureDates', async ({ page }) => {
    await mount(
      page,
      'DateField',
      { modelValue: '2026-12-10', label: 'Date', allowFutureDates: true },
      SITE
    );

    await input(page).fill('20-12-2026');
    await input(page).press('Enter');

    expect(await lastEmitted(page, 'update:modelValue')).toEqual(['2026-12-20']);
  });

  test('disables the days after today in the calendar', async ({ page }) => {
    await mount(page, 'DateField', { modelValue: '2026-12-10', label: 'Date' }, SITE);

    await input(page).click();
    const day = value => page.locator(`[role="gridcell"][data-value="${value}"]`);
    await expect(day('2026-12-15')).toBeEnabled();
    await expect(day('2026-12-16')).toBeDisabled();

    await day('2026-12-14').click();
    expect(await lastEmitted(page, 'update:modelValue')).toEqual(['2026-12-14']);
    await expect(input(page)).toHaveValue('14-12-2026');
  });

  test('picks a day with the keyboard', async ({ page }) => {
    await mount(page, 'DateField', { modelValue: '2026-12-10', label: 'Date' }, SITE);

    const selected = page.locator('[role="gridcell"][data-value="2026-12-10"]');
    await input(page).click();
    await expect(selected).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await expect(selected).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Enter');

    expect(await lastEmitted(page, 'update:modelValue')).toEqual(['2026-12-09']);
  });
});
