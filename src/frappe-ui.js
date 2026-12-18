/**
 * The frappe-ui components nvg-ui offers, imported one by one from their source.
 *
 * frappe-ui marks every .vue file as having side effects, so importing the package root bundles
 * all of it (editor, charts, codemirror). Each component is added here as it gets used. The
 * imports stay external: the consuming app compiles them, so the page holds a single frappe-ui.
 */
export { portalTargetKey } from 'frappe-ui/src/composables/usePortalTarget.ts';

export { default as Button } from 'frappe-ui/src/components/Button/Button.vue';
export { default as TextInput } from 'frappe-ui/src/components/TextInput/TextInput.vue';
export { default as Select } from 'frappe-ui/src/components/Select/Select.vue';
export { default as DatePicker } from 'frappe-ui/src/components/DatePicker/DatePicker.vue';
export { default as DateRangePicker } from 'frappe-ui/src/components/DatePicker/DateRangePicker.vue';
export { default as DateTimePicker } from 'frappe-ui/src/components/DatePicker/DateTimePicker.vue';
export { default as Textarea } from 'frappe-ui/src/components/Textarea/Textarea.vue';
export { default as Combobox } from 'frappe-ui/src/components/Combobox/Combobox.vue';
export { default as Dialog } from 'frappe-ui/src/components/Dialog/Dialog.vue';
export { default as Popover } from 'frappe-ui/src/components/Popover/Popover.vue';
export { default as Spinner } from 'frappe-ui/src/components/Spinner/Spinner.vue';
export { default as Checkbox } from 'frappe-ui/src/components/Checkbox/Checkbox.vue';
export { default as MultiSelect } from 'frappe-ui/src/components/MultiSelect/MultiSelect.vue';
export { default as Dropdown } from 'frappe-ui/src/components/Dropdown/Dropdown.vue';
export { default as Breadcrumbs } from 'frappe-ui/src/components/Breadcrumbs/Breadcrumbs.vue';
export { default as Badge } from 'frappe-ui/src/components/Badge/Badge.vue';
export { default as Divider } from 'frappe-ui/src/components/Divider/Divider.vue';
export { default as Tabs } from 'frappe-ui/src/components/Tabs/Tabs.vue';
export { default as TabList } from 'frappe-ui/src/components/Tabs/TabList.vue';
export { default as TabTrigger } from 'frappe-ui/src/components/Tabs/TabTrigger.vue';
export { default as TabPanel } from 'frappe-ui/src/components/Tabs/TabPanel.vue';
/** Shows a toast: `toast.success | error | warning | info(message, { description, duration })`. */
export { toast } from 'frappe-ui/src/components/Toast/toast.ts';
export {
  List,
  ListCell,
  ListHeader,
  ListHeaderCell,
  ListRow,
  ListRows,
} from 'frappe-ui/src/molecules/list/index.ts';

/** frappe-ui has no stepper: one is built on reka-ui, its headless base. */
export {
  StepperIndicator,
  StepperItem,
  StepperRoot,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from 'reka-ui';
/** The title for a `bare` Dialog, which leaves the header to the caller. */
export { DialogTitle } from 'reka-ui';
