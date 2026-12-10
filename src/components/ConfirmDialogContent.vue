<template>
  <p class="text-p-base text-ink-gray-7">{{ options.message }}</p>
  <div class="mt-5 flex justify-end gap-2">
    <Button :label="options.rejectLabel || __('No')" @click="answer('reject')" />
    <Button
      variant="solid"
      :label="options.acceptLabel || __('Yes')"
      autofocus
      @click="answer('accept')"
    />
  </div>
</template>

<script setup>
import { computed, inject } from 'vue';
import Button from 'frappe-ui/src/components/Button/Button.vue';

/**
 * What `useConfirm().require()` shows inside the dialog: the message and the No / Yes buttons. Yes
 * gets the focus, so Enter accepts as in PrimeVue's ConfirmDialog. The answer goes back through
 * `dialogRef.value.close('accept' | 'reject')`.
 */
const dialogRef = inject('dialogRef');

const options = computed(() => dialogRef.value.data || {});

/** @param {'accept' | 'reject'} result */
const answer = result => dialogRef.value.close(result);
</script>
