import { test, expect } from '@playwright/test';
import { mount, serverCalls, lastEmitted } from './helpers.js';

/** GenericList: fetches, sorts and paginates the documents of a doctype. */

const FIELDS = [
  { fieldname: 'subject', label: 'Subject', in_list_view: true, is_sortable: true },
  { fieldname: 'due_date', label: 'Due Date', fieldtype: 'Date', in_list_view: true },
  { fieldname: 'status', label: 'Status', in_list_view: true, is_sortable: true, badge: true },
  { fieldname: 'is_urgent', label: 'Urgent', fieldtype: 'Check', in_list_view: true },
];
const PROPS = {
  doctype: 'Task',
  fields: FIELDS,
  activeSort: { fieldname: 'subject', order: 'asc' },
};
const FILTERS = [
  {
    title: 'Task',
    fields: [
      { fieldname: 'subject', label: 'Subject', fieldtype: 'Data' },
      {
        fieldname: 'status',
        label: 'Status',
        fieldtype: 'Select',
        options: 'Open\nClosed',
        value: 'Closed',
      },
    ],
  },
];
const SITE = { dateFormat: 'dd-mm-yyyy', today: '2026-01-01' };

const rows = page => page.locator('[data-slot="list-row"]');
const header = (page, name) => page.getByRole('columnheader', { name });

