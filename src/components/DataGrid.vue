<template>
  <div ref="root" class="nvg-table space-y-1.5">
    <div v-if="label" class="text-sm text-ink-gray-6">{{ label }}</div>

    <div v-if="showScanbar && !readOnly" class="max-w-sm">
      <TextInput
        v-model="barcode"
        :label="__('Scan Barcode')"
        variant="outline"
        @keydown.enter.prevent="emitBarcode"
      >
        <template #suffix>
          <Button
            variant="ghost"
            size="sm"
            :aria-label="__('Scan with camera')"
            @click="emit('barcodeCameraScan')"
          >
            <template #icon>
              <svg
                viewBox="0 0 24 24"
                class="size-4"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path
                  d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M11 8v8M15 8v8M18 8v8"
                />
              </svg>
            </template>
          </Button>
        </template>
      </TextInput>
    </div>

    <div class="nvg-table__frame overflow-auto rounded-lg" :style="{ maxHeight: scrollHeight }">
      <div class="min-w-full" role="table">
        <div
          class="nvg-table__header sticky top-0 z-[1] grid text-sm text-ink-gray-5"
          :style="{ gridTemplateColumns }"
          role="row"
        >
          <div
            v-if="showCheck"
            class="nvg-table__cell nvg-table__cell--action flex h-8 items-center justify-center"
            role="columnheader"
          >
            <input
              type="checkbox"
              :checked="allChecked"
              :aria-label="__('Select all')"
              @change="toggleAll"
            />
          </div>
          <div
            v-for="column in columns"
            :key="columnKey(column)"
            class="nvg-table__cell flex h-8 min-w-0 items-center"
            :class="[alignsEnd(column) ? 'justify-end' : '', column.class]"
            role="columnheader"
          >
            <span class="truncate">{{ column.label }}</span>
          </div>
          <div
            v-if="canDeleteRows"
            class="nvg-table__cell nvg-table__cell--action"
            role="columnheader"
          />
        </div>

        <div v-if="loading" class="flex h-10 items-center justify-center text-sm text-ink-gray-5">
          {{ __('Loading...') }}
        </div>
        <div
          v-else-if="!rows.length"
          class="flex h-10 items-center justify-center text-sm text-ink-gray-5"
        >
          {{ emptyMessage }}
        </div>

        <template v-else>
          <div
            v-for="(row, index) in rows"
            :key="rowKey(row)"
            :data-row-index="index"
            class="nvg-table__row grid text-base text-ink-gray-8"
            :class="{
              'cursor-pointer hover:bg-surface-gray-1': rowClick && !showCheck,
              'bg-surface-gray-2': showCheck && row.__checked,
            }"
            :style="{ gridTemplateColumns }"
            role="row"
            @click="rowClick && !showCheck ? emit('rowClick', row, index) : null"
          >
            <div
              v-if="showCheck"
              class="nvg-table__cell nvg-table__cell--action flex h-9 items-center justify-center"
              role="cell"
            >
              <input
                type="checkbox"
                :checked="row.__checked"
                :aria-label="__('Select row')"
                @change.stop="checkRow(row)"
              />
            </div>

            <div
              v-for="column in columns"
              :key="columnKey(column)"
              class="nvg-table__cell flex min-h-9 min-w-0 items-center py-0.5"
              :class="[alignsEnd(column) ? 'justify-end' : '', column.class]"
              role="cell"
            >
              <template v-if="column.type === 'Popover'">
                <span class="truncate">{{ displayValue(column.fields?.[0], row) }}</span>
                <Popover v-if="isEditable(column)" side="bottom" align="end">
                  <template #trigger>
                    <Button
                      variant="ghost"
                      size="sm"
                      class="ms-1 shrink-0"
                      :aria-label="__('Edit {0}', [column.label])"
                    >
                      <template #icon>
                        <svg
                          viewBox="0 0 24 24"
                          class="size-3.5"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                        </svg>
                      </template>
                    </Button>
                  </template>
                  <template #default="{ close }">
                    <div class="flex w-56 flex-col gap-3 p-3">
                      <template v-for="field in column.fields" :key="field.field">
                        <NumericField
                          v-if="isNumeric(field)"
                          :label="field.label"
                          :model-value="toNumber(row[field.field])"
                          :disabled="field.readOnly"
                          v-bind="numericProps(field)"
                          @update:model-value="value => setValue(row, index, field.field, value)"
                        />
                        <TextInput
                          v-else
                          :label="field.label"
                          :model-value="row[field.field]"
                          :disabled="field.readOnly"
                          variant="outline"
                          @update:model-value="value => setValue(row, index, field.field, value)"
                        />
                      </template>
                      <Button variant="solid" :label="__('Accept')" @click="acceptPopover(close)" />
                    </div>
                  </template>
                </Popover>
              </template>

              <span
                v-else-if="!isEditable(column)"
                class="truncate"
                :title="displayValue(column, row)"
              >
                <slot name="cell" :row="row" :column="column" :index="index">
                  {{ displayValue(column, row) }}
                </slot>
              </span>

              <LinkField
                v-else-if="column.type === 'Link'"
                class="w-full"
                variant="ghost"
                :model-value="row[column.field] || null"
                :doctype="column.options"
                :placeholder="column.label"
                :row="row"
                :field="column.field"
                :page-length="pageLength"
                :filters="filtersFields[column.field]?.filters || {}"
                :query="filtersFields[column.field]?.query || null"
                @update:model-value="value => setValue(row, index, column.field, value)"
                @item-selected="option => onItemSelected(row, index, column, option)"
                @clear="column.clearRow ? clearRow(row) : null"
              />

              <NumericField
                v-else-if="isNumeric(column)"
                class="w-full"
                variant="ghost"
                :model-value="toNumber(row[column.field])"
                v-bind="numericProps(column)"
                @update:model-value="value => setValue(row, index, column.field, value ?? 0)"
              />

              <DateField
                v-else-if="column.type === 'Date'"
                class="w-full"
                variant="ghost"
                allow-future-dates
                :model-value="row[column.field] || ''"
                @update:model-value="value => setValue(row, index, column.field, value)"
              />

              <Textarea
                v-else-if="column.type === 'Textarea'"
                class="w-full"
                variant="ghost"
                :rows="1"
                :model-value="row[column.field]"
                @update:model-value="value => setValue(row, index, column.field, value)"
              />

              <TextInput
                v-else
                class="w-full"
                variant="ghost"
                :placeholder="column.label"
                :model-value="row[column.field]"
                @update:model-value="value => setValue(row, index, column.field, value)"
              />
            </div>

            <div
              v-if="canDeleteRows"
              class="nvg-table__cell nvg-table__cell--action flex items-center justify-center"
              role="cell"
            >
              <Button
                variant="ghost"
                theme="red"
                size="sm"
                :aria-label="__('Delete row')"
                @click.stop="removeRow(index)"
                @keydown.tab="event => onDeleteTab(event, index)"
              >
                <template #icon>
                  <svg
                    viewBox="0 0 24 24"
                    class="size-4"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                  </svg>
                </template>
              </Button>
            </div>
          </div>
        </template>
      </div>
    </div>

    <div v-if="!readOnly && (showAddItem || showAddMultiple)" class="flex gap-2">
      <Button v-if="showAddItem" :label="__('Add Row')" @click="addRow">
        <template #prefix>
          <svg
            viewBox="0 0 24 24"
            class="size-4"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </template>
      </Button>
      <Button
        v-if="showAddMultiple && addMultipleLinkColumn"
        :label="__('Add Multiple')"
        @click="openAddMultiple"
      >
        <template #prefix>
          <svg
            viewBox="0 0 24 24"
            class="size-4"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
          </svg>
        </template>
      </Button>
    </div>

    <Dialog v-if="showAddMultiple" v-model:open="addMultipleOpen" size="lg" position="top" bare>
      <DialogHeader :title="__('Add Multiple')" @close="addMultipleOpen = false" />
      <div class="nvg-dialog-body">
        <div v-if="pendingItem" class="flex flex-col gap-3">
          <div>
            <div class="text-base text-ink-gray-8">{{ pendingItem.label }}</div>
            <div
              v-if="pendingItem.description"
              class="text-sm text-ink-gray-5"
              v-html="sanitizeHtml(pendingItem.description)"
            />
          </div>
          <NumericField
            ref="pendingQtyField"
            v-model="pendingQty"
            :label="addMultipleQtyColumn?.label || __('Quantity')"
            :precision="addMultipleQtyColumn?.type === 'Int' ? 0 : null"
            :min="0"
            @keydown.enter="confirmPendingItem"
          />
          <div class="flex justify-end gap-2">
            <Button :label="__('Back')" @click="backToResults" />
            <Button variant="solid" :label="__('Add')" @click="confirmPendingItem" />
          </div>
        </div>
        <div v-else class="flex flex-col gap-3">
          <div autofocus>
            <TextInput
              ref="addMultipleSearchField"
              v-model="addMultipleSearch"
              :placeholder="__('Search...')"
              :aria-label="__('Search')"
              variant="outline"
              @keydown.enter.prevent="searchAddMultipleNow"
            />
          </div>
          <div class="max-h-80 overflow-y-auto rounded-lg border border-outline-gray-2">
            <button
              v-for="result in addMultipleResults"
              :key="result.value"
              type="button"
              class="flex w-full flex-col items-start border-b border-outline-gray-1 px-3 py-2 text-left last:border-b-0 hover:bg-surface-gray-2 focus-visible:bg-surface-gray-2 focus-visible:outline-none"
              @click="pickItem(result)"
            >
              <span class="text-base text-ink-gray-8">{{ result.label }}</span>
              <span
                v-if="result.description"
                class="text-sm text-ink-gray-5"
                v-html="sanitizeHtml(result.description)"
              />
            </button>
            <div
              v-if="addMultipleSearched && !addMultipleResults.length"
              class="px-3 py-4 text-center text-sm text-ink-gray-5"
            >
              {{ __('No results found') }}
            </div>
          </div>
          <div class="flex items-center justify-between text-sm text-ink-gray-5">
            <span>{{ addedSummary }}</span>
            <Button
              :label="__('Load more')"
              :disabled="!addMultipleHasMore"
              @click="loadMoreAddMultiple"
            />
          </div>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, toRaw, watch } from 'vue';
