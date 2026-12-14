<template>
  <DatePicker :format="dateFormat" :max="allowFutureDates ? undefined : today" :variant="variant" />
</template>

<script setup>
import DatePicker from 'frappe-ui/src/components/DatePicker/DatePicker.vue';

/**
 * frappe-ui's DatePicker as the desk shows dates: in the user's date format and, unless allowed,
 * no later than today. Everything else (v-model, label, required, disabled...) passes straight
 * through to the DatePicker. Outside the desk it falls back to DD-MM-YYYY and the browser's date.
 */
defineProps({
  /** By default the picker refuses dates after today; set to allow them. */
  allowFutureDates: { type: Boolean, default: false },
  /** Input variant passed through to the DatePicker. */
  variant: { type: String, default: 'outline' },
});

/** The user's date format (e.g. dd-mm-yyyy) in the uppercase tokens dayjs reads. */
const dateFormat = (window.frappe?.datetime?.get_user_date_fmt?.() || 'dd-mm-yyyy').toUpperCase();

/**
 * Today as YYYY-MM-DD, from frappe when present so it follows the system timezone.
 * @returns {string}
 */
const getToday = () => {
  const fromFrappe = window.frappe?.datetime?.get_today?.();
  if (fromFrappe) return fromFrappe;
  const now = new Date();
  const pad = value => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const today = getToday();
</script>
