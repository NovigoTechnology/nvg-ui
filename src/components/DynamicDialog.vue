<template>
  <Dialog
    :open="visible.value"
    :size="size"
    :position="dialogProps.position === 'top' ? 'top' : 'center'"
    bare
    @update:open="onOpenChange"
    @after-leave="emit('afterLeave')"
  >
    <div ref="contentEl" class="nvg-dialog">
      <DialogHeader
        :title="dialogProps.header"
        :description="dialogProps.description"
        @close="dialogRef.value.close()"
      />
      <div class="nvg-dialog-body" :class="bodyClass">
        <component :is="component" />
      </div>
    </div>
  </Dialog>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, provide, ref } from 'vue';
import DialogHeader from './DialogHeader.vue';
import Dialog from 'frappe-ui/src/components/Dialog/Dialog.vue';

/**
 * The frappe-ui Dialog that `useDialog().open()` renders: it shows the opened component and hands
 * it `dialogRef` (data, options, close) the way PrimeVue's DynamicDialog did. Closing, from the
 * component or by the user, goes through `dialogRef.value.close()`, which reports it to the opener.
 * The header is drawn here, like Desk modals: title, bottom border and a small × button.
 */
const props = defineProps({
  component: { type: [Object, Function], required: true },
  /** Ref holding { data, options, close } for the component, as PrimeVue's dialogRef. */
  dialogRef: { type: Object, required: true },
  /** Ref with whether the dialog is shown; `close()` turns it off. */
  visible: { type: Object, required: true },
});

const emit = defineEmits(['afterLeave']);

provide('dialogRef', props.dialogRef);

const dialogProps = computed(() => props.dialogRef.value.options?.props || {});

const contentEl = ref(null);
const PRIMEVUE_OVERLAY = 'body > [data-pc-section="overlay"]';

/**
 * How the user last tried to dismiss the dialog: 'backdrop' (a press on the dimmed area), 'other'
 * (a press elsewhere outside the content, like a PrimeVue dropdown portaled to <body>), 'overlay'
 * (Escape while one of those dropdowns is open, which only closes the dropdown) or 'escape'.
 */
let dismissedBy = null;

/**
 * frappe-ui's `dismissible` blocks Escape and outside clicks together, while PrimeVue's
 * `dismissableMask: false` only blocks the backdrop click; tracking the cause keeps that behavior.
 * @param {PointerEvent} event
 */
function trackPointer(event) {
  const content = contentEl.value?.closest('[data-slot="content"]');
  const target = event.target;
  if (!content || content.contains(target)) dismissedBy = null;
  else if (target.contains?.(content) || target.closest?.('.dialog-overlay'))
    dismissedBy = 'backdrop';
  else dismissedBy = 'other';
}

/** @param {KeyboardEvent} event */
function trackKey(event) {
  if (event.key !== 'Escape') return;
  dismissedBy = document.querySelector(PRIMEVUE_OVERLAY) ? 'overlay' : 'escape';
}

/** Closes the dialog when the user dismisses it, unless that way of dismissing is turned off. */
function onOpenChange(open) {
  if (open) return;
  const allowed = {
    backdrop: dialogProps.value.dismissableMask !== false,
    escape: dialogProps.value.closeOnEscape !== false,
  }[dismissedBy];
  if (!allowed) return;
  props.dialogRef.value.close();
}

onMounted(() => {
  document.addEventListener('pointerdown', trackPointer, true);
  document.addEventListener('keydown', trackKey, true);
});

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', trackPointer, true);
  document.removeEventListener('keydown', trackKey, true);
});

/**
 * The caller's `class`, put on the content so its styles still reach the component. The size
 * modifiers (--sm, --md, --lg) are left out: they become the Dialog's `size` instead.
 */
const bodyClass = computed(() =>
  String(dialogProps.value.class || '')
    .split(/\s+/)
    .filter(name => name && !/--(sm|md|lg)$/.test(name))
);

/** A frappe-ui `size` from the caller, or the nagus-dialog--sm|md|lg widths as frappe-ui sizes. */
const size = computed(() => {
  if (dialogProps.value.size) return dialogProps.value.size;
  const classes = String(dialogProps.value.class || '');
  if (classes.includes('--sm')) return 'lg';
  if (classes.includes('--lg')) return '4xl';
  if (classes.includes('--md')) return '3xl';
  return 'xl';
});
</script>

<style>
body > [data-pc-section='overlay'] {
  pointer-events: auto;
}

.nvg-dialog-body {
  padding: var(--padding-md, 15px);
}
</style>
