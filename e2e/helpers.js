import { expect } from '@playwright/test';

/**
 * Opens the harness and mounts `name` with `props` on it. Number and date formats, and the mock
 * server's delays, are set before mounting, since the components read them on setup.
 * @param {import('@playwright/test').Page} page
 * @param {string} [name]
 * @param {Object} [props]
 * @param {{ numberFormat?: string, dateFormat?: string, today?: string }} [site]
 */
export const mount = async (page, name, props = {}, site = {}) => {
  if (!page.url().includes('/harness.html')) {
    await page.goto('/harness.html');
    await page.waitForFunction(() => window.harness);
  }
  await page.evaluate(
    ([name, props, site]) => {
      if (site.numberFormat) window.harness.useNumberFormat(site.numberFormat);
      if (site.dateFormat) window.harness.useDateFormat(site.dateFormat, site.today);
      window.harness.mount(name, props);
    },
    [name, props, site]
  );
};

/**
 * What the mounted component emitted, optionally only `event`.
 * @param {import('@playwright/test').Page} page
 * @param {string} [event]
 * @returns {Promise<Array<{ event: string, args: any[] }>>}
 */
export const events = async (page, event) => {
  const all = await page.evaluate(() => window.harness.events());
  return event ? all.filter(item => item.event === event) : all;
};

/**
 * The arguments of the last `event` emitted.
 * @param {import('@playwright/test').Page} page
 * @param {string} event
 */
export const lastEmitted = async (page, event) => (await events(page, event)).at(-1)?.args;

/**
 * Waits until `event` has been emitted `count` times.
 * @param {import('@playwright/test').Page} page
 * @param {string} event
 * @param {number} [count]
 */
export const expectEmitted = (page, event, count = 1) =>
  expect.poll(async () => (await events(page, event)).length).toBe(count);

/**
 * Calls made to the mock server, optionally only to `method`.
 * @param {import('@playwright/test').Page} page
 * @param {string} [method]
 * @returns {Promise<Array<{ method: string, args: Object }>>}
 */
export const serverCalls = async (page, method) => {
  const calls = await page.evaluate(() => window.mockServer.calls);
  return method ? calls.filter(call => call.method === method) : calls;
};

/**
 * Makes the mock server answer the searches of `txt` after `ms` milliseconds.
 * @param {import('@playwright/test').Page} page
 * @param {string} txt
 * @param {number} ms
 */
export const delaySearch = (page, txt, ms) =>
  page.evaluate(
    ([txt, ms]) => {
      window.mockServer.delay = (method, args) => (args?.txt === txt ? ms : 0);
    },
    [txt, ms]
  );
