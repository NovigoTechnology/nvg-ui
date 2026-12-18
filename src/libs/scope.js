import { portalTargetKey } from '../frappe-ui.js';
import { getPortalTarget } from './portal';

/**
 * Prepares the element an app mounts in: marks it with `.nvg-ui`, the scope nvg-ui's styles apply
 * to, and points the app's dialogs and popovers to the portal that fits where it mounts, so the
 * host app never has to do either by hand.
 * @param {import('vue').App} app
 */
export function scopeMountTarget(app) {
  const mount = app.mount;
  app.mount = (container, ...args) => {
    const target = typeof container === 'string' ? document.querySelector(container) : container;
    target?.classList.add('nvg-ui');
    app.provide(portalTargetKey, getPortalTarget(target));
    return mount(container, ...args);
  };
}
