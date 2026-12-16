import { test, expect } from '@playwright/test';
import { mount, events, lastEmitted, serverCalls, delaySearch } from './helpers.js';

/**
 * LinkField: searches a doctype on the server as the user types, through search_link or a
 * `customCall` (nvg-ui#234). The mock server answers from demo/mocks/frappe.js.
 */

const SEARCH = 'frappe.desk.search.search_link';
const field = (page, name = 'Item') => page.getByRole('combobox', { name });
const option = (page, label) => page.getByRole('option').filter({ hasText: label });

test.describe('LinkField search', () => {
  test('lists the doctype when opened and searches what is typed', async ({ page }) => {
    await mount(page, 'LinkField', { doctype: 'Item', label: 'Item', modelValue: null });

    await field(page).click();
    await expect(page.getByRole('option')).toHaveCount(10);

    await field(page).fill('gadget');
    await expect(page.getByRole('option')).toHaveCount(3);
    await expect(option(page, 'Gadget C')).toContainText('Compact gadget, battery included');

    const last = (await serverCalls(page, SEARCH)).at(-1).args;
    expect(last).toMatchObject({ doctype: 'Item', txt: 'gadget', page_length: 10 });
  });

  test('sends the filters, the query and the page length', async ({ page }) => {
    await mount(page, 'LinkField', {
      doctype: 'Customer',
      label: 'Customer',
      modelValue: null,
      filters: { customer_group: 'Retail' },
      query: 'app.queries.customer_query',
      pageLength: 3,
    });

    await field(page, 'Customer').click();
    await expect(page.getByRole('option')).toHaveCount(3);

    const [call] = await serverCalls(page, SEARCH);
    expect(call.args).toMatchObject({
      doctype: 'Customer',
      filters: { customer_group: 'Retail' },
      query: 'app.queries.customer_query',
      page_length: 3,
    });
  });

  test('searches again with the filters the parent changed', async ({ page }) => {
    await mount(page, 'LinkField', {
      doctype: 'Customer',
      label: 'Customer',
      modelValue: null,
      filters: { territory: 'North' },
    });
    await field(page, 'Customer').click();
    await expect(page.getByRole('option').first()).toBeVisible();
    await page.keyboard.press('Escape');

    await page.evaluate(() => window.harness.setProps({ filters: { territory: 'South' } }));
    await field(page, 'Customer').click();

    await expect
      .poll(async () => (await serverCalls(page, SEARCH)).at(-1).args.filters)
      .toEqual({ territory: 'South' });
  });

  test('keeps the results of the last search when an earlier one answers late', async ({
    page,
  }) => {
    await mount(page, 'LinkField', { doctype: 'Item', label: 'Item', modelValue: null });
    await delaySearch(page, 'g', 1500);

    await field(page).click();
    await page.keyboard.type('g');
    await expect.poll(async () => (await serverCalls(page, SEARCH)).length).toBe(2);
    await page.keyboard.type('adget b');

    await expect(page.getByRole('option')).toHaveCount(1);
    await page.waitForTimeout(1600);
    await expect(page.getByRole('option')).toHaveCount(1);
    await expect(option(page, 'Gadget B')).toBeVisible();
  });

  test('says so when nothing matches', async ({ page }) => {
    await mount(page, 'LinkField', { doctype: 'Item', label: 'Item', modelValue: null });

    await field(page).click();
    await field(page).fill('zzz');

    await expect(page.getByText('No results found')).toBeVisible();
  });
});

test.describe('LinkField customCall', () => {
  test('calls the method with its args and reads name and title', async ({ page }) => {
    await mount(page, 'LinkField', {
      doctype: 'Customer',
      label: 'Customer',
      modelValue: null,
      customCall: { method: 'demo.custom_search', args: { doctype: 'Customer' } },
      pageLength: 5,
    });

    await field(page, 'Customer').click();
    await field(page, 'Customer').fill('glo');

    await expect(page.getByRole('option')).toHaveCount(1);
    await expect(option(page, 'Globex SA')).toBeVisible();
    expect(await serverCalls(page, SEARCH)).toHaveLength(0);
    const last = (await serverCalls(page, 'demo.custom_search')).at(-1).args;
    expect(last).toEqual({ doctype: 'Customer', txt: 'glo', start: 0, page_length: 5 });

    await option(page, 'Globex SA').click();
    expect(await lastEmitted(page, 'update:modelValue')).toEqual(['CUST-0002']);
  });
});

