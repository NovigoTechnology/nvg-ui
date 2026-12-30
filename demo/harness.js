import './mocks/frappe.js';

import { camelize, createApp, h, reactive, toHandlerKey } from 'vue';
import NvgUI, {
  DataGrid,
  DateField,
  FlowRowActions,
  GenericList,
  LinkField,
  NumericField,
  ListFilters,
  ListPaginator,
  PhoneField,
  EmailField,
  QuickEntry,
  toast,
  useConfirm,
  useQuickEntry,
} from '../src/index.js';

/**
 * Page the E2E tests drive (see e2e/). Unlike the demo, it shows nothing by itself: each test
 * mounts the one component it checks through `window.harness`, with the props it needs, and
 * reads back what the component emitted.
 */

const COMPONENTS = {
  /** A GenericList whose `actions` slot comes and goes with `withActions`. */
  GenericListToggledActions: ({ withActions, ...props }) =>
    h(
      GenericList,
      props,
      withActions ? { actions: ({ row }) => h('button', `Open ${row.name}`) } : {}
    ),
  DataGrid,
  DateField,
  FlowRowActions,
  GenericList,
  LinkField,
  NumericField,
  ListFilters,
  ListPaginator,
  PhoneField,
  EmailField,
  QuickEntry,
};

/**
 * Number helpers with the desk's signatures for a number format such as `#.###,##`: what
 * NumericField and DataGrid call to show and read numbers.
 * @param {string} pattern
 */
const useNumberFormat = pattern => {
  const [, group = '', decimal = '.'] = pattern.match(/^#([^#]?)###(?:([^#])##)?$/) || [];
  const defaultPrecision = pattern.includes('##', pattern.length - 2) ? 2 : 0;

  window.get_number_format_info = () => ({
    decimal_str: decimal,
    group_sep: group,
    precision: defaultPrecision,
  });

  window.format_number = (value, format, precision) => {
    const decimals = precision ?? defaultPrecision;
    const [integer, fraction] = Math.abs(Number(value) || 0)
      .toFixed(decimals)
      .split('.');
    const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, group);
    const sign = Number(value) < 0 ? '-' : '';
    return sign + grouped + (fraction ? decimal + fraction : '');
  };

  window.flt = (text, precision) => {
    if (typeof text === 'number') return text;
    let clean = String(text ?? '');
    if (group) clean = clean.split(group).join('');
    clean = clean.replace(decimal, '.');
    const value = Number.parseFloat(clean) || 0;
    return precision == null ? value : Number(value.toFixed(precision));
  };
};

/**
 * The desk's date helpers for a user date format such as `dd-mm-yyyy`, and a fixed today.
 * @param {string} format
 * @param {string} today - As YYYY-MM-DD
 */
const useDateFormat = (format, today) => {
  window.frappe.datetime = {
    get_user_date_fmt: () => format,
    get_today: () => today,
    str_to_user: value => {
      const [year, month, day] = value.split('-');
      return format.replace('dd', day).replace('mm', month).replace('yyyy', year);
    },
  };
};

const state = reactive({ props: {}, events: [] });
let app = null;

/**
 * Mounts `name` with `props`, or an empty app without a name. Every event the component emits is
 * logged in `events`; an `update:x` event also updates the `x` prop, as v-model would.
 * @param {string} [name]
 * @param {Object} [props]
 * @param {Object} [slots]
 */
const mount = (name, props = {}, slots = {}) => {
  app?.unmount();
  state.props = { ...props };
  state.events = [];
  const component = name ? COMPONENTS[name] : { render: () => null };
  const declared = Array.isArray(component.emits) ? component.emits : [];
  const emits = [...new Set([...declared, 'update:modelValue'])];
  const listeners = Object.fromEntries(
    emits.map(event => [
      toHandlerKey(camelize(event)),
      (...args) => {
        state.events.push({ event, args: JSON.parse(JSON.stringify(args)) });
        if (event.startsWith('update:')) state.props[event.slice(7)] = args[0];
      },
    ])
  );
  app = createApp({ render: () => h(component, { ...state.props, ...listeners }, slots) });
  app.use(NvgUI);
  app.config.globalProperties.__ = window.__;
  app.mount('#app');
};

/**
 * The desk's router as far as nvg-ui uses it: `once('change')`, which the tests fire with
 * `changeRoute`.
 */
const routeListeners = [];
window.frappe.router = {
  once: (event, handler) => event === 'change' && routeListeners.push(handler),
};

/** Desk alerts shown, as `{ message, indicator }`. */
const alerts = [];
window.frappe.show_alert = ({ message, indicator }) => alerts.push({ message, indicator });

/**
 * A QuickEntry store like the ones the host apps build: one required Data field, a Select and a
 * Check. `save` reports the required fields left empty, or creates the document.
 * @param {'create'|'edit'} mode
 * @param {Object} [values]
 */
