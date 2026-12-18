/**
 * Container where frappe-ui renders the dialogs, popovers and dropdowns of an app mounted in
 * `container`.
 *
 * By default it is a container in <body>, created once and shared by every app on the page:
 * <body> itself is outside `.nvg-ui`, where nvg-ui's styles don't reach, and under the Desk's
 * navbar.
 *
 * When `container` is inside a Desk modal, it is a container inside that modal instead. The modal
 * covers the shared one and sends back to itself any focus that reaches the page behind it, which
 * would hide the popovers and close them as soon as they open.
 *
 * @param {Element} [container] - Element the app mounts in
 * @returns {HTMLElement}
 */
export function getPortalTarget(container) {
  const modal = container?.closest?.('.modal');
  if (modal) return findOrCreate(modal, 'nvg-modal-portal');
  return findOrCreate(document.body, 'nvg-portal');
}

/**
 * Child of `parent` with `className`, created on first use.
 * @param {Element} parent
 * @param {string} className
 * @returns {HTMLElement}
 */
function findOrCreate(parent, className) {
  let target = parent.querySelector(`:scope > .${className}`);
  if (!target) {
    target = document.createElement('div');
    target.classList.add(className, 'nvg-ui');
    parent.append(target);
  }
  return target;
}
