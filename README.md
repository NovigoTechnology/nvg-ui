# nvg-ui

[![CI](https://github.com/NovigoTechnology/nvg-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/NovigoTechnology/nvg-ui/actions/workflows/ci.yml)
[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-red.svg)](LICENSE)

Reusable Vue components for Novigo applications, built on
[frappe-ui](https://github.com/frappe/frappe-ui). Releases are consumed directly from this public
Git repository with prebuilt production artifacts.

- [Components and services](docs/components.md): API of every export.
- [Migrating from v1 to v2](MIGRATION.md): v1 was built on PrimeVue.

## Installation

Yarn Classic consumers can preserve existing imports from `nvg-ui` and use semantic Git tags,
together with the peer dependencies:

```json
{
  "dependencies": {
    "nvg-ui": "git+https://github.com/NovigoTechnology/nvg-ui.git#v2.0.0-beta.12",
    "frappe-ui": "1.2.0",
    "reka-ui": "^2.9.9",
    "vue": "^3.5.32",
    "vue-router": "^4.5.0"
  }
}
```

The app's bundler has to resolve `frappe-ui/src/…` imports, which frappe-ui's `exports` map does not
publish; see [MIGRATION.md](MIGRATION.md#install).

Then regenerate and commit the lockfile:

```bash
yarn install
```

No PAT, npm registry configuration, `NODE_AUTH_TOKEN`, or GitHub Packages permission is required.
Every release tag contains `dist/` and declarations, so installing the dependency does not run a
build or Husky.

## Usage

```javascript
import NvgUI from 'nvg-ui';

createApp(App).use(NvgUI).mount(element);
```

```javascript
import { DataGrid, LinkField, NumericField, useDialog, toast } from 'nvg-ui';
```

The plugin scopes nvg-ui's styles to the mount element, sets up the portal for dialogs and popovers,
and mounts the toast stack. See [docs/components.md](docs/components.md).

## Development

Requirements: Node.js 24+, Yarn Classic 1.22.x.

```bash
yarn install
yarn hooks:install
yarn test
yarn e2e
yarn lint
yarn build
yarn package:check
```

`yarn hooks:install` explicitly enables Git hooks for contributors. It is intentionally not an
install lifecycle script.

- `yarn dev` serves the demo (`demo/`), where the components run with a mocked `window.frappe`.
- `yarn test` runs the unit tests and the build and exports smoke test (Vitest).
- `yarn e2e` runs the Playwright tests in `e2e/` against the demo's dev server. Each test mounts the
  component it checks on `demo/harness.html`. The first run needs the browser:
  `npx playwright install chromium`.

## Releases

The `Auto Release` workflow runs semantic-release on `main` and performs the release atomically:

1. Install, lint, test through CI, and build the library.
2. Validate the package contents and forbid consumer lifecycle scripts.
3. Set the next semantic version in `package.json`.
4. Create a local release commit containing `package.json` and the generated `dist/`.
5. Push a tag pointing to that commit and create the GitHub release; `main` remains protected.
6. Verify that the tag contains both bundles, declarations, and a matching manifest version.

The workflow uses the repository's ephemeral `GITHUB_TOKEN`; no publishing PAT is stored. See
[GIT_DISTRIBUTION.md](GIT_DISTRIBUTION.md) for the invariants and consumer migration procedure.

## License

Closed-source Code License (CSCL). Copyright (C) NovigoTechnology — All Rights Reserved. See
[LICENSE](LICENSE).
