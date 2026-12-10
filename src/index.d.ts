import { DefineComponent, Plugin } from 'vue'

// Component Props Interfaces
export interface FieldDefinition {
  fieldname: string
  label: string
  placeholder?: string
  fieldtype?: string
  options?: string
  read_only?: boolean
  quick_entry?: boolean
}

export interface AutoCompleteProps {
  field: FieldDefinition
  modelValue?: Record<string, any>
  disabled?: boolean
  size?: 'small' | 'large'
  dataweb?: string
  filter_list?: boolean
  invalid_fields?: string[]
  isTable?: boolean
  showGoToDoc?: boolean
}

export interface GridTableColumn {
  field: string
  label: string
  type?: string
  options?: string
  width?: string
  /** Number of columns to occupy out of 12 (e.g. 3 = 25%, 6 = 50%, 12 = 100%) */
  cols?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
  readOnly?: boolean
  filters?: Record<string, any>
  query?: string
  prefix?: string
  addMultipleQtyField?: boolean
}

export interface GridTableProps {
  data?: Record<string, any>[]
  columns: GridTableColumn[]
  label?: string
  emptyMessage?: string
  filters?: Record<string, any>
  locale?: string
  floatPrecision?: number
  currencyPrecision?: number
  pageLength?: number
  showAddMultiple?: boolean
  allowRowDelete?: boolean
  scrollHeight?: string
}

export interface LinkFieldProps {
  doctype: string
  modelValue?: string | null
  label?: string
  placeholder?: string
  id?: string
  required?: boolean
  disabled?: boolean
  error?: string | string[] | Error
  query?: string | null
  filters?: Record<string, any>
  customCall?: { method: string; args?: Record<string, any> } | null
  pageLength?: number
  showGoToDoc?: boolean
  showAddButton?: boolean
  showEditButton?: boolean
  disableAdd?: boolean
  disableEdit?: boolean
  row?: Record<string, any> | null
  field?: string
  variant?: 'subtle' | 'outline' | 'ghost'
  size?: 'xs' | 'sm' | 'md' | 'lg'
}

export interface QuickEntryProps {
  store: Record<string, any>
}

export interface EntitySelectorProps {
  doctype: string
  fieldname: string
  label: string
  modelValue?: string
  required?: boolean
  fullitem?: boolean
  showAddButton?: boolean
  showEditButton?: boolean
  disableAdd?: boolean
  disableEdit?: boolean
  filters?: Record<string, any>
  query?: string
  customCall?: Record<string, any>
  invalid?: boolean
  pageLength?: number
  disabled?: boolean
  showGoToDoc?: boolean
}

export interface PhoneFieldProps {
  field: FieldDefinition
  disabled?: boolean
  cancelEdit?: boolean
  editing?: boolean
}

export interface NumericFieldProps {
  modelValue?: number | null
  /** Decimal places to round to and show; the site's default when not set. */
  precision?: number | null
  /** Text shown inside the field before the number, such as a currency symbol. */
  prefix?: string
  label?: string
  id?: string
  [key: string]: any
}

export interface DateFieldProps {
  /** Date as the YYYY-MM-DD string Frappe stores, not a Date object. */
  modelValue?: string | null
  label?: string
  id?: string
  disabled?: boolean
  required?: boolean
  allowFutureDates?: boolean
  [key: string]: any
}

// Component Exports
export const AutoComplete: DefineComponent<AutoCompleteProps>
export const GridTable: DefineComponent<GridTableProps>
export const LinkField: DefineComponent<LinkFieldProps>
export const QuickEntry: DefineComponent<QuickEntryProps>
export const EntitySelector: DefineComponent<EntitySelectorProps>
export const PhoneField: DefineComponent<PhoneFieldProps>
export const NumericField: DefineComponent<NumericFieldProps>
export const DateField: DefineComponent<DateFieldProps>

export interface DataGridColumn {
  field?: string
  label?: string
  type?: 'Data' | 'Link' | 'Int' | 'Float' | 'Currency' | 'Percent' | 'Date' | 'Textarea' | 'Popover'
  options?: string
  cols?: number
  readOnly?: boolean
  class?: string
  clearRow?: boolean
  prefix?: string
  componentProps?: Record<string, any>
  fields?: DataGridColumn[]
}

