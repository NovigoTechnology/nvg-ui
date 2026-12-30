// vite.config.js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';
import { copyFileSync } from 'fs';
import { resolve } from 'path';

/**
 * Generate globals mapping dynamically for external modules
 * @param {string} id - Module ID
 * @returns {string} - Global variable name
 */
function getGlobalName(id) {
  // Core libraries
  if (id === 'vue') return 'Vue';
  if (id === 'frappe-ui') return 'FrappeUI';
  if (id === 'lodash-es') return '_';
  if (id === 'mitt') return 'mitt';

  // Default: use the module ID
  return id;
}

/**
 * Only for the demo's dev server. The components import frappe-ui's sources (`frappe-ui/src/...`),
 * which its `exports` map does not publish, so Vite cannot resolve them on its own. The build
 * leaves those imports external for the consuming app to resolve, so it must not get this alias:
 * the absolute path would no longer match `external` and frappe-ui would end up in the bundle.
 */
const frappeUiSourceAlias = {
  find: /^frappe-ui\/src\//,
  replacement: `${resolve(__dirname, 'node_modules/frappe-ui/src')}/`,
};

/** Leaves the types next to the bundle in every build, also when only they change in watch mode. */
const copyTypes = () => {
  const types = resolve(__dirname, 'src/index.d.ts');
  return {
    name: 'copy-types',
    apply: 'build',
    buildStart() {
      this.addWatchFile(types);
    },
    writeBundle({ dir }) {
      copyFileSync(types, resolve(dir, 'index.d.ts'));
    },
  };
};

export default defineConfig(({ command }) => {
  const commonConfig = {
    plugins: [vue(), cssInjectedByJsPlugin()],
    resolve: {
      alias: { '@': resolve(__dirname, 'src') },
    },
  };

  if (command === 'serve') {
    return {
      ...commonConfig,
      root: resolve(__dirname, 'demo'),
      resolve: {
        alias: [
          frappeUiSourceAlias,
          ...Object.entries(commonConfig.resolve.alias).map(([find, replacement]) => ({
            find,
            replacement,
          })),
        ],
      },
    };
  } else {
    return {
      ...commonConfig,
      plugins: [...commonConfig.plugins, copyTypes()],
      build: {
        lib: {
          entry: resolve(__dirname, 'src/index.js'),
          name: 'NvgUI',
          fileName: format => `nvg-ui.${format}.js`,
        },
        rollupOptions: {
          // Externalize dependencies to reduce bundle size
          external: ['vue', 'frappe-ui', /^frappe-ui\/.*/, 'reka-ui', 'lodash-es', 'mitt'],
          output: {
            exports: 'named',
            // Dynamic globals generation
            globals: id => getGlobalName(id),
            assetFileNames: assetInfo =>
              assetInfo.name === 'style.css' ? 'style.css' : assetInfo.name,
          },
        },
        cssCodeSplit: false,
      },
    };
  }
});
