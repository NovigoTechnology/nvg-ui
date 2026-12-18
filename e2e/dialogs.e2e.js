import { test, expect } from '@playwright/test';
import { mount, events, expectEmitted, lastEmitted } from './helpers.js';

/**
 * Toast, confirmation and the dialogs opened through `useDialog` (nvg-ui#235), and QuickEntry,
 * the create/edit form LinkField's add and edit buttons open (nvg-ui#234).
 */

const answers = async page => (await events(page)).map(item => item.event);

test.describe('toast', () => {
  for (const kind of ['success', 'error', 'warning', 'info']) {
    test(`toast.${kind} shows the message and its description`, async ({ page }) => {
      await mount(page);

      await page.evaluate(
        kind => window.harness.toast[kind]('Saved', { description: 'CUST-0001', duration: 5000 }),
        kind
      );

      const toasts = page.locator('.nvg-toasts');
      await expect(toasts.getByText('Saved', { exact: true })).toBeVisible();
      await expect(toasts.getByText('CUST-0001', { exact: true })).toBeVisible();
    });
  }

  test('a toast goes away after its duration', async ({ page }) => {
    await mount(page);

    await page.evaluate(() => window.harness.toast.success('Done', { duration: 500 }));

    const toast = page.locator('.nvg-toasts').getByText('Done', { exact: true });
    await expect(toast).toBeVisible();
    await expect(toast).toBeHidden({ timeout: 3000 });
  });

  test('toasts from several calls stack in one place', async ({ page }) => {
    await mount(page);

    await page.evaluate(() => {
      window.harness.toast.success('First', { duration: 5000 });
      window.harness.toast.error('Second', { duration: 5000 });
    });

    await expect(page.locator('.nvg-toasts')).toHaveCount(1);
    await expect(page.locator('.nvg-toasts').getByText(/First|Second/)).toHaveCount(2);
  });
});

test.describe('useConfirm', () => {
  const confirm = page =>
    page.evaluate(() =>
      window.harness.confirm({ header: 'Delete row', message: 'Delete this row?' })
    );
  const dialog = page => page.getByRole('dialog', { name: 'Delete row' });

  test('shows the question and Yes accepts', async ({ page }) => {
    await mount(page);
    await confirm(page);

    await expect(dialog(page)).toContainText('Delete this row?');
    await dialog(page).getByRole('button', { name: 'Yes' }).click();

    await expect(dialog(page)).toBeHidden();
    expect(await answers(page)).toEqual(['accept']);
  });

  test('No rejects', async ({ page }) => {
    await mount(page);
    await confirm(page);

    await dialog(page).getByRole('button', { name: 'No' }).click();

    await expect(dialog(page)).toBeHidden();
    expect(await answers(page)).toEqual(['reject']);
  });

  test('Yes has the focus, so Enter accepts', async ({ page }) => {
    await mount(page);
    await confirm(page);

    await expect(dialog(page).getByRole('button', { name: 'Yes' })).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(dialog(page)).toBeHidden();
    expect(await answers(page)).toEqual(['accept']);
  });

  test('Escape closes it without answering', async ({ page }) => {
    await mount(page);
    await confirm(page);

    await expect(dialog(page)).toBeVisible();
    await page.keyboard.press('Escape');

    await expect(dialog(page)).toBeHidden();
    expect(await answers(page)).toEqual(['hide']);
  });

  test('custom labels replace Yes and No', async ({ page }) => {
    await mount(page);
    await page.evaluate(() =>
      window.harness.confirm({
        header: 'Leave',
        message: 'Discard the changes?',
        acceptLabel: 'Discard',
        rejectLabel: 'Keep editing',
      })
    );

    const leave = page.getByRole('dialog', { name: 'Leave' });
    await expect(leave.getByRole('button', { name: 'Discard' })).toBeVisible();
    await expect(leave.getByRole('button', { name: 'Keep editing' })).toBeVisible();
  });

  test('a desk route change closes it', async ({ page }) => {
    await mount(page);
    await confirm(page);
    await expect(dialog(page)).toBeVisible();

    await page.evaluate(() => window.harness.changeRoute());

    await expect(dialog(page)).toBeHidden();
    expect(await answers(page)).toEqual(['hide']);
  });

  test('a route change after it closed does not answer again', async ({ page }) => {
    await mount(page);
    await confirm(page);
    await dialog(page).getByRole('button', { name: 'No' }).click();
    await expect(dialog(page)).toBeHidden();

    await page.evaluate(() => window.harness.changeRoute());

    expect(await answers(page)).toEqual(['reject']);
  });
});

test.describe('QuickEntry', () => {
  const dialog = (page, name) => page.getByRole('dialog', { name });

  test('creates the document once the required fields are filled', async ({ page }) => {
    await mount(page);
    await page.evaluate(() => window.harness.mountQuickEntry('create'));
    const form = dialog(page, 'Create Customer');

    await form.getByRole('button', { name: 'Create' }).click();
    await expect(form.getByText('Customer Name is required')).toBeVisible();
    expect(await page.evaluate(() => window.harness.alerts())).toEqual([
      { message: 'Please fill: Customer Name', indicator: 'orange' },
    ]);

    await form.getByRole('textbox', { name: 'Customer Name' }).fill('Stark Industries');
    await expect(form.getByText('Customer Name is required')).toBeHidden();
    await form.getByRole('checkbox', { name: 'Is Frozen' }).check();
    await form.getByRole('button', { name: 'Create' }).click();

    await expect(form).toBeHidden();
    const [doc] = await lastEmitted(page, 'created');
    expect(doc).toMatchObject({
      name: 'CUST-0100',
      customer_name: 'Stark Industries',
      is_frozen: 1,
    });
    await expectEmitted(page, 'close');
  });

  test('edits a document with its values loaded', async ({ page }) => {
    await mount(page);
    await page.evaluate(() =>
      window.harness.mountQuickEntry('edit', {
        customer_name: 'Acme Corp',
        customer_type: 'Company',
      })
    );
    const form = dialog(page, 'Edit Customer');

    await expect(form.getByRole('textbox', { name: 'Customer Name' })).toHaveValue('Acme Corp');
    await form.getByRole('textbox', { name: 'Customer Name' }).fill('Acme Corporation');
    await form.getByRole('button', { name: 'Save' }).click();

    await expect(form).toBeHidden();
    const [doc] = await lastEmitted(page, 'edited');
    expect(doc).toMatchObject({ customer_name: 'Acme Corporation', customer_type: 'Company' });
  });

  test('Cancel closes without saving', async ({ page }) => {
    await mount(page);
    await page.evaluate(() => window.harness.mountQuickEntry('create'));
    const form = dialog(page, 'Create Customer');

    await form.getByRole('button', { name: 'Cancel' }).click();

    await expect(form).toBeHidden();
    await expectEmitted(page, 'close');
    expect(await events(page, 'created')).toHaveLength(0);
  });

  test('a collapsible section folds and unfolds', async ({ page }) => {
    await mount(page);
    await page.evaluate(() => window.harness.mountQuickEntry('create'));
    const form = dialog(page, 'Create Customer');
    const section = form.getByRole('button', { name: 'Details' });

    await expect(section).toHaveAttribute('aria-expanded', 'true');
    await section.click();
    await expect(section).toHaveAttribute('aria-expanded', 'false');
    await expect(form.getByRole('textbox', { name: 'Customer Name' })).toBeHidden();
  });
});