import { debounce } from 'lodash-es';
import Button from 'frappe-ui/src/components/Button/Button.vue';
import Dialog from 'frappe-ui/src/components/Dialog/Dialog.vue';
import DialogHeader from './DialogHeader.vue';
import Popover from 'frappe-ui/src/components/Popover/Popover.vue';
import Textarea from 'frappe-ui/src/components/Textarea/Textarea.vue';
import TextInput from 'frappe-ui/src/components/TextInput/TextInput.vue';
import DateField from './DateField.vue';
import LinkField from './LinkField.vue';
import NumericField from './NumericField.vue';
import { call } from '../libs/frappe-client';
import { sanitizeHtml } from '../utils/sanitizeHtml';

const NUMERIC_TYPES = ['Int', 'Float', 'Currency', 'Percent'];

/**
 * Table on frappe-ui with two modes. Read-only (`read-only`, or columns marked `readOnly`) shows each
 * cell as text, formatted like the desk. Editable renders a field per column type: Link (LinkField),
 * Int / Float / Currency / Percent (NumericField), Date (DateField), Textarea, Popover (sub-fields
 * edited in a popover, its first one previewed in the cell) and Data (TextInput). Rows can be added,
 * removed, checked and clicked.
 */
const props = defineProps({
  /** Rows. They are edited in place; every change is also emitted through `update:data`. */
  data: { type: Array, default: () => [] },
  /**
   * Column definitions: { field, label, type, options (Link doctype), cols (twelfths of the width),
   * readOnly, class, clearRow (a Link that empties the whole row when cleared), componentProps
   * (number props such as precision and prefix), fields (sub-columns of a Popover) }.
   */
  columns: { type: Array, required: true },
  label: { type: String, default: '' },
  emptyMessage: { type: String, default: 'No Data' },
  /** Results per search in Link cells. */
  pageLength: { type: Number, default: 10 },
  /** Per Link column: { [field]: { filters, query } } for its search. */
  filtersFields: { type: Object, default: () => ({}) },
  /** Shows every cell as text and hides the row buttons. */
  readOnly: { type: Boolean, default: false },
  showAddItem: { type: Boolean, default: true },
  showDelRow: { type: Boolean, default: true },
  /** Keeps the delete button of each row in read-only mode. */
  allowRowDelete: { type: Boolean, default: false },
  /** Emits `rowClick` when a row is clicked. */
  rowClick: { type: Boolean, default: false },
  /** Adds a checkbox per row; checked rows are reported through `selectionChange`. */
  showCheck: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  /** Height after which the rows scroll under a fixed header. */
  scrollHeight: { type: String, default: '300px' },
  /** Shows a barcode field above the rows; what is scanned is emitted as `barcodeScanned`. */
  showScanbar: { type: Boolean, default: false },
  /**
   * Shows the Add Multiple button: a search over the first Link column that adds one row per
   * picked document, with the quantity asked for each.
   */
  showAddMultiple: { type: Boolean, default: false },
});

