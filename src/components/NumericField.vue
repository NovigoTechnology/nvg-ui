<template>
  <TextInput
    class="numeric-field"
    :model-value="text"
    inputmode="decimal"
    variant="outline"
    @update:model-value="onType"
    @focus="onFocus"
    @blur="commit"
    @keydown.enter="commit"
    @beforeinput="onlyNumbers"
  >
    <template v-if="prefix" #prefix>{{ prefix }}</template>
    <template v-if="suffix" #suffix>{{ suffix }}</template>
  </TextInput>
</template>

<script setup>
import { nextTick, ref, watch } from 'vue';
import TextInput from 'frappe-ui/src/components/TextInput/TextInput.vue';

/**
 * Number input on frappe-ui's TextInput that works like the desk's Float and Currency controls:
 * shown with `format_number`, read with `flt` in the site's number format, and committed on blur.
 * Only digits and the site format's separators can be typed. Everything else (label, required,
 * disabled...) passes straight through to the TextInput. Outside the desk it reads and shows
 * numbers with a dot for decimals.
 */
const props = defineProps({
  modelValue: { type: Number, default: null },
  /** Decimal places to round to and show; the site's default when not set. */
  precision: { type: Number, default: null },
  /** Text shown inside the field before the number, such as a currency symbol. */
  prefix: { type: String, default: '' },
  /** Text shown inside the field after the number, such as "%". */
  suffix: { type: String, default: '' },
  /** Lowest value accepted; a smaller one is raised to it on commit. */
  min: { type: Number, default: null },
  /** Highest value accepted; a larger one is lowered to it on commit. */
  max: { type: Number, default: null },
  /**
   * Decimal places in the PrimeVue spelling, used when `precision` is not set, so callers still
   * passing PrimeVue's InputNumber props keep their precision.
   */
  maxFractionDigits: { type: Number, default: null },
  /** PrimeVue InputNumber props that have no effect here, declared so they are not left on the DOM. */
  minFractionDigits: { type: Number, default: null },
  useGrouping: { type: Boolean, default: true },
  numberFormat: { type: String, default: '' },
});

const emit = defineEmits(['update:modelValue']);

/**
 * The desk's number helpers, or plain fallbacks outside it.
 * @returns {{ format: Function, parse: Function, separators: { decimal: string, group: string } }}
 */
const numberHelpers = () => {
  if (typeof window.format_number === 'function' && typeof window.flt === 'function') {
    const info = window.get_number_format_info?.() || {};
    return {
      format: (value, precision) => window.format_number(value, null, precision),
      parse: (text, precision) => window.flt(text, precision),
      separators: { decimal: info.decimal_str ?? '.', group: info.group_sep ?? ',' },
    };
  }
  return {
    format: (value, precision) => (precision == null ? String(value) : value.toFixed(precision)),
    parse: (text, precision) => {
      const value = Number.parseFloat(String(text).replace(/,/g, '')) || 0;
      return precision == null ? value : Number(value.toFixed(precision));
    },
    separators: { decimal: '.', group: ',' },
  };
};

const { format, parse, separators } = numberHelpers();
const allowed = `0123456789-${separators.decimal}${separators.group}`;

/** Decimal places to use: `precision`, else the PrimeVue-style `maxFractionDigits`. */
const decimals = () => props.precision ?? props.maxFractionDigits;

/** @param {number|null} value */
const display = value => (value == null ? '' : format(value, decimals()));

/**
 * Keeps a value inside `min` and `max`.
 * @param {number} value
 */
const clamp = value => {
  if (props.min != null && value < props.min) return props.min;
  if (props.max != null && value > props.max) return props.max;
  return value;
};

const text = ref('');

/** The input while it has focus, so a value arriving then can select the new text again. */
let focusedInput = null;
let typedSinceFocus = false;

watch(
  () => props.modelValue,
  async value => {
    text.value = display(value);
    if (!focusedInput || typedSinceFocus) return;
    await nextTick();
    focusedInput?.select();
  },
  { immediate: true }
);

/**
 * Selects the number on focus, so typing replaces it. A value that arrives while the field is
 * focused and untouched (e.g. a price filled in after picking an item) is selected again.
 * @param {FocusEvent} event
 */
const onFocus = event => {
  focusedInput = event.target;
  typedSinceFocus = false;
  focusedInput.select();
};

/** @param {string} value */
const onType = value => {
  typedSinceFocus = true;
  text.value = value;
};

/** Reads what was typed, emits it as a number (null when empty) and shows it formatted. */
const commit = () => {
  focusedInput = null;
  const value =
    String(text.value ?? '').trim() === '' ? null : clamp(parse(text.value, decimals()));
  emit('update:modelValue', value);
  text.value = display(value ?? props.modelValue);
};

/**
 * Lets through only digits, the minus sign and the site format's separators.
 * @param {InputEvent} event
 */
const onlyNumbers = event => {
  if ([...(event.data ?? '')].some(char => !allowed.includes(char))) event.preventDefault();
};
</script>

<style>
.numeric-field input {
  text-align: right;
}
</style>
