import { test, expect } from '@playwright/test';
import { mount, events, lastEmitted } from './helpers.js';

/** EmailField: checks what is typed in it when leaving the field. */

const input = page => page.getByRole('textbox');

const leaveWith = async (page, email) => {
  await input(page).fill(email);
  await input(page).press('Tab');
  return (await lastEmitted(page, 'invalid'))[0];
};

test.describe('EmailField', () => {
  test('accepts valid emails, with hyphens and plus signs too', async ({ page }) => {
    await mount(page, 'EmailField', { modelValue: '' });

    for (const email of ['a@b.com', 'juan-perez@mail.com.ar', 'ana+shop@my-store.travel']) {
      expect(await leaveWith(page, email), email).toBeNull();
    }
  });

  test('refuses what is not an email', async ({ page }) => {
    await mount(page, 'EmailField', { modelValue: '' });

    for (const email of ['nope', 'a@b', '@b.com', 'a@b..com', 'a@@b.com', 'a.@b.com']) {
      expect(await leaveWith(page, email), email).toBe(`${email} is not a valid Email Address`);
    }
    expect(await leaveWith(page, ''), 'empty').toBeNull();
  });

  test('turns what is typed into lowercase when leaving', async ({ page }) => {
    await mount(page, 'EmailField', { modelValue: '' });

    expect(await leaveWith(page, 'Ana@Example.COM')).toBeNull();
    await expect(input(page)).toHaveValue('ana@example.com');
  });

  test('leaves an email the user did not touch as it is', async ({ page }) => {
    await mount(page, 'EmailField', { modelValue: 'Old@Value' });

    await input(page).focus();
    await input(page).press('Tab');

    expect(await events(page, 'invalid')).toHaveLength(0);
    await expect(input(page)).toHaveValue('Old@Value');
  });
});