const emit = defineEmits([
  'update:data',
  'rowChange',
  'rowAdd',
  'rowRemove',
  'itemSelected',
  'rowClick',
  'selectionChange',
  'barcodeScanned',
  'barcodeCameraScan',
]);

const root = ref(null);
const rows = ref([...props.data]);

watch(
  () => props.data,
  data => {
    rows.value = [...data];
  },
  { deep: true }
);

const canDeleteRows = computed(() => props.showDelRow && (!props.readOnly || props.allowRowDelete));

/**
 * Column widths: a column with `cols` takes that many twelfths and the rest share what is left;
 * the checkbox and delete columns take just what their control needs.
 */
const gridTemplateColumns = computed(() => {
  const fixed = props.columns.reduce((sum, column) => sum + (column.cols ?? 0), 0);
  const free = props.columns.filter(column => !column.cols).length;
  const share = free ? Math.max(12 - fixed, free) / free : 0;
  const widths = props.columns.map(column => `minmax(0, ${column.cols ?? share}fr)`);
  if (props.showCheck) widths.unshift('2rem');
  if (canDeleteRows.value) widths.push('2.5rem');
  return widths.join(' ');
});

const allChecked = computed(() => rows.value.length > 0 && rows.value.every(row => row.__checked));

/** @param {Object} column */
const isNumeric = column => NUMERIC_TYPES.includes(column?.type);

