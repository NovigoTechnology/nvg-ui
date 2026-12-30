# Components and services

Reference of what `nvg-ui` exports in v2. The components are built on
[frappe-ui](https://github.com/frappe/frappe-ui) and follow the desk's behaviour: numbers and dates
in the site's formats, translations through `__()`, links searched with `search_link`. Outside the
desk they fall back to plain defaults (see each component).

- [Setup](#setup)
- [NumericField](#numericfield)
- [DateField](#datefield)
- [LinkField](#linkfield)
- [PhoneField](#phonefield)
- [EmailField](#emailfield)
- [DataGrid](#datagrid)
- [GenericList](#genericlist)
- [ListFilters](#listfilters)
- [ListPaginator](#listpaginator)
- [FlowRowActions](#flowrowactions)
- [QuickEntry](#quickentry)
- [useDialog](#usedialog)
- [useConfirm](#useconfirm)
- [toast](#toast)
- [useFormatting](#useformatting)
- [Frappe helpers](#frappe-helpers)
- [Re-exported frappe-ui and reka-ui components](#re-exported-components)

## Setup

```javascript
import { createApp } from 'vue';
import NvgUI from 'nvg-ui';

const app = createApp(App);
app.use(NvgUI);
app.mount(element);
```

The plugin:

- marks the element the app mounts in with `.nvg-ui`, the scope nvg-ui's styles apply to, so they
  never reach the rest of the page;
- points the app's dialogs, popovers and dropdowns to a shared portal in `<body>`, or to one inside
  the desk modal the app mounts in;
- mounts the toast stack once per page;
- registers `NumericField`, `DateField`, `PhoneField`, `EmailField` and `QuickEntry` globally.

The styles ship inside the bundle; no stylesheet has to be imported. frappe-ui's theme tokens are
defined on the document root with no specificity, so the desk keeps its own and a page without them
gets frappe-ui's, including dark mode through `[data-theme="dark"]`.

## NumericField

Number input that works like the desk's Float and Currency controls: shown with `format_number`,
read with `flt` in the site's number format and committed on blur or Enter. Only digits, the minus
sign and the separators of the site's format can be typed.

```vue
<NumericField v-model="qty" label="Quantity" :precision="2" :min="0" />
<NumericField v-model="rate" :prefix="currencySymbol" :precision="currencyPrecision" />
```

| Prop          | Type                               | Default     |                                                                   |
| ------------- | ---------------------------------- | ----------- | ----------------------------------------------------------------- |
| `modelValue`  | `number \| null`                   | `null`      | `null` when emptied.                                              |
| `precision`   | `number \| null`                   | `null`      | Decimals to round to and show; the site's default when `null`.    |
| `prefix`      | `string`                           | `''`        | Shown inside the field before the number, e.g. a currency symbol. |
| `suffix`      | `string`                           | `''`        | Shown after the number, e.g. `%`.                                 |
| `min` / `max` | `number \| null`                   | `null`      | A value outside is moved to the limit on commit.                  |
| `variant`     | `'subtle' \| 'outline' \| 'ghost'` | `'outline'` |                                                                   |

Any other attribute (`label`, `disabled`, `required`, `placeholder`…) goes to frappe-ui's
`TextInput`. Emits `update:modelValue` only on commit, not while typing.

Outside the desk it reads and shows numbers with a dot for decimals.

## DateField

frappe-ui's `DatePicker` in the user's date format (`frappe.datetime.get_user_date_fmt()`), refusing
dates after today unless allowed. The value is the `YYYY-MM-DD` string Frappe stores.

```vue
<DateField v-model="postingDate" label="Posting Date" required />
<DateField v-model="dueDate" label="Due Date" allow-future-dates />
```

| Prop               | Type                               | Default     |                          |
| ------------------ | ---------------------------------- | ----------- | ------------------------ |
| `modelValue`       | `string \| null`                   |             | `YYYY-MM-DD`.            |
| `allowFutureDates` | `boolean`                          | `false`     | Takes dates after today. |
| `variant`          | `'subtle' \| 'outline' \| 'ghost'` | `'outline'` |                          |

Everything else (`label`, `required`, `disabled`, `clearable`…) goes to the `DatePicker`. A date can
be typed in the user's format or picked in the calendar, also with the keyboard (↓ from the input).
Outside the desk the format is `dd-mm-yyyy`.

## LinkField

Link field on frappe-ui's `Combobox`. It searches `doctype` on the server as the user types (with a
pause of 200 ms), drops answers that arrive after a newer search, and shows the linked document's
title for doctypes in `link_title_doctypes`, as the desk does.

```vue
<LinkField
  v-model="customer"
  doctype="Customer"
  label="Customer"
  :filters="{ customer_group: group }"
  show-add-button
  show-edit-button
  @add="openCustomerForm('create')"
  @edit="openCustomerForm('edit')"
/>
```

| Prop                               | Type                               | Default     |                                                                                                                                                                       |
| ---------------------------------- | ---------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `modelValue`                       | `string \| null`                   | `null`      | The document name.                                                                                                                                                    |
| `doctype`                          | `string`                           | required    |                                                                                                                                                                       |
| `label`, `placeholder`, `id`       | `string`                           |             |                                                                                                                                                                       |
| `required`, `disabled`             | `boolean`                          | `false`     |                                                                                                                                                                       |
| `error`                            | `string \| string[] \| Error`      |             | Shown under the field; marks it invalid.                                                                                                                              |
| `filters`                          | `object`                           | `{}`        | Sent to `search_link`; read again on every opening.                                                                                                                   |
| `query`                            | `string \| null`                   | `null`      | Whitelisted search method in place of the standard one.                                                                                                               |
| `customCall`                       | `{ method, args } \| null`         | `null`      | Calls `method` with `args` plus `txt`, `start` and `page_length` instead of `search_link`. The rows may come as `{ value, label, description }` or `{ name, title }`. |
| `pageLength`                       | `number`                           | `10`        |                                                                                                                                                                       |
| `showGoToDoc`                      | `boolean`                          | `true`      | Arrow that opens the selected document in the desk.                                                                                                                   |
| `showAddButton` / `showEditButton` | `boolean`                          | `false`     | Buttons that emit `add` / `edit`. Edit needs a value.                                                                                                                 |
| `disableAdd` / `disableEdit`       | `boolean`                          | `false`     |                                                                                                                                                                       |
| `row`, `field`                     | `object`, `string`                 |             | The document the field belongs to (e.g. a grid row): the doctype's link formatter then builds the text shown, as in the desk.                                         |
| `variant`                          | `'subtle' \| 'outline' \| 'ghost'` | `'outline'` |                                                                                                                                                                       |
| `size`                             | `'xs' \| 'sm' \| 'md' \| 'lg'`     | `'sm'`      |                                                                                                                                                                       |

| Event               | Payload                         |                       |
| ------------------- | ------------------------------- | --------------------- |
| `update:modelValue` | `string \| null`                |                       |
| `itemSelected`      | `{ value, label, description }` | The picked option.    |
| `clear`             |                                 | The text was emptied. |
| `add` / `edit`      |                                 |                       |

Exposes `focus()`, `clear()` and `refreshValue()` (reads the title again after the document's title
changed under the same name).

## PhoneField

Country code picker plus number, stored as `"<isd>-<number>"` (e.g. `+54-1155554444`), as the desk's
Phone field.

```vue
<PhoneField
  :field="{ fieldname: 'mobile_no', label: 'Mobile', reqd: 1, value: mobile }"
  @update-phone="value => (mobile = value)"
/>
```

| Prop                    | Type                                  | Default     |
| ----------------------- | ------------------------------------- | ----------- |
| `field`                 | `{ fieldname, label, reqd?, value? }` | required    |
| `disabled`              | `boolean`                             | `false`     |
| `editing`, `cancelEdit` | `boolean`                             | `false`     |
| `variant`               | `'subtle' \| 'outline' \| 'ghost'`    | `'outline'` |

Emits `update-phone(value, field)` and `invalid-phone(invalid, field)`.

## EmailField

Email input. What the user types is turned into lowercase and checked when leaving the field, with the
rule Frappe applies when saving.

```vue
<EmailField v-model="email" label="Email" :error="error" @invalid="message => (error = message)" />
```

| Prop       | Type                               | Default     |
| ---------- | ---------------------------------- | ----------- |
| `v-model`  | `string`                           | `''`        |
| `id`       | `string`                           | `undefined` |
| `label`    | `string`                           | `undefined` |
| `required` | `boolean`                          | `false`     |
| `disabled` | `boolean`                          | `false`     |
| `error`    | `string`                           | `undefined` |
| `variant`  | `'subtle' \| 'outline' \| 'ghost'` | `'outline'` |

Emits `invalid(message)` when leaving the field, with `null` for a valid email or none.

## DataGrid

Editable grid of the transaction tools. Each column edits with the control of its type, rows are
added, removed, checked and clicked, and the grid can show a barcode field and Add Multiple.

```vue
<DataGrid
  v-model:data="items"
  :columns="columns"
  :filters-fields="{ item_code: { filters: { is_sales_item: 1 } } }"
  show-scanbar
  show-add-multiple
  @item-selected="loadItemDetails"
  @barcode-scanned="addByBarcode"
/>
```

```javascript
const columns = [
  { field: 'item_code', label: 'Item', type: 'Link', options: 'Item', cols: 5, clearRow: true },
  { field: 'qty', label: 'Qty', type: 'Float', cols: 2, addMultipleQtyField: true },
  { field: 'rate', label: 'Rate', type: 'Currency', componentProps: { precision: 2, prefix: '$' } },
  {
    field: 'discount',
    label: 'Discount',
    type: 'Popover',
    fields: [
      { field: 'discount_percentage', label: 'Discount %', type: 'Percent' },
      { field: 'discount_amount', label: 'Discount Amount', type: 'Currency' },
    ],
  },
  { field: 'amount', label: 'Amount', type: 'Currency', readOnly: true },
];
```

**Columns**

| Key                        |                                                                                                                                                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `field`, `label`           |                                                                                                                                                                                                                     |
| `type`                     | `Data` (TextInput), `Link` (LinkField), `Int`, `Float`, `Currency`, `Percent` (NumericField), `Date` (DateField), `Textarea`, or `Popover` (its `fields` edited in a popover, the first one previewed in the cell). |
| `options`                  | Doctype of a `Link` column.                                                                                                                                                                                         |
| `cols`                     | Twelfths of the width; the columns without it share the rest.                                                                                                                                                       |
| `readOnly`                 | Shown as text: numbers in the site's format, links through their formatter, dates in the user's format.                                                                                                             |
| `class`                    | Classes of the cell; `text-right` also aligns it to the right.                                                                                                                                                      |
| `clearRow`                 | Emptying this `Link` empties the whole row.                                                                                                                                                                         |
| `prefix`, `componentProps` | NumericField props of a number column (`precision`, `prefix`…). `Int` defaults to no decimals and `Percent` to a `%` suffix.                                                                                        |
| `addMultipleQtyField`      | The column Add Multiple writes the quantity to; else the first `Int` or `Float`.                                                                                                                                    |

**Props**

| Prop                         | Type                              | Default   |                                                                                               |
| ---------------------------- | --------------------------------- | --------- | --------------------------------------------------------------------------------------------- |
| `data`                       | `object[]`                        | `[]`      | Edited in place; every change is also emitted as `update:data`.                               |
| `columns`                    | `DataGridColumn[]`                | required  |                                                                                               |
| `label`, `emptyMessage`      | `string`                          |           |                                                                                               |
| `pageLength`                 | `number`                          | `10`      | Results per search in Link cells and Add Multiple.                                            |
| `filtersFields`              | `{ [field]: { filters, query } }` | `{}`      | Search of each Link column.                                                                   |
| `readOnly`                   | `boolean`                         | `false`   | Every cell as text, no row buttons.                                                           |
| `showAddItem` / `showDelRow` | `boolean`                         | `true`    |                                                                                               |
| `allowRowDelete`             | `boolean`                         | `false`   | Keeps the delete button in read-only mode.                                                    |
| `rowClick`                   | `boolean`                         | `false`   | Emits `rowClick`.                                                                             |
| `showCheck`                  | `boolean`                         | `false`   | A checkbox per row and one for all.                                                           |
| `loading`                    | `boolean`                         | `false`   |                                                                                               |
| `scrollHeight`               | `string`                          | `'300px'` | Rows scroll under a fixed header past this height.                                            |
| `showScanbar`                | `boolean`                         | `false`   | Barcode field above the rows.                                                                 |
| `showAddMultiple`            | `boolean`                         | `false`   | Search over the first Link column that adds one row per picked document, asking its quantity. |

**Events**

| Event                  | Payload                                                                                                           |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `update:data`          | `rows`                                                                                                            |
| `rowChange`            | `row, field`                                                                                                      |
| `rowAdd` / `rowRemove` | `row` / `row, index`                                                                                              |
| `itemSelected`         | `{ row, itemData, column, index }`: a Link cell or Add Multiple picked `itemData`; fill the rest of the row here. |
| `rowClick`             | `row, index`                                                                                                      |
| `selectionChange`      | `checkedRows`                                                                                                     |
| `barcodeScanned`       | `code`: on Enter, or after a pause of 500 ms for scanners that do not send it.                                    |
| `barcodeCameraScan`    | The camera button of the barcode field.                                                                           |

Each row keeps its own component while others are added or removed. Tab on the last row's delete
button adds a row, as in the desk's child tables. Exposes `addRow()` and `removeRow(index)`.

## GenericList

List of the documents of a doctype. It fetches and filters them, sorts when a header is clicked
(ascending, descending, default) or from the sort menu, paginates and reloads when the desk reports a change on the doctype.

```vue
<GenericList
  ref="list"
  doctype="Patient"
  :fields="fields"
  :filter-sections="filterSections"
  :active-sort="{ fieldname: 'patient_name', order: 'asc' }"
  :status-colors="value => (value === 'Active' ? { backgroundColor: '#bbf7d0' } : undefined)"
>
  <template #actions="{ row }">
    <Button :label="__('View')" @click="open(row.name)" />
  </template>
</GenericList>
```

| Prop             | Type              | Default                    |                                                                                           |
| ---------------- | ----------------- | -------------------------- | ----------------------------------------------------------------------------------------- |
| `doctype`        | `string`          | required                   |                                                                                           |
| `endpoint`       | `string`          | `'frappe.client.get_list'` | Method that returns the rows, with the arguments of `get_list`.                           |
| `fields`         | `object[]`        | required                   | Fields to fetch, see below.                                                               |
| `filters`        | `array`           | `[]`                       | Frappe filters always applied.                                                            |
| `filterSections` | `object[]`        | `[]`                       | [Filters](#listfilters) offered to the user; a field's `value` is its initial filter.     |
| `activeSort`     | `object`          |                            | Default sort, `{ fieldname, order }`.                                                     |
| `emptyMessage`   | `string`          | "No data."                 |                                                                                           |
| `statusColors`   | `value => object` |                            | Style of the `badge` values.                                                              |
| `flow`           | `boolean`         | `false`                    | Shows the [Status Flow actions](#flowrowactions) of each row. Needs nvg_base on the site. |

Fields with `in_list_view` are the columns. They take `label`, `fieldtype` (`Check` shows a checkbox;
`Date` and `Datetime` use the user's format), `is_sortable`, `badge` and
`customFormatter(row, field)`, which returns HTML and **has to escape the values it includes**.

Slots: `actions` (`{ row }`), at the end of each row, and `cell-<fieldname>` (`{ row, field }`), which
replaces a cell. Emits `flow-action({ action, row })`. Exposes `refresh_list()`.

## ListFilters

Filters and sort menu of a list. [GenericList](#genericlist) includes it; the parent holds the state.

```vue
<ListFilters
  v-model="values"
  v-model:sort="sort"
  :sections="[
    {
      title: 'Patient',
      fields: [
        { fieldname: 'patient_name', label: 'Full Name', fieldtype: 'Data' },
        { fieldname: 'status', label: 'Status', fieldtype: 'Select', options: 'Active\nDisabled' },
      ],
    },
  ]"
  :sort-fields="[{ fieldname: 'patient_name', label: 'Patient' }]"
/>
```

`v-model` holds the values by fieldname. Fields are `Data` (matches the text anywhere), `Date`,
`Select` (`options` as text or array; "All" is added) and `Link` (`options` is the doctype), which
match the exact value.

## ListPaginator

Pagination bar with the rows per page. The parent holds the state.

```vue
<ListPaginator
  :page="page"
  :rows="20"
  :total-records="total"
  @page="({ page, rows }) => load(page, rows)"
/>
```

`page` is zero-based. When the records shrink and the current page no longer exists, it emits the last
one left.

## FlowRowActions

Status Flow actions of a document: the primary ones as icon buttons, the rest in a menu.
[GenericList](#genericlist) uses it with `flow`.

```vue
<FlowRowActions doctype="ToDo" :row="row" :actions="actions" @executed="refresh" />
```

`actions` are the ones nvg_base's `get_list_flow_actions` returns. Actions of type Both run on the
server, asking for a comment first when they allow it, and then emit `executed({ action, row })`.
Web actions are hidden unless `showWebActions` is set; they only emit `flow-action({ action, row })`,
since the parent knows what their `web_method` does.

## QuickEntry

Create/edit form in a dialog, driven by a store the host builds. It is what the add and edit buttons
of a LinkField usually open.

```vue
<QuickEntry v-if="store.visible" :store="store" @created="doc => (customer = doc.name)" />
```

| Prop    | Type     | Default |                          |
| ------- | -------- | ------- | ------------------------ |
| `store` | `Object` |         | Required.                |
| `size`  | `string` | `'3xl'` | A frappe-ui dialog size. |

The store is reactive and provides:

| Member                                                                          |                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `visible`, `mode` (`'create' \| 'edit'`), `label`                               | The title is "Create {label}" or "Edit {label}".                                                                                                                                                                                               |
| `sections`                                                                      | `[{ title, collapsible, fields: [{ fieldname, label, fieldtype, options, reqd }] }]`. Field types: `Data` (an [EmailField](#emailfield) with `options: 'Email'`), `Select`, `Link`, `Check` (stored as 1/0), `Phone`, `Small Text` and `Text`. |
| `sectionState`, `fieldValues`, `fieldErrors`, `missingFields`, `disabledButton` |                                                                                                                                                                                                                                                |
| `toggleSection(section)`, `getSelectOptions(field)`, `close()`                  |                                                                                                                                                                                                                                                |
| `save()`                                                                        | Resolves to `{ success, doc, missingFields, fieldErrors, noChanges }`.                                                                                                                                                                         |

Emits `created(doc)`, `edited(doc)` and `close`. Results are reported with the desk's
`frappe.show_alert`.

Also optional, and ignored when the store does not set them:

- `disabled`, `filters` (of a Link) and `onChange(value, store)` in a field, and `columns` in a
  section, which lays its fields out in that many columns instead of 2;
- the field types `Date` (`allow_future_dates` to take dates after today) and `Numeric`, digits kept
  as text;
- `validateField(field)` in the store, called when a text field loses the focus.

Any other field type is rendered through the slot `field-<fieldtype>`, which receives `field`,
`value`, `error`, `mode`, `setValue(value)` and `setError(message | null)`:

```vue
<QuickEntry :store="store">
  <template #field-Identification="{ value, setValue, setError }">
    <Identification :value="value" @change="setValue" @invalid="setError" />
  </template>
</QuickEntry>
```

### useQuickEntry

Builds that store, without Pinia. Each call returns an independent one.

```javascript
import { useQuickEntry } from 'nvg-ui';

const store = useQuickEntry();

store.open(fields, 'myapp.api.new_customer', __('Customer'));
store.edit(fields, 'myapp.api.edit_customer', customer.name, __('Customer'), customer);
```

- `fields` is a flat list in Frappe's format, with `Section Break` (`label`, `collapsible`,
  `columns`) between sections. It understands `reqd`, `hidden`, `default`, `depends_on`,
  `mandatory_depends_on` and `read_only_depends_on`. A condition is a function of the document, a
  fieldname or an `eval:` expression. `filters` can be a function of the document too.
- `validations: [{ condition, rule, message }]` shows the message of the first rule that fails. It
  runs when the field loses the focus and before saving.
- The second argument is a whitelisted method or a function. It receives `{ data }` to create, with
  the filled values, or `{ doc_name, data }` to edit, with only the changed ones, and answers the
  document or its name.

## useDialog

Opens a component in a frappe-ui dialog without mounting any host component. Call it during setup;
outside a component it uses the last app that installed nvg-ui.

```javascript
import { useDialog } from 'nvg-ui';

const dialog = useDialog();
dialog.open(PaymentForm, {
  props: { header: __('Payment'), size: '3xl', dismissableMask: false },
  data: { invoice },
  onClose: ({ data }) => data && reload(),
});
```

Inside the component, `inject('dialogRef')` gives `{ data, options, close }`; `close(result)` closes
the dialog and calls `onClose({ data: result })`.

| `props` key             |                                                                                                |
| ----------------------- | ---------------------------------------------------------------------------------------------- |
| `header`, `description` |                                                                                                |
| `showHeader`            | `false` hides the header and its × button; `header` stays as the title for screen readers.     |
| `size`                  | A frappe-ui size (`'xl'` by default). The classes `nagus-dialog--sm\|md\|lg` map to sizes too. |
| `position`              | `'top'` (default) or `'center'`.                                                               |
| `dismissableMask`       | `false` keeps a click outside from closing it.                                                 |
| `closeOnEscape`         | `false` keeps Escape from closing it.                                                          |
| `class`                 | Classes of the body.                                                                           |

A dialog closes by itself when the desk changes route, so navigating from it (a LinkField's arrow, a
link) never leaves it over the next page.

## useConfirm

```javascript
import { useConfirm } from 'nvg-ui';

const confirm = useConfirm();
confirm.require({
  header: __('Delete row'),
  message: __('Delete this row?'),
  acceptLabel: __('Delete'),
  accept: () => removeRow(),
  reject: () => {},
  onHide: () => {},
});
```

Yes has the focus, so Enter accepts. `accept` runs on Yes, `reject` on No, and `onHide` when it is
closed any other way (Escape, the ×, a click outside, a route change).

## toast

frappe-ui's toast, shown in the stack the plugin mounts:

```javascript
import { toast } from 'nvg-ui';

toast.success(__('Invoice created'), { description: name, duration: 4000 });
toast.error(message);
toast.warning(message);
toast.info(message);
```

## useFormatting

Props for number fields from a store holding the site's formats:

```javascript
const fmt = useFormatting({
  currency: 'ARS',
  currencyPrecision: 2,
  floatPrecision: 3,
  formatNumber: '#.###,##',
});

fmt.currencyProps(); // { precision: 2, prefix: '$ ' }
fmt.floatProps(); // { precision: 3 }
fmt.intProps(); // { precision: 0 }
fmt.percentProps(); // { precision: 3, suffix: '%' }
fmt.formatCurrency(1234.5, true); // '$ 1.234,50'
fmt.truncateCurrency(10.129); // 10.12
```

## Frappe helpers

- `call(method, args)`: `frappe.call` as a promise of `message`; outside the desk, a `fetch` to
  `/api/method`.
- `frappeCall(options)`: `frappe.call` with its full signature.
- `groupFields(fields)`: groups doctype fields into the tabs, sections and columns of a form, by
  their Tab, Section and Column Breaks.

## Re-exported components

So the apps import every UI piece from one place:

- frappe-ui: `Button`, `TextInput`, `Select`, `MultiSelect`, `DatePicker`, `DateRangePicker`, `DateTimePicker`, `Textarea`,
  `Checkbox`, `Combobox`, `Dialog`, `Popover`, `Dropdown`, `Breadcrumbs`, `Badge`, `Divider`,
  `Spinner`, `toast`, `portalTargetKey`; `Tabs`, `TabList`, `TabTrigger`, `TabPanel`; and `List`,
  `ListCell`, `ListHeader`, `ListHeaderCell`, `ListRow`, `ListRows` (from `frappe-ui/list`).
- reka-ui: `DialogTitle` and the stepper parts `StepperRoot`, `StepperItem`, `StepperTrigger`,
  `StepperIndicator`, `StepperTitle`, `StepperSeparator`.

See the frappe-ui documentation for their props.
