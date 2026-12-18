import { test, expect } from '@playwright/test';
import { mount, events, lastEmitted, expectEmitted, serverCalls, delaySearch } from './helpers.js';

/**
 * DataGrid: the editable grid of the transaction tools, with its barcode field, Add Multiple and
 * Popover cells (nvg-ui#231).
 */

const COLUMNS = [
  { field: 'item', label: 'Item', type: 'Link', options: 'Item', cols: 5 },
  { field: 'qty', label: 'Qty', type: 'Float', cols: 2 },
  {
    field: 'price',
    label: 'Price',
    type: 'Popover',
    cols: 3,
    fields: [
      { field: 'rate', label: 'Rate', type: 'Currency', componentProps: { precision: 2 } },
      { field: 'note', label: 'Note' },
    ],
  },
];

const ROWS = [
  { idx: 1, item: 'ITEM-001', item_name: 'Widget A', qty: 2, rate: 10, note: '' },
  { idx: 2, item: 'ITEM-002', item_name: 'Widget B', qty: 5, rate: 20, note: '' },
];

const grid = (page, props = {}) =>
  mount(page, 'DataGrid', {
    columns: COLUMNS,
    data: structuredClone(ROWS),
    showAddMultiple: true,
    ...props,
  });

const rows = page => page.getByRole('row').filter({ has: page.getByRole('cell') });

/** The rows while a dialog is open: the modal hides the page from the accessibility tree. */
const rowElements = page => page.locator('[role="row"][data-row-index]');
const itemInput = row => row.getByRole('combobox');
const qtyInput = row => row.getByRole('cell').nth(1).getByRole('textbox');

test.describe('DataGrid rows', () => {
  test('shows the rows, numbers in the site format', async ({ page }) => {
    await grid(page);

    await expect(rows(page)).toHaveCount(2);
    await expect(itemInput(rows(page).first())).toHaveValue('ITEM-001: Widget A');
    await expect(qtyInput(rows(page).first())).toHaveValue('2.00');
    await expect(rows(page).first().getByRole('cell').nth(2)).toContainText('10.00');
  });

  test('Add Row appends an empty row and puts the caret in it', async ({ page }) => {
    await grid(page);

    await page.getByRole('button', { name: 'Add Row' }).click();

    await expect(rows(page)).toHaveCount(3);
    await expect(itemInput(rows(page).last())).toBeFocused();
    await expect(qtyInput(rows(page).last())).toHaveValue('0.00');
    await expectEmitted(page, 'rowAdd');
  });

  test('Tab on the last row delete button adds a row', async ({ page }) => {
    await grid(page);

    await rows(page).last().getByRole('button', { name: 'Delete row' }).focus();
    await page.keyboard.press('Tab');

    await expect(rows(page)).toHaveCount(3);
    await expect(itemInput(rows(page).last())).toBeFocused();
  });

  test('deletes a row', async ({ page }) => {
    await grid(page);

    await rows(page).first().getByRole('button', { name: 'Delete row' }).click();

    await expect(rows(page)).toHaveCount(1);
    await expect(itemInput(rows(page).first())).toHaveValue('ITEM-002: Widget B');
    const [removed, index] = await lastEmitted(page, 'rowRemove');
    expect(removed.item).toBe('ITEM-001');
    expect(index).toBe(0);
  });

  test('each row keeps its own element when rows are removed and added', async ({ page }) => {
    await grid(page);
    await page.getByRole('button', { name: 'Add Row' }).click();
    await expect(rows(page)).toHaveCount(3);
    await page.evaluate(() => {
      document.querySelectorAll('[role="row"][data-row-index]').forEach((row, index) => {
        row.dataset.mark = `row-${index}`;
      });
    });

    await rows(page).nth(1).getByRole('button', { name: 'Delete row' }).click();
    await page.getByRole('button', { name: 'Add Row' }).click();
    await rows(page).nth(1).getByRole('button', { name: 'Delete row' }).click();

    const marks = await rows(page).evaluateAll(list => list.map(row => row.dataset.mark ?? null));
    expect(marks).toEqual(['row-0', null]);
  });

  test('editing a cell updates the row', async ({ page }) => {
    await grid(page);

    await qtyInput(rows(page).first()).fill('7');
    await qtyInput(rows(page).first()).press('Tab');

    await expect.poll(async () => (await lastEmitted(page, 'rowChange'))?.[1]).toBe('qty');
    const [data] = await lastEmitted(page, 'update:data');
    expect(data[0].qty).toBe(7);
  });

  test('picking an item reports it with its row', async ({ page }) => {
    await grid(page);

    await itemInput(rows(page).last()).fill('gadget c');
    await page.getByRole('option').filter({ hasText: 'Gadget C' }).click();

    const [selected] = await lastEmitted(page, 'itemSelected');
    expect(selected).toMatchObject({ itemData: 'ITEM-003', index: 1, row: { item: 'ITEM-003' } });
  });

  test('read only shows text and no row buttons', async ({ page }) => {
    await grid(page, { readOnly: true });

    await expect(rows(page)).toHaveCount(2);
    await expect(page.getByRole('textbox')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Delete row' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Add Row' })).toHaveCount(0);
  });

  test('checkboxes report the selected rows', async ({ page }) => {
    await grid(page, { showCheck: true });

    await page.getByRole('checkbox', { name: 'Select row' }).first().check();
    expect((await lastEmitted(page, 'selectionChange'))[0]).toHaveLength(1);

    await page.getByRole('checkbox', { name: 'Select all' }).check();
    expect((await lastEmitted(page, 'selectionChange'))[0]).toHaveLength(2);
  });
});

