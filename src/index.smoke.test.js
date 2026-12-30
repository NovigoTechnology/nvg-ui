import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { build } from 'vite';
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

/**
 * Smoke test of the published package (nvg-ui#233): the library builds, exports what the apps
 * import, keeps its peer dependencies out of the bundle, and its types declare every export.
 */

const ROOT = resolve(__dirname, '..');

/** What `import { ... } from 'nvg-ui'` offers, besides the default plugin. */
const EXPORTS = [
  'Badge',
  'Breadcrumbs',
  'Button',
  'Checkbox',
  'Combobox',
  'DataGrid',
  'DateField',
  'DatePicker',
  'DateRangePicker',
  'DateTimePicker',
  'Dialog',
  'DialogTitle',
  'Divider',
  'Dropdown',
  'FlowRowActions',
  'GenericList',
  'LinkField',
  'List',
  'ListCell',
  'ListFilters',
  'ListHeader',
  'ListHeaderCell',
  'ListPaginator',
  'ListRow',
  'ListRows',
  'MultiSelect',
  'NumericField',
  'PhoneField',
  'EmailField',
  'Popover',
  'QuickEntry',
  'Select',
  'Spinner',
  'StepperIndicator',
  'StepperItem',
  'StepperRoot',
  'StepperSeparator',
  'StepperTitle',
  'StepperTrigger',
  'TabList',
  'TabPanel',
  'TabTrigger',
  'Tabs',
  'TextInput',
  'Textarea',
  'call',
  'frappeCall',
  'groupFields',
  'portalTargetKey',
  'toast',
  'useConfirm',
  'useDialog',
  'useFormatting',
  'useQuickEntry',
];

/** Packages the consuming app provides, which the bundle must import instead of including. */
const EXTERNAL = /^(vue|reka-ui|lodash-es|mitt|frappe-ui)(\/|$)/;

let outDir;
let esm;

beforeAll(async () => {
  outDir = mkdtempSync(join(tmpdir(), 'nvg-ui-build-'));
  await build({
    root: ROOT,
    configFile: join(ROOT, 'vite.config.js'),
    logLevel: 'silent',
    build: { outDir, emptyOutDir: true },
  });
  esm = readFileSync(join(outDir, 'nvg-ui.es.js'), 'utf8');
}, 60_000);

afterAll(() => {
  if (outDir) rmSync(outDir, { recursive: true, force: true });
});

/** Names in the bundle's final `export { a, b as c }`. */
const exportedNames = code => {
  const clause = [...code.matchAll(/export\s*\{([^}]*)\}/g)].at(-1)?.[1] ?? '';
  return clause
    .split(',')
    .map(part =>
      part
        .trim()
        .split(/\s+as\s+/)
        .at(-1)
    )
    .filter(Boolean);
};

describe('built package', () => {
  it('builds the ES module and the UMD bundle', () => {
    expect(existsSync(join(outDir, 'nvg-ui.es.js'))).toBe(true);
    expect(existsSync(join(outDir, 'nvg-ui.umd.js'))).toBe(true);
  });

  it('exports what the apps import, and the plugin as default', () => {
    const names = exportedNames(esm);
    expect(names).toContain('default');
    expect(names.filter(name => name !== 'default').sort()).toEqual([...EXPORTS].sort());
  });

  it('imports its peer dependencies instead of bundling them', () => {
    const sources = [...esm.matchAll(/^import\s[^;]*?from\s*["']([^"']+)["']/gm)].map(
      match => match[1]
    );
    expect(sources.length).toBeGreaterThan(0);
    expect(sources.filter(source => !EXTERNAL.test(source))).toEqual([]);
    expect(sources).toContain('vue');
    expect(sources.some(source => source.startsWith('frappe-ui/src/'))).toBe(true);
  });
});

describe('type declarations', () => {
  const types = readFileSync(join(ROOT, 'src/index.d.ts'), 'utf8');
  const declared = new Set([
    ...[...types.matchAll(/export (?:declare )?(?:const|function) (\w+)/g)].map(m => m[1]),
    ...[...types.matchAll(/export \{([^}]*)\} from/g)].flatMap(m =>
      m[1]
        .split(',')
        .map(name => name.trim())
        .filter(Boolean)
    ),
  ]);

  it('declare every export of the package', () => {
    expect(EXPORTS.filter(name => !declared.has(name))).toEqual([]);
  });

  it('declare nothing the package does not export', () => {
    expect([...declared].filter(name => !EXPORTS.includes(name))).toEqual([]);
  });

  it('declare the default plugin', () => {
    expect(types).toMatch(/export default plugin/);
  });
});
