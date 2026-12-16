# 2.0.0 (unreleased)

Replaces PrimeVue with frappe-ui. See [MIGRATION.md](MIGRATION.md) for how to update an app and
[docs/components.md](docs/components.md) for the API.

### ⚠ BREAKING CHANGES

* PrimeVue is no longer a dependency, and its components, services and theme are no longer
  exported: `DataTable`, `Column`, `Paginator`, `Menu`, `Checkbox`, `DynamicDialog`, `Tag`,
  `ButtonGroup`, `Stepper`, `StepList`, `StepPanels`, `Step`, `StepPanel`, `ConfirmDialog`, `Toast`,
  `InputText`, `InputNumber`, `FileUpload`, `Image`, `Divider`, `Calendar`, `MultiSelect`,
  `ConfirmationService`, `DialogService`, `ToastService`, `useToast`, `usePrimeVue`, `PrimeVue` and
  `Aura`. `Button`, `Select`, `DatePicker` and `Dialog` are now frappe-ui's.
* `GridTable` is replaced by `DataGrid`; `AutoComplete` and `EntitySelector` by `LinkField`.
* The plugin no longer installs PrimeVue or its services and takes no `locale` option.
* `NumericField` drops `numberFormat` and `DateField` drops `dateFormat`: both read the desk's
  formats.
* `LinkField` takes `doctype` and a string `modelValue` instead of a `field` descriptor.
* `useConfirm` is nvg-ui's own and needs no `<ConfirmDialog />`; `useDialog` needs no
  `<DynamicDialog />`; toasts go through `toast.*` instead of `useToast().add()`.
* `useFormatting().dateProps()` and the store's `dateFormat` are removed.
* frappe-ui, reka-ui and vue-router are peer dependencies, and the app's bundler has to resolve
  `frappe-ui/src/…` imports.

### Features

* `DataGrid`: editable cells per column type, Popover and Textarea columns, barcode field with camera
  button, Add Multiple with quantity, checkboxes, read-only mode and stable row identity.
* `LinkField`: server search with `filters`, `query` or `customCall`, document titles, link
  formatters, go-to-document arrow and add/edit buttons.
* `NumericField`: the site's number format, `precision`, `prefix`, `suffix`, `min` and `max`.
* `DateField`: the user's date format and no dates after today unless `allowFutureDates`.
* `useDialog`, `useConfirm` and `toast` without host components; dialogs close on a desk route
  change.
* Styles scoped to `.nvg-ui` and its portals; frappe-ui's theme tokens with dark mode.
* `variant` prop on the fields (`outline` by default).

### Tests

* Playwright E2E tests of the components on the demo (`yarn e2e`) and a build and exports smoke
  test.

## [1.27.4](https://github.com/NovigoTechnology/nvg-ui/compare/v1.27.3...v1.27.4) (2026-11-03)


### Bug Fixes

