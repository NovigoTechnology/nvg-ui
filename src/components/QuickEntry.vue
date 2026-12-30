<template>
  <Dialog
    :open="store.visible"
    :title="title"
    :size="size"
    position="top"
    @update:open="onOpenChange"
    @after-leave="emit('close')"
  >
    <div class="flex flex-col gap-3">
      <section
        v-for="section in store.sections"
        :key="section.title"
        class="rounded-lg border border-outline-gray-2 p-3"
      >
        <button
          v-if="section.title"
          type="button"
          class="mb-3 flex w-full items-center justify-between text-left text-sm font-medium text-ink-gray-7"
          :class="{ 'cursor-default': !section.collapsible }"
          :aria-expanded="isOpen(section)"
          @click="store.toggleSection(section)"
        >
          {{ __(section.title) }}
          <svg
            v-if="section.collapsible"
            viewBox="0 0 24 24"
            class="size-4 transition-transform"
            :class="{ 'rotate-180': isOpen(section) }"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        <div
          v-if="isOpen(section)"
          class="grid grid-cols-1 gap-x-4 gap-y-3"
          :class="
            section.columns
              ? 'items-start sm:grid-cols-[repeat(var(--section-columns),minmax(0,1fr))]'
              : 'sm:grid-cols-2'
          "
          :style="section.columns ? { '--section-columns': section.columns } : undefined"
        >
          <template v-for="field in section.fields" :key="field.fieldname">
            <EmailField
              v-if="field.fieldtype === 'Data' && field.options === 'Email'"
              :id="field.fieldname"
              :label="__(field.label)"
              :required="!!field.reqd"
              :error="fieldError(field)"
              :disabled="!!field.disabled"
              :model-value="store.fieldValues[field.fieldname] || ''"
              @update:model-value="value => setValue(field, value)"
              @invalid="message => setFieldError(field, message)"
            />

            <TextInput
              v-else-if="field.fieldtype === 'Data'"
              :id="field.fieldname"
              :label="__(field.label)"
              :required="!!field.reqd"
              :error="fieldError(field)"
              :disabled="!!field.disabled"
              :model-value="store.fieldValues[field.fieldname]"
              variant="outline"
              @update:model-value="value => setValue(field, value)"
              @blur="store.validateField?.(field)"
            />

            <TextInput
              v-else-if="field.fieldtype === 'Numeric'"
              :id="field.fieldname"
              :label="__(field.label)"
              :required="!!field.reqd"
              :error="fieldError(field)"
              :disabled="!!field.disabled"
              :model-value="store.fieldValues[field.fieldname]"
              inputmode="numeric"
              variant="outline"
              @beforeinput="onlyDigits"
              @update:model-value="value => setValue(field, value)"
              @blur="store.validateField?.(field)"
            />

            <DateField
              v-else-if="field.fieldtype === 'Date'"
              :id="field.fieldname"
              :label="__(field.label)"
              :required="!!field.reqd"
              :error="fieldError(field)"
              :disabled="!!field.disabled"
              :allow-future-dates="!!field.allow_future_dates"
              :model-value="store.fieldValues[field.fieldname] || ''"
              @update:model-value="value => setValue(field, value || null)"
            />

            <Select
              v-else-if="field.fieldtype === 'Select'"
              :id="field.fieldname"
              :label="__(field.label)"
              :required="!!field.reqd"
              :error="fieldError(field)"
              :disabled="!!field.disabled"
              :model-value="store.fieldValues[field.fieldname] ?? null"
              :options="store.getSelectOptions(field)"
              variant="outline"
              @update:model-value="value => setValue(field, value)"
            />

            <LinkField
              v-else-if="field.fieldtype === 'Link'"
              :id="field.fieldname"
              :doctype="field.options"
              :label="__(field.label)"
              :required="!!field.reqd"
              :error="fieldError(field)"
              :disabled="!!field.disabled"
              :filters="field.filters"
              :model-value="store.fieldValues[field.fieldname] || null"
              :show-go-to-doc="false"
              @update:model-value="value => setValue(field, value || null)"
            />

            <Checkbox
              v-else-if="field.fieldtype === 'Check'"
              :id="field.fieldname"
              class="self-end"
              :label="__(field.label)"
              :disabled="!!field.disabled"
              :model-value="!!store.fieldValues[field.fieldname]"
              @update:model-value="value => setValue(field, value ? 1 : 0)"
            />

            <PhoneField
              v-else-if="field.fieldtype === 'Phone'"
              :field="{ ...field, value: store.fieldValues[field.fieldname] }"
              :disabled="!!field.disabled"
              @update-phone="value => setValue(field, value)"
              @invalid-phone="
                (invalid, phoneField, message) =>
                  setFieldError(phoneField, invalid ? message : null)
              "
            />

            <Textarea
              v-else-if="field.fieldtype === 'Small Text' || field.fieldtype === 'Text'"
              :id="field.fieldname"
              class="sm:col-span-2"
              :label="__(field.label)"
              :required="!!field.reqd"
              :error="fieldError(field)"
              :disabled="!!field.disabled"
              :model-value="store.fieldValues[field.fieldname]"
              :rows="2"
              variant="outline"
              @update:model-value="value => setValue(field, value)"
            />

            <slot
              v-else
              :name="`field-${field.fieldtype}`"
              :field="field"
              :value="store.fieldValues[field.fieldname]"
              :error="fieldError(field)"
              :mode="store.mode"
              :set-value="value => setValue(field, value)"
              :set-error="message => setFieldError(field, message)"
            />
          </template>
        </div>
      </section>
    </div>

    <template #actions>
      <div class="flex justify-end gap-2">
        <Button :label="__('Cancel')" @click="store.close()" />
        <Button
          variant="solid"
          :label="store.mode === 'edit' ? __('Save') : __('Create')"
          :loading="store.disabledButton"
          @click="onSave"
        />
      </div>
    </template>
  </Dialog>
