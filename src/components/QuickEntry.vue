<template>
  <Dialog
    :open="store.visible"
    :title="title"
    size="3xl"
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

        <div v-if="isOpen(section)" class="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
          <template v-for="field in section.fields" :key="field.fieldname">
            <TextInput
              v-if="field.fieldtype === 'Data'"
              :id="field.fieldname"
              :label="__(field.label)"
              :required="!!field.reqd"
              :error="fieldError(field)"
              :model-value="store.fieldValues[field.fieldname]"
              variant="outline"
              @update:model-value="value => setValue(field, value)"
            />

            <Select
              v-else-if="field.fieldtype === 'Select'"
              :id="field.fieldname"
              :label="__(field.label)"
              :required="!!field.reqd"
              :error="fieldError(field)"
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
              :model-value="store.fieldValues[field.fieldname] || null"
              :show-go-to-doc="false"
              @update:model-value="value => store.updateLinkValue(value, field)"
            />

            <Checkbox
              v-else-if="field.fieldtype === 'Check'"
              :id="field.fieldname"
              class="self-end"
              :label="__(field.label)"
              :model-value="!!store.fieldValues[field.fieldname]"
              @update:model-value="value => setValue(field, value ? 1 : 0)"
            />

            <PhoneField
              v-else-if="field.fieldtype === 'Phone'"
              :field="{ ...field, value: store.fieldValues[field.fieldname] }"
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
              :model-value="store.fieldValues[field.fieldname]"
              :rows="2"
              variant="outline"
              @update:model-value="value => setValue(field, value)"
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
import LinkField from './LinkField.vue';
import PhoneField from './PhoneField.vue';

/**
 * Create / edit form for a document in a dialog, built from the fields of a quick-entry store:
 * the store holds the field list, values, sections and validation, and saves through its API.
 * The dialog renders it on frappe-ui and reports the outcome with the desk's alerts.
 */
const props = defineProps({
  /**
   * Quick-entry store: visible, mode, label, sections, sectionState, fieldValues, missingFields,
   * fieldErrors, disabledButton, and the actions toggleSection, updateLinkValue,
   * getSelectOptions, save and close.
   */
  store: { type: Object, required: true },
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
  (store.missingFields.includes(field.label)
    ? __('{0} is required', [__(field.label)])
    : undefined);

/**
 * Stores a field's new value and drops the error it had, as the user is fixing it.
 * @param {Object} field
 * @param {*} value
 */
const setValue = (field, value) => {
  store.fieldValues[field.fieldname] = value;
  delete store.fieldErrors[field.fieldname];
  store.missingFields = store.missingFields.filter(label => label !== field.label);
};

/**
 * @param {Object} field
 * @param {string|null} message
 */
const setFieldError = (field, message) => {
  if (message) store.fieldErrors[field.fieldname] = message;
  else delete store.fieldErrors[field.fieldname];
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