const quickEntryStore = (mode, values = {}) =>
  reactive({
    visible: true,
    mode,
    label: 'Customer',
    sections: [
      {
        title: 'Details',
        collapsible: true,
        fields: [
          { fieldname: 'customer_name', label: 'Customer Name', fieldtype: 'Data', reqd: 1 },
          {
            fieldname: 'customer_type',
            label: 'Customer Type',
            fieldtype: 'Select',
            options: 'Company\nIndividual',
          },
          { fieldname: 'is_frozen', label: 'Is Frozen', fieldtype: 'Check' },
        ],
      },
    ],
    sectionState: {},
    fieldValues: { ...values },
    fieldErrors: {},
    missingFields: [],
    disabledButton: false,
    toggleSection(section) {
      this.sectionState[section.title] = this.sectionState[section.title] === false;
    },
    getSelectOptions(field) {
      return field.options.split('\n').map(option => ({ label: option, value: option }));
    },
    async save() {
      const missing = this.sections
        .flatMap(section => section.fields)
        .filter(field => field.reqd && !this.fieldValues[field.fieldname])
        .map(field => field.label);
      this.missingFields = missing;
      if (missing.length) return { success: false, missingFields: missing };
      return { success: true, doc: { name: 'CUST-0100', ...this.fieldValues } };
    },
    close() {
      this.visible = false;
    },
  });

/** The fields `mountPersonEntry` shows: one of each kind QuickEntry adds with `useQuickEntry`. */
const PERSON_FIELDS = [
  { fieldtype: 'Section Break', label: 'Person', columns: 3 },
  {
    fieldname: 'first_name',
    label: 'Name',
    fieldtype: 'Data',
    reqd: 1,
    onChange: (value, store) => {
      store.fieldValues.first_name = value.charAt(0).toUpperCase() + value.slice(1);
    },
  },
  { fieldname: 'dob', label: 'Birth Date', fieldtype: 'Date' },
  {
    fieldname: 'affiliate',
    label: 'Affiliate Number',
    fieldtype: 'Numeric',
    validations: [
      { condition: 'affiliate', rule: doc => doc.affiliate.length > 2, message: 'Too short' },
    ],
  },
  { fieldtype: 'Section Break', label: 'Contact' },
  {
    fieldname: 'email',
    label: 'Email',
    fieldtype: 'Data',
    options: 'Email',
    mandatory_depends_on: 'eval:!doc.no_email',
    read_only_depends_on: 'eval:doc.no_email',
  },
  { fieldname: 'no_email', label: 'No email', fieldtype: 'Check', depends_on: 'eval:!doc.email' },
  {
    fieldname: 'customer',
    label: 'Customer',
    fieldtype: 'Link',
    options: 'Customer',
    filters: doc => ({ owner: doc.first_name }),
  },
  { fieldname: 'code', label: 'Code', fieldtype: 'Code Picker' },
];

/** Mounts QuickEntry over `useQuickEntry`, with a field type of its own in a slot. */
const mountPersonEntry = () => {
  const store = useQuickEntry();
  store.open(PERSON_FIELDS, async ({ data }) => ({ name: 'PER-1', ...data }), 'Person');
  mount(
    'QuickEntry',
    { store },
    {
      'field-Code Picker': ({ value, setValue }) =>
        h('button', { 'data-value': value, onClick: () => setValue('X1') }, 'Set code'),
    }
  );
};

window.harness = {
  mount,
  useNumberFormat,
  useDateFormat,
  /** Mounts QuickEntry over a store built by `quickEntryStore`. */
  mountQuickEntry: (mode, values) => mount('QuickEntry', { store: quickEntryStore(mode, values) }),
  mountPersonEntry,
  /** Fires the desk's route change. */
  changeRoute: () => routeListeners.splice(0).forEach(handler => handler()),
  /** Desk alerts shown so far. */
  alerts: () => [...alerts],
  /** What the mounted component emitted, as `{ event, args }`. */
  events: () => JSON.parse(JSON.stringify(state.events)),
  /** The current props, including those v-model updated. */
  props: () => JSON.parse(JSON.stringify(state.props)),
  /** Sets props of the mounted component, as its parent would. */
  setProps: props => Object.assign(state.props, props),
  toast,
  /**
   * Opens a confirmation; its answer is logged in `events` as accept, reject or hide.
   * @param {Object} options
   */
  confirm: options =>
    useConfirm().require({
      ...options,
      accept: () => state.events.push({ event: 'accept' }),
      reject: () => state.events.push({ event: 'reject' }),
      onHide: () => state.events.push({ event: 'hide' }),
    }),
};

useNumberFormat('#,###.##');
useDateFormat('dd-mm-yyyy', '2026-12-15');
mount();