test.describe('LinkField selection', () => {
  test('emits the value and the picked option', async ({ page }) => {
    await mount(page, 'LinkField', { doctype: 'Item', label: 'Item', modelValue: null });

    await field(page).click();
    await option(page, 'Widget B').click();

    expect(await lastEmitted(page, 'update:modelValue')).toEqual(['ITEM-002']);
    expect(await lastEmitted(page, 'itemSelected')).toEqual([
      {
        value: 'ITEM-002',
        label: 'Widget B',
        description: 'Reinforced widget for heavy-duty use',
      },
    ]);
    await expect(field(page)).toHaveValue('Widget B');
  });

  test('picks from the keyboard', async ({ page }) => {
    await mount(page, 'LinkField', { doctype: 'Item', label: 'Item', modelValue: null });

    await field(page).click();
    await field(page).fill('widget');
    await expect(page.getByRole('option')).toHaveCount(3);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');

    expect(await lastEmitted(page, 'update:modelValue')).toEqual(['ITEM-002']);
  });

  test('shows the title of the selected document', async ({ page }) => {
    await mount(page, 'LinkField', {
      doctype: 'Customer',
      label: 'Customer',
      modelValue: 'CUST-0003',
    });

    await expect(field(page, 'Customer')).toHaveValue('Umbrella Inc');
  });

  test('emptying the text clears the value', async ({ page }) => {
    await mount(page, 'LinkField', { doctype: 'Item', label: 'Item', modelValue: 'ITEM-001' });
    await expect(field(page)).toHaveValue('Widget A');

    await field(page).fill('');

    await expect.poll(() => lastEmitted(page, 'update:modelValue')).toEqual([null]);
    expect(await events(page, 'clear')).toHaveLength(1);
  });
});

test.describe('LinkField buttons', () => {
  test('add and edit emit for the caller, edit only with a value', async ({ page }) => {
    await mount(page, 'LinkField', {
      doctype: 'Customer',
      label: 'Customer',
      modelValue: null,
      showAddButton: true,
      showEditButton: true,
    });
    const add = page.getByRole('button', { name: 'Create Customer' });
    const edit = page.getByRole('button', { name: 'Edit Customer' });

    await expect(edit).toBeDisabled();
    await add.click();
    expect(await events(page, 'add')).toHaveLength(1);

    await page.evaluate(() => window.harness.setProps({ modelValue: 'CUST-0001' }));
    await expect(edit).toBeEnabled();
    await edit.click();
    expect(await events(page, 'edit')).toHaveLength(1);
  });

  test('the arrow opens the selected document in the desk', async ({ page }) => {
    await mount(page, 'LinkField', {
      doctype: 'Customer',
      label: 'Customer',
      modelValue: 'CUST-0001',
    });
    const route = page.evaluate(
      () =>
        new Promise(resolve =>
          window.addEventListener('demo:set-route', event => resolve(event.detail), { once: true })
        )
    );

    await page.getByRole('button', { name: 'Open Customer' }).click();

    expect(await route).toEqual(['Form', 'Customer', 'CUST-0001']);
  });

  test('a disabled field hides the arrow and disables its buttons', async ({ page }) => {
    await mount(page, 'LinkField', {
      doctype: 'Customer',
      label: 'Customer',
      modelValue: 'CUST-0001',
      disabled: true,
      showAddButton: true,
      showEditButton: true,
    });

    await expect(field(page, 'Customer')).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Open Customer' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Create Customer' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Edit Customer' })).toBeDisabled();
  });
});
