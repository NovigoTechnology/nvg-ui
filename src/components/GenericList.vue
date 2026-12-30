<template>
  <div class="flex flex-col">
    <ListFilters
      v-model="filterValues"
      :sections="filterSections"
      :sort-fields="sortFields"
      :sort="sort"
      @update:sort="setSort"
    />
    <div ref="table" class="overflow-x-auto" :aria-busy="loading">
      <List :columns="columns" :style="{ minWidth }" class="text-base text-ink-gray-8">
        <ListHeader>
          <ListHeaderCell
            v-for="field in visibleFields"
            :key="field.fieldname"
            :aria-sort="ariaSort(field)"
          >
            <button
              v-if="field.is_sortable"
              type="button"
              class="group flex h-7 max-w-full items-center gap-1 font-medium"
              :class="{ 'text-ink-gray-8': sort?.fieldname === field.fieldname }"
              @click="sortBy(field)"
            >
              <span class="truncate">{{ __(field.label) }}</span>
              <span class="size-3.5 shrink-0" :class="sortIcon(field)" aria-hidden="true" />
            </button>
            <span v-else class="font-medium">{{ __(field.label) }}</span>
          </ListHeaderCell>
          <ListHeaderCell v-if="hasActions" />
        </ListHeader>

        <ListRows v-if="rows.length" v-slot="{ item }" :items="rows">
          <ListRow :value="item.name" class="min-h-10" :class="{ 'opacity-60': loading }">
            <ListCell v-for="field in visibleFields" :key="field.fieldname">
              <slot :name="`cell-${field.fieldname}`" :row="item" :field="field">
                <!-- eslint-disable-next-line vue/no-v-html -->
                <span v-if="field.customFormatter" v-html="field.customFormatter(item, field)" />
                <Badge
                  v-else-if="field.badge && item[field.fieldname]"
                  :label="__(item[field.fieldname])"
                  :style="statusColors?.(item[field.fieldname])"
                />
                <Checkbox
                  v-else-if="field.fieldtype === 'Check'"
                  disabled
                  :aria-label="__(field.label)"
                  :model-value="Boolean(item[field.fieldname])"
                />
                <span v-else class="truncate" :title="display(item, field)">
                  {{ display(item, field) }}
                </span>
              </slot>
            </ListCell>
            <ListCell v-if="hasActions" class="justify-end">
              <div data-row-actions class="flex w-max shrink-0 items-center gap-1">
                <slot name="actions" :row="item" />
                <FlowRowActions
                  v-if="flow"
                  :doctype="doctype"
                  :row="item"
                  :actions="flowActions[item.name]"
                  :show-web-actions="handlesFlowAction"
                  :disabled="loading"
                  @flow-action="payload => emit('flow-action', payload)"
                  @executed="refresh_list"
                />
              </div>
            </ListCell>
          </ListRow>
        </ListRows>
      </List>
    </div>

    <div
      v-if="!rows.length"
      class="flex items-center justify-center gap-2 py-10 text-base text-ink-gray-5"
      role="status"
    >
      <template v-if="loading">
        <Spinner class="size-4" />
        {{ __('Loading data. Please wait.') }}
      </template>
      <template v-else-if="failed">
        {{ __('The list could not be loaded. Please reload the page.') }}
      </template>
      <template v-else>{{ emptyMessage || __('No data.') }}</template>
    </div>

    <ListPaginator
      class="sticky bottom-0 z-[1] bg-surface-base"
      :page="page"
      :rows="pageLength"
      :total-records="totalRecords"
      @page="onPage"
    />
  </div>
</template>

<script setup>
import { computed, getCurrentInstance, onMounted, onUnmounted, onUpdated, ref, watch } from 'vue';
import { debounce } from 'lodash-es';
import Badge from 'frappe-ui/src/components/Badge/Badge.vue';
import Checkbox from 'frappe-ui/src/components/Checkbox/Checkbox.vue';
import Spinner from 'frappe-ui/src/components/Spinner/Spinner.vue';
import {
  List,
  ListCell,
  ListHeader,
  ListHeaderCell,
  ListRow,
  ListRows,
} from 'frappe-ui/src/molecules/list/index.ts';
import { useReactiveSlots } from 'frappe-ui/src/composables/useReactiveSlots.ts';
import FlowRowActions from './FlowRowActions.vue';
import ListFilters from './ListFilters.vue';
import ListPaginator from './ListPaginator.vue';
import { buildFilters, defaultFilterValues } from '../functions/listFilters';
import { nextSort } from '../functions/listQuery';
import { call } from '../libs/frappe-client';
import { __ } from '../utils/utils';

