import { DefineComponent, Plugin } from 'vue';

// Component Props Interfaces
export interface FieldDefinition {
  fieldname: string;
  label: string;
  placeholder?: string;
  fieldtype?: string;
  options?: string;
  read_only?: boolean;
  quick_entry?: boolean;
}

export interface LinkFieldProps {
  doctype: string;
  modelValue?: string | null;
  label?: string;
  placeholder?: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string | string[] | Error;
  query?: string | null;
  filters?: Record<string, any>;
  customCall?: { method: string; args?: Record<string, any> } | null;
  pageLength?: number;
  showGoToDoc?: boolean;
  showAddButton?: boolean;
  showEditButton?: boolean;
  disableAdd?: boolean;
  disableEdit?: boolean;
  row?: Record<string, any> | null;
  field?: string;
  variant?: 'subtle' | 'outline' | 'ghost';
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export interface QuickEntryProps {
  store: Record<string, any>;
}

export interface PhoneFieldProps {
  field: FieldDefinition;
  disabled?: boolean;
  cancelEdit?: boolean;
  editing?: boolean;
  variant?: 'subtle' | 'outline' | 'ghost';
}

export interface NumericFieldProps {
  modelValue?: number | null;
  /** Decimal places to round to and show; the site's default when not set. */
  precision?: number | null;
  /** Text shown inside the field before the number, such as a currency symbol. */
  prefix?: string;
  /** Text shown inside the field after the number, such as "%". */
  suffix?: string;
  /** Lowest value accepted; a smaller one is raised to it on commit. */
  min?: number | null;
  /** Highest value accepted; a larger one is lowered to it on commit. */
  max?: number | null;
  label?: string;
  id?: string;
  variant?: 'subtle' | 'outline' | 'ghost';
  [key: string]: any;
}

export interface DateFieldProps {
  /** Date as the YYYY-MM-DD string Frappe stores, not a Date object. */
  modelValue?: string | null;
  label?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  allowFutureDates?: boolean;
  variant?: 'subtle' | 'outline' | 'ghost';
  [key: string]: any;
}

// Component Exports
export const LinkField: DefineComponent<LinkFieldProps>;
export const QuickEntry: DefineComponent<QuickEntryProps>;
export const PhoneField: DefineComponent<PhoneFieldProps>;
export const NumericField: DefineComponent<NumericFieldProps>;
export const DateField: DefineComponent<DateFieldProps>;

export interface DataGridColumn {
  field?: string;
  label?: string;
  type?:
    'Data' | 'Link' | 'Int' | 'Float' | 'Currency' | 'Percent' | 'Date' | 'Textarea' | 'Popover';
  options?: string;
  cols?: number;
  readOnly?: boolean;
  class?: string;
  clearRow?: boolean;
  prefix?: string;
  componentProps?: Record<string, any>;
  fields?: DataGridColumn[];
  addMultipleQtyField?: boolean;
}

export interface DataGridProps {
  data?: Record<string, any>[];
  columns: DataGridColumn[];
  label?: string;
  emptyMessage?: string;
  pageLength?: number;
  filtersFields?: Record<string, { filters?: Record<string, any>; query?: string }>;
  readOnly?: boolean;
  showAddItem?: boolean;
  showDelRow?: boolean;
  allowRowDelete?: boolean;
  rowClick?: boolean;
  showCheck?: boolean;
  loading?: boolean;
  scrollHeight?: string;
  showScanbar?: boolean;
  showAddMultiple?: boolean;
}

export const DataGrid: DefineComponent<DataGridProps>;

export interface GenericListField {
  fieldname: string;
  label?: string;
  fieldtype?: string;
  in_list_view?: boolean;
  is_sortable?: boolean;
  badge?: boolean;
  /** Returns the HTML of the cell; it has to escape the values it includes. */
  customFormatter?: (row: Record<string, any>, field: GenericListField) => string;
  [key: string]: any;
}

export interface ListFilterSection {
  id?: string;
  title: string;
  fields: {
    fieldname: string;
    label: string;
    fieldtype: 'Data' | 'Date' | 'Select' | 'Link';
    /** Doctype of a Link, or the options of a Select. */
    options?: string | (string | { label: string; value: string })[];
    /** Initial value in GenericList. */
    value?: any;
    [key: string]: any;
  }[];
}

export interface ListFiltersProps {
  sections?: ListFilterSection[];
  /** Values picked, by fieldname. */
  modelValue?: Record<string, any>;
  sortFields?: { fieldname: string; label?: string; [key: string]: any }[];
  sort?: { fieldname: string; order: 'asc' | 'desc'; label?: string } | null;
}

export const ListFilters: DefineComponent<ListFiltersProps>;

export interface GenericListProps {
  doctype: string;
  endpoint?: string;
  fields: GenericListField[];
  filters?: any[];
  filterSections?: ListFilterSection[];
  activeSort?: { fieldname: string; order: 'asc' | 'desc' } | null;
  emptyMessage?: string;
  statusColors?: ((value: string) => Record<string, string> | undefined) | null;
  flow?: boolean;
}

export const GenericList: DefineComponent<GenericListProps>;

export interface ListPaginatorProps {
  /** Zero-based current page. */
  page?: number;
  rows?: number;
  totalRecords?: number;
  rowsPerPageOptions?: number[];
}

export const ListPaginator: DefineComponent<ListPaginatorProps>;

export interface FlowRowActionsProps {
  doctype: string;
  row: Record<string, any>;
  actions?: Record<string, any>[];
  showWebActions?: boolean;
  disabled?: boolean;
}

export const FlowRowActions: DefineComponent<FlowRowActionsProps>;

export interface DialogOpenOptions {
  /** header, description, showHeader (false hides the header), dismissableMask, closeOnEscape, position ('top' by default | 'center'), size, class (nagus-dialog--sm|md|lg) */
  props?: Record<string, any>;
  data?: any;
  onClose?: (result: { data: any; type: string }) => void;
}

export interface DialogInstance {
  data: any;
  options: DialogOpenOptions;
  close: (params?: any) => void;
}

export function useDialog(): {
  open: (component: any, options?: DialogOpenOptions) => DialogInstance;
};
export interface ConfirmOptions {
  message?: string;
  header?: string;
  acceptLabel?: string;
  rejectLabel?: string;
  accept?: () => void;
  reject?: () => void;
  onHide?: () => void;
}

export function useConfirm(): {
  require: (options: ConfirmOptions) => void;
};

// Utility Functions
/**
 * Group fields by section
 */
export function groupFields(fields: any[]): any[];

/**
 * Make a call to Frappe backend
 */
export function call(method: string, args: Record<string, any>): Promise<any>;

/**
 * Frappe call wrapper with callback support
 */
export function frappeCall(options: {
  method: string;
  args?: Record<string, any>;
  callback?: (r: any) => void;
}): Promise<any>;

export interface FormattingStore {
  currency?: string;
  currencyPrecision?: number;
  floatPrecision?: number;
  formatNumber?: string;
}

export interface FormattingHelpers {
  truncateCurrency(value: number): number;
  formatCurrency(value: number, withSymbol?: boolean): string;
  currencyProps(extra?: Record<string, any>): Record<string, any>;
  floatProps(extra?: Record<string, any>): Record<string, any>;
  intProps(extra?: Record<string, any>): Record<string, any>;
  percentProps(extra?: Record<string, any>): Record<string, any>;
}

/**
 * Number/currency formatting helpers
 */
export function useFormatting(store: FormattingStore): FormattingHelpers;

// Plugin Installation
declare const plugin: Plugin;
export default plugin;

export {
  portalTargetKey,
  Button,
  TextInput,
  Select,
  DatePicker,
  DateRangePicker,
  DateTimePicker,
  Textarea,
  Combobox,
  Dialog,
  Popover,
  Spinner,
  Checkbox,
  MultiSelect,
  Dropdown,
  Breadcrumbs,
  Badge,
  Divider,
  Tabs,
  TabList,
  TabTrigger,
  TabPanel,
  toast,
} from 'frappe-ui';
export { List, ListCell, ListHeader, ListHeaderCell, ListRow, ListRows } from 'frappe-ui/list';
export {
  StepperIndicator,
  StepperItem,
  StepperRoot,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
  DialogTitle,
} from 'reka-ui';
