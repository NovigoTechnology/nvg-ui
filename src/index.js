import './styles/frappe-ui.css';

import { setDialogAppContext, useDialog } from './libs/dialog';
import { useConfirm } from './libs/confirm';
import { mountToastProvider } from './libs/toast';
import NumericField from './components/NumericField.vue';
import DateField from './components/DateField.vue';
import LinkField from './components/LinkField.vue';
import DataGrid from './components/DataGrid.vue';
import FlowRowActions from './components/FlowRowActions.vue';
import GenericList from './components/GenericList.vue';
import ListFilters from './components/ListFilters.vue';
import ListPaginator from './components/ListPaginator.vue';

import { groupFields } from './functions/groupFields';
import { call, frappeCall } from './libs/frappe-client';
import { scopeMountTarget } from './libs/scope';
import { useFormatting } from './composables/useFormatting';
import { useQuickEntry } from './composables/useQuickEntry';

import QuickEntry from './components/QuickEntry.vue';
import EmailField from './components/EmailField.vue';
import PhoneField from './components/PhoneField.vue';

/**
 * Components call the global __() translation helper directly (Frappe convention).
 * Outside a Frappe page (tests, Storybook, standalone demos) it doesn't exist,
 * so importing this package installs a passthrough that still resolves {0}, {1}
 * positional placeholders instead of leaving them unreplaced.
 */
if (typeof window !== 'undefined' && typeof window.__ !== 'function') {
  window.__ = (text, args) => {
    if (!text || !args) return text;
    const list = Array.isArray(args) ? args : [args];
    return text.replace(/\{(\d+)\}/g, (match, index) => list[index] ?? match);
  };
}

const components = {
  useConfirm,
  groupFields,
  call,
  frappeCall,
  QuickEntry,
  PhoneField,
  EmailField,
  NumericField,
  DateField,
};

export default {
  install: app => {
    scopeMountTarget(app);
    setDialogAppContext(app._context);
    mountToastProvider();

    Object.entries(components).forEach(([name, cmp]) => app.component(name, cmp));
  },
};

export {
  useFormatting,
  useQuickEntry,
  useDialog,
  useConfirm,
  groupFields,
  call,
  frappeCall,
  QuickEntry,
  PhoneField,
  EmailField,
  NumericField,
  DateField,
  LinkField,
  DataGrid,
  GenericList,
  ListFilters,
  ListPaginator,
  FlowRowActions,
};

export * from './frappe-ui.js';