test.describe('GenericList', () => {
  test('shows the documents, with dates in the user format', async ({ page }) => {
    await mount(page, 'GenericList', PROPS, SITE);

    await expect(rows(page)).toHaveCount(20);
    await expect(rows(page).first()).toContainText('Task 001');
    await expect(rows(page).first()).toContainText('01-01-2026');
    await expect(rows(page).first()).toContainText('Closed');
  });

  test('sorts ascending, descending and back to the default', async ({ page }) => {
    await mount(page, 'GenericList', PROPS, SITE);
    const status = header(page, 'Status');

    await status.getByRole('button').click();
    await expect(status).toHaveAttribute('aria-sort', 'ascending');
    await expect(rows(page).first()).toContainText('Closed');

    await status.getByRole('button').click();
    await expect(status).toHaveAttribute('aria-sort', 'descending');
    await expect(rows(page).first()).toContainText('Open');

    await status.getByRole('button').click();
    await expect(status).toHaveAttribute('aria-sort', 'none');
    await expect(header(page, 'Subject')).toHaveAttribute('aria-sort', 'ascending');
  });

  test('paginates, and goes back to the first page when the filters change', async ({ page }) => {
    await mount(page, 'GenericList', PROPS, SITE);

    await page.getByRole('button', { name: 'Last Page' }).click();
    await expect(rows(page)).toHaveCount(5);
    await expect(rows(page).first()).toContainText('Task 041');

    await page.evaluate(() => window.harness.setProps({ filters: [['status', '=', 'Closed']] }));
    await expect(rows(page)).toHaveCount(15);
    await expect(rows(page).first()).toContainText('Task 001');
    await expect(page.getByRole('button', { name: 'Next Page' })).toBeDisabled();
  });

  test('changes the rows per page', async ({ page }) => {
    await mount(page, 'GenericList', PROPS, SITE);

    await page.getByRole('combobox', { name: 'Rows per page' }).click();
    await page.getByRole('option', { name: '50', exact: true }).click();
    await expect(rows(page)).toHaveCount(45);
  });

  test('shows the empty message', async ({ page }) => {
    await mount(page, 'GenericList', {
      ...PROPS,
      filters: [['status', '=', 'None']],
      emptyMessage: 'No tasks',
    });
    await expect(page.getByText('No tasks')).toBeVisible();
  });

  test('asks to reload the page when the server fails, and recovers', async ({ page }) => {
    const failure = page.getByText('The list could not be loaded. Please reload the page.');
    await mount(page, 'GenericList', { ...PROPS, emptyMessage: 'No tasks' }, SITE);
    await expect(rows(page)).toHaveCount(20);

    await page.evaluate(() => {
      window.originalCall = window.frappe.call;
      window.frappe.call = ({ error }) => error(new Error('Server error'));
    });
    await page.getByRole('button', { name: 'Next Page' }).click();
    await expect(failure).toBeVisible();
    await expect(page.getByText('No tasks')).toBeHidden();

    await page.evaluate(() => {
      window.frappe.call = window.originalCall;
    });
    await page.getByRole('columnheader', { name: 'Subject' }).getByRole('button').click();
    await expect(rows(page).first()).toBeVisible();
    await expect(failure).toBeHidden();
  });

  test('filters, counts them and clears them', async ({ page }) => {
    await mount(page, 'GenericList', { ...PROPS, filterSections: FILTERS }, SITE);
    await expect(rows(page).nth(1)).toContainText('Task 004');

    const filter = page.getByRole('button', { name: /^Filter/ });
    await expect(filter).toContainText('1');
    await filter.click();
    await page.getByRole('textbox', { name: 'Subject' }).fill('Task 01');
    await expect(rows(page)).toHaveCount(4);
    await expect(filter).toContainText('2');

    await page.getByRole('combobox', { name: 'Status' }).click();
    await page.getByRole('option', { name: 'All' }).click();
    await expect(rows(page)).toHaveCount(10);

    await page.getByRole('button', { name: 'Clear Filters' }).click();
    await expect(rows(page)).toHaveCount(20);
    await expect(page.getByRole('textbox', { name: 'Subject' })).toHaveValue('');
    await expect(page.getByRole('button', { name: 'Clear Filters' })).toBeDisabled();
  });

  test('opens the sections one by one or all together', async ({ page }) => {
    const more = { title: 'More', fields: [{ fieldname: 'name', label: 'ID', fieldtype: 'Data' }] };
    await mount(page, 'GenericList', { ...PROPS, filterSections: [...FILTERS, more] }, SITE);
    const subject = page.getByRole('textbox', { name: 'Subject' });
    const id = page.getByRole('textbox', { name: 'ID' });
    const filter = page.getByRole('button', { name: /^Filter/ });

    await page.getByRole('button', { name: 'More' }).click();
    await expect(id).toBeVisible();
    await expect(subject).toBeHidden();

    await filter.click();
    await expect(subject).toBeVisible();
    await expect(id).toBeVisible();

    await filter.click();
    await expect(subject).toBeHidden();
    await expect(id).toBeHidden();
  });

  test('goes back to the first page when filtering', async ({ page }) => {
    await mount(page, 'GenericList', { ...PROPS, filterSections: FILTERS }, SITE);
    await page.getByRole('button', { name: 'Clear Filters' }).click();
    await page.getByRole('button', { name: 'Last Page' }).click();
    await expect(rows(page)).toHaveCount(5);

    await page.getByRole('button', { name: 'Filter', exact: true }).click();
    await page.getByRole('textbox', { name: 'Subject' }).fill('Task 00');
    await expect(rows(page)).toHaveCount(9);
  });

  test('sorts from the menu, also by a field that is not a column', async ({ page }) => {
    const fields = [...FIELDS, { fieldname: 'name', label: 'ID', is_sortable: true }];
    await mount(page, 'GenericList', { ...PROPS, fields }, SITE);

    await page.getByRole('button', { name: 'Subject' }).first().click();
    await page.getByRole('menuitem', { name: 'ID' }).click();
    await page.getByRole('button', { name: 'Ascending' }).click();
    await expect(rows(page).first()).toContainText('Task 045');
  });

  test('does not ask for flow actions unless enabled', async ({ page }) => {
    await mount(page, 'GenericList', PROPS, SITE);
    await expect(rows(page)).toHaveCount(20);
    expect(await serverCalls(page, 'nvg_base.api.flow_control.get_list_flow_actions')).toHaveLength(
      0
    );
  });

  test('runs flow actions, asks for the comment and emits the Web ones', async ({ page }) => {
    const run = 'nvg_base.api.flow_control.run_flow_action';
    await mount(page, 'GenericList', { ...PROPS, flow: true }, SITE);
    const first = rows(page).first();

    await first.getByRole('button', { name: 'Close Task' }).click();
    await expect.poll(async () => (await serverCalls(page, run)).length).toBe(1);
    expect((await serverCalls(page, run))[0].args).toMatchObject({
      doctype: 'Task',
      docname: 'TASK-001',
      action_title: 'Close Task',
    });

    await first.getByRole('button', { name: 'Actions' }).click();
    await page.getByRole('menuitem', { name: 'Reject' }).click();
    const confirm = page.getByRole('button', { name: 'Confirm' });
    await expect(confirm).toBeDisabled();
    await page.getByRole('textbox', { name: 'Comment' }).fill('Duplicated');
    await confirm.click();
    await expect.poll(async () => (await serverCalls(page, run)).length).toBe(2);
    expect((await serverCalls(page, run))[1].args.comment).toBe('Duplicated');
    await expect(confirm).toBeHidden();

    await first.getByRole('button', { name: 'Actions' }).click();
    await page.getByRole('menuitem', { name: 'Print' }).click();
    const [{ action, row }] = await lastEmitted(page, 'flow-action');
    expect([action.web_method, row.name]).toEqual(['print_task', 'TASK-001']);
    expect(await serverCalls(page, run)).toHaveLength(2);
  });
});