/**
 * List of the documents of a doctype: it fetches them, sorts by column, paginates and reloads when
 * the desk reports a change on the doctype.
 */
const props = defineProps({
  doctype: { type: String, required: true },
  /** Method that returns the rows, with the arguments of `frappe.client.get_list`. */
  endpoint: { type: String, default: 'frappe.client.get_list' },
  /**
   * Fields to fetch. Those with `in_list_view` are the columns: `label`, `fieldtype`, `is_sortable`,
   * `badge` (shown with `statusColors`) and `customFormatter(row, field)`, which returns HTML and
   * has to escape the values it includes.
   */
  fields: { type: Array, required: true },
  /** Frappe filters always applied, besides the ones the user picks. */
  filters: { type: Array, default: () => [] },
  /** Filters offered to the user, see ListFilters; a field's `value` is its initial filter. */
  filterSections: { type: Array, default: () => [] },
  /** Default sort, `{ fieldname, order }`. */
  activeSort: { type: Object, default: null },
  emptyMessage: { type: String, default: '' },
  /** Style of a `badge` value: `value => ({ backgroundColor, color })`. */
  statusColors: { type: Function, default: null },
  /** Shows the Status Flow actions of each row; needs nvg_base on the site. */
  flow: { type: Boolean, default: false },
});

/** `flow-action({ action, row })`, see FlowRowActions. */
const emit = defineEmits(['flow-action']);

const slots = useReactiveSlots();
const { vnode } = getCurrentInstance();

const rows = ref([]);
const flowActions = ref({});
const totalRecords = ref(0);
const loading = ref(false);
/** Whether the last request failed: no rows then does not mean there are no documents. */
const failed = ref(false);
const page = ref(0);
const pageLength = ref(20);
const sort = ref(props.activeSort);
const filterValues = ref(defaultFilterValues(props.filterSections));

/** Identifies the last request, so the answer of an older one is dropped. */
let lastRequest = 0;

const visibleFields = computed(() => props.fields.filter(field => field.in_list_view));
const sortFields = computed(() => props.fields.filter(field => field.is_sortable));
const allFilters = computed(() => [
  ...props.filters,
  ...buildFilters(props.filterSections, filterValues.value),
]);
const hasActions = computed(() => Boolean(slots.actions) || props.flow);
/** Web actions are shown only when the parent listens to `flow-action`. */
const handlesFlowAction = computed(() => Boolean(vnode.props?.onFlowAction));

const table = ref(null);
/** Width in pixels of the actions column: the one of the row with the widest actions. */
const actionsWidth = ref(88);

/** Each row is a grid of its own, so the column cannot adapt to its content without measuring it. */
const measureActions = () => {
  if (!table.value?.offsetWidth) return;
  const cells = [...table.value.querySelectorAll('[data-row-actions]')];
  if (cells.length) actionsWidth.value = Math.max(88, ...cells.map(cell => cell.offsetWidth));
};
/** Measures again when the list is shown, as nothing has a width while it is hidden. */
const resizeObserver = new ResizeObserver(measureActions);

/** Minimum width in pixels and share of the free space of each column. */
const tracks = computed(() => [
  ...visibleFields.value.map((field, index) => (index ? [120, 1] : [200, 1.5])),
  ...(hasActions.value ? [[actionsWidth.value, 0]] : []),
]);
const columns = computed(() =>
  tracks.value.map(([min, share]) => (share ? `minmax(${min}px, ${share}fr)` : `${min}px`))
);
/** Width under which the list scrolls sideways: its columns plus the gaps between them. */
const minWidth = computed(() => `${tracks.value.reduce((total, [min]) => total + min + 8, 0)}px`);

