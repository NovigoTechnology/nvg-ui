# Migrating from v1 to v2

v2 replaces PrimeVue with [frappe-ui](https://github.com/frappe/frappe-ui). The components keep
their names where they still exist, but they are new implementations: props, events and styles
changed. This guide lists what to change in an app, with examples. See
[docs/components.md](docs/components.md) for the full API.

- [Install](#install)
- [Breaking changes](#breaking-changes)
- [Fields](#fields)
- [LinkField](#linkfield)
- [Grid](#grid)
- [Dialog](#dialog)
- [Confirm](#confirm)
- [Toast](#toast)
- [Styles](#styles)

## Install

```json
{
  "dependencies": {
    "nvg-ui": "git+https://github.com/NovigoTechnology/nvg-ui.git#v2.0.0-beta.12",
    "frappe-ui": "1.2.0",
    "reka-ui": "^2.9.9",
    "vue": "^3.5.32",
    "vue-router": "^4.5.0"
  }
}
```

frappe-ui, reka-ui, Vue and vue-router are peer dependencies: the app installs them, so the page
holds a single copy of each. vue-router is there because frappe-ui's `Button` imports it.

**The app's bundler has to resolve frappe-ui's sources.** nvg-ui imports frappe-ui component by
component (`frappe-ui/src/components/Button/Button.vue`…), since importing the package root would
bundle all of frappe-ui (editor, charts, codemirror). frappe-ui's `exports` map does not publish
`src/`, so the bundler must map those paths to the files itself, and compile `.vue` and `.ts`.

With esbuild (as nagus does):

```javascript
const FRAPPE_UI_ROOT = path.resolve(__dirname, 'node_modules', 'frappe-ui');

const frappeUiPlugin = {
  name: 'frappe-ui',
  setup(build) {
    build.onResolve({ filter: /^frappe-ui\/src\// }, args => ({
      path: path.resolve(FRAPPE_UI_ROOT, args.path.slice('frappe-ui/'.length)),
    }));
  },
};
```

With Vite:

```javascript
resolve: {
  alias: [{ find: /^frappe-ui\/src\//, replacement: `${path.resolve('node_modules/frappe-ui/src')}/` }],
},
```

PrimeVue, `@primeuix/themes` and `primeicons` can be removed from the app once nothing else uses
them.

## Breaking changes

**Plugin**

- `app.use(NvgUI)` no longer installs PrimeVue, its theme, `ConfirmationService`, `DialogService` or
  `ToastService`, and takes no `locale` option.
- It marks the mount element with `.nvg-ui` and mounts a toast stack in `<body>`.

**Removed exports**

| v1                                                              | v2                                                                                                     |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `GridTable`                                                     | `DataGrid`                                                                                             |
| `AutoComplete`, `EntitySelector`                                | `LinkField`                                                                                            |
| `DataTable`, `Column`, `Paginator`                              | `DataGrid`, or `List…` from frappe-ui                                                                  |
| `InputText`                                                     | `TextInput`                                                                                            |
| `InputNumber`                                                   | `NumericField`                                                                                         |
| `Calendar`                                                      | `DateField` / `DatePicker`                                                                             |
| `Select`, `MultiSelect`                                         | `Select`, `MultiSelect`, `Combobox`                                                                    |
| `Dialog`, `DynamicDialog`, `DialogService`                      | `Dialog` (frappe-ui), `useDialog`                                                                      |
| `ConfirmDialog`, `ConfirmationService`, `useConfirm` (PrimeVue) | `useConfirm` (nvg-ui)                                                                                  |
| `Toast`, `ToastService`, `useToast`                             | `toast`                                                                                                |
| `Stepper`, `StepList`, `StepPanels`, `Step`, `StepPanel`        | `StepperRoot`, `StepperItem`, `StepperTrigger`, `StepperIndicator`, `StepperTitle`, `StepperSeparator` |
| `Button`, `ButtonGroup`                                         | `Button` (frappe-ui)                                                                                   |
| `Checkbox`, `Divider`, `Breadcrumb`                             | `Checkbox`, `Divider`, `Breadcrumbs`                                                                   |
| `Tag`                                                           | `Badge`                                                                                                |
| `Menu`, `TieredMenu`                                            | `Dropdown`                                                                                             |
| `Tabs`, `TabList`, `Tab`, `TabPanels`, `TabPanel`               | `Tabs`, `TabList`, `TabTrigger`, `TabPanel`                                                            |
| `Image`, `FileUpload`                                           | frappe-ui's own, imported from frappe-ui                                                               |
| `PrimeVue`, `Aura`, `usePrimeVue`, `translatableLocale`         | —                                                                                                      |

**Components**

- `NumericField`: `numberFormat` is gone; the site's format is read from the desk. New `precision`,
  `prefix`, `suffix`, `min`, `max`. Emits on blur or Enter, not on every key.
- `DateField`: `dateFormat` is gone; the user's format is read from the desk.
- `LinkField`: takes `doctype` and a string `modelValue` instead of a `field` descriptor and an
  object value. `item-selected` is `itemSelected`.
- `useFormatting`: `dateProps()` and the store's `dateFormat` are gone.
- Styles: no PrimeVue classes (`.p-*`) are rendered, so app CSS and tests aimed at them stop
  matching.

## Fields

v1:

```vue
<InputNumber v-model="qty" :min-fraction-digits="2" :max-fraction-digits="2" locale="es-AR" />
<NumericField v-model="rate" number-format="#.###,##" />
<DateField v-model="postingDate" date-format="dd-mm-yy" />
<InputText v-model="billNo" />
```

v2:

```vue
<NumericField v-model="qty" label="Qty" :precision="2" :min="0" />
<NumericField v-model="rate" label="Rate" v-bind="fmt.currencyProps()" />
<DateField v-model="postingDate" label="Posting Date" />
<TextInput v-model="billNo" label="Bill No" variant="outline" />
```

Labels are a prop of the field; there is no `FloatLabel` wrapper. The number and date formats come
from the desk, so nothing is passed for them.

## LinkField

v1, with `EntitySelector`:

```vue
<EntitySelector
  v-model="customer"
  doctype="Customer"
  fieldname="customer"
  label="Customer"
  :filters="{ customer_group: 'Retail' }"
  show-add-button
  @item-selected="onCustomer"
  @add="createCustomer"
/>
```

v2:

```vue
<LinkField
  v-model="customer"
  doctype="Customer"
  label="Customer"
  :filters="{ customer_group: 'Retail' }"
  show-add-button
  @item-selected="onCustomer"
  @add="createCustomer"
/>
```

`fieldname` and `fullitem` are gone: the value is always the document name, and `itemSelected`
receives `{ value, label, description }`. A method that does not follow the link-query signature
goes in `customCall`:

```vue
<LinkField
  v-model="invoice"
  doctype="Sales Invoice"
  :custom-call="{ method: 'app.api.search_invoices', args: { customer } }"
/>
```

## Grid

v1:

```javascript
const columns = [
  {
    field: 'item_code',
    label: 'Item',
    type: 'Link',
    options: 'Item',
    filters: { is_sales_item: 1 },
  },
  { field: 'qty', label: 'Qty', type: 'Float', width: '120px' },
];
```

```vue
<GridTable
  v-model:data="items"
  :columns="columns"
  :float-precision="3"
  :currency-precision="2"
  locale="es-AR"
  show-add-multiple
  @item-selected="loadItem"
/>
```

v2:

```javascript
const columns = [
  { field: 'item_code', label: 'Item', type: 'Link', options: 'Item', cols: 8 },
  { field: 'qty', label: 'Qty', type: 'Float', cols: 4, componentProps: fmt.floatProps() },
];
```

```vue
<DataGrid
  v-model:data="items"
  :columns="columns"
  :filters-fields="{ item_code: { filters: { is_sales_item: 1 } } }"
  show-add-multiple
  show-scanbar
  @item-selected="loadItem"
  @barcode-scanned="addByBarcode"
/>
```

- A column's `filters` and `query` move to the grid's `filtersFields`: `{ [field]: { filters, query } }`.
- `locale`, `floatPrecision` and `currencyPrecision` are gone: numbers use the site's format, and a
  column's decimals and symbol go in `componentProps` (e.g. `fmt.currencyProps()`).
- `width` is gone; `cols` (twelfths) sizes the columns.
- New column types: `Popover` (sub-fields edited in a popover) and `Textarea`.
- `itemSelected` receives `{ row, itemData, column, index }`, `itemData` being the picked name.

## Dialog

v1, with PrimeVue's `DialogService`:

```javascript
import { useDialog } from 'primevue/usedialog';

const dialog = useDialog();
dialog.open(PaymentForm, {
  props: { header: 'Payment', modal: true, class: 'nagus-dialog--md' },
  data: { invoice },
  onClose: ({ data }) => data && reload(),
});
```

v2:

```javascript
import { useDialog } from 'nvg-ui';

const dialog = useDialog();
dialog.open(PaymentForm, {
  props: { header: __('Payment'), size: '3xl' },
  data: { invoice },
  onClose: ({ data }) => data && reload(),
});
```

The component inside keeps using `inject('dialogRef')` and `dialogRef.value.close(result)`. No
`<DynamicDialog />` has to be mounted, and the dialog closes by itself when the desk changes route.
For a dialog in a template, use frappe-ui's `Dialog`:

```vue
<Dialog v-model:open="isOpen" :title="__('Print view')" size="4xl">
  …
</Dialog>
```

## Confirm

v1 (PrimeVue, with `<ConfirmDialog />` mounted somewhere):

```javascript
import { useConfirm } from 'primevue/useconfirm';

useConfirm().require({ message, header, accept, reject });
```

v2 (nothing to mount):

```javascript
import { useConfirm } from 'nvg-ui';

useConfirm().require({ message, header, acceptLabel, rejectLabel, accept, reject, onHide });
```

## Toast

v1 (with `<Toast />` mounted):

```javascript
import { useToast } from 'primevue/usetoast';

useToast().add({ severity: 'success', summary: 'Saved', detail: name, life: 4000 });
```

v2:

```javascript
import { toast } from 'nvg-ui';

toast.success(__('Saved'), { description: name, duration: 4000 });
```

`severity` becomes the method: `success`, `error`, `warning` or `info`. `summary` is the message,
`detail` the `description` and `life` the `duration`.

## Styles

- nvg-ui's styles only apply inside `.nvg-ui`, which the plugin puts on the mount element, and in
  its portals; they never reach the rest of the desk.
- Icons are inline SVGs; PrimeIcons (`pi pi-*`) are not used.
- The fields use frappe-ui's `outline` variant by default; `variant` switches them to `subtle` or
  `ghost`.
