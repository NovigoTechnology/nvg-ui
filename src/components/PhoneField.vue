<template>
  <div class="space-y-1.5">
    <InputLabel
      :id="`${inputId}-label`"
      :for-id="inputId"
      :label="__(field.label)"
      :required="!!field.reqd"
    />
    <div class="flex items-center gap-1.5">
      <Combobox
        v-model:query="countrySearch"
        v-model:open="countryPickerOpen"
        class="w-28 shrink-0"
        trigger="button"
        :model-value="selectedCountry?.code || null"
        :options="countryOptions"
        :filterable="false"
        :disabled="disabled"
        :variant="variant"
        size="sm"
        :empty-text="__('No results found')"
        @update:model-value="onCountryChange"
      >
        <template #item-prefix="{ item }">
          <svg class="icon icon-sm" aria-hidden="true">
            <use :href="`#icon-${item.value}`" />
          </svg>
        </template>
      </Combobox>
      <TextInput
        :id="inputId"
        class="min-w-0 flex-1"
        :model-value="phoneNumber"
        :disabled="!selectedCountry || disabled"
        :aria-invalid="!!errorMessage"
        :variant="variant"
        size="sm"
        inputmode="tel"
        @update:model-value="onNumberInput"
        @blur="handleBlur"
      />
    </div>
    <InputError :id="`${inputId}-error`" :lines="errorMessage ? [errorMessage] : []" />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { debounce } from 'lodash-es';
import Combobox from 'frappe-ui/src/components/Combobox/Combobox.vue';
import TextInput from 'frappe-ui/src/components/TextInput/TextInput.vue';
import InputLabel from 'frappe-ui/src/components/InputLabeling/InputLabel.vue';
import InputError from 'frappe-ui/src/components/InputLabeling/InputError.vue';
import { call } from '../libs/frappe-client';

/**
 * Phone field: a country picker for the dialling code next to the number. The value travels as
 * the "<isd>-<number>" string Frappe stores (e.g. "+54-91122334455"), emitted through
 * `update-phone`, and the number is checked for that country once the user stops typing.
 */
const props = defineProps({
  disabled: { type: Boolean, default: false },
  /** Field descriptor: { fieldname, label, reqd, value } with value as "<isd>-<number>". */
  field: { type: Object, required: true },
  /** Turning it on restores the number the field had when it received its value. */
  cancelEdit: { type: Boolean, default: false },
  /** Turning it off clears the invalid mark. */
  editing: { type: Boolean, default: false },
  /** Input variant applied to both the country picker and the number input. */
  variant: { type: String, default: 'outline' },
});

const emit = defineEmits(['update-phone', 'invalid-phone']);

const inputId = `phone-${props.field.fieldname}`;
const countries = ref([]);
const countrySearch = ref('');
const countryPickerOpen = ref(false);
const selectedCountry = ref(null);
const phoneNumber = ref('');
const originalValue = ref(null);
const errorMessage = ref('');

/**
 * Countries matching what was typed in the picker, by name or dialling code. The selected one
 * always stays in the list: the picker's button reads its flag and code from it, and would fall
 * back to the bare country code while a search filters it out.
 */
const countryOptions = computed(() => {
  const query = countrySearch.value.trim().toLowerCase();
  return countries.value
    .filter(
      country =>
        !query ||
        country === selectedCountry.value ||
        country.country.toLowerCase().includes(query) ||
        country.isd.includes(query)
    )
    .map(country => ({ value: country.code, label: country.isd, description: country.country }));
});

/** The country of the system defaults, for a field that arrives empty. */
const defaultCountry = () => {
  const code = window.frappe?.boot?.docs?.find(doc => doc.code)?.code;
  return countries.value.find(country => country.code === code) || null;
};

/**
 * Splits a stored "<isd>-<number>" value into the picker and the number input.
 * @param {string|null} value
 */
const applyValue = value => {
  if (!value) {
    selectedCountry.value = defaultCountry();
    phoneNumber.value = '';
    return;
  }
  const [isd, number] = value.split('-');
  selectedCountry.value = countries.value.find(country => country.isd === isd) || null;
  phoneNumber.value = (number || '').replace(/ /g, '');
};

/** The value to store for the current country and number, or null without a number. */
const storedValue = () =>
  selectedCountry.value && phoneNumber.value
    ? `${selectedCountry.value.isd}-${phoneNumber.value}`
    : null;

const loadCountries = async () => {
  try {
    const data = await call('frappe.geo.country_info.get_country_timezone_info');
    countries.value = Object.entries(data?.country_info || {})
      .map(([name, country]) => ({ country: __(name), code: country.code, isd: country.isd }))
      .filter(country => country.isd && country.isd !== '+0');
  } catch (error) {
    console.error(error);
  }
  applyValue(props.field.value);
};

onMounted(loadCountries);

watch(
  () => props.field.value,
  value => {
    originalValue.value = value;
    if (value !== storedValue()) applyValue(value);
  },
  { immediate: true }
);

/** Every opening lists all countries: the picker would otherwise start filtered by the chosen one. */
watch(countryPickerOpen, open => {
  if (open) countrySearch.value = '';
});

watch(
  () => props.editing,
  editing => {
    if (!editing) errorMessage.value = '';
  }
);

watch(
  () => props.cancelEdit,
  cancel => {
    if (cancel) applyValue(originalValue.value);
  }
);

/**
 * Marks the number invalid when it does not parse for the selected country, and tells the parent
 * either way so it can block saving.
 */
const validatePhoneNumber = () => {
  const value = storedValue();
  const parsed = value && parsePhoneNumberFromString(value, selectedCountry.value.code);
  if (value && !parsed?.isValid()) {
    errorMessage.value = __('Invalid {0}', [__(props.field.label)]);
    emit(
      'invalid-phone',
      true,
      props.field,
      errorMessage.value,
      __("Please verify the data for '{0}', and try again.", [__(props.field.label)])
    );
    return;
  }
  errorMessage.value = '';
  emit('invalid-phone', false, props.field);
};

const debouncedValidation = debounce(validatePhoneNumber, 1000);

onBeforeUnmount(() => debouncedValidation.cancel());

/**
 * Keeps digits only, up to the 15 an international number can have.
 * @param {string} text
 */
const onNumberInput = text => {
  phoneNumber.value = (text || '').replace(/\D/g, '').slice(0, 15);
  emit('update-phone', storedValue(), props.field);
  debouncedValidation();
};

/** @param {string|null} code */
const onCountryChange = code => {
  selectedCountry.value = countries.value.find(country => country.code === code) || null;
  countrySearch.value = '';
  emit('update-phone', storedValue(), props.field);
  if (phoneNumber.value) validatePhoneNumber();
};

const handleBlur = () => {
  debouncedValidation.cancel();
  validatePhoneNumber();
};
</script>
