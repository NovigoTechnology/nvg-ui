import { getCurrentInstance, h, ref, render } from 'vue';
import DynamicDialog from '../components/DynamicDialog.vue';

/** App context of the last app that installed nvg-ui, for dialogs opened outside a component. */
let fallbackAppContext = null;

/** @param {import('vue').AppContext} context */
export function setDialogAppContext(context) {
  fallbackAppContext = context;
}

/**
 * Closes the dialog when the desk changes route, the way frappe's own dialogs go away: it lives
 * in <body>, outside the page, so navigating from it (a LinkField's arrow, a link in its content,
 * the browser's back) would otherwise leave it and its focus trap over the new page. `once`
 * because frappe's `off` cannot remove a handler; on a dialog already closed, `close` does nothing.
 * @param {import('vue').Ref} dialogRef
 */
function closeOnRouteChange(dialogRef) {
  window.frappe?.router?.once?.('change', () => dialogRef.value.close());
}

/**
 * Opens `component` in a frappe-ui Dialog:
 * - `options.props`: header, description (for screen readers), showHeader (false hides the header),
 *   dismissableMask, closeOnEscape, position, size (a frappe-ui size) or class
 *   (nagus-dialog--sm|md|lg sets the size);
 * - `options.data`: read and written by the component through `inject('dialogRef').value.data`;
 * - `options.onClose({ data })`: called with what the component passed to `dialogRef.value.close`.
 *
 * Each dialog is rendered in its own root inside <body> but with the opener's app context, so the
 * component sees that app's stores, plugins and provides. No host component has to be mounted, and
 * a dialog shows once even when several apps on the page use nvg-ui. The root is removed once
 * the close animation ends, on the next tick: reka still touches the element in that handler.
 * @param {import('vue').AppContext|null} appContext
 * @param {import('vue').Component} component
 * @param {{ props?: Object, data?: any, onClose?: Function }} [options]
 */
function openDialog(appContext, component, options = {}) {
  const container = document.createElement('div');
  document.body.append(container);

  const visible = ref(true);
  const dialogRef = ref({
    data: options.data,
    options,
    close: params => {
      if (!visible.value) return;
      visible.value = false;
      options.onClose?.({ data: params, type: 'dialog-close' });
    },
  });

  const vnode = h(DynamicDialog, {
    component,
    dialogRef,
    visible,
    onAfterLeave: () => {
      setTimeout(() => {
        render(null, container);
        container.remove();
      });
    },
  });
  vnode.appContext = appContext || fallbackAppContext;
  render(vnode, container);
  closeOnRouteChange(dialogRef);

  return dialogRef.value;
}

/**
 * Opens components in dialogs: `open(component, { props, data, onClose })`.
 * Call it during setup so dialogs inherit the calling app; outside a component it falls back to
 * the last app that installed nvg-ui.
 */
export function useDialog() {
  const appContext = getCurrentInstance()?.appContext || null;
  return {
    open: (component, options) => openDialog(appContext, component, options),
  };
}
