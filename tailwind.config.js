import frappeUIPreset from 'frappe-ui/tailwind';

/**
 * Tailwind config for the styles nvg-ui ships with its frappe-ui components.
 *
 * Only frappe-ui's sources and nvg-ui's own components are scanned, and every utility ends up
 * limited to `.nvg-ui` (see postcss.config.js), so markup of the page hosting the app is never
 * restyled. Preflight is off because the Desk is Bootstrap; `container`, `table` and `collapse`
 * are left out because Bootstrap defines them with a different meaning.
 *
 * @type {import('tailwindcss').Config}
 */
export default {
  presets: [frappeUIPreset],
  content: [
    './node_modules/frappe-ui/src/components/**/*.{vue,ts}',
    './node_modules/frappe-ui/src/molecules/list/**/*.{vue,ts}',
    './src/**/*.vue',
  ],
  corePlugins: {
    preflight: false,
    container: false,
  },
  blocklist: ['table', 'collapse'],
};
