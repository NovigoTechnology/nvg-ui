<template>
  <div class="flex items-end gap-1.5">
    <Combobox
      :id="id"
      ref="comboboxRef"
      v-model:query="search"
      v-model:open="isOpen"
      class="min-w-0 flex-1"
      :model-value="modelValue || null"
      :options="options"
      :label="label"
      :placeholder="placeholder"
      :required="required"
      :disabled="disabled"
      :error="error"
      :loading="isLoading"
      :filterable="false"
      :variant="variant"
      :size="size"
      :empty-text="__('No results found')"
      @update:model-value="onSelect"
    >
      <template #item-label="{ item }">
        <div class="min-w-0">
          <div class="truncate leading-tighter">{{ item.label }}</div>
          <div
            v-if="item.description"
            class="text-p-sm text-ink-gray-5"
            v-html="sanitizeHtml(item.description)"
          />
        </div>
      </template>
      <template v-if="showGoToDoc && modelValue && !disabled" #suffix>
        <Button
          variant="ghost"
          size="sm"
          :aria-label="__('Open {0}', [__(doctype)])"
          tabindex="-1"
          @pointerdown.stop
          @click.stop="goToDoc"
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
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </template>
        </Button>
      </template>
    </Combobox>
    <Button
      v-if="showAddButton"
      :size="size"
      :disabled="disabled || disableAdd"
      :aria-label="__('Create {0}', [__(doctype)])"
      @click="emit('add')"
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
          <path d="M12 5v14M5 12h14" />
        </svg>
      </template>
    </Button>
    <Button
      v-if="showEditButton"
      :size="size"
      :disabled="disabled || disableEdit || !modelValue"
      :aria-label="__('Edit {0}', [__(doctype)])"
      @click="emit('edit')"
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
          <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      </template>
    </Button>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { debounce } from 'lodash-es';
import Button from 'frappe-ui/src/components/Button/Button.vue';
import Combobox from 'frappe-ui/src/components/Combobox/Combobox.vue';
import { call } from '../libs/frappe-client';
import { sanitizeHtml } from '../utils/sanitizeHtml';

/**
 * Link field on frappe-ui's Combobox: searches `doctype` on the server as the user types, the way
 * the desk's Link control does, and shows the linked document's title where the doctype has one.
 * Works with or without the desk: outside it, titles, formatters and the go-to arrow are skipped.
 */
const props = defineProps({
  modelValue: { type: String, default: null },
  doctype: { type: String, required: true },
  label: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  /** HTML id of the input. */
  id: { type: String, default: undefined },
  required: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  /** Message shown under the field, which also marks it invalid. */
  error: { type: [String, Array, Error], default: undefined },
  /** Whitelisted search method to use in place of the doctype's standard one. */
  query: { type: String, default: null },
  filters: { type: Object, default: () => ({}) },
  /**
   * Calls `{ method, args }` directly in place of search_link, for whitelisted methods that do not
   * follow the standard link-query signature. Receives `txt`, `start` and `page_length`.
   */
  customCall: { type: Object, default: null },
  pageLength: { type: Number, default: 10 },
  /** Shows the arrow that opens the selected document in the desk. */
  showGoToDoc: { type: Boolean, default: true },
  /** Shows a button that emits `add`, for the caller to open a creation form. */
  showAddButton: { type: Boolean, default: false },
  /** Shows a button that emits `edit` while a value is selected. */
  showEditButton: { type: Boolean, default: false },
  disableAdd: { type: Boolean, default: false },
  disableEdit: { type: Boolean, default: false },
  /**
   * Document the field belongs to, such as a grid row. With it, the doctype's link formatter
   * (frappe.form.link_formatters) decides the text shown, as in the desk.
   */
  row: { type: Object, default: null },
  /** Fieldname of this field within `row`, handed to the formatter. */
  field: { type: String, default: '' },
  /** Input variant of the combobox; 'subtle' matches the Desk fields. */
  variant: { type: String, default: 'subtle' },
  size: { type: String, default: 'sm' },
});

const emit = defineEmits(['update:modelValue', 'itemSelected', 'clear', 'add', 'edit']);

const comboboxRef = ref(null);
const search = ref('');
const isOpen = ref(false);
const isLoading = ref(false);
const results = ref([]);
const selectedLabel = ref(null);

/** Only doctypes listed in link_title_doctypes show a title, as in the desk. */
const hasTitle = computed(() =>
  (window.frappe?.boot?.link_title_doctypes || []).includes(props.doctype)
);

/**
 * The text the doctype's link formatter builds for `value`, or null without a formatter or row.
 * The docfield carries `options` because ERPNext's add_link_title only appends the title when
 * `df.options !== df.parent`.
 * @param {string} value
 */
const formatValue = value => {
  const formatter = window.frappe?.form?.link_formatters?.[props.doctype];
  if (!formatter || !props.row) return null;
  const doc = { ...props.row, [props.field]: value };
  return formatter(value, doc, { fieldname: props.field, options: props.doctype }) || null;
};

