<template>
  <TextInput
    :id="id"
    :label="label"
    :required="required"
    :error="error"
    :disabled="disabled"
    :model-value="modelValue"
    :variant="variant"
    type="email"
    @update:model-value="onInput"
    @blur="onBlur"
  />
</template>

<script setup>
import { ref } from 'vue';
import TextInput from 'frappe-ui/src/components/TextInput/TextInput.vue';

/**
 * Email field. What the user types is turned into lowercase and checked when leaving the field,
 * with the rule Frappe applies when saving. An email the user has not touched is left as it is.
 */
defineProps({
  id: { type: String, default: undefined },
  label: { type: String, default: undefined },
  required: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  /** Message shown under the field. */
  error: { type: String, default: undefined },
  variant: { type: String, default: 'outline' },
});

/** The email, or an empty string. */
const modelValue = defineModel({ type: String, default: '' });

const emit = defineEmits(['invalid']);

const EMAIL =
  /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;

const edited = ref(false);

/** @param {string} value */
const onInput = value => {
  edited.value = true;
  modelValue.value = value;
};

const onBlur = () => {
  if (!edited.value) return;
  edited.value = false;
  const email = (modelValue.value || '').trim().toLowerCase();
  if (email !== modelValue.value) modelValue.value = email;
  const invalid = !!email && !EMAIL.test(email);
  emit('invalid', invalid ? __('{0} is not a valid Email Address', [email]) : null);
};
</script>
