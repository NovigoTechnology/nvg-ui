import ConfirmDialogContent from '../components/ConfirmDialogContent.vue';
import { useDialog } from './dialog';

/**
 * Drop-in replacement for PrimeVue's `useConfirm`, on frappe-ui through `useDialog`: no
 * `<ConfirmDialog />` host has to be mounted. `require({ message, header, acceptLabel, rejectLabel,
 * accept, reject, onHide })` opens the question; Yes calls `accept`, No calls `reject`, and closing
 * it any other way (Escape, the ×, a click outside) calls `onHide`.
 * Call it during setup, like `useDialog`.
 */
export function useConfirm() {
  const dialog = useDialog();

  return {
    /** @param {{ message?: string, header?: string, acceptLabel?: string, rejectLabel?: string, accept?: Function, reject?: Function, onHide?: Function }} options */
    require(options = {}) {
      dialog.open(ConfirmDialogContent, {
        props: {
          header: options.header || __('Confirmation'),
          description: options.message,
          size: 'md',
        },
        data: options,
        onClose: ({ data }) => {
          if (data === 'accept') options.accept?.();
          else if (data === 'reject') options.reject?.();
          else options.onHide?.();
        },
      });
    },
  };
}
