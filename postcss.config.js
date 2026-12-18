import tailwindcss from 'tailwindcss';

/**
 * Where the frappe-ui styles apply: the app roots marked `.nvg-ui` and the popovers reka opens in
 * <body>.
 */
const SCOPE = ':where(.nvg-ui, [data-reka-popper-content-wrapper])';

/** The stylesheet Tailwind generates; every other CSS file is left as it is. */
const isFrappeUiCss = root => /[\\/]styles[\\/]frappe-ui\.css$/.test(root.source?.input.file ?? '');

/**
 * Matches a Tailwind state variant: a class with a variant prefix (`.hover\:bg-x`) followed by the
 * pseudo-class it applies on. Hand-written rules have no prefixed class and are left alone.
 */
const STATE_PSEUDO_CLASS =
  /\\:[^\s]*?(?<![\\:]):(hover|focus|focus-visible|focus-within|active|disabled|checked)\b/;

/**
 * Makes the state variants (`hover:`, `focus:`, `active:`, `disabled:`) `!important`. Bootstrap marks
 * its utilities `!important` and several share a name with the base class a variant changes
 * (`.bg-transparent` on ghost buttons), so without it the hover color never shows. Base utilities
 * stay as they are: made `!important` they would override the inline `display: none` jQuery sets.
 */
const importantStateVariants = {
  postcssPlugin: 'important-state-variants',
  OnceExit(root) {
    if (!isFrappeUiCss(root)) return;
    root.walkRules(rule => {
      if (!STATE_PSEUDO_CLASS.test(rule.selector)) return;
      rule.walkDecls(decl => {
        decl.important = true;
      });
    });
  },
};

/** The selector frappe-ui's dark theme hangs from, on the document root. */
const DARK_THEME = /^\[data-theme=["']?dark["']?\]/;

/**
 * Where a selector goes once scoped. The theme tokens (`:root` and the bare dark theme selector)
 * stay on the document root, wrapped in `:where()`: with no specificity, a host that defines the
 * same tokens, as the desk does, keeps its values, and a page without them gets frappe-ui's. A
 * rule that hangs from the dark theme keeps it as an ancestor of SCOPE. The rest goes inside SCOPE.
 * @param {string} selector
 * @returns {string}
 */
const scopeSelector = selector => {
  if (selector === ':root') return ':where(:root)';
  const dark = selector.match(DARK_THEME)?.[0];
  if (!dark) return `${SCOPE} ${selector}`;
  const rest = selector.slice(dark.length).trim();
  return rest ? `${dark} ${SCOPE} ${rest}` : `:where(${dark})`;
};

/**
 * Limits the Tailwind utilities to SCOPE. They are generated as global classes (`.flex`,
 * `.text-sm`), so host markup using the same names would take them too. `:where()` adds no
 * specificity, so inside the scope they win exactly as before. Rules already scoped and keyframes
 * are left alone.
 */
const scopeUtilities = {
  postcssPlugin: 'scope-utilities',
  OnceExit(root) {
    if (!isFrappeUiCss(root)) return;
    root.walkRules(rule => {
      if (rule.parent?.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return;
      if (/\.nvg-ui|data-reka-popper-content-wrapper/.test(rule.selector)) return;
      rule.selectors = rule.selectors.map(scopeSelector);
    });
  },
};

export default {
  plugins: [tailwindcss, importantStateVariants, scopeUtilities],
};
