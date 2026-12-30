import { test, expect } from '@playwright/test';
import { lastEmitted, mount, serverCalls } from './helpers.js';

/** QuickEntry over the store `useQuickEntry` builds. dialogs.e2e.js covers a store of the host. */

const open = async page => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await mount(page);
  await page.evaluate(() => window.harness.mountPersonEntry());
  return page.getByRole('dialog', { name: 'Create Person' });
};

test.describe('QuickEntry with useQuickEntry', () => {
  test('lays each section out in its own columns', async ({ page }) => {
    const form = await open(page);
    const box = id => form.locator(`#${id}`).boundingBox();

    const [name, birth, number, email] = await Promise.all(
      ['first_name', 'dob', 'affiliate', 'email'].map(box)
    );
    expect(birth.y).toBeCloseTo(name.y, 0);
    expect(number.y).toBeCloseTo(name.y, 0);
    expect(number.x).toBeGreaterThan(birth.x);
    expect(email.y).toBeGreaterThan(name.y);
  });

  test('takes a date in the user format and refuses a future one', async ({ page }) => {
    const form = await open(page);
    const dob = form.locator('#dob');

    await dob.fill('05-03-1990');
    await dob.press('Enter');
    await expect(dob).toHaveValue('05-03-1990');
    await dob.fill('05-03-2030');
    await dob.press('Enter');
    await expect(dob).not.toHaveValue('05-03-2030');
  });

  test('a Numeric field takes digits only and keeps the leading zeros', async ({ page }) => {
    const form = await open(page);
    const number = form.locator('#affiliate');

    await number.pressSequentially('00a1-2');
    await expect(number).toHaveValue('0012');
  });

  test('a Numeric field refuses pasted text that is not a number', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const form = await open(page);
    const number = form.locator('#affiliate');
    const paste = async text => {
      await page.evaluate(text => navigator.clipboard.writeText(text), text);
      await number.press('ControlOrMeta+v');
    };

    await number.focus();
    await paste('12-a');
    await expect(number).toHaveValue('');
    await paste('0034');
    await expect(number).toHaveValue('0034');
  });

  test('a condition disables a field and stops asking for it', async ({ page }) => {
    const form = await open(page);

    await form.locator('#first_name').fill('ana');
    await expect(form.locator('#first_name')).toHaveValue('Ana');
    await form.getByRole('button', { name: 'Create' }).click();
    await expect(form.getByText('Email is required')).toBeVisible();

    await form.getByRole('checkbox', { name: 'No email' }).check();
    await expect(form.locator('#email')).toBeDisabled();
    await expect(form.getByText('Email is required')).toBeHidden();
    await form.getByRole('button', { name: 'Create' }).click();

    await expect(form).toBeHidden();
    const [doc] = await lastEmitted(page, 'created');
    expect(doc).toEqual({ name: 'PER-1', first_name: 'Ana', no_email: 1 });
  });

  test('checks a field when leaving it', async ({ page }) => {
    const form = await open(page);

    await form.locator('#affiliate').fill('12');
    await form.locator('#affiliate').press('Tab');
    await expect(form.getByText('Too short')).toBeVisible();
    await form.locator('#affiliate').fill('123');
    await expect(form.getByText('Too short')).toBeHidden();
  });

  test('does not save with an invalid email', async ({ page }) => {
    const form = await open(page);
    const error = form.getByText('nope is not a valid Email Address');

    await form.locator('#first_name').fill('Ana');
    await form.locator('#email').fill('nope');
    await form.locator('#email').press('Tab');
    await expect(error).toBeVisible();
    await form.getByRole('button', { name: 'Create' }).click();
    await expect(form).toBeVisible();

    await form.locator('#email').fill('Ana@Example.com');
    await expect(error).toBeHidden();
    await form.getByRole('button', { name: 'Create' }).click();
    await expect(form).toBeHidden();
    expect((await lastEmitted(page, 'created'))[0]).toMatchObject({ email: 'ana@example.com' });
  });

  test('searches a Link with the filters of the document', async ({ page }) => {
    const form = await open(page);

    await form.locator('#first_name').fill('Ana');
    await form.locator('#customer').click();
    await expect
      .poll(async () => (await serverCalls(page, 'frappe.desk.search.search_link')).at(-1)?.args)
      .toMatchObject({ doctype: 'Customer', filters: { owner: 'Ana' } });
  });

  test('renders a field type of the host through its slot', async ({ page }) => {
    const form = await open(page);

    await form.getByRole('button', { name: 'Set code' }).click();
    await expect(form.getByRole('button', { name: 'Set code' })).toHaveAttribute(
      'data-value',
      'X1'
    );
    await form.locator('#first_name').fill('Ana');
    await form.getByRole('checkbox', { name: 'No email' }).check();
    await form.getByRole('button', { name: 'Create' }).click();

    await expect(form).toBeHidden();
    expect((await lastEmitted(page, 'created'))[0]).toMatchObject({ code: 'X1' });
  });
});
