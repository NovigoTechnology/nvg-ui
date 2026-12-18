import { test, expect } from '@playwright/test';
import { mount, events, lastEmitted } from './helpers.js';

/**
 * NumericField: shows numbers in the site's format, reads what is typed in it and commits on blur
 * or Enter (nvg-ui#232).
 */

const input = page => page.getByRole('textbox');

test.describe('NumericField', () => {
  test('shows the value formatted and selects it on focus, so typing replaces it', async ({
    page,
  }) => {
    await mount(page, 'NumericField', { modelValue: 1234.5, precision: 2 });
    await expect(input(page)).toHaveValue('1,234.50');

    await input(page).click();
    await page.keyboard.type('7');
    await page.keyboard.press('Tab');

    expect(await lastEmitted(page, 'update:modelValue')).toEqual([7]);
    await expect(input(page)).toHaveValue('7.00');
  });

  test('commits on Enter and rounds to the precision', async ({ page }) => {
    await mount(page, 'NumericField', { modelValue: null, precision: 1 });

    await input(page).fill('3.46');
    await input(page).press('Enter');

    expect(await lastEmitted(page, 'update:modelValue')).toEqual([3.5]);
    await expect(input(page)).toHaveValue('3.5');
  });

  test('emits null when emptied', async ({ page }) => {
    await mount(page, 'NumericField', { modelValue: 10, precision: 0 });

    await input(page).fill('');
    await input(page).press('Tab');

    expect(await lastEmitted(page, 'update:modelValue')).toEqual([null]);
    await expect(input(page)).toHaveValue('');
  });

  test('keeps the value inside min and max', async ({ page }) => {
    await mount(page, 'NumericField', { modelValue: 5, precision: 0, min: 1, max: 10 });

    await input(page).fill('25');
    await input(page).press('Tab');
    expect(await lastEmitted(page, 'update:modelValue')).toEqual([10]);

    await input(page).fill('-3');
    await input(page).press('Tab');
    expect(await lastEmitted(page, 'update:modelValue')).toEqual([1]);
  });

  test('ignores keys that are not digits, the minus sign or a separator', async ({ page }) => {
    await mount(page, 'NumericField', { modelValue: null, precision: 2 });

    await input(page).click();
    await page.keyboard.type('1a2b,3x4.5');

    await expect(input(page)).toHaveValue('12,34.5');
    await page.keyboard.press('Tab');
    expect(await lastEmitted(page, 'update:modelValue')).toEqual([1234.5]);
  });

  test('shows the prefix and the suffix next to the number', async ({ page }) => {
    await mount(page, 'NumericField', { modelValue: 50, precision: 0, prefix: '$', suffix: '%' });

    await expect(page.getByText('$', { exact: true })).toBeVisible();
    await expect(page.getByText('%', { exact: true })).toBeVisible();
    await expect(input(page)).toHaveValue('50');
  });

  test('passes the label through to the input', async ({ page }) => {
    await mount(page, 'NumericField', { modelValue: 1, precision: 0, label: 'Quantity' });

    await expect(page.getByRole('textbox', { name: 'Quantity' })).toHaveValue('1');
  });

  test('emits nothing while typing, only on commit', async ({ page }) => {
    await mount(page, 'NumericField', { modelValue: 0, precision: 0 });

    await input(page).click();
    await page.keyboard.type('42');
    expect(await events(page, 'update:modelValue')).toHaveLength(0);

    await page.keyboard.press('Enter');
    expect(await lastEmitted(page, 'update:modelValue')).toEqual([42]);
  });
});

/**
 * The number formats Frappe offers, each with what is typed and what it reads as.
 */
const FORMATS = [
  { format: '#,###.##', typed: '1,234.56', shown: '1,234.56' },
  { format: '#.###,##', typed: '1.234,56', shown: '1.234,56' },
  { format: '# ###.##', typed: '1 234.56', shown: '1 234.56' },
  { format: "#'###.##", typed: "1'234.56", shown: "1'234.56" },
];

test.describe('NumericField number formats', () => {
  for (const { format, typed, shown } of FORMATS) {
    test(`reads and shows ${format}`, async ({ page }) => {
      await mount(
        page,
        'NumericField',
        { modelValue: null, precision: 2 },
        { numberFormat: format }
      );

      await input(page).click();
      await page.keyboard.type(typed);
      await page.keyboard.press('Enter');

      expect(await lastEmitted(page, 'update:modelValue')).toEqual([1234.56]);
      await expect(input(page)).toHaveValue(shown);
    });
  }

  test('a separator of another format cannot be typed', async ({ page }) => {
    await mount(
      page,
      'NumericField',
      { modelValue: null, precision: 2 },
      { numberFormat: '#.###,##' }
    );

    await input(page).click();
    await page.keyboard.type("1'2 3");

    await expect(input(page)).toHaveValue('123');
  });
});
