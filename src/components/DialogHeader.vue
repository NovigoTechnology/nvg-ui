<template>
  <template v-if="hidden">
    <DialogTitle class="sr-only">{{ title }}</DialogTitle>
    <DialogDescription class="sr-only">{{ description || title }}</DialogDescription>
  </template>
  <header v-else class="nvg-dialog__header">
    <DialogTitle class="nvg-dialog__title">{{ title }}</DialogTitle>
    <DialogDescription class="sr-only">{{ description || title }}</DialogDescription>
    <button
      type="button"
      class="nvg-dialog__close"
      :aria-label="__('Close')"
      @click="emit('close')"
    >
      ×
    </button>
  </header>
</template>

<script setup>
import { DialogDescription, DialogTitle } from 'reka-ui';

/**
 * Header shared by every nvg-ui dialog, styled like Desk modals: the title, a bottom border and a
 * small × button. Goes first inside a frappe-ui Dialog rendered with `bare`. It also gives the
 * dialog the accessible description reka-ui asks for, hidden on screen (the title when none is given).
 * With `hidden`, only the title and description are kept, for screen readers: no visible header
 * and no × button, so focus starts on the content.
 */
defineProps({
  title: { type: String, default: '' },
  /** Read by screen readers only. */
  description: { type: String, default: '' },
  /** Leaves the header off screen, keeping its title and description for screen readers. */
  hidden: { type: Boolean, default: false },
});

const emit = defineEmits(['close']);
</script>

<style>
.nvg-dialog__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--margin-sm, 8px);
  padding: var(--padding-sm, 8px) var(--padding-md, 15px);
  border-bottom: 1px solid var(--border-color, #ededed);
}

.nvg-dialog__title {
  margin: 0;
  font-size: var(--text-lg, 18px);
  font-weight: var(--font-weight-medium, 500);
  line-height: 2em;
  color: var(--text-color, #171717);
}

.nvg-dialog__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.5rem;
  padding: 0;
  border: none;
  border-radius: var(--border-radius, 8px);
  background: var(--surface-elevation-1, var(--fg-color, #fff));
  color: var(--ink-gray-5, var(--text-muted));
  font-size: var(--text-lg, 18px);
  line-height: 1;
  box-shadow:
    rgba(0, 0, 0, 0.1) 0 2px 5px -1px,
    rgba(0, 0, 0, 0.1) 0 1px 3px -1px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.nvg-dialog__close:hover,
.nvg-dialog__close:focus-visible {
  background: var(--surface-gray-2, var(--control-bg));
  color: var(--ink-gray-7, var(--text-color));
  outline: none;
}
</style>