/**
 * The search results, plus the selected value when the current results do not include it, so
 * the field can still show its label. That extra option is disabled: the combobox highlights the
 * first option, and Enter would otherwise pick the old value again instead of what was searched.
 * Only the selected value goes through the row's formatter: the row holds that document's data
 * (e.g. its item name), which would be wrong next to any other result.
 */
const options = computed(() => {
  const value = props.modelValue;
  const rows = results.value.map(row =>
    row.value === value ? { ...row, label: formatValue(value) || row.label } : row
  );
  if (!value || rows.some(row => row.value === value)) return rows;
  const label = formatValue(value) || selectedLabel.value || value;
  return [{ value, label, disabled: true }, ...rows];
});

/**
 * Drops the parts of a description that only repeat the label, and translates the rest.
 * @param {string} description
 * @param {string} label
 */
const cleanDescription = (description, label) => {
  const parts = (description || '')
    .split(',')
    .map(part => __(part.trim()))
    .filter(part => part && part.toLowerCase() !== label.toLowerCase());
  return [...new Set(parts)].join(', ');
};

/**
 * Asks the server for the documents matching `txt`, through `customCall` when set and through
 * search_link otherwise.
 * @param {string} txt
 * @returns {Promise<Array<{ value: string, label?: string, description?: string }>>}
 */
const searchDocuments = async txt => {
  if (props.customCall?.method) {
    const rows = await call(props.customCall.method, {
      ...props.customCall.args,
      txt,
      start: 0,
      page_length: props.pageLength,
    });
    return (rows || []).map(row => ({
      value: row.value ?? row.name,
      label: row.label ?? row.title,
      description: row.description,
    }));
  }
  return await call('frappe.desk.search.search_link', {
    doctype: props.doctype,
    txt,
    page_length: props.pageLength,
    filters: props.filters,
    ...(props.query ? { query: props.query } : {}),
  });
};

let lastRequest = 0;

/**
 * Runs the search for `txt`. A slower earlier request that answers late is dropped, so it cannot
 * overwrite the results of what the user typed after it. Results repeating a value are merged.
 * @param {string} txt
 */
const fetchResults = async txt => {
  const request = ++lastRequest;
  isLoading.value = true;
  try {
    const rows = await searchDocuments(txt);
    if (request !== lastRequest) return;
    const merged = new Map();
    for (const row of rows || []) {
      if (hasTitle.value && row.label) {
        window.frappe?.utils?.add_link_title?.(props.doctype, row.value, row.label);
      }
      const label = __(row.label || row.value);
      const description = cleanDescription(row.description, label);
      const existing = merged.get(row.value);
      if (existing) {
        if (description) {
          existing.description = [existing.description, description].filter(Boolean).join(', ');
        }
        continue;
      }
      merged.set(row.value, { value: row.value, label, description });
    }
    results.value = [...merged.values()];
  } finally {
    if (request === lastRequest) isLoading.value = false;
  }
};

/**
 * Commits what the combobox picked. Emptying the field reports `clear` as well, so a caller such
 * as a grid row can reset what depended on the value.
 * @param {string|null} value
 */
const onSelect = value => {
  emit('update:modelValue', value || null);
  if (!value) {
    emit('clear');
    return;
  }
  emit('itemSelected', results.value.find(row => row.value === value) || { value });
};

const goToDoc = () => window.frappe?.set_route?.('Form', props.doctype, props.modelValue);

/**
 * Every opening lists from scratch with the current filters, as the desk does. The text stays:
 * in this field it is also what shows the selected value.
 */
watch(isOpen, open => {
  if (open) fetchResults('');
});

/** Searches once the user pauses typing, not on every key press. */
const searchWhileTyping = debounce(fetchResults, 200);

watch(search, txt => {
  if (isOpen.value) searchWhileTyping(txt);
});

onBeforeUnmount(() => searchWhileTyping.cancel());

/**
 * Looks up the title of the current value. `fromServer` skips frappe's title cache, for when the
 * document's title changed under the same name. A lookup that answers after the value changed
 * again is dropped, so the field never shows the title of another document.
 * @param {boolean} [fromServer]
 */
const loadTitle = async (fromServer = false) => {
  const value = props.modelValue;
  if (!fromServer) selectedLabel.value = null;
  const utils = window.frappe?.utils;
  if (!value || !hasTitle.value || !utils) return;
  const title =
    (!fromServer && utils.get_link_title?.(props.doctype, value)) ||
    (await utils.fetch_link_title?.(props.doctype, value));
  if (value !== props.modelValue) return;
  selectedLabel.value = title ? __(title) : null;
  results.value = results.value.map(row =>
    row.value === value && title ? { ...row, label: __(title) } : row
  );
};

watch(
  () => props.modelValue,
  () => loadTitle(),
  { immediate: true }
);

defineExpose({
  /**
   * Re-reads the title shown for the current value. Call it when the linked document's title
   * changed but its name did not, so the field stops showing the previous title.
   */
  refreshValue: () => loadTitle(true),
  focus: () => comboboxRef.value?.focus(),
  clear: () => onSelect(null),
});
</script>