</template>

<script setup>
import { computed } from 'vue';
import Button from 'frappe-ui/src/components/Button/Button.vue';
import Checkbox from 'frappe-ui/src/components/Checkbox/Checkbox.vue';
import Dialog from 'frappe-ui/src/components/Dialog/Dialog.vue';
import Select from 'frappe-ui/src/components/Select/Select.vue';
import Textarea from 'frappe-ui/src/components/Textarea/Textarea.vue';
import TextInput from 'frappe-ui/src/components/TextInput/TextInput.vue';
import DateField from './DateField.vue';
import EmailField from './EmailField.vue';
import LinkField from './LinkField.vue';
import PhoneField from './PhoneField.vue';

/**
 * Create / edit form for a document in a dialog, built from the fields of a quick-entry store:
 * the store holds the field list, values, sections and validation, and saves through its API.
 * The dialog renders it on frappe-ui and reports the outcome with the desk's alerts. A field type
 * of the host app is rendered through the `field-<fieldtype>` slot.
 */
const props = defineProps({
  /**
   * Quick-entry store: visible, mode, label, sections, sectionState, fieldValues, missingFields,
   * fieldErrors, disabledButton, and the actions toggleSection,
   * getSelectOptions, save and close. `useQuickEntry` builds one.
   */
  store: { type: Object, required: true },
  /** A frappe-ui dialog size. */
  size: { type: String, default: '3xl' },
});

const emit = defineEmits(['close', 'created', 'edited']);

const store = props.store;

const title = computed(() =>
  store.mode === 'edit' ? __('Edit {0}', [store.label]) : __('Create {0}', [store.label])
);

/**
 * Sections start open; only a collapsible one the user folded is closed.
 * @param {{ title: string|null }} section
 */
const isOpen = section => store.sectionState[section.title || ''] !== false;

/**
 * The message shown under a field: its own validation error, or "required" while it is missing.
 * @param {Object} field
 */
const fieldError = field =>
  store.fieldErrors[field.fieldname] ||
  (!field.disabled && store.missingFields.includes(field.label)
    ? __('{0} is required', [__(field.label)])
    : undefined);

/**
 * Stores a field's new value and drops the error it had, as the user is fixing it. The field's
 * `onChange` can then adjust it or the fields that depend on it.
 * @param {Object} field
 * @param {*} value
 */
const setValue = (field, value) => {
  store.fieldValues[field.fieldname] = value;
  delete store.fieldErrors[field.fieldname];
  store.missingFields = store.missingFields.filter(label => label !== field.label);
  field.onChange?.(value, store);
};

/**
 * @param {Object} field
 * @param {string|null} message
 */
const setFieldError = (field, message) => {
  if (message) store.fieldErrors[field.fieldname] = message;
  else delete store.fieldErrors[field.fieldname];
};

/**
 * Lets through only digits, for numbers that are text, such as an affiliate number.
 * @param {InputEvent} event
 */
const onlyDigits = event => {
  if (/\D/.test(event.data ?? '')) event.preventDefault();
};

/** @param {boolean} open */
const onOpenChange = open => {
  if (!open) store.close();
};

/**
 * Shows a desk alert, the toast the host page already has. Outside the desk it logs instead.
 * @param {string} message
 * @param {'green'|'orange'|'red'|'blue'} indicator
 */
const notify = (message, indicator) => {
  if (window.frappe?.show_alert) window.frappe.show_alert({ message, indicator }, 5);
  else console.info(message);
};

const onSave = async () => {
  const result = await store.save();

  if (!result.success) {
    if (result.missingFields?.length) {
      notify(
        __('Please fill: {0}', [result.missingFields.map(label => __(label)).join(', ')]),
        'orange'
      );
    } else if (result.fieldErrors && Object.keys(result.fieldErrors).length) {
      notify(Object.values(result.fieldErrors).join(' · '), 'orange');
    } else {
      notify(
        store.mode === 'edit'
          ? __('Could not save {0}', [store.label])
          : __('Could not create {0}', [store.label]),
        'red'
      );
    }
    return;
  }

  if (result.noChanges) {
    notify(__('No fields were modified'), 'blue');
  } else if (store.mode === 'edit') {
    notify(__('{0} {1} saved', [store.label, result.doc.name]), 'green');
    emit('edited', result.doc);
  } else {
    notify(__('{0} {1} created', [store.label, result.doc.name]), 'green');
    emit('created', result.doc);
  }

  store.close();
};
</script>
