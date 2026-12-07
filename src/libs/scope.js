/**
 * Marks the element an app mounts in with `.nvg-ui`, the scope nvg-ui's styles apply to, so the
 * host app never has to add the class by hand.
 * @param {import('vue').App} app
 */
export function scopeMountTarget(app) {
  const mount = app.mount;
  app.mount = (container, ...args) => {
    const target = typeof container === 'string' ? document.querySelector(container) : container;
    target?.classList.add('nvg-ui');
    return mount(container, ...args);
  };
}