/**
 * Numbers line up on the right, and so does a Popover column whose previewed field is a number or
 * a column whose `class` asks for it with `text-right` (cells are flex, so the class alone won't).
 * @param {Object} column
 */
const alignsEnd = column =>
  isNumeric(column) ||
  (column.type === 'Popover' && isNumeric(column.fields?.[0])) ||
  /(^|\s)text-right(\s|$)/.test(column.class || '');

/** @param {Object} column */
const isEditable = column => !props.readOnly && !column.readOnly;

/** @param {Object} column */
const columnKey = column => (column.type === 'Popover' ? `popover-${column.label}` : column.field);

/** Keys handed out by `rowKey`, one per row object, in the order the grid first renders them. */
const rowKeys = new WeakMap();
let lastRowKey = 0;

/**
 * Stable identity for a row, so Vue keeps each row's fields when rows are added or removed. It is
 * a counter of this grid, not a field of the row: `name` is missing on new rows and `idx` repeats
 * once a row is removed, and the key never reaches the data sent to the server.
 * @param {Object} row
 */
const rowKey = row => {
  const raw = toRaw(row);
  if (!rowKeys.has(raw)) rowKeys.set(raw, ++lastRowKey);
  return rowKeys.get(raw);
};

/** @param {*} value */
const toNumber = value => {
  const number = Number.parseFloat(value);
  return Number.isNaN(number) ? 0 : number;
};

