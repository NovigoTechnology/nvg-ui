/**
 * Container in <body> where frappe-ui renders dialogs, popovers and dropdowns. Their default
 * target, <body> itself, is outside `.nvg-ui`, where nvg-ui's styles don't reach, and under the
 * Desk's navbar. Created once and shared by every app on the page.
 * @returns {HTMLElement}
 */
export function getPortalTarget() {
  let target = document.querySelector('.nvg-portal');
  if (!target) {
    target = document.createElement('div');
    target.classList.add('nvg-portal', 'nvg-ui');
    document.body.append(target);
  }
  return target;
}
