<template>
  <div class="flex flex-col-reverse gap-x-6 gap-y-3 py-2 md:flex-row md:items-start">
    <div
      class="grid min-w-0 flex-1 gap-x-6 gap-y-3"
      style="grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr))"
    >
      <section v-for="section in sections" :key="section.title" class="min-w-0">
        <button
          type="button"
          class="flex h-7 max-w-full items-center gap-1 text-base font-semibold text-ink-gray-8"
          :aria-expanded="isOpen(section)"
          @click="toggleSection(section)"
        >
          <span class="truncate">{{ __(section.title) }}</span>
          <span
            class="size-4 shrink-0"
            :class="isOpen(section) ? 'lucide-chevron-up' : 'lucide-chevron-down'"
            aria-hidden="true"
          />
        </button>
        <div v-if="isOpen(section)" class="flex flex-col gap-3 pb-2 pt-1">
          <div
            v-for="field in section.fields"
            :key="field.fieldname"
            :data-web="`filter-${field.fieldname}`"
          >
            <DateField
              v-if="field.fieldtype === 'Date'"
              allow-future-dates
              clearable
              :label="__(field.label)"
              :model-value="modelValue[field.fieldname] || ''"
              @update:model-value="value => setValue(field, value)"
            />
            <Select
              v-else-if="field.fieldtype === 'Select'"
              class="w-full"
              variant="outline"
              :label="__(field.label)"
              :options="selectOptions(field)"
              :model-value="modelValue[field.fieldname] ?? ''"
              @update:model-value="value => setValue(field, value)"
            />
            <LinkField
              v-else-if="field.fieldtype === 'Link'"
              :doctype="field.options"
              :label="__(field.label)"
              :show-go-to-doc="false"
              :model-value="modelValue[field.fieldname] || null"
              @update:model-value="value => setValue(field, value)"
            />
            <TextInput
              v-else
              variant="outline"
              :label="__(field.label)"
              :model-value="modelValue[field.fieldname] ?? ''"
              @update:model-value="value => setValue(field, value)"
            />
          </div>
        </div>
      </section>
    </div>

    <div class="flex shrink-0 flex-wrap items-center justify-end gap-2">
      <div v-if="sections.length" class="flex gap-px">
        <Button
          class="rounded-r-none"
          icon-left="lucide-list-filter"
          :label="__('Filter')"
          @click="toggleAll"
        >
          <template v-if="count" #suffix>
            <span class="min-w-5 rounded-full bg-surface-base px-1 text-center text-xs">
              {{ count }}
            </span>
          </template>
        </Button>
        <Button
          class="rounded-l-none"
          icon="lucide-x"
          :label="__('Clear Filters')"
          :tooltip="__('Clear Filters')"
          :disabled="!count"
          @click="emit('update:modelValue', {})"
        />
      </div>
      <div v-if="sort" class="flex gap-px">
        <Button
          class="rounded-r-none"
          :icon="
            sort.order === 'desc' ? 'lucide-arrow-down-wide-narrow' : 'lucide-arrow-up-narrow-wide'
          "
          :label="sort.order === 'desc' ? __('Descending') : __('Ascending')"
          :tooltip="sort.order === 'desc' ? __('Descending') : __('Ascending')"
          @click="setSort(sort.fieldname, sort.order === 'desc' ? 'asc' : 'desc')"
        />
        <Dropdown :options="sortOptions" align="end">
          <template #trigger>
            <Button class="rounded-l-none" :label="sortLabel" />
          </template>
        </Dropdown>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import Button from 'frappe-ui/src/components/Button/Button.vue';
import Dropdown from 'frappe-ui/src/components/Dropdown/Dropdown.vue';
import Select from 'frappe-ui/src/components/Select/Select.vue';
import TextInput from 'frappe-ui/src/components/TextInput/TextInput.vue';
import DateField from './DateField.vue';
import LinkField from './LinkField.vue';
import { buildFilters, filterOptions } from '../functions/listFilters';
import { __ } from '../utils/utils';

/**
 * Filters and sort of a list. The parent holds both: the values picked, by fieldname, and the sort.
 */
const props = defineProps({
  /** `[{ title, fields: [{ fieldname, label, fieldtype, options }] }]`. */
  sections: { type: Array, default: () => [] },
  modelValue: { type: Object, default: () => ({}) },
  /** Fields the list can be sorted by, `{ fieldname, label }`. */
  sortFields: { type: Array, default: () => [] },
  /** Current sort, `{ fieldname, order }`; without it the sort menu is hidden. */
  sort: { type: Object, default: null },
});

const emit = defineEmits(['update:modelValue', 'update:sort']);

/** Titles of the sections whose fields are shown. */
const openSections = ref([]);

const isOpen = section => openSections.value.includes(section.title);

const toggleSection = section => {
  openSections.value = isOpen(section)
    ? openSections.value.filter(title => title !== section.title)
    : [...openSections.value, section.title];
};

/** Opens every section, or closes them when all are open. */
const toggleAll = () => {
  openSections.value = props.sections.every(isOpen) ? [] : props.sections.map(({ title }) => title);
};

const count = computed(() => buildFilters(props.sections, props.modelValue).length);

const setSort = (fieldname, order) => emit('update:sort', { fieldname, order });

const sortOptions = computed(() =>
  props.sortFields.map(field => ({
    label: __(field.label),
    onClick: () => setSort(field.fieldname, props.sort.order),
  }))
);
const sortLabel = computed(() => {
  const field = props.sortFields.find(({ fieldname }) => fieldname === props.sort.fieldname);
  return __(field?.label || props.sort.label || props.sort.fieldname);
});

const selectOptions = field =>
  filterOptions(field.options, __('All')).map(option => ({ ...option, label: __(option.label) }));

const setValue = (field, value) =>
  emit('update:modelValue', { ...props.modelValue, [field.fieldname]: value });
</script>