/**
 * NumericField props for a column: its `componentProps` (precision, prefix…), plus the "%" suffix
 * of Percent columns and no decimals for Int columns when they do not say otherwise.
 * @param {Object} column
 */
const numericProps = column => ({
  ...(column.type === 'Percent' ? { suffix: '%' } : {}),
  ...(column.type === 'Int' ? { precision: 0 } : {}),
  ...(column.prefix ? { prefix: column.prefix } : {}),
  ...(column.componentProps || {}),
});

/**
 * The text shown for a cell that is not being edited: numbers in the site's format with the
 * column's prefix and suffix, links through their doctype's formatter (e.g. "S000001: Shoes 1"),
 * dates in the user's format, anything else as it is.
 * @param {Object} column
 * @param {Object} row
 */
const displayValue = (column, row) => {
  if (!column) return '';
  const value = row[column.field];
  if (isNumeric(column)) {
    const { prefix = '', suffix = '', precision: decimals } = numericProps(column);
    const number = toNumber(value);
    const text = window.format_number
      ? window.format_number(number, null, decimals)
      : decimals == null
        ? String(number)
        : number.toFixed(decimals);
    return `${prefix ? `${prefix} ` : ''}${text}${suffix}`;
  }
  if (column.type === 'Link' && value) {
    const formatter = window.frappe?.form?.link_formatters?.[column.options];
    const df = { fieldname: column.field, options: column.options };
    return (formatter && formatter(value, row, df)) || value;
  }
  if (column.type === 'Date' && value) {
    return window.frappe?.datetime?.str_to_user?.(value) ?? value;
  }
  return value ?? '';
};

/**
 * Default value of a field in a new or cleared row: 0 for numbers, empty otherwise.
 * @param {Object} row
 * @param {Object} column
 */
const resetFields = (row, column) => {
  for (const field of column.type === 'Popover' ? column.fields || [] : [column]) {
    row[field.field] = isNumeric(field) ? 0 : '';
  }
};

/**
 * Stores a cell's new value and tells the caller which field changed.
 * @param {Object} row
 * @param {number} index
 * @param {string} field
 * @param {*} value
 */
const setValue = (row, index, field, value) => {
  row[field] = value;
  emit('update:data', rows.value);
  emit('rowChange', rows.value[index] ?? row, field);
};

/** @param {Object} row */
const emitRowChange = row => {
  emit('update:data', rows.value);
  emit('rowChange', row);
};

/**
 * Reports the document picked in a Link cell with its row, so the caller can fill the rest of the
 * row (prices, taxes...). `itemData` is the picked value.
 * @param {Object} row
 * @param {number} index
 * @param {Object} column
 * @param {{ value: string }} option
 */
const onItemSelected = (row, index, column, option) => {
  emit('itemSelected', { row, itemData: option?.value ?? option, column, index });
  emitRowChange(row);
};

/**
 * Closes a Popover cell after committing the field being typed in: number fields save on blur,
 * and the popover would otherwise close before that blur happens.
 * @param {() => void} close
 */
const acceptPopover = close => {
  document.activeElement?.blur?.();
  close();
};