export interface DataGridProps {
  data?: Record<string, any>[]
  columns: DataGridColumn[]
  label?: string
  emptyMessage?: string
  pageLength?: number
  filtersFields?: Record<string, { filters?: Record<string, any>; query?: string }>
  readOnly?: boolean
  showAddItem?: boolean
  showDelRow?: boolean
  allowRowDelete?: boolean
  rowClick?: boolean
  showCheck?: boolean
  loading?: boolean
  scrollHeight?: string
}

export const DataGrid: DefineComponent<DataGridProps>

// PrimeVue Components Re-exports
export { default as DataTable } from 'primevue/datatable'
export { default as Column } from 'primevue/column'
export { default as Paginator } from 'primevue/paginator'
export { default as Menu } from 'primevue/menu'
export { default as Checkbox } from 'primevue/checkbox'
export interface DialogOpenOptions {
  /** header, dismissableMask, position ('top' | 'center'), class (nagus-dialog--sm|md|lg) */
  props?: Record<string, any>
  data?: any
  onClose?: (result: { data: any; type: string }) => void
}

export interface DialogInstance {
  data: any
  options: DialogOpenOptions
  close: (params?: any) => void
}

export function useDialog(): {
  open: (component: any, options?: DialogOpenOptions) => DialogInstance
}
export { default as Tag } from 'primevue/tag'
export { default as ButtonGroup } from 'primevue/buttongroup'
export { default as Stepper } from 'primevue/stepper'
export { default as StepList } from 'primevue/steplist'
export { default as StepPanels } from 'primevue/steppanels'
export { default as Step } from 'primevue/step'
export { default as StepPanel } from 'primevue/steppanel'
export { default as ConfirmDialog } from 'primevue/confirmdialog'
export { default as Toast } from 'primevue/toast'
export { default as InputText } from 'primevue/inputtext'
export { default as InputNumber } from 'primevue/inputnumber'
export { default as FileUpload } from 'primevue/fileupload'
export { default as Image } from 'primevue/image'
export { default as Divider } from 'primevue/divider'
export { default as Calendar } from 'primevue/calendar'
export { MultiSelect } from 'primevue'

// PrimeVue Services
export { default as ConfirmationService } from 'primevue/confirmationservice'
export { ToastService } from 'primevue'

// PrimeVue Composables
export { useToast, usePrimeVue } from 'primevue'

export interface ConfirmOptions {
  message?: string
  header?: string
  acceptLabel?: string
  rejectLabel?: string
  accept?: () => void
  reject?: () => void
  onHide?: () => void
}

export function useConfirm(): {
  require: (options: ConfirmOptions) => void
}

// PrimeVue Config
export { default as PrimeVue } from 'primevue/config'
export { default as Aura } from '@primeuix/themes/aura'

// Utility Functions
/**
 * Group fields by section
 */
export function groupFields(fields: any[]): any[]

/**
 * Make a call to Frappe backend
 */
export function call(method: string, args: Record<string, any>): Promise<any>

/**
 * Frappe call wrapper with callback support
 */
export function frappeCall(options: {
  method: string
  args?: Record<string, any>
  callback?: (r: any) => void
}): Promise<any>

/**
 * Translation utility
 */
export function translatableLocale(locale?: string): any

export interface FormattingStore {
  currency?: string
  currencyPrecision?: number
  floatPrecision?: number
  formatNumber?: string
  dateFormat?: string
}

export interface FormattingHelpers {
  truncateCurrency(value: number): number
  formatCurrency(value: number, withSymbol?: boolean): string
  currencyProps(extra?: Record<string, any>): Record<string, any>
  floatProps(extra?: Record<string, any>): Record<string, any>
  intProps(extra?: Record<string, any>): Record<string, any>
  percentProps(extra?: Record<string, any>): Record<string, any>
  dateProps(extra?: Record<string, any>): Record<string, any>
}

/**
 * Number/currency/date formatting helpers
 */
export function useFormatting(store: FormattingStore): FormattingHelpers

// Plugin Installation
declare const plugin: Plugin
export default plugin

export {
  portalTargetKey,
  Button,
  TextInput,
  Select,
  DatePicker,
  Textarea,
  Combobox,
  Dialog,
  Popover,
  Spinner,
  toast,
} from 'frappe-ui'
export { List, ListCell, ListHeader, ListHeaderCell, ListRow, ListRows } from 'frappe-ui/list'
export {
  StepperIndicator,
  StepperItem,
  StepperRoot,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
  DialogTitle,
} from 'reka-ui'
