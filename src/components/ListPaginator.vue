<template>
  <nav class="flex flex-wrap items-center justify-center gap-1 py-2" :aria-label="__('Pagination')">
    <Button
      variant="ghost"
      icon="lucide-chevrons-left"
      :label="__('First Page')"
      :disabled="page <= 0"
      @click="goTo(0)"
    />
    <Button
      variant="ghost"
      icon="lucide-chevron-left"
      :label="__('Previous Page')"
      :disabled="page <= 0"
      @click="goTo(page - 1)"
    />
    <Button
      v-for="number in pages"
      :key="number"
      :variant="number === page ? 'solid' : 'ghost'"
      :label="String(number + 1)"
      :aria-current="number === page ? 'page' : undefined"
      @click="goTo(number)"
    />
    <Button
      variant="ghost"
      icon="lucide-chevron-right"
      :label="__('Next Page')"
      :disabled="page >= lastPage"
      @click="goTo(page + 1)"
    />
    <Button
      variant="ghost"
      icon="lucide-chevrons-right"
      :label="__('Last Page')"
      :disabled="page >= lastPage"
      @click="goTo(lastPage)"
    />
    <Select
      class="ml-2 w-20"
      variant="outline"
      :aria-label="__('Rows per page')"
      :options="rowOptions"
      :model-value="rows"
      @update:model-value="setRows"
    />
  </nav>
</template>

<script setup>
import { computed, watch } from 'vue';
import Button from 'frappe-ui/src/components/Button/Button.vue';
import Select from 'frappe-ui/src/components/Select/Select.vue';
import { pagesAround } from '../functions/listQuery';
import { __ } from '../utils/utils';

/**
 * Pagination bar: first, previous, page numbers, next, last and the rows per page. The parent holds
 * the page and the rows, and updates them from the `page` event.
 */
const props = defineProps({
  /** Zero-based current page. */
  page: { type: Number, default: 0 },
  /** Rows per page. */
  rows: { type: Number, default: 20 },
  totalRecords: { type: Number, default: 0 },
  rowsPerPageOptions: { type: Array, default: () => [10, 20, 50, 100] },
});

/** `page({ page, rows })`: the page and the rows per page to show. */
const emit = defineEmits(['page']);

const lastPage = computed(() => Math.max(0, Math.ceil(props.totalRecords / props.rows) - 1));
const pages = computed(() => pagesAround(props.page, lastPage.value + 1));
const rowOptions = computed(() =>
  props.rowsPerPageOptions.map(value => ({ label: String(value), value }))
);

/** @param {number} page */
const goTo = page => {
  if (page !== props.page) emit('page', { page, rows: props.rows });
};

/**
 * Changes the rows per page, keeping the first row shown on screen.
 * @param {number} rows
 */
const setRows = rows =>
  emit('page', { page: Math.floor((props.page * props.rows) / rows), rows: Number(rows) });

/** When the records shrink and leave the current page empty, moves to the last one left. */
watch(lastPage, last => {
  if (props.page > last) goTo(last);
});
</script>