* **security:** update vulnerable undici versions ([ec2e5c3](https://github.com/NovigoTechnology/nvg-ui/commit/ec2e5c3efc2c01d366e3113ed86f69f21412074b))
* update .gitignore and .yarnrc to include .yarn-cache for Yarn dependency isolation ([77aeecc](https://github.com/NovigoTechnology/nvg-ui/commit/77aeeccd8f96e83882017ff4b49bedee2009be60))

## [1.27.3](https://github.com/NovigoTechnology/nvg-ui/compare/v1.27.2...v1.27.3) (2026-10-28)


### Bug Fixes

* add required prop to DateField component and update label display ([2e2821b](https://github.com/NovigoTechnology/nvg-ui/commit/2e2821ba9ea18a7b4e2de03b0402e68a17b7fbd5))
* add required prop to DateField component and update label display ([#206](https://github.com/NovigoTechnology/nvg-ui/issues/206)) ([2b574e2](https://github.com/NovigoTechnology/nvg-ui/commit/2b574e26b7964555e15a40fe21116af5503175c4))

## [1.27.2](https://github.com/NovigoTechnology/nvg-ui/compare/v1.27.1...v1.27.2) (2026-10-27)


### Bug Fixes

* add addMultipleQtyField option to GridTableColumn interface ([2e11e47](https://github.com/NovigoTechnology/nvg-ui/commit/2e11e47b7527ef4d10b7a63f0be0e8deed02da7c))
* add support for multiple quantity field in GridTable column defi… ([#205](https://github.com/NovigoTechnology/nvg-ui/issues/205)) ([b888256](https://github.com/NovigoTechnology/nvg-ui/commit/b88825608c05b5fe137ed0d452edb80846c566f6))
* add support for multiple quantity field in GridTable column definition ([7ec558a](https://github.com/NovigoTechnology/nvg-ui/commit/7ec558a2aaa4fc5b90ccaf2d7701997e1a062069))

## [1.27.1](https://github.com/NovigoTechnology/nvg-ui/compare/v1.27.0...v1.27.1) (2026-10-26)


### Bug Fixes

* adjust z-index for table header in GridTable component ([fd7486b](https://github.com/NovigoTechnology/nvg-ui/commit/fd7486b0a47474e12be9b2e3c76b6e8a1e7df73e))
* enhance link formatting by including options in formatter ([b7110b1](https://github.com/NovigoTechnology/nvg-ui/commit/b7110b1c6741497f60df6d2a944a73aca7478d54))
* enhance link formatting by including options in formatter ([#204](https://github.com/NovigoTechnology/nvg-ui/issues/204)) ([4d35491](https://github.com/NovigoTechnology/nvg-ui/commit/4d35491f53ffc5722814938e73d1d21f3e92ff26))

# [1.27.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.26.3...v1.27.0) (2026-09-14)


### Features

* add showGoToDoc prop to AutoComplete and EntitySelector components ([a192cef](https://github.com/NovigoTechnology/nvg-ui/commit/a192cefa5808974140a9cac6efff85db1f6fdf4b))
* add showGoToDoc prop to AutoComplete and EntitySelector components ([#170](https://github.com/NovigoTechnology/nvg-ui/issues/170)) ([71ae485](https://github.com/NovigoTechnology/nvg-ui/commit/71ae485e5feb1a9bed2173119b74ef4c69284e48))

## [1.26.3](https://github.com/NovigoTechnology/nvg-ui/compare/v1.26.2...v1.26.3) (2026-09-08)


### Bug Fixes

* components nvg base ([#163](https://github.com/NovigoTechnology/nvg-ui/issues/163)) ([47dabc0](https://github.com/NovigoTechnology/nvg-ui/commit/47dabc06fddaa6dc559a7389bb9e1a0ab4d21970))
* icon close ([3aa6368](https://github.com/NovigoTechnology/nvg-ui/commit/3aa63684a7e14cc057c31f31f2b4e1b645d1dd89))
* improve documentation and simplify placeholder replacement logic in interpolate function ([658150d](https://github.com/NovigoTechnology/nvg-ui/commit/658150d6d6ea4c7be394c3a36f0b1b338f5ecb4d))
* streamline autoComplete side effects and enhance translation helper ([ea75f62](https://github.com/NovigoTechnology/nvg-ui/commit/ea75f628aacc74be8ab505599cae8f854a598a5f))

## [1.26.2](https://github.com/NovigoTechnology/nvg-ui/compare/v1.26.1...v1.26.2) (2026-09-03)


### Bug Fixes

* add more styles ([ebcd6ed](https://github.com/NovigoTechnology/nvg-ui/commit/ebcd6ed8e4d4c782f03d86d361f88e7e172d3d3c))
* add new style in box shadow ([37a6a18](https://github.com/NovigoTechnology/nvg-ui/commit/37a6a184409431de87663a866c315f3616eddb65))
* add styles in arrow ([530ccf4](https://github.com/NovigoTechnology/nvg-ui/commit/530ccf40b8e7daaac386787a207c3ea11c77a8c1))
* arrow doc ([#161](https://github.com/NovigoTechnology/nvg-ui/issues/161)) ([4da1498](https://github.com/NovigoTechnology/nvg-ui/commit/4da1498a4ffe2e6571bd0437b5c932a7a64ab71c))

## [1.26.1](https://github.com/NovigoTechnology/nvg-ui/compare/v1.26.0...v1.26.1) (2026-08-29)


### Bug Fixes

* allow row deletion in read-only grid when specified ([499307f](https://github.com/NovigoTechnology/nvg-ui/commit/499307fe7300e13c681b9f70be62948e7bc26a00))
* allow row deletion in read-only grid when specified ([#155](https://github.com/NovigoTechnology/nvg-ui/issues/155)) ([70cfa42](https://github.com/NovigoTechnology/nvg-ui/commit/70cfa42525b9b217a12f27d6e3c3756b2b50b1af))
* del unnecesary comments ([4969201](https://github.com/NovigoTechnology/nvg-ui/commit/4969201354e891b9e938bd572cc971f644b170de))

# [1.26.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.25.4...v1.26.0) (2026-08-26)


### Bug Fixes

* add multiple on in demo ([144d4dd](https://github.com/NovigoTechnology/nvg-ui/commit/144d4dd2fc662adc912628add11b232c9c491f9f))
* add styles in add multi ([f6cedfd](https://github.com/NovigoTechnology/nvg-ui/commit/f6cedfd60e45c86ab5ed3a5e207473d948fa80d4))
* final version ([1b9a9b1](https://github.com/NovigoTechnology/nvg-ui/commit/1b9a9b1b489c25763ee0f89417f2ee885857e34c))
* revert changes ([9271924](https://github.com/NovigoTechnology/nvg-ui/commit/92719249267a5b48496741b4385427c6ac4334b2))
* showing ([8723339](https://github.com/NovigoTechnology/nvg-ui/commit/872333917cb1dd25d2044f77c0215b174cd8a627))
* showing results ([0384fb5](https://github.com/NovigoTechnology/nvg-ui/commit/0384fb51c81be4371e01d3a8e301a76c2282d0ce))
* style ([0872cc1](https://github.com/NovigoTechnology/nvg-ui/commit/0872cc1b1a1774e5d14c2c0c412e4b8d95eafbe9))
* test linkfield ([168b061](https://github.com/NovigoTechnology/nvg-ui/commit/168b061e98040f1fa104182da8d8265fc8c78d62))
* test linkfield ([001558d](https://github.com/NovigoTechnology/nvg-ui/commit/001558d8065d25b5634b0ca1c2cb6f7dd2af4b38))
* test linkfield ([cffffdd](https://github.com/NovigoTechnology/nvg-ui/commit/cffffdddc096f59c4fcdab4bcc3fe669b7bda2a3))
* test linkfield watcheffect ([1b3be0b](https://github.com/NovigoTechnology/nvg-ui/commit/1b3be0b3332dca0d39fb6e2526495ee1b3e5fecc))


### Features

* add mock implementation of frappe global for standalone demo ([f749334](https://github.com/NovigoTechnology/nvg-ui/commit/f749334cc79439a2f78820960688f0e2ad45c3af))
* add mock implementation of frappe global for standalone demo ([#153](https://github.com/NovigoTechnology/nvg-ui/issues/153)) ([270892c](https://github.com/NovigoTechnology/nvg-ui/commit/270892cf5743e3f9fbb77c3314abab924221d5a6))

## [1.25.4](https://github.com/NovigoTechnology/nvg-ui/compare/v1.25.3...v1.25.4) (2026-08-17)


### Bug Fixes

* **ci:** set NODE_AUTH_TOKEN at job level to fix yarn cache dir failure ([dfc09f2](https://github.com/NovigoTechnology/nvg-ui/commit/dfc09f205e184279a88400d99d8aaa600b97e979))
* **ci:** set NODE_AUTH_TOKEN at job level to fix yarn cache dir failure ([#146](https://github.com/NovigoTechnology/nvg-ui/issues/146)) ([250b60b](https://github.com/NovigoTechnology/nvg-ui/commit/250b60bf937f9547c0a42ac7233f2e7ac7a92c8b))

## [1.25.3](https://github.com/NovigoTechnology/nvg-ui/compare/v1.25.2...v1.25.3) (2026-08-17)


### Bug Fixes

* align CodeQL action versions to v4.37.7 ([30869fd](https://github.com/NovigoTechnology/nvg-ui/commit/30869fdfff2496b35f424047e1ea1ba2196a40c4))

## [1.25.2](https://github.com/NovigoTechnology/nvg-ui/compare/v1.25.1...v1.25.2) (2026-08-12)


### Bug Fixes

* add styles ([68cc05f](https://github.com/NovigoTechnology/nvg-ui/commit/68cc05f17383ec716946c57b1ca7e3db0840eeff))
* arrow autocomplete ([#140](https://github.com/NovigoTechnology/nvg-ui/issues/140)) ([6104fe7](https://github.com/NovigoTechnology/nvg-ui/commit/6104fe7f070720298c5cb10b54be4ba502752634))
* close dialog on click gotodoc ([73aadb0](https://github.com/NovigoTechnology/nvg-ui/commit/73aadb02dd7bb4715690ff84a7a6d6754f9a6043))
* icon field in linkfield ([607a220](https://github.com/NovigoTechnology/nvg-ui/commit/607a220ea7e3f142128309d65210d10fe88c1c62))
* move styles ([8213ce8](https://github.com/NovigoTechnology/nvg-ui/commit/8213ce86f1963ed77a55c7aaa67a74a9e1f1de31))
* rename class in autocomplete icon ([5dacfb7](https://github.com/NovigoTechnology/nvg-ui/commit/5dacfb795feee22f8408ad19de18ed2b1e816501))
* update class ([5ee906e](https://github.com/NovigoTechnology/nvg-ui/commit/5ee906e0806f0623b396ca16a6aab87d7a230b4e))

## [1.25.1](https://github.com/NovigoTechnology/nvg-ui/compare/v1.25.0...v1.25.1) (2026-08-10)


### Bug Fixes

* add blur test ([32a1305](https://github.com/NovigoTechnology/nvg-ui/commit/32a1305dc05ba49d948447e3324d3ab56cb6f828))
* add focus in popover ([645757d](https://github.com/NovigoTechnology/nvg-ui/commit/645757d7965fd0d053b352b9909a72beca8cd6af))
* add focus in popover ([#139](https://github.com/NovigoTechnology/nvg-ui/issues/139)) ([c802a2e](https://github.com/NovigoTechnology/nvg-ui/commit/c802a2ea26f8071105725bd72374368141619a9d))
* add row on blur button trash ([5764a9a](https://github.com/NovigoTechnology/nvg-ui/commit/5764a9a069b06363dea997e0973ba2810e774161))
* addrow ([545a4ee](https://github.com/NovigoTechnology/nvg-ui/commit/545a4eecb8bdda68073156b68129c52703b98553))
* calc amt ([c7e3ff6](https://github.com/NovigoTechnology/nvg-ui/commit/c7e3ff6bef493496b8beb50e96a127028aff1a9c))
* focus ([b6eca98](https://github.com/NovigoTechnology/nvg-ui/commit/b6eca988fb48aef01d243fb52e471b8115964da5))
* focus ([e7a4171](https://github.com/NovigoTechnology/nvg-ui/commit/e7a41719b94585f23b719c26ed01a273d9f2eac4))
* focus ([8344e30](https://github.com/NovigoTechnology/nvg-ui/commit/8344e3013925192990116c11723835d8b3bb08c3))
* focus correct input on tab ([9445300](https://github.com/NovigoTechnology/nvg-ui/commit/9445300fda69ed3f43dde0d8ab86f8d07e36481d))
* focus on add row ([6b025af](https://github.com/NovigoTechnology/nvg-ui/commit/6b025af07736789beac96f359d8589f8c583267f))
* keydown ([afdabf1](https://github.com/NovigoTechnology/nvg-ui/commit/afdabf1cded58c6a06631bb17dc1919bca4a2cc6))
* popover close ([9914b93](https://github.com/NovigoTechnology/nvg-ui/commit/9914b935358fe6434a1e297923ed9818a1cf3cfd))
* remove unnecesary styles ([c65b85c](https://github.com/NovigoTechnology/nvg-ui/commit/c65b85ced840977f824ee08456ff412a3366caf6))
* shift tab ([c960e66](https://github.com/NovigoTechnology/nvg-ui/commit/c960e667cfe0f1abbf02fe8ceb540f9c338006da))

# [1.25.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.24.1...v1.25.0) (2026-08-06)


### Bug Fixes

* del unnecesary computed ([4fb0500](https://github.com/NovigoTechnology/nvg-ui/commit/4fb05000511bfb33db4804a03f1fb735b7446c45))


### Features

* integrate IconField and InputIcon into AutoComplete component ([9f5f311](https://github.com/NovigoTechnology/nvg-ui/commit/9f5f311c60efa81dea6a1774c07a07c29432ef3a))
* integrate IconField and InputIcon into AutoComplete component ([#132](https://github.com/NovigoTechnology/nvg-ui/issues/132)) ([62f5086](https://github.com/NovigoTechnology/nvg-ui/commit/62f508690fbfea9102e4a40477b7470b0fb37884))

## [1.24.1](https://github.com/NovigoTechnology/nvg-ui/compare/v1.24.0...v1.24.1) (2026-08-05)


### Bug Fixes

* add refresh autocomplete ([398e60e](https://github.com/NovigoTechnology/nvg-ui/commit/398e60ea78008813268fac5130b603daec0129ad))
* del unuse code ([40daee3](https://github.com/NovigoTechnology/nvg-ui/commit/40daee383eca7fa4e32d5d252493abb12be8ea31))
* linktitle ([a81d9ac](https://github.com/NovigoTechnology/nvg-ui/commit/a81d9acbb8f56dfd4925d854949fb2ed8ac54c64))
* resolve link title and refresh on edit quickentry ([#129](https://github.com/NovigoTechnology/nvg-ui/issues/129)) ([8d26d09](https://github.com/NovigoTechnology/nvg-ui/commit/8d26d0944605a4bff1565bc616956e3880f76c83))
* test ([f648249](https://github.com/NovigoTechnology/nvg-ui/commit/f6482494e01befea4776c4f6ae0206cad02f0e94))
* test ([f7aa087](https://github.com/NovigoTechnology/nvg-ui/commit/f7aa087ea400616ed2af368beffdd70add059691))
* test change value ([b2099e4](https://github.com/NovigoTechnology/nvg-ui/commit/b2099e498dc6c4123dfc89c451de967b3d98ed78))
* test final ([abc2bc1](https://github.com/NovigoTechnology/nvg-ui/commit/abc2bc1591efd4018b23266717ee9c108e5c9843))
* test log ([8b9cbb5](https://github.com/NovigoTechnology/nvg-ui/commit/8b9cbb5cc5bc8e23e89d3d006201b738185bfc72))
* test log 2 ([1e7c6fa](https://github.com/NovigoTechnology/nvg-ui/commit/1e7c6faea60d0e60be061f16147e9e368a66c12e))
* test update ([bfc516a](https://github.com/NovigoTechnology/nvg-ui/commit/bfc516a05f36671c380bd32e3a826aa41123a47b))
* test2 ([eabe2e0](https://github.com/NovigoTechnology/nvg-ui/commit/eabe2e02e5023576e8cbd8d0c0d2c908562a465c))

# [1.24.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.23.0...v1.24.0) (2026-08-04)


### Bug Fixes

* add class ([eb1cd48](https://github.com/NovigoTechnology/nvg-ui/commit/eb1cd48a9d804089ba1cc007435abbc14f56a46a))
* add custom class ([c0f92e8](https://github.com/NovigoTechnology/nvg-ui/commit/c0f92e87373e50a4a267b8581a96b3ae1388c66c))
* add function gotodoc ([1e30c62](https://github.com/NovigoTechnology/nvg-ui/commit/1e30c62d96f297247083b81d44fe4168bafad4d3))
* add import inputicon ([5de983e](https://github.com/NovigoTechnology/nvg-ui/commit/5de983ed8aa29f0ce8a1d73d89807a84b64db1d9))
* add info in function ([c9a7443](https://github.com/NovigoTechnology/nvg-ui/commit/c9a744399371f8b0b11dcbf291b5c87bb7f0483b))
* add small ([ee68ae4](https://github.com/NovigoTechnology/nvg-ui/commit/ee68ae4cfc67c2b1950393ee37387595ed2b7981))
* change icon ([3e513e5](https://github.com/NovigoTechnology/nvg-ui/commit/3e513e545afad5cde68a99954509720907ba7127))
* condition ([ff92af3](https://github.com/NovigoTechnology/nvg-ui/commit/ff92af32862c99b22f4b4888ba4b2bf083e5f155))
* condition ([6048b29](https://github.com/NovigoTechnology/nvg-ui/commit/6048b295a5ed70b0d92e37d8dc1f795406f93678))
* condition ([6eaae07](https://github.com/NovigoTechnology/nvg-ui/commit/6eaae07da4d7234b6e2db8566edce7a7bc216307))
* condition ([aea2cd1](https://github.com/NovigoTechnology/nvg-ui/commit/aea2cd15d6b6b93ed01bb94cb7b588cd5e906827))
* move icon component ([57226b7](https://github.com/NovigoTechnology/nvg-ui/commit/57226b7ca5755f8eba90aa945e67ddf39bb2220b))
* move icon component ([ec97e52](https://github.com/NovigoTechnology/nvg-ui/commit/ec97e5231c1d65906356617ea8b93cefc36543c3))
* params in function ([f5510d8](https://github.com/NovigoTechnology/nvg-ui/commit/f5510d84540f5c8eb4114fbf91e65cea2481f908))
* remove small ([b98edc0](https://github.com/NovigoTechnology/nvg-ui/commit/b98edc02de74a301d931ae45e1b3ca04adb1de00))
* send data ([26eae7f](https://github.com/NovigoTechnology/nvg-ui/commit/26eae7fcac04e3462422bf963883b85e3c4e2e4e))


### Features

* gotodoc in autocomplete ([#127](https://github.com/NovigoTechnology/nvg-ui/issues/127)) ([668e087](https://github.com/NovigoTechnology/nvg-ui/commit/668e0876d53fbe68e88cf2e8e5741273bfc138ea))
* integrate IconField and InputIcon into AutoComplete component ([f336d1a](https://github.com/NovigoTechnology/nvg-ui/commit/f336d1af7fc21d52ee92ea8d0a4eb053b85a7bd2))

# [1.23.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.22.0...v1.23.0) (2026-07-15)


### Bug Fixes

* clean up code formatting and remove unused variables in various components ([d001176](https://github.com/NovigoTechnology/nvg-ui/commit/d00117675293ce5d69bea8b2872939eb73468109))
* doc ([9805daf](https://github.com/NovigoTechnology/nvg-ui/commit/9805daf417649f979222734f5b4fe479dad36e5d))
* eslint config prettier ([68483aa](https://github.com/NovigoTechnology/nvg-ui/commit/68483aacf01f416a948498bd257643b4734dfc9e))


### Features

* add @vue/eslint-config-prettier for improved linting and formatting ([882b139](https://github.com/NovigoTechnology/nvg-ui/commit/882b139f5ec1639c47bae98757ffd9c48844225e))
* add composable entity selector ([79f357a](https://github.com/NovigoTechnology/nvg-ui/commit/79f357a5b1abbc9364c333d76e06062257b49504))
* add compose entity selector and fix doc in formatting ([d226f29](https://github.com/NovigoTechnology/nvg-ui/commit/d226f29a5945d7d8c29693eab7a7e32037c8b149))
* composable components ([#106](https://github.com/NovigoTechnology/nvg-ui/issues/106)) ([de3d085](https://github.com/NovigoTechnology/nvg-ui/commit/de3d0856edee6a07b9f74f8ecef244b7c0919ca5))
* composable use grid table ([703665c](https://github.com/NovigoTechnology/nvg-ui/commit/703665c5df22d8bcc9bf0c2a81a5e27087fadbce))

# [1.22.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.21.0...v1.22.0) (2026-07-14)


### Bug Fixes

* export return in composable ([0d6e4cf](https://github.com/NovigoTechnology/nvg-ui/commit/0d6e4cf884669c20f5c0b9b49a58971914789306))
* imports ([aed6d4a](https://github.com/NovigoTechnology/nvg-ui/commit/aed6d4ace34a6f8964dce4d636b31af460f2baa7))
* imports ([7170fe2](https://github.com/NovigoTechnology/nvg-ui/commit/7170fe20f05a7705d60659797a8926d32c1e77ee))
* remove unused code ([1d2888f](https://github.com/NovigoTechnology/nvg-ui/commit/1d2888f05d749f6949c9a8ddbd32ef34c9f2530c))


### Features

* composables ([#105](https://github.com/NovigoTechnology/nvg-ui/issues/105)) ([cb7b301](https://github.com/NovigoTechnology/nvg-ui/commit/cb7b301207576c49aa4a7751df8230df354b4932))
* implement useAutoComplete composable for enhanced autocomplete functionality ([8e50d11](https://github.com/NovigoTechnology/nvg-ui/commit/8e50d11512ab6720d2ff06079ca3d64b5d2d480c))
* run lint ([4a05bbe](https://github.com/NovigoTechnology/nvg-ui/commit/4a05bbea07493798c7b7937e88220964322d2696))

# [1.21.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.20.4...v1.21.0) (2026-07-14)


### Bug Fixes

* another test ([7bec5f5](https://github.com/NovigoTechnology/nvg-ui/commit/7bec5f5851a12d790bb69bfc6d51ec92a39de104))
* enhance currency symbol handling in useFormatting composableCC ([9c61112](https://github.com/NovigoTechnology/nvg-ui/commit/9c6111296774feb9b06aa966e0c2a3f1bf342976))
* final test ([8897a33](https://github.com/NovigoTechnology/nvg-ui/commit/8897a33ce0d35ac6343da8f9246cf49a87a90084))
* implement passthrough for global translation helper in index.js ([a323001](https://github.com/NovigoTechnology/nvg-ui/commit/a323001fac97785f9437a1b34b96f3a50cf2a576))
* issues ([af40171](https://github.com/NovigoTechnology/nvg-ui/commit/af401715a76c6086232034a4c35132bd6737d27a))
* issues ([#104](https://github.com/NovigoTechnology/nvg-ui/issues/104)) ([0b2f5fc](https://github.com/NovigoTechnology/nvg-ui/commit/0b2f5fc04494a596e8d862fc6e66698b5210ba81))
* remove dropdown ([3a0f9f2](https://github.com/NovigoTechnology/nvg-ui/commit/3a0f9f2be73d2ce321e02a726f840f328a21cc8f))
* rename phone vue ([d747b88](https://github.com/NovigoTechnology/nvg-ui/commit/d747b88c9f606fd228cbba3250c1fdbf5eed89a9))
* test ([fbba2b1](https://github.com/NovigoTechnology/nvg-ui/commit/fbba2b17d06142807fe5508b90932fd9e52801f5))
* test ([253d749](https://github.com/NovigoTechnology/nvg-ui/commit/253d749490b2c549596ba9036ae290fe06308dd6))
* test ([cd6f43c](https://github.com/NovigoTechnology/nvg-ui/commit/cd6f43c5b0d00d5e8d739c10f31b8fd74a73de92))
* types ([3be10f1](https://github.com/NovigoTechnology/nvg-ui/commit/3be10f1416ef9aba91958e8e15035c873e051118))
* update scroll height handling in GridTable and add field descriptor in PhoneField ([be6de52](https://github.com/NovigoTechnology/nvg-ui/commit/be6de5223c4020851e3a8362a8b38dce4a96e3ba))


### Features

* refactor code structure for improved readability and maintainability ([5c2852a](https://github.com/NovigoTechnology/nvg-ui/commit/5c2852a93914853abb58bcfb2f116f854b7e03ac))

## [1.20.4](https://github.com/NovigoTechnology/nvg-ui/compare/v1.20.3...v1.20.4) (2026-07-10)


### Bug Fixes

* **ci:** pin all GitHub Actions to immutable commit SHAs ([#86](https://github.com/NovigoTechnology/nvg-ui/issues/86)) ([4c83523](https://github.com/NovigoTechnology/nvg-ui/commit/4c8352320b4e1b29362a9a500bcba30c16cd7036)), closes [/#diff-b803fcb7f17ed9235f1e5cb1fcd2f5d3b2838429d4368ae4c57ce4436577f03fL21-R26](https://github.com///issues/diff-b803fcb7f17ed9235f1e5cb1fcd2f5d3b2838429d4368ae4c57ce4436577f03fL21-R26) [/#diff-b803fcb7f17ed9235f1e5cb1fcd2f5d3b2838429d4368ae4c57ce4436577f03fL42-R45](https://github.com///issues/diff-b803fcb7f17ed9235f1e5cb1fcd2f5d3b2838429d4368ae4c57ce4436577f03fL42-R45) [/#diff-b803fcb7f17ed9235f1e5cb1fcd2f5d3b2838429d4368ae4c57ce4436577f03fL65-R68](https://github.com///issues/diff-b803fcb7f17ed9235f1e5cb1fcd2f5d3b2838429d4368ae4c57ce4436577f03fL65-R68) [/#diff-b803fcb7f17ed9235f1e5cb1fcd2f5d3b2838429d4368ae4c57ce4436577f03fL89-R89](https://github.com///issues/diff-b803fcb7f17ed9235f1e5cb1fcd2f5d3b2838429d4368ae4c57ce4436577f03fL89-R89) [/#diff-5a93af5afcdcd2bdc566f58652f8af7fec28b2d02acb9bec8ee97e9334362731L21-R27](https://github.com///issues/diff-5a93af5afcdcd2bdc566f58652f8af7fec28b2d02acb9bec8ee97e9334362731L21-R27) [/#diff-12783128521e452af0cfac94b99b8d250413c516ec71fe6d97dbea666ff7ba27L30-R43](https://github.com///issues/diff-12783128521e452af0cfac94b99b8d250413c516ec71fe6d97dbea666ff7ba27L30-R43) [/#diff-2fe48d1021006468ac63263583b5db615dd5e63a39ebff862cc4e2f06b59caa1L19-R19](https://github.com///issues/diff-2fe48d1021006468ac63263583b5db615dd5e63a39ebff862cc4e2f06b59caa1L19-R19) [/#diff-bb072deef4bd4bc808322309150d4efab8d5ff6ccdc261e2c444cdd7dd4ff35dL17-R20](https://github.com///issues/diff-bb072deef4bd4bc808322309150d4efab8d5ff6ccdc261e2c444cdd7dd4ff35dL17-R20) [/#diff-bb072deef4bd4bc808322309150d4efab8d5ff6ccdc261e2c444cdd7dd4ff35dL34-R34](https://github.com///issues/diff-bb072deef4bd4bc808322309150d4efab8d5ff6ccdc261e2c444cdd7dd4ff35dL34-R34) [/#diff-87db21a973eed4fef5f32b267aa60fcee5cbdf03c67fafdc2a9b553bb0b15f34L18-R21](https://github.com///issues/diff-87db21a973eed4fef5f32b267aa60fcee5cbdf03c67fafdc2a9b553bb0b15f34L18-R21) [/#diff-87db21a973eed4fef5f32b267aa60fcee5cbdf03c67fafdc2a9b553bb0b15f34L43-R43](https://github.com///issues/diff-87db21a973eed4fef5f32b267aa60fcee5cbdf03c67fafdc2a9b553bb0b15f34L43-R43)
* **ci:** pin all GitHub Actions to immutable commit SHAs (alerts 31 & 32) ([b48121b](https://github.com/NovigoTechnology/nvg-ui/commit/b48121b9c251223f0932e7128db0c677a4ff37e1))

## [1.20.3](https://github.com/NovigoTechnology/nvg-ui/compare/v1.20.2...v1.20.3) (2026-07-10)


### Bug Fixes

* add error handling for github-script PR comment creation ([9ddb7cd](https://github.com/NovigoTechnology/nvg-ui/commit/9ddb7cd45ac950deb6a019c85213f74c38ec7178))
* code scanning alert no. 33 ([#84](https://github.com/NovigoTechnology/nvg-ui/issues/84)) ([ca88625](https://github.com/NovigoTechnology/nvg-ui/commit/ca8862526aa57beef5c9db833f8f60f3ed573066))
* disable body-max-line-length rule in commitlint to allow long Co-authored-by trailers ([6ba25ee](https://github.com/NovigoTechnology/nvg-ui/commit/6ba25ee6785797aef0916f8aeda9b93416d60b72))
* format try-catch block in pr-title.yml for readability ([63dd9ad](https://github.com/NovigoTechnology/nvg-ui/commit/63dd9ad41be472266bc111539dabe5771a613fd7))
* Potential fix for code scanning alert no. 33: Code injection ([93f1ae2](https://github.com/NovigoTechnology/nvg-ui/commit/93f1ae28ed6ae8c6bcdf77a232f930f82f8bf75d))
* Potential fix for code scanning alert no. 34: Code injection ([1d63cfa](https://github.com/NovigoTechnology/nvg-ui/commit/1d63cfa57b7a6aafb5678e5c133936dbb9a571c0))
* Potential fix for pull request finding ([126fd87](https://github.com/NovigoTechnology/nvg-ui/commit/126fd871e137fa67d474ab7dda8bff642b29caed))
* Potential fix for pull request finding ([69dfeca](https://github.com/NovigoTechnology/nvg-ui/commit/69dfeca1ca913ba2cf245621d22eb469d3da45e6))
* Potential fix for pull request finding 'CodeQL / Syntax error' ([63e4cc0](https://github.com/NovigoTechnology/nvg-ui/commit/63e4cc0ae46e944a9be42f6e5cb69801a4efd329))
* Replace GitHub Actions expression with JS API in github-script to prevent code injection ([98218a3](https://github.com/NovigoTechnology/nvg-ui/commit/98218a3a3b3749a3206ba5f1f4f7842a80f0e959))
* resolve CI Validate Commits failure caused by long Co-authored-by trailers ([#83](https://github.com/NovigoTechnology/nvg-ui/issues/83)) ([1f7800b](https://github.com/NovigoTechnology/nvg-ui/commit/1f7800b8ca7e5f1c27c10db2dc81211173a6fb5c))
* resolve merge conflict - use PR_TITLE env var in github-script step ([84b5129](https://github.com/NovigoTechnology/nvg-ui/commit/84b5129481946d186c7cbeb9b11dd64d36ee5f5c))

## [1.20.2](https://github.com/NovigoTechnology/nvg-ui/compare/v1.20.1...v1.20.2) (2026-07-10)


### Bug Fixes

* **codeql:** enable javascript-typescript scanning and manual trigger ([46a8bbd](https://github.com/NovigoTechnology/nvg-ui/commit/46a8bbd553d2c302f5f4716ace07038ffd4928a5))

## [1.20.1](https://github.com/NovigoTechnology/nvg-ui/compare/v1.20.0...v1.20.1) (2026-07-10)


### Bug Fixes

* refresh codeql workflow coverage for actions ([84310f8](https://github.com/NovigoTechnology/nvg-ui/commit/84310f814fd01fb0b2026b8767c4896c1e2173d3))

# [1.20.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.19.0...v1.20.0) (2026-07-08)


### Features

* add customCall prop for direct method calls in AutoComplete and EntitySelector components ([e0496d9](https://github.com/NovigoTechnology/nvg-ui/commit/e0496d99e8e3946c20ba7b0f2c52fe05244109c7))
* add customCall prop for direct method calls in AutoComplete and… ([#81](https://github.com/NovigoTechnology/nvg-ui/issues/81)) ([c623484](https://github.com/NovigoTechnology/nvg-ui/commit/c62348488ed0a0375b1dd1d7d807efab0e6a2ec5))

# [1.19.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.18.1...v1.19.0) (2026-07-08)


### Features

* add useFormatting composable for number/currency/date formatting ([1accb98](https://github.com/NovigoTechnology/nvg-ui/commit/1accb98b6b085f9fbe1859eb8d97609986fd167c))
* add useFormatting composable for number/currency/date formatting ([#80](https://github.com/NovigoTechnology/nvg-ui/issues/80)) ([aa63054](https://github.com/NovigoTechnology/nvg-ui/commit/aa63054aca01b4d14f9834c7d04e44768ffe65d3))

## [1.18.1](https://github.com/NovigoTechnology/nvg-ui/compare/v1.18.0...v1.18.1) (2026-07-06)


### Bug Fixes

* check ([b33b9e1](https://github.com/NovigoTechnology/nvg-ui/commit/b33b9e1f9241b50d942957f9e9755032d882fd0c))
* condition check ([f2e18dc](https://github.com/NovigoTechnology/nvg-ui/commit/f2e18dc84769205d116f38f235153eabf2ab1fd5))
* vite 8 ([3a02051](https://github.com/NovigoTechnology/nvg-ui/commit/3a0205174009c28d1df8879cb0ab75aa516549e0))
* vite 8 ([#79](https://github.com/NovigoTechnology/nvg-ui/issues/79)) ([af2974d](https://github.com/NovigoTechnology/nvg-ui/commit/af2974da3297cea2d0fb96ab2c202e52a40d1a85))

# [1.18.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.17.3...v1.18.0) (2026-07-04)


### Bug Fixes

* add index ([2e5a237](https://github.com/NovigoTechnology/nvg-ui/commit/2e5a237cc8f5d20eb987439bd06b6d4f39575792))
* add index ([d79f5f5](https://github.com/NovigoTechnology/nvg-ui/commit/d79f5f5f6ed9099874757c771db813f4e664ac8d))
* check ([0c6e5f9](https://github.com/NovigoTechnology/nvg-ui/commit/0c6e5f951ab9b8f5ca6fe36cf80d8ebc88122723))
* check ([80930fd](https://github.com/NovigoTechnology/nvg-ui/commit/80930fd58af3448dce12fb9654a8a6286a44fe7f))
* checked ([1bab9fe](https://github.com/NovigoTechnology/nvg-ui/commit/1bab9fe53ef1846593e259738c9cd1e416af865a))
* emit row ([8c3bd4f](https://github.com/NovigoTechnology/nvg-ui/commit/8c3bd4fbddaec4e657b307bd3d1fc8fab86f6630))
* loading ([b39de01](https://github.com/NovigoTechnology/nvg-ui/commit/b39de01c514e78b244ff4f3e16ee7a2a1ba695aa))
* row checked ([bf16986](https://github.com/NovigoTechnology/nvg-ui/commit/bf169861b5e82ca9dbba92165aabd99dafeb4124))


### Features

* check ([#76](https://github.com/NovigoTechnology/nvg-ui/issues/76)) ([ba1b4cc](https://github.com/NovigoTechnology/nvg-ui/commit/ba1b4ccba4c7cdedb5f4ffb41a49c01a7aa21223))

## [1.17.3](https://github.com/NovigoTechnology/nvg-ui/compare/v1.17.2...v1.17.3) (2026-06-25)


### Bug Fixes

* add condition && ([942b072](https://github.com/NovigoTechnology/nvg-ui/commit/942b0721dd4b06f9c036256adda52e26a40c7968))
* add debounce ([dd2af12](https://github.com/NovigoTechnology/nvg-ui/commit/dd2af126108da21c6307c3051382b63aa427a314))
* add log ([c5345bf](https://github.com/NovigoTechnology/nvg-ui/commit/c5345bf61a4a9eba410165f21cf93b8451a45e96))
* add show del row ([bca7f4a](https://github.com/NovigoTechnology/nvg-ui/commit/bca7f4a5bf4556dbe0ef4e4118c3280ece1800eb))
* debounce 500 ([3774d9d](https://github.com/NovigoTechnology/nvg-ui/commit/3774d9d374c49c09a2b7eaea92d94589b63963c8))
* del data ([e71c551](https://github.com/NovigoTechnology/nvg-ui/commit/e71c551471dae0046dd4dd1b5f1efca61b6b8a1b))
* restore emit ([bc0b518](https://github.com/NovigoTechnology/nvg-ui/commit/bc0b518c136cb1227459469244ca386976cb734c))
* show add item ([361a583](https://github.com/NovigoTechnology/nvg-ui/commit/361a583d4a6209ead9ddea734cbbb4857c8c9923))
* show buttons ([#71](https://github.com/NovigoTechnology/nvg-ui/issues/71)) ([6cf92d3](https://github.com/NovigoTechnology/nvg-ui/commit/6cf92d31ef07d65fb57fafa1da08b656090e521f))
* showadditem true ([b1bff8a](https://github.com/NovigoTechnology/nvg-ui/commit/b1bff8a5399ebef14249dd8913c318371a327b8f))
* test ([6f3840d](https://github.com/NovigoTechnology/nvg-ui/commit/6f3840d74254722e68ebed55449154af07c56e34))

## [1.17.2](https://github.com/NovigoTechnology/nvg-ui/compare/v1.17.1...v1.17.2) (2026-06-11)


### Bug Fixes

* update clear-row behavior to conditionally clear items or update field value ([c73c331](https://github.com/NovigoTechnology/nvg-ui/commit/c73c3315219930f7c9053388373a2fd396490a96))
* update clear-row behavior to conditionally clear items or update… ([#64](https://github.com/NovigoTechnology/nvg-ui/issues/64)) ([04de88c](https://github.com/NovigoTechnology/nvg-ui/commit/04de88c334d62bd58426a16a41b197a07ef9337f))

## [1.17.1](https://github.com/NovigoTechnology/nvg-ui/compare/v1.17.0...v1.17.1) (2026-06-04)


### Bug Fixes

* grid ([2a9f21b](https://github.com/NovigoTechnology/nvg-ui/commit/2a9f21b0dd947eecac421e0a1a1bc59cb569b742))
* margin un buttons section ([7d6b437](https://github.com/NovigoTechnology/nvg-ui/commit/7d6b437d84a0818b393305ec248bbdc83cce6e27))
* refetch autocomplete ([#61](https://github.com/NovigoTechnology/nvg-ui/issues/61)) ([cd1c99b](https://github.com/NovigoTechnology/nvg-ui/commit/cd1c99bae8449813acff49c4159641ed03f48b12))
* style scan barcode ([92a0d0a](https://github.com/NovigoTechnology/nvg-ui/commit/92a0d0accd0c6ade71a2ec55e7c304eaa3082dbd))
* test ([d6d30a9](https://github.com/NovigoTechnology/nvg-ui/commit/d6d30a997104588e42a90bd9725c973ffd9e70cd))

# [1.17.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.16.1...v1.17.0) (2026-05-29)


### Features

* add scan barcode in gridtable ([94e7913](https://github.com/NovigoTechnology/nvg-ui/commit/94e791306fa15d9e381128b6fef2a8b3c8f34dde))
* add scan barcode in gridtable ([#58](https://github.com/NovigoTechnology/nvg-ui/issues/58)) ([6d74795](https://github.com/NovigoTechnology/nvg-ui/commit/6d747956631d00bdf1e816148150126c149f59ae))

## [1.16.1](https://github.com/NovigoTechnology/nvg-ui/compare/v1.16.0...v1.16.1) (2026-05-28)


### Bug Fixes

* add datepicker ([c35566a](https://github.com/NovigoTechnology/nvg-ui/commit/c35566a644bfd401cbf0e79b83e1a285b39f8671))
* add disabled in entity selector ([eac2ce3](https://github.com/NovigoTechnology/nvg-ui/commit/eac2ce384702c396830f50f34e2529b041e0b035))
* add disabled props ([41333d0](https://github.com/NovigoTechnology/nvg-ui/commit/41333d04a0eda070e2ee8b7f7b7cfa6a5c342d41))
* add disabled style ([2026c8a](https://github.com/NovigoTechnology/nvg-ui/commit/2026c8a995621d232644e1d5045d6654e990785f))
* border ([33ee245](https://github.com/NovigoTechnology/nvg-ui/commit/33ee24580dc7a71f25822696031433c5b5024c4d))
* hardcode ([f18d820](https://github.com/NovigoTechnology/nvg-ui/commit/f18d820e63ccbd3e74b42c5ca523e0e630db6c8e))
* remove duplicated code ([#57](https://github.com/NovigoTechnology/nvg-ui/issues/57)) ([8c1e7f4](https://github.com/NovigoTechnology/nvg-ui/commit/8c1e7f4b9bed2576152650af4346f7784f20680b))
* style ([963124b](https://github.com/NovigoTechnology/nvg-ui/commit/963124be11a22a8b348383c0edfd2047befa77fd))

# [1.16.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.15.1...v1.16.0) (2026-05-23)


### Features

* hover row ([fbcbf9a](https://github.com/NovigoTechnology/nvg-ui/commit/fbcbf9aa463777e5c2932b18fa4e146b1a24f93a))
* hover row ([#55](https://github.com/NovigoTechnology/nvg-ui/issues/55)) ([bf84ef7](https://github.com/NovigoTechnology/nvg-ui/commit/bf84ef728bc81febb7f3621fbf6f1951cc6a8b08))

## [1.15.1](https://github.com/NovigoTechnology/nvg-ui/compare/v1.15.0...v1.15.1) (2026-05-20)


### Bug Fixes

* add emit row click ([67a7bc8](https://github.com/NovigoTechnology/nvg-ui/commit/67a7bc8925c45fa7d7f16c6df9eb3d9bb646379a))
* autocomplete aun padding inputs disabled ([#54](https://github.com/NovigoTechnology/nvg-ui/issues/54)) ([0451a3a](https://github.com/NovigoTechnology/nvg-ui/commit/0451a3ab29d2d850c491e3d01580b316c01b56f3))
* linkfield ([0e265d4](https://github.com/NovigoTechnology/nvg-ui/commit/0e265d4fc5302853e0df1200064dfde131c26580))
* padding ([a06d652](https://github.com/NovigoTechnology/nvg-ui/commit/a06d652cebd9dc56e11de765357c7483a641b90a))
* padding on disabled input ([cf19f95](https://github.com/NovigoTechnology/nvg-ui/commit/cf19f952cd0b21820f73d80ae5b70374dee54ba6))
* pointer events ([59573cf](https://github.com/NovigoTechnology/nvg-ui/commit/59573cf2b9523cb94d99d84ae44014f4140859b2))
* search link ([2e5dfad](https://github.com/NovigoTechnology/nvg-ui/commit/2e5dfadb1cb163a74dea4925b33eb7832a42b673))
* split code ([9ead72b](https://github.com/NovigoTechnology/nvg-ui/commit/9ead72b01d5e15dc62150b7ae725b41fdd4c6e58))
* split code ([a196a66](https://github.com/NovigoTechnology/nvg-ui/commit/a196a66731a72d5b7d1b75b2a9b2abe3a811ba87))
* test ([934c112](https://github.com/NovigoTechnology/nvg-ui/commit/934c1129d1850b38d7d4da92a268807294facb91))

# [1.15.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.14.1...v1.15.0) (2026-05-14)


### Bug Fixes

* add border in column ([64fbbb6](https://github.com/NovigoTechnology/nvg-ui/commit/64fbbb679de8d96a17c70471b0e937ad0fff571a))
* add dark mode ([eaa39d3](https://github.com/NovigoTechnology/nvg-ui/commit/eaa39d3f093555643a612cea65029a172562f77f))
* bg header table ([1ba9083](https://github.com/NovigoTechnology/nvg-ui/commit/1ba90834660c7c62dab3fc7fe315fa0475aa7904))
* border color ([011ff0e](https://github.com/NovigoTechnology/nvg-ui/commit/011ff0e373ddf378d9cadc1b1bfc87b0dd92553b))
* border inputs ([bda6762](https://github.com/NovigoTechnology/nvg-ui/commit/bda67627604ec485463f02132b85007e8b2e77e4))
* border inputs ([1bb4ebd](https://github.com/NovigoTechnology/nvg-ui/commit/1bb4ebdf9b1ff4ef2159eb0441b2f0ec3aa04d60))
* camera ([dd4f8e8](https://github.com/NovigoTechnology/nvg-ui/commit/dd4f8e867cbf237094aecd90e3306747e58c9d75))
* dark mode ([9839ca7](https://github.com/NovigoTechnology/nvg-ui/commit/9839ca7061affd0291f0dfee3b9ecfa3d4041683))
* error ([ecdefda](https://github.com/NovigoTechnology/nvg-ui/commit/ecdefdae99e15195f36c5742f3630bf327ac3183))
* hardcode ([3ad8e6e](https://github.com/NovigoTechnology/nvg-ui/commit/3ad8e6e848aee092c67ac21b715dc2f7ffdb603a))
* mask ([8e31e74](https://github.com/NovigoTechnology/nvg-ui/commit/8e31e748086aded2f4ff02f44329af252c098fa8))
* remove scan barcode ([fbd4b7b](https://github.com/NovigoTechnology/nvg-ui/commit/fbd4b7bced28a348765703033922d07cdd404114))
* scanner ([c1117a7](https://github.com/NovigoTechnology/nvg-ui/commit/c1117a7853c307f5acae1b8520698258bd8be19b))
* styles ([96e4b91](https://github.com/NovigoTechnology/nvg-ui/commit/96e4b91f6403562ee3ffcc7228175b01eb2d621a))
* updates ([68a1ca9](https://github.com/NovigoTechnology/nvg-ui/commit/68a1ca9e237a6d0407beb24fca91280ce0870b87))
* updates ([f56c23c](https://github.com/NovigoTechnology/nvg-ui/commit/f56c23cf57ce9030d252ae931286c3b2aa91c619))


### Features

* scanbarcode ([#51](https://github.com/NovigoTechnology/nvg-ui/issues/51)) ([2295316](https://github.com/NovigoTechnology/nvg-ui/commit/229531640653eb9b913a733ab6a8186a5f26c887))

## [1.14.1](https://github.com/NovigoTechnology/nvg-ui/compare/v1.14.0...v1.14.1) (2026-05-12)


### Bug Fixes

* enhance truncate function to support locale-specific decimal separators ([9b0802d](https://github.com/NovigoTechnology/nvg-ui/commit/9b0802dbb11bd6334c80150ced613bda9a281fc5))
* font input popover ([3de844a](https://github.com/NovigoTechnology/nvg-ui/commit/3de844a23657a5d4be55b4c5837ab6017c892574))
* font input popover ([a3a67dd](https://github.com/NovigoTechnology/nvg-ui/commit/a3a67dd7830dd7e42f981632c94653ec820bc883))
* font popover ([cc8361c](https://github.com/NovigoTechnology/nvg-ui/commit/cc8361cf8d9055187fca50931cfc7f08957cf06a))
* font preview ([f61e6dc](https://github.com/NovigoTechnology/nvg-ui/commit/f61e6dca2d40c20e6483a38453f2984366180e4c))
* truncate ([bb097d8](https://github.com/NovigoTechnology/nvg-ui/commit/bb097d8d21516273221ca8fc0993470ad614fb1f))
* truncate and popover ([#50](https://github.com/NovigoTechnology/nvg-ui/issues/50)) ([4fad15d](https://github.com/NovigoTechnology/nvg-ui/commit/4fad15d33e07de27f055c626a663a663b37bf7fb))

# [1.14.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.13.2...v1.14.0) (2026-05-11)


### Bug Fixes

* add doc ([1ee74b1](https://github.com/NovigoTechnology/nvg-ui/commit/1ee74b146c824c5fe7c9bb46892dfc314347bac2))
* compound ([8dea19e](https://github.com/NovigoTechnology/nvg-ui/commit/8dea19e10e6bf06c5f4d501d67cc6ae8275ee526))
* compound ([dd374b7](https://github.com/NovigoTechnology/nvg-ui/commit/dd374b71a9e3c981003b48cc75eb30c99668728e))
* font ([bf49b58](https://github.com/NovigoTechnology/nvg-ui/commit/bf49b580298fc15908186e90ee7341c5ce5ac918))
* popover ([3d5dd16](https://github.com/NovigoTechnology/nvg-ui/commit/3d5dd16dae3241b718a715b0a8ede63058d67eff))
* popover ([939748d](https://github.com/NovigoTechnology/nvg-ui/commit/939748d04cc4b4c87f0a63c4a5e8fa159627fd38))
* row change ([a702395](https://github.com/NovigoTechnology/nvg-ui/commit/a7023955b1c78c2377fde564cd1646b60386d204))
* send event ([d2041da](https://github.com/NovigoTechnology/nvg-ui/commit/d2041da13bc621f49555e6ee5228811242d5dd00))
* test ([30d188b](https://github.com/NovigoTechnology/nvg-ui/commit/30d188b70261acb4138e409035068dd4b26e4963))
* truncate ([a0cb6c4](https://github.com/NovigoTechnology/nvg-ui/commit/a0cb6c459b7dac3860ce0a3e5e80caf399a8e8b1))


### Features

* popover ([4851232](https://github.com/NovigoTechnology/nvg-ui/commit/4851232756e4f8608cb5d96ebe1da65bb8a939ed))
* popover and add doc ([#47](https://github.com/NovigoTechnology/nvg-ui/issues/47)) ([6deb844](https://github.com/NovigoTechnology/nvg-ui/commit/6deb844ff64b2730a65bb04b7db99fe0f47bec99))

## [1.13.2](https://github.com/NovigoTechnology/nvg-ui/compare/v1.13.1...v1.13.2) (2026-05-09)


### Bug Fixes

* pin postcss ≥8.5.10 to resolve GHSA-qx2v-qp2m-jg93 XSS vulnerability ([#46](https://github.com/NovigoTechnology/nvg-ui/issues/46)) ([1f4d7c7](https://github.com/NovigoTechnology/nvg-ui/commit/1f4d7c734d7560fb129cbd3cb38f0dbc9e9861a4))
* update postcss to >=8.5.10 to resolve GHSA-qx2v-qp2m-jg93 XSS vulnerability ([b918850](https://github.com/NovigoTechnology/nvg-ui/commit/b9188500d05787675285d15a93fea142992900bc))

## [1.13.1](https://github.com/NovigoTechnology/nvg-ui/compare/v1.13.0...v1.13.1) (2026-05-08)


### Bug Fixes

* global align text rigth in numeric field ([#44](https://github.com/NovigoTechnology/nvg-ui/issues/44)) ([3f1ae2e](https://github.com/NovigoTechnology/nvg-ui/commit/3f1ae2e4cbbc9653a5b8746d2b38d2bdda426cdf))
* style in numericfield ([739d84e](https://github.com/NovigoTechnology/nvg-ui/commit/739d84e932ae39367d19d890959bee51fc0e2ad5))
* styles in props ([0ec665a](https://github.com/NovigoTechnology/nvg-ui/commit/0ec665a53a82f773ceac4cdf5710bb5bb4016044))
* test ([2878e42](https://github.com/NovigoTechnology/nvg-ui/commit/2878e422b2153ed9602201af15e70791262f6329))
* test 3 ([506806a](https://github.com/NovigoTechnology/nvg-ui/commit/506806ac8b145ae9b36c25e73bb7ccc8fed6d2db))
* test2 ([239b87f](https://github.com/NovigoTechnology/nvg-ui/commit/239b87f1b29fc6647b98135393d7a1a356ed225f))
* text align ([69355b3](https://github.com/NovigoTechnology/nvg-ui/commit/69355b3d818ef49e266dedb95e0f25a6446a9467))
* text align ([f42e251](https://github.com/NovigoTechnology/nvg-ui/commit/f42e2517aa4cadfab7ab751dd8c01cb6e33f3865))

# [1.13.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.12.3...v1.13.0) (2026-05-07)


### Bug Fixes

* add readonly in buttons ([dfd16b9](https://github.com/NovigoTechnology/nvg-ui/commit/dfd16b9c7c3df1824d6067bc652698f17de55876))
* add vhtml ([afff176](https://github.com/NovigoTechnology/nvg-ui/commit/afff176a392f4bc717756197f325ea4a3afd8556))
* click modal ([2b5b8c2](https://github.com/NovigoTechnology/nvg-ui/commit/2b5b8c21cf318dffd1678c38318457d1bff502c8))
* description ([e0e7663](https://github.com/NovigoTechnology/nvg-ui/commit/e0e7663d88f1e3acb0629578631a2a646a0b2f2f))
* padding fields ([f77d688](https://github.com/NovigoTechnology/nvg-ui/commit/f77d688de77100a3f90d63105cabc5c76fccc07c))
* padding in th ([bdd8a07](https://github.com/NovigoTechnology/nvg-ui/commit/bdd8a07e52e5d6b7f8412021a3fba2f3530cf141))
* remove dropdown ([0c7aacd](https://github.com/NovigoTechnology/nvg-ui/commit/0c7aacd5d6d62ad2d365a1dc38cedcdb2969d93d))
* second test ([dfb21a8](https://github.com/NovigoTechnology/nvg-ui/commit/dfb21a893b2bbf9b4aa8a19d8e53bd963ac31c8b))
* test filters items ([b1c3bec](https://github.com/NovigoTechnology/nvg-ui/commit/b1c3bec11842a93f24ec150a1eaa887d1c7fde4f))
* test filters items ([5f44e06](https://github.com/NovigoTechnology/nvg-ui/commit/5f44e06936b7934a80cf7913d4cfd89ee30e6910))


### Features

* add read only ([#43](https://github.com/NovigoTechnology/nvg-ui/issues/43)) ([f30c738](https://github.com/NovigoTechnology/nvg-ui/commit/f30c73820490de63e8551695531935eb4f61c3a8))
* add text area ([fc74484](https://github.com/NovigoTechnology/nvg-ui/commit/fc744842204c525f469be963bd86c610de393154))
* implements dynamic props for linkfield and add multiple ([4feacee](https://github.com/NovigoTechnology/nvg-ui/commit/4feaceeb331095abae256928b2cf3b502b2a0f54))

## [1.12.3](https://github.com/NovigoTechnology/nvg-ui/compare/v1.12.2...v1.12.3) (2026-05-06)


### Bug Fixes

* margin-bottom ([bb784eb](https://github.com/NovigoTechnology/nvg-ui/commit/bb784eb2731cb6cc4915c5f63874e4676257fc6e))
* number format ([d5071cc](https://github.com/NovigoTechnology/nvg-ui/commit/d5071cc221dd7193fe9f53a90004966305476f65))
* number format ([753b196](https://github.com/NovigoTechnology/nvg-ui/commit/753b1969260b2df289119a185eb48faa60830d78))
* number format ([516bc4e](https://github.com/NovigoTechnology/nvg-ui/commit/516bc4ee0b27330fc585ff34fa9289772cf03099))
* number format ([#42](https://github.com/NovigoTechnology/nvg-ui/issues/42)) ([8d4ab80](https://github.com/NovigoTechnology/nvg-ui/commit/8d4ab8094677b417f21cac51868965cb32deb0b8))

## [1.12.2](https://github.com/NovigoTechnology/nvg-ui/compare/v1.12.1...v1.12.2) (2026-05-06)


### Bug Fixes

* inject ([a2a4865](https://github.com/NovigoTechnology/nvg-ui/commit/a2a4865736b2640144d659e043b356e49de1c232))
* inject ([#41](https://github.com/NovigoTechnology/nvg-ui/issues/41)) ([031d9cc](https://github.com/NovigoTechnology/nvg-ui/commit/031d9ccf6d8081339479652f27e867803b8f56cf))

## [1.12.1](https://github.com/NovigoTechnology/nvg-ui/compare/v1.12.0...v1.12.1) (2026-05-06)


### Bug Fixes

* add columns ([45a9b74](https://github.com/NovigoTechnology/nvg-ui/commit/45a9b7411d8573fc0e54855660150e0c161feb71))
* add prop length in entity selector ([b961c04](https://github.com/NovigoTechnology/nvg-ui/commit/b961c0493ee8b7118835b59310baa663ce84970d))
* build styles in app ([82c8c5e](https://github.com/NovigoTechnology/nvg-ui/commit/82c8c5e4abb21d19d45bca2a8e8b0cbf5f32ce34))
* other test ([fc0ceac](https://github.com/NovigoTechnology/nvg-ui/commit/fc0ceacbfd81083228e3e370e4dd0f95bad40071))
* padding ([77f06e3](https://github.com/NovigoTechnology/nvg-ui/commit/77f06e31f459d697cd4a0dcc5439941f225f9c17))
* padding ([49eae0f](https://github.com/NovigoTechnology/nvg-ui/commit/49eae0fa036c50b2b1aaa0d1ffa755ae52fd7b84))
* padding ([8766907](https://github.com/NovigoTechnology/nvg-ui/commit/876690736d747b6e93fdd0ee46b9b56ced0ce622))
* padding table ([a54000d](https://github.com/NovigoTechnology/nvg-ui/commit/a54000d76b71efbecfb83c38c2b111a26004f8c5))
* remove style ([5886848](https://github.com/NovigoTechnology/nvg-ui/commit/588684835bd8279870de7b8f4f5fa8946d93b61a))
* second test ([836e9da](https://github.com/NovigoTechnology/nvg-ui/commit/836e9dae7f41f28efcb6437f1eaa05ea92fd23f0))
* style in input ([5242c76](https://github.com/NovigoTechnology/nvg-ui/commit/5242c76927c68ef80cddaf7c2998a5b45b92c64e))
* style remove ([14add36](https://github.com/NovigoTechnology/nvg-ui/commit/14add3611832928b07963f6ccae12358beba8689))
* styles ([ef7d1af](https://github.com/NovigoTechnology/nvg-ui/commit/ef7d1af7a8f3a56553cb6bf581a125f7ac126cf3))
* styles ([88a51c3](https://github.com/NovigoTechnology/nvg-ui/commit/88a51c3b308e91f902f22d10dcfb2c787abc377a))
* styles test ([3edc957](https://github.com/NovigoTechnology/nvg-ui/commit/3edc957d40f64c421b6c0a9d76ee9ddf80f996c1))
* test ([e25a5c6](https://github.com/NovigoTechnology/nvg-ui/commit/e25a5c656b4d537984f7b60cd1d4bd8b7b6fdd8d))
* update components to use dynamic pageLength prop for pagination ([971ce8f](https://github.com/NovigoTechnology/nvg-ui/commit/971ce8ff6c0f9cc6a9b29cccfb4303d5ead12523))
* update components to use dynamic pageLength prop for pagination ([#39](https://github.com/NovigoTechnology/nvg-ui/issues/39)) ([4a03cd9](https://github.com/NovigoTechnology/nvg-ui/commit/4a03cd9cca4afd6cd18bcf89b7aff8a8a775d07d))
* update styles for confirmation dialog background ([ffdba2c](https://github.com/NovigoTechnology/nvg-ui/commit/ffdba2c672b593f0abcbfd680a16354df5aa86b0))
* update table header styles and add border to input fields ([d16f5c7](https://github.com/NovigoTechnology/nvg-ui/commit/d16f5c76f4452c5a29565386c92879eedddfdc14))

# [1.12.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.11.0...v1.12.0) (2026-05-04)


### Bug Fixes

* add multi items ([#38](https://github.com/NovigoTechnology/nvg-ui/issues/38)) ([1057fbd](https://github.com/NovigoTechnology/nvg-ui/commit/1057fbd902ebdc1b9d2b8d0780c7b02ee8e1b5c9))
* add NumericField component and update GridTable to use it ([2467b7e](https://github.com/NovigoTechnology/nvg-ui/commit/2467b7ed8ee1c0b40d32ad9e3df25ffd17f0eed4))
* class in span ([bf1de31](https://github.com/NovigoTechnology/nvg-ui/commit/bf1de3161c14403b3e844faf71f26dc86cb9d7a4))
* improve layout and styling for add multiple items dialog and results ([9ff4d6f](https://github.com/NovigoTechnology/nvg-ui/commit/9ff4d6f0f0090fddaa22a00f2432f294642403fc))
* initialize numeric fields to zero and remove unused props in NumericField ([e488562](https://github.com/NovigoTechnology/nvg-ui/commit/e488562602fbd7a3e37a2fa315904cb34b34f8b8))
* load more ([549f8f4](https://github.com/NovigoTechnology/nvg-ui/commit/549f8f434210190888e9a2c14d76412f82f475c3))
* multi logic item ([3c1c496](https://github.com/NovigoTechnology/nvg-ui/commit/3c1c496a0f80170331e4e14e35149b50b3d8fbd4))
* nth ([f4b5825](https://github.com/NovigoTechnology/nvg-ui/commit/f4b582547f01561ea2be8cc062fe56dedc64958f))
* style ([fba63e9](https://github.com/NovigoTechnology/nvg-ui/commit/fba63e92641d0845400f82b844661026d2800e25))
* update item description display in add multiple items dialog ([17c9ba4](https://github.com/NovigoTechnology/nvg-ui/commit/17c9ba48b3e2402c3429ed022cf73c3ea2b7d752))


### Features

* add multiple items functionality with search and quantity selection dialogs ([0ddd609](https://github.com/NovigoTechnology/nvg-ui/commit/0ddd609395aa6aed4fcfac203ab07fb891672d57))
* enhance add multiple items functionality to include quantity field and row addition ([7d734af](https://github.com/NovigoTechnology/nvg-ui/commit/7d734af0fb6349496dba5060b61e58ec477b720f))

# [1.11.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.10.0...v1.11.0) (2026-04-30)


### Bug Fixes

* add z-index to description slot in AutoComplete component ([9500314](https://github.com/NovigoTechnology/nvg-ui/commit/950031496726a6d96146a50f4ec03e3e00fe5b27))
* autocomplete description ([#36](https://github.com/NovigoTechnology/nvg-ui/issues/36)) ([9277fed](https://github.com/NovigoTechnology/nvg-ui/commit/9277fedd1af452e8b6d12ed3197480bcecf29d9a))
* correct v-html binding in AutoComplete component ([e7ac71e](https://github.com/NovigoTechnology/nvg-ui/commit/e7ac71e63e07f71a9c21ab3b8f244bd0fdc85edb))
* remove unnecessary whitespace in description slot of AutoComplete component ([ed397f0](https://github.com/NovigoTechnology/nvg-ui/commit/ed397f0df303fc702282d9e22f50eea482d9e0b5))
* remove z index ([eb2a186](https://github.com/NovigoTechnology/nvg-ui/commit/eb2a186e30099de49b2854a0859e61368e4b3c2c))
* remove z-index styling from AutoComplete component ([2cdc6e0](https://github.com/NovigoTechnology/nvg-ui/commit/2cdc6e0757b5b0ed91acf135194c8c229285155a))
* update AutoComplete component styling for description slot ([36787a6](https://github.com/NovigoTechnology/nvg-ui/commit/36787a699476520b50ea1d59cf0ce225afe5f4a5))
* update AutoComplete component to use v-html for description and remove raw suggestions log ([dfd3367](https://github.com/NovigoTechnology/nvg-ui/commit/dfd336751fc8f129b21b81fda94e3e3499f3b188))
* wrap description in span for AutoComplete component ([b162bbc](https://github.com/NovigoTechnology/nvg-ui/commit/b162bbc28f4fd6cd79562e7f79f3f7917976d661))


### Features

* log raw suggestions in getLinkOptions function ([0ac1f2d](https://github.com/NovigoTechnology/nvg-ui/commit/0ac1f2d5e5a4c24e926efa8d85a22f29f1c7ad4f))
* log translated suggestions in getLinkOptions function ([00f478d](https://github.com/NovigoTechnology/nvg-ui/commit/00f478db1dd923ae42cfd71f30ae277a37fe54f7))

# [1.10.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.9.0...v1.10.0) (2026-04-29)


### Bug Fixes

* issues ([#35](https://github.com/NovigoTechnology/nvg-ui/issues/35)) ([b45a0a9](https://github.com/NovigoTechnology/nvg-ui/commit/b45a0a9d6a49f478516969425540286717e9246d))
* remove lock ([c5c767a](https://github.com/NovigoTechnology/nvg-ui/commit/c5c767adcd262cb77ae29f25ceec7b82268cc59e))
* yarn ([1e076d1](https://github.com/NovigoTechnology/nvg-ui/commit/1e076d11311cde4c3b89d42caaed1e48d744a10a))


### Features

* add console log for debugging AutoComplete component mounting ([d690136](https://github.com/NovigoTechnology/nvg-ui/commit/d6901366fdb0f47416a42171ac3143a735062ab4))
* add console log for debugging AutoComplete rendering ([7c24577](https://github.com/NovigoTechnology/nvg-ui/commit/7c245777eb533fb2392565e758eb73409d4dac8c))
* add logging for matched option in AutoComplete data update ([c57ec87](https://github.com/NovigoTechnology/nvg-ui/commit/c57ec87f83be2d37f87a7921b83807c44e04b6be))
* add Phone component to QuickEntry for enhanced phone number input handling ([b360b3a](https://github.com/NovigoTechnology/nvg-ui/commit/b360b3a0df53fd9e9ffa0ad2bf63abc658d7ade1))
* bind phoneNumber to FloatLabel component for two-way data binding ([700b1f7](https://github.com/NovigoTechnology/nvg-ui/commit/700b1f7a53f84c49088b2625a72b6809633fc135))
* enhance AutoComplete component by improving input clearing logic ([c3208be](https://github.com/NovigoTechnology/nvg-ui/commit/c3208beafbb885c8c621c5c7bfcaf36a5921093b))
* enhance field value watch logic in AutoComplete component ([31c9929](https://github.com/NovigoTechnology/nvg-ui/commit/31c9929761d3faa56ed1948ef21d2724991b1f00))
* enhance phone number validation logic for improved accuracy ([048c22e](https://github.com/NovigoTechnology/nvg-ui/commit/048c22e1de42b7a6418838603f4368e36798bd22))
* import FloatLabel component in Phone.vue for consistent styling ([89fc4fd](https://github.com/NovigoTechnology/nvg-ui/commit/89fc4fd6f4de6d6c27334d6cff1f162285b7c501))
* refactor data fetching logic in AutoComplete component ([0ba4ce5](https://github.com/NovigoTechnology/nvg-ui/commit/0ba4ce55ad06780cf95ff490e9b2d7317aeb15c7))
* refactor Phone component layout for improved structure and readability ([3d22241](https://github.com/NovigoTechnology/nvg-ui/commit/3d222418b11f0328a7885ee01898a39bed88e43a))
* refactor watch logic for field value updates in AutoComplete component ([11cf64a](https://github.com/NovigoTechnology/nvg-ui/commit/11cf64a1cb33e8a26b6a8d59d2f705690fefcb80))
* remove console log from AutoComplete component on mount ([0bda268](https://github.com/NovigoTechnology/nvg-ui/commit/0bda2682e1115471418c0a21d9ba91ec0ee30a3f))
* remove placeholder from Phone component input for cleaner UI ([7e26689](https://github.com/NovigoTechnology/nvg-ui/commit/7e26689eb8309e5b0bb518b79aec43c5c2897fda))
* restructure Phone component template for improved layout and readability ([2bab270](https://github.com/NovigoTechnology/nvg-ui/commit/2bab27040c66fb4f96dbf47c52ee76e376b1d05a))
* simplify label rendering in Phone component for improved accessibility ([6e5e5b5](https://github.com/NovigoTechnology/nvg-ui/commit/6e5e5b5ff71a9aa22f63dfdaa96179128001be7b))
* streamline AutoComplete component by simplifying dropdown logic and emit definitions ([a28cee4](https://github.com/NovigoTechnology/nvg-ui/commit/a28cee4d78edfe1ba0ad71ecea9418b72ea125ad))
* update matched option logic in AutoComplete component ([a5e7313](https://github.com/NovigoTechnology/nvg-ui/commit/a5e731309ed157d873b5fe81c087f08e3d0ff9aa))

# [1.9.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.8.0...v1.9.0) (2026-04-28)


### Features

* enhance QuickEntry component with improved validation error handling ([541cecb](https://github.com/NovigoTechnology/nvg-ui/commit/541cecbd064e74806c05743077909bcc85cbe269))
* remove redundant error message display in QuickEntry component ([86a2759](https://github.com/NovigoTechnology/nvg-ui/commit/86a27594bc108e82c7f344d3760f5e945202500e))
* validations ([#34](https://github.com/NovigoTechnology/nvg-ui/issues/34)) ([2be1c7a](https://github.com/NovigoTechnology/nvg-ui/commit/2be1c7aad04f4ad92ca04a3612ac971e9bd179f8))

# [1.8.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.7.0...v1.8.0) (2026-04-27)


### Features

* add EntitySelector component with autocomplete and action buttons ([a42533a](https://github.com/NovigoTechnology/nvg-ui/commit/a42533aed2bfc8b144a0d6f20442e090ce1f66f3))
* add QuickEntry and EntitySelector components to the main index ([f02d5f5](https://github.com/NovigoTechnology/nvg-ui/commit/f02d5f5b0f37bca430a25431e11671168c7aef25))
* enhance EntitySelector and QuickEntry components with invalid field handling ([1ce0f4c](https://github.com/NovigoTechnology/nvg-ui/commit/1ce0f4ced9ab57b907584df7468de0efa5f2515c))
* enhance GridTable component with dynamic locale handling and improved row change event ([2557465](https://github.com/NovigoTechnology/nvg-ui/commit/2557465579b4210b3c4f12dd9a4fd2ea36051854))
* enhance LinkField component with improved input clearing and description handling ([17f6b65](https://github.com/NovigoTechnology/nvg-ui/commit/17f6b6514f1452ca6a9fb7ca9e0c16896d777b0c))
* implement QuickEntry component with dynamic fields and validation ([6c5c356](https://github.com/NovigoTechnology/nvg-ui/commit/6c5c356811ff8db238116228f9ecf5dde3bd9cac))
* quickentry ([#32](https://github.com/NovigoTechnology/nvg-ui/issues/32)) ([8ac2b67](https://github.com/NovigoTechnology/nvg-ui/commit/8ac2b67eb63c775c99486a67fcbb8f1ea28c5008))
* update invalid field handling in EntitySelector component ([ebdd4e2](https://github.com/NovigoTechnology/nvg-ui/commit/ebdd4e28e331e930d4b7ab6f62f4518d930bc171))

# [1.7.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.6.0...v1.7.0) (2026-04-24)


### Features

* update locale handling in getProps to use dynamic prop value ([bfc0c16](https://github.com/NovigoTechnology/nvg-ui/commit/bfc0c160c5c931ddb5bb3ef0ca6ed5c82bcb5ff8))
* update locale handling in getProps to use dynamic prop value ([#28](https://github.com/NovigoTechnology/nvg-ui/issues/28)) ([d5d4510](https://github.com/NovigoTechnology/nvg-ui/commit/d5d4510dee314534f9b2c495cb2fa36513169dfd))

# [1.6.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.5.0...v1.6.0) (2026-04-17)


### Features

* enhance clear_input and inputValue watch to refresh options on input clear ([a552991](https://github.com/NovigoTechnology/nvg-ui/commit/a55299155b8e674a36ff41ce6e7517459a8e0a9f))
* enhance rowChange emission to include field and improve itemSelected handling in GridTable component ([e047aae](https://github.com/NovigoTechnology/nvg-ui/commit/e047aaef832963c85bad192bd943773f50a9746b))
* enhance rowChange emission to include field and improve itemSelected handling in GridTable component ([#26](https://github.com/NovigoTechnology/nvg-ui/issues/26)) ([7f63c06](https://github.com/NovigoTechnology/nvg-ui/commit/7f63c06c603c5290065aec1f79547134ce907ec6))
* invoke getLinkOptions in clear_input to refresh options on input clear ([5acb182](https://github.com/NovigoTechnology/nvg-ui/commit/5acb182347733bfe9bfa23867b6ac6d97c505aae))
* make clear_input asynchronous and invoke getLinkOptions to refresh options ([b32cc34](https://github.com/NovigoTechnology/nvg-ui/commit/b32cc34ce5303faafe176f6864dd99d4faf7b43b))
* refactor clear_input to invoke getLinkOptions and show autocomplete options ([efab2ee](https://github.com/NovigoTechnology/nvg-ui/commit/efab2ee76faf9c62b9b6c5de73a0f4dd7e7ae451))
* update clear_input to be asynchronous and refresh options on input clear ([6d4a2ed](https://github.com/NovigoTechnology/nvg-ui/commit/6d4a2ed7cb9ddfef01b6adb6d5a509ca70610d50))
* update clear_input to show autocomplete options instead of fetching link options ([f3479bd](https://github.com/NovigoTechnology/nvg-ui/commit/f3479bd4ca95b1872aa18bdbe03dfeae5e516491))

# [1.5.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.4.2...v1.5.0) (2026-04-13)


### Bug Fixes

* emit item ([#25](https://github.com/NovigoTechnology/nvg-ui/issues/25)) ([72f14af](https://github.com/NovigoTechnology/nvg-ui/commit/72f14af9508dbf46b6c7e093fd69a56c20dd0392))


### Features

* add logging to onItemSelected function in GridTable component ([00933cd](https://github.com/NovigoTechnology/nvg-ui/commit/00933cd7e1092b8302715723869ac5dd017d3ccf))
* remove fullitem prop and simplify itemSelected emission in LinkField component ([a90b605](https://github.com/NovigoTechnology/nvg-ui/commit/a90b60522cd9f7dad520e7c96153cacde0c25a32))
* simplify item selection handling in selectOption function ([394d0ae](https://github.com/NovigoTechnology/nvg-ui/commit/394d0aeaea26bcefb5cec68b230c4142838975d7))
* streamline onItemSelected function by removing debug logging ([5ff290d](https://github.com/NovigoTechnology/nvg-ui/commit/5ff290de3f5b082b3fe769e35a65736a41e3f2b7))

## [1.4.2](https://github.com/NovigoTechnology/nvg-ui/compare/v1.4.1...v1.4.2) (2026-04-10)


### Bug Fixes

* update package.json and preinstall script to include scripts dir… ([#19](https://github.com/NovigoTechnology/nvg-ui/issues/19)) ([0d1a52a](https://github.com/NovigoTechnology/nvg-ui/commit/0d1a52a69fba35b2cf216d569bb407f4a8dba0b9))
* update package.json and preinstall script to include scripts directory ([5d1e9cd](https://github.com/NovigoTechnology/nvg-ui/commit/5d1e9cdea77a534b14a901d24404ffa71678d908))

## [1.4.1](https://github.com/NovigoTechnology/nvg-ui/compare/v1.4.0...v1.4.1) (2026-04-10)


### Bug Fixes

* update license field in package.json ([96536f4](https://github.com/NovigoTechnology/nvg-ui/commit/96536f45c43319129eedfbf819776adc2330d916))

# [1.4.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.3.0...v1.4.0) (2026-04-09)


### Bug Fixes

* correct reference to autoCompleteRef in clear_and_focus function ([01b4196](https://github.com/NovigoTechnology/nvg-ui/commit/01b4196e336cb3c3821de1a66ffa27d2ca6c1dac))
* focus autocomplete ([#16](https://github.com/NovigoTechnology/nvg-ui/issues/16)) ([d62e376](https://github.com/NovigoTechnology/nvg-ui/commit/d62e3767175928f4e00420dec96c139e12eeea8e))


### Features

* refactor AutoComplete component for improved input handling and focus management ([bf1d06e](https://github.com/NovigoTechnology/nvg-ui/commit/bf1d06e9680aa1368274b1148b1a2bec2568801c))
* update clear_input function to optionally maintain focus and remove clear_and_focus function ([6ee9f12](https://github.com/NovigoTechnology/nvg-ui/commit/6ee9f12480e1a73dccdeae0da9b70dc3f8a5bbbd))
* update clear_input function to optionally maintain focus during input clearing ([783bb58](https://github.com/NovigoTechnology/nvg-ui/commit/783bb580130bd302ce6417faa3435b2ae063664f))
* update focus handling in clear_and_focus function for AutoComplete component ([391c429](https://github.com/NovigoTechnology/nvg-ui/commit/391c429d6301b07ef7006e28daa90b67ef67e756))

# [1.3.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.2.1...v1.3.0) (2026-04-08)


### Features

* add query prop to LinkField component in GridTable ([11336be](https://github.com/NovigoTechnology/nvg-ui/commit/11336bed7a530741984885691bf4be1d090e5ca1))
* enhance description handling and deduplicate entries in AutoComplete and LinkField components ([3f9ec66](https://github.com/NovigoTechnology/nvg-ui/commit/3f9ec666e4d6eaba2ed536b3a03a23e0684b1cca))
* enhance description rendering in LinkField component ([a387c20](https://github.com/NovigoTechnology/nvg-ui/commit/a387c20ff47e376d37100f8b76a704e421a534be))
* enhance getLinkOptions to filter duplicate descriptions ([6e013b2](https://github.com/NovigoTechnology/nvg-ui/commit/6e013b2948c914a6798aedf3a82b2d1f9f2f1d5d))
* improve description handling and merge duplicates in AutoComplete and LinkField components ([d173c97](https://github.com/NovigoTechnology/nvg-ui/commit/d173c97f5bd8090b126fe6fca240088f791aa1e0))
* improve description rendering in AutoComplete component ([443dffc](https://github.com/NovigoTechnology/nvg-ui/commit/443dffc3d789bf72735dada76f446987019dd08b))
* reestructure ([#15](https://github.com/NovigoTechnology/nvg-ui/issues/15)) ([91973ef](https://github.com/NovigoTechnology/nvg-ui/commit/91973ef2a5d8cb8104a743994b1a4508121e6d56))
* replace normalizeDescription with direct translation in AutoComplete component ([607675f](https://github.com/NovigoTechnology/nvg-ui/commit/607675fea05652812151c9732e01f66cf8c76f94))

## [1.2.1](https://github.com/NovigoTechnology/nvg-ui/compare/v1.2.0...v1.2.1) (2026-04-07)


### Bug Fixes

* update GitHub token references to use NOVIGO_BOT_20250619 in workflows ([47fb218](https://github.com/NovigoTechnology/nvg-ui/commit/47fb2186dff8b9dcdfe20c91f35750c1fb312727))

# [1.2.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.1.0...v1.2.0) (2026-04-07)


### Bug Fixes

* Change GITHUB_TOKEN to NOVIGO_BOT_20250619 ([916d1f4](https://github.com/NovigoTechnology/nvg-ui/commit/916d1f4fd335a7a3bff9ffb4cc2da302a9b48b3e))


### Features

* enhance LinkField component with dropdown clear button and improved item selection emission ([9aa914e](https://github.com/NovigoTechnology/nvg-ui/commit/9aa914ec9c1c12a3c45d25f4cf675dfefc9b8b5d))
* enhance LinkField component with dropdown clear button and improved item selection emission ([#12](https://github.com/NovigoTechnology/nvg-ui/issues/12)) ([01c6c81](https://github.com/NovigoTechnology/nvg-ui/commit/01c6c81f223987f85ba134befc03cce394c34698))

# [1.1.0](https://github.com/NovigoTechnology/nvg-ui/compare/v1.0.54...v1.1.0) (2026-04-06)


### Features

* update prepare script to include build step ([b5317cb](https://github.com/NovigoTechnology/nvg-ui/commit/b5317cb5304984985df300dd4a1669361b264ba5))

## [1.0.54](https://github.com/NovigoTechnology/nvg-ui/compare/v1.0.53...v1.0.54) (2026-04-06)


### Bug Fixes

* simplify AutoComplete and LinkField components for improved readability and performance ([706b9da](https://github.com/NovigoTechnology/nvg-ui/commit/706b9daf0d24198fb567d440e3817e9845649b45))
