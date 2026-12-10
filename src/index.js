import './styles/frappe-ui.css';

import ConfirmationService from 'primevue/confirmationservice';
import { ToastService } from 'primevue';

import PrimeVue from 'primevue/config';
import Aura from '@primeuix/themes/aura';
import AutoComplete from './components/AutoComplete.vue';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Paginator from 'primevue/paginator';
import Menu from 'primevue/menu';
import Checkbox from 'primevue/checkbox';
import { setDialogAppContext, useDialog } from './libs/dialog';
import { useConfirm } from './libs/confirm';
import { mountToastProvider } from './libs/toast';
import Tag from 'primevue/tag';
import Button from 'primevue/button';
import ButtonGroup from 'primevue/buttongroup';
import Stepper from 'primevue/stepper';
import StepList from 'primevue/steplist';
import StepPanels from 'primevue/steppanels';
import Step from 'primevue/step';
import StepPanel from 'primevue/steppanel';
import ConfirmDialog from 'primevue/confirmdialog';
import Toast from 'primevue/toast';
import InputText from 'primevue/inputtext';
import DatePicker from 'primevue/datepicker';
import InputNumber from 'primevue/inputnumber';
import Dialog from 'primevue/dialog';
import FileUpload from 'primevue/fileupload';
import Image from 'primevue/image';
import Divider from 'primevue/divider';
import Select from 'primevue/select';
import Calendar from 'primevue/calendar';
import { MultiSelect } from 'primevue';
import GridTable from './components/GridTable.vue';
import NumericField from './components/NumericField.vue';
import DateField from './components/DateField.vue';
import LinkField from './components/LinkField.vue';
import DataGrid from './components/DataGrid.vue';

import { useToast } from 'primevue/usetoast';
import { usePrimeVue } from 'primevue';

import translatableLocale from './utils/primeLocale';

import { groupFields } from './functions/groupFields';
import { call, frappeCall } from './libs/frappe-client';
import { getPortalTarget } from './libs/portal';
import { scopeMountTarget } from './libs/scope';
import { portalTargetKey } from './frappe-ui.js';
import { useFormatting } from './composables/useFormatting';

import QuickEntry from './components/QuickEntry.vue';
import EntitySelector from './components/EntitySelector.vue';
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
  GridTable,
  AutoComplete,
  DataTable,
  Column,
  Paginator,
  Menu,
  Checkbox,
  Button,
  ButtonGroup,
  Tag,
  Stepper,
  StepList,
  StepPanels,
  Step,
  StepPanel,
  ConfirmDialog,
  Toast,
  useToast,
  useConfirm,
  usePrimeVue,
  InputText,
  DatePicker,
  InputNumber,
  Dialog,
  FileUpload,
  Image,
  Divider,
  Select,
  Calendar,
  MultiSelect,
  groupFields,
  call,
  frappeCall,
  translatableLocale,
  QuickEntry,
  EntitySelector,
  PhoneField,
  NumericField,
  DateField,
};

export default {
  install: (app, { locale = translatableLocale } = {}) => {
    app.use(PrimeVue, {
      theme: {
        preset: Aura,
        options: {
          prefix: 'p',
          darkModeSelector: '[data-theme="dark"]',
          cssLayer: false,
        },
      },
      locale,
    });
    app.use(ConfirmationService);
    app.use(ToastService);
    app.provide(portalTargetKey, getPortalTarget());
    scopeMountTarget(app);
    setDialogAppContext(app._context);
    mountToastProvider();

    Object.entries(components).forEach(([name, cmp]) => app.component(name, cmp));
  },
};

export {
  useFormatting,
  useDialog,
  GridTable,
  AutoComplete,
  DataTable,
  Column,
  Paginator,
  Menu,
  Checkbox,
  ButtonGroup,
  Tag,
  Stepper,
  StepList,
  StepPanels,
  Step,
  StepPanel,
  ConfirmDialog,
  Toast,
  useToast,
  useConfirm,
  usePrimeVue,
  InputText,
  InputNumber,
  FileUpload,
  Image,
  Divider,
  Calendar,
  MultiSelect,
  groupFields,
  call,
  frappeCall,
  translatableLocale,
  QuickEntry,
  EntitySelector,
  PhoneField,
  NumericField,
  DateField,
  LinkField,
  DataGrid,
};

export * from './frappe-ui.js';
