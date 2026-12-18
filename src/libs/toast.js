import { h, render } from 'vue';
import ToastProvider from 'frappe-ui/src/components/Toast/ToastProvider.vue';
import { getPortalTarget } from './portal';

/**
 * Mounts frappe-ui's ToastProvider once per page, inside nvg-ui's portal so the toasts get
 * nvg-ui's scoped styles. `toast.*` calls from any app on the page show in this one stack, so
 * no app has to mount a `<Toast />` of its own.
 */
export function mountToastProvider() {
  const portal = getPortalTarget();
  if (portal.querySelector(':scope > .nvg-toasts')) return;

  const container = document.createElement('div');
  container.classList.add('nvg-toasts');
  portal.append(container);
  render(h(ToastProvider), container);
}