/** @param {Object} row */
const clearRow = row => {
  props.columns.forEach(column => resetFields(row, column));
  emitRowChange(row);
};

/**
 * Appends an empty row and puts the caret in its first field, so typing can start right away.
 */
const addRow = async () => {
  const row = { idx: rows.value.length + 1 };
  props.columns.forEach(column => resetFields(row, column));
  rows.value.push(row);
  emit('update:data', rows.value);
  emit('rowAdd', row);

  await nextTick();
  const element = root.value?.querySelector(`[data-row-index="${rows.value.length - 1}"]`);
  element?.scrollIntoView?.({ block: 'nearest' });
  element
    ?.querySelector('input:not([type="checkbox"]):not(:disabled), textarea:not(:disabled)')
    ?.focus();
};

/** @param {number} index */
const removeRow = index => {
  const [row] = rows.value.splice(index, 1);
  emit('update:data', rows.value);
  emit('rowRemove', row, index);
};

/**
 * Tab on the last row's delete button adds a row instead of leaving the table, as in the desk's
 * child tables.
 * @param {KeyboardEvent} event
 * @param {number} index
 */
const onDeleteTab = (event, index) => {
  if (event.shiftKey || props.readOnly || !props.showAddItem || index !== rows.value.length - 1)
    return;
  event.preventDefault();
  addRow();
};

/** @param {Object} row */
const checkRow = row => {
  row.__checked = !row.__checked;
  emit(
    'selectionChange',
    rows.value.filter(item => item.__checked)
  );
};

const toggleAll = () => {
  const checked = !allChecked.value;
  rows.value.forEach(row => (row.__checked = checked));
  emit(
    'selectionChange',
    rows.value.filter(item => item.__checked)
  );
};

const barcode = ref('');

/** Emits the scanned code and empties the field for the next one. */
const emitBarcode = () => {
  const value = barcode.value?.trim();
  if (!value) return;
  emit('barcodeScanned', value);
  barcode.value = '';
};

/** Scanners type the code and end it with Enter; one that does not is taken after a pause. */
const emitBarcodeAfterPause = debounce(emitBarcode, 500);

watch(barcode, value => {
  if (value) emitBarcodeAfterPause();
  else emitBarcodeAfterPause.cancel();
});

/** The column Add Multiple searches: the first Link column. */
const addMultipleLinkColumn = computed(() => props.columns.find(column => column.type === 'Link'));

/** The column that takes the quantity: the one marked `addMultipleQtyField`, else the first Int or Float. */
const addMultipleQtyColumn = computed(
  () =>
    props.columns.find(column => column.addMultipleQtyField) ||
    props.columns.find(column => column.type === 'Int' || column.type === 'Float')
);

const addMultipleOpen = ref(false);
const addMultipleSearch = ref('');
const addMultipleResults = ref([]);
const addMultipleSearched = ref(false);
const addMultipleHasMore = ref(false);
const addMultiplePageLength = ref(props.pageLength);
const addedCount = ref(0);
const pendingItem = ref(null);
const pendingQty = ref(1);
const pendingQtyField = ref(null);
const addMultipleSearchField = ref(null);

const addedSummary = computed(() => (addedCount.value ? __('{0} added', [addedCount.value]) : ''));

/** Number of the last Add Multiple search sent; an answer to an older one is dropped. */
let lastAddMultipleSearch = 0;

/**
 * Searches the Add Multiple column's doctype with its query and filters, like its Link cells.
 * Only the latest search fills the list, so a slower answer to an earlier text never replaces it.
 * @param {boolean} [reset] - Starts again from the first page.
 */