/** Loads the rows of the current page and the total. */
const refresh_list = async () => {
  const request = ++lastRequest;
  loading.value = true;
  try {
    const { doctype } = props;
    const filters = allFilters.value;
    const [data, total] = await Promise.all([
      call(props.endpoint, {
        doctype,
        filters,
        fields: [...new Set([...props.fields.map(field => field.fieldname), 'name'])],
        ...(sort.value && { order_by: `${sort.value.fieldname} ${sort.value.order}` }),
        limit_start: page.value * pageLength.value,
        limit_page_length: pageLength.value,
      }),
      call('frappe.client.get_count', { doctype, filters }),
    ]);
    const actions = props.flow ? await loadFlowActions(data || []) : {};
    if (request !== lastRequest) return;
    failed.value = false;
    rows.value = data || [];
    totalRecords.value = total || 0;
    flowActions.value = actions;
  } catch {
    if (request !== lastRequest) return;
    failed.value = true;
    rows.value = [];
    totalRecords.value = 0;
  } finally {
    if (request === lastRequest) loading.value = false;
  }
};

/**
 * Status Flow actions of the rows, by document name. Without them the list is still useful, so a
 * failure leaves the rows without actions.
 * @param {Object[]} data
 */
const loadFlowActions = async data => {
  if (!data.length) return {};
  try {
    const result = await call('nvg_base.api.flow_control.get_list_flow_actions', {
      doctype: props.doctype,
      names: data.map(row => row.name),
    });
    return result?.actions || {};
  } catch {
    return {};
  }
};

/** @param {{ page: number, rows: number }} event */
const onPage = event => {
  page.value = event.page;
  pageLength.value = event.rows;
  refresh_list();
};

/** @param {{ fieldname: string, order: 'asc'|'desc' }} value */
const setSort = value => {
  sort.value = value;
  refresh_list();
};

/** @param {Object} field */
const sortBy = field => setSort(nextSort(sort.value, field.fieldname, props.activeSort));

const ariaSort = field => {
  if (!field.is_sortable) return undefined;
  if (sort.value?.fieldname !== field.fieldname) return 'none';
  return sort.value.order === 'asc' ? 'ascending' : 'descending';
};

const sortIcon = field => {
  if (sort.value?.fieldname !== field.fieldname) {
    return 'lucide-arrow-up-down opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100';
  }
  return sort.value.order === 'asc' ? 'lucide-arrow-up' : 'lucide-arrow-down';
};

/**
 * The text of a cell: dates in the user's format, the rest translated.
 * @param {Object} row
 * @param {Object} field
 */
const display = (row, field) => {
  const value = row[field.fieldname];
  if (value === null || value === undefined || value === '') return '';
  if (['Date', 'Datetime'].includes(field.fieldtype)) {
    return window.frappe?.datetime?.str_to_user?.(value) ?? value;
  }
  return __(String(value));
};

/** @param {{ doctype: string }} data - Realtime event of a changed document */
const onRealtime = data => {
  if (data.doctype === props.doctype) refresh_list();
};

/** Loads the first page of the new filters once the user pauses typing them. */
const applyFilters = debounce(() => {
  page.value = 0;
  refresh_list();
}, 300);

watch(() => JSON.stringify(allFilters.value), applyFilters);

/** Starts over with another doctype: nothing of the previous one is left on screen. */
watch(
  () => props.doctype,
  (doctype, previous) => {
    const realtime = window.frappe?.realtime;
    realtime?.doctype_unsubscribe(previous);
    realtime?.doctype_subscribe(doctype);
    rows.value = [];
    flowActions.value = {};
    totalRecords.value = 0;
    failed.value = false;
    page.value = 0;
    sort.value = props.activeSort;
    filterValues.value = defaultFilterValues(props.filterSections);
    refresh_list();
  }
);

onUpdated(measureActions);

onMounted(() => {
  resizeObserver.observe(table.value);
  refresh_list();
  const realtime = window.frappe?.realtime;
  realtime?.doctype_subscribe(props.doctype);
  realtime?.on('list_update', onRealtime);
});

onUnmounted(() => {
  applyFilters.cancel();
  resizeObserver.disconnect();
  const realtime = window.frappe?.realtime;
  realtime?.off('list_update', onRealtime);
  realtime?.doctype_unsubscribe(props.doctype);
});

defineExpose({ refresh_list });
</script>