test.describe('DataGrid barcode', () => {
  test('Enter emits the scanned code and empties the field', async ({ page }) => {
    await grid(page, { showScanbar: true });
    const scan = page.getByRole('textbox', { name: 'Scan Barcode' });

    await scan.fill('7790001');
    await scan.press('Enter');

    expect(await lastEmitted(page, 'barcodeScanned')).toEqual(['7790001']);
    await expect(scan).toHaveValue('');
  });

  test('a code without Enter is taken after a pause, once', async ({ page }) => {
    await grid(page, { showScanbar: true });

    await page.getByRole('textbox', { name: 'Scan Barcode' }).pressSequentially('12345');

    await expectEmitted(page, 'barcodeScanned');
    await page.waitForTimeout(700);
    expect(await events(page, 'barcodeScanned')).toEqual([
      { event: 'barcodeScanned', args: ['12345'] },
    ]);
  });

  test('the camera button asks the caller to scan', async ({ page }) => {
    await grid(page, { showScanbar: true });

    await page.getByRole('button', { name: 'Scan with camera' }).click();

    await expectEmitted(page, 'barcodeCameraScan');
  });
});

test.describe('DataGrid Add Multiple', () => {
  const dialog = page => page.getByRole('dialog', { name: 'Add Multiple' });
  const search = page => dialog(page).getByRole('textbox', { name: 'Search' });
  const results = page => dialog(page).locator('button:has(> span + span)');
  const result = (page, label) => results(page).filter({ hasText: label });

  test('adds one row per picked item with its quantity', async ({ page }) => {
    await grid(page);

    await page.getByRole('button', { name: 'Add Multiple' }).click();
    await expect(search(page)).toBeFocused();
    await search(page).fill('gadget');
    await expect(result(page, 'Gadget')).toHaveCount(3);

    await result(page, 'Gadget B').click();
    await expect(dialog(page).getByRole('textbox', { name: 'Qty' })).toBeFocused();
    await page.keyboard.type('4');
    await dialog(page).getByRole('button', { name: 'Add', exact: true }).click();

    await expect(dialog(page)).toContainText('1 added');
    await expect(search(page)).toBeFocused();
    await expect(rowElements(page)).toHaveCount(3);
    const [selected] = await lastEmitted(page, 'itemSelected');
    expect(selected).toMatchObject({ itemData: 'ITEM-006', row: { item: 'ITEM-006', qty: 4 } });
  });

  test('Back returns to the results without adding', async ({ page }) => {
    await grid(page);

    await page.getByRole('button', { name: 'Add Multiple' }).click();
    await result(page, 'Widget A').click();
    await dialog(page).getByRole('button', { name: 'Back' }).click();

    await expect(search(page)).toBeFocused();
    await expect(result(page, 'Widget A')).toBeVisible();
    await expect(rowElements(page)).toHaveCount(2);
  });

  test('Load more asks for the next page', async ({ page }) => {
    await grid(page, { pageLength: 5 });

    await page.getByRole('button', { name: 'Add Multiple' }).click();
    await expect(results(page)).toHaveCount(5);
    await dialog(page).getByRole('button', { name: 'Load more' }).click();

    await expect(results(page)).toHaveCount(10);
    const last = (await serverCalls(page, 'frappe.desk.search.search_link')).at(-1);
    expect(last.args.page_length).toBe(10);
  });

  test('keeps the results of the last search when an earlier one answers late', async ({
    page,
  }) => {
    await grid(page);
    await delaySearch(page, 'w', 1500);

    await page.getByRole('button', { name: 'Add Multiple' }).click();
    await search(page).pressSequentially('w');
    await expect
      .poll(async () => (await serverCalls(page, 'frappe.desk.search.search_link')).at(-1).args.txt)
      .toBe('w');
    await search(page).pressSequentially('idget b');

    await expect(result(page, 'Widget B')).toBeVisible();
    await page.waitForTimeout(1600);
    await expect(results(page)).toHaveCount(1);
  });
});

test.describe('DataGrid Popover cells', () => {
  test('edits the fields in the popover and Accept closes it', async ({ page }) => {
    await grid(page);
    const cell = rows(page).first().getByRole('cell').nth(2);

    await cell.getByRole('button', { name: 'Edit Price' }).click();
    const rate = page.getByRole('textbox', { name: 'Rate' });
    await rate.fill('15.5');
    await page.getByRole('textbox', { name: 'Note' }).fill('promo');
    await page.getByRole('button', { name: 'Accept' }).click();

    await expect(rate).toBeHidden();
    await expect(cell).toContainText('15.50');
    const [data] = await lastEmitted(page, 'update:data');
    expect(data[0]).toMatchObject({ rate: 15.5, note: 'promo' });
  });

  test('read-only columns of the popover cannot be edited', async ({ page }) => {
    await mount(page, 'DataGrid', {
      columns: [
        COLUMNS[0],
        {
          ...COLUMNS[2],
          fields: [{ ...COLUMNS[2].fields[0], readOnly: true }, COLUMNS[2].fields[1]],
        },
      ],
      data: structuredClone(ROWS),
    });

    await rows(page).first().getByRole('button', { name: 'Edit Price' }).click();

    await expect(page.getByRole('textbox', { name: 'Rate' })).toBeDisabled();
    await expect(page.getByRole('textbox', { name: 'Note' })).toBeEnabled();
  });
});