const searchAddMultiple = async (reset = false) => {
  const column = addMultipleLinkColumn.value;
  if (!column) return;
  if (reset) addMultiplePageLength.value = props.pageLength;
  const request = ++lastAddMultipleSearch;
  const settings = props.filtersFields[column.field] || {};
  const results = await call('frappe.desk.search.search_link', {
    doctype: column.options,
    txt: addMultipleSearch.value,
    page_length: addMultiplePageLength.value,
    filters: settings.filters || {},
    ...(settings.query ? { query: settings.query } : {}),
  });
  if (request !== lastAddMultipleSearch) return;
  addMultipleSearched.value = true;
  addMultipleResults.value = (results || []).map(result => ({
    value: result.value,
    label: result.label || result.value,
    description: result.description || '',
  }));
  addMultipleHasMore.value = (results || []).length >= addMultiplePageLength.value;
};

/** Searches as the user types, once they pause, so clearing the text lists everything again. */
const searchAddMultipleWhileTyping = debounce(() => searchAddMultiple(true), 300);

watch(addMultipleSearch, () => {
  if (addMultipleOpen.value) searchAddMultipleWhileTyping();
});

/** Enter searches right away instead of waiting for the pause. */
const searchAddMultipleNow = () => {
  searchAddMultipleWhileTyping.cancel();
  searchAddMultiple(true);
};

const loadMoreAddMultiple = () => {
  addMultiplePageLength.value += props.pageLength;
  searchAddMultiple();
};

const openAddMultiple = () => {
  searchAddMultipleWhileTyping.cancel();
  addMultipleSearch.value = '';
  addMultipleResults.value = [];
  addMultipleSearched.value = false;
  addedCount.value = 0;
  pendingItem.value = null;
  addMultipleOpen.value = true;
  searchAddMultiple(true);
};

/**
 * Puts the caret back in the search box after the quantity step, so typing goes there and not to
 * the page behind (where the desk's keyboard shortcuts would catch it). On opening, the box's
 * `autofocus` wrapper does it.
 */
const focusAddMultipleSearch = async () => {
  await nextTick();
  addMultipleSearchField.value?.focus();
};

/** @param {{ value: string, label: string }} result */
const pickItem = async result => {
  pendingItem.value = result;
  pendingQty.value = 1;
  await nextTick();
  pendingQtyField.value?.$el?.querySelector?.('input')?.focus();
};

/** Leaves the quantity step without adding and returns to the search. */
const backToResults = () => {
  pendingItem.value = null;
  focusAddMultipleSearch();
};

/**
 * Adds a row for the picked document with the quantity typed, reports it as `itemSelected` so the
 * caller fills the rest, and goes back to the results to pick the next one.
 */
const confirmPendingItem = () => {
  const column = addMultipleLinkColumn.value;
  if (!column || !pendingItem.value || !pendingQty.value) return;
  const row = { idx: rows.value.length + 1 };
  props.columns.forEach(item => resetFields(row, item));
  row[column.field] = pendingItem.value.value;
  if (addMultipleQtyColumn.value) row[addMultipleQtyColumn.value.field] = pendingQty.value;
  rows.value.push(row);
  const index = rows.value.length - 1;
  const added = rows.value[index];
  emit('update:data', rows.value);
  emit('rowAdd', added);
  onItemSelected(added, index, column, pendingItem.value);
  addedCount.value += 1;
  pendingItem.value = null;
  focusAddMultipleSearch();
};

defineExpose({ addRow, removeRow });
</script>

<style>
.nvg-table__frame {
  border: 1px solid var(--table-border-color, var(--outline-gray-2));
}

.nvg-table__header {
  background: var(--subtle-fg, var(--surface-gray-2));
  border-bottom: 1px solid var(--table-border-color, var(--outline-gray-2));
}

.nvg-table__row + .nvg-table__row {
  border-top: 1px solid var(--table-border-color, var(--outline-gray-2));
}

.nvg-table__cell {
  align-self: stretch;
  padding-inline: 10px;
}

.nvg-table__cell--action {
  padding-inline: 0;
}

.nvg-table__cell + .nvg-table__cell {
  border-left: 1px solid var(--table-border-color, var(--outline-gray-2));
}
</style>
