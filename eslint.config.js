import js from '@eslint/js';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import { configs, plugins } from 'eslint-config-airbnb-extended';

// One config for the whole monorepo. React rules are scoped to the React apps
// with `files` + `extends`; everything else applies to every package.
const reactApps = ['apps/web/**', 'apps/admin/**'];

export default defineConfig([
  globalIgnores(['**/dist', 'reference/**', 'figma-plugin/**']),
  {
    name: 'js/recommended',
    ...js.configs.recommended,
  },
  plugins.stylistic,
  plugins.importX,
  ...configs.base.recommended,
  {
    files: reactApps,
    extends: [plugins.react, plugins.reactHooks, plugins.reactA11y, configs.react.recommended],
  },
  plugins.typescriptEslint,
  ...configs.base.typescript,
  {
    files: reactApps,
    extends: [configs.react.typescript, reactRefresh.configs.vite],
  },
  {
    rules: {
      '@stylistic/max-len': 'off',
      'no-param-reassign': 'off',
      'consistent-return': 'off',
      'import/prefer-default-export': 'off',
      'import-x/prefer-default-export': 'off',
    },
  },
  {
    files: reactApps,
    rules: {
      'react/no-array-index-key': 'off',
      // React 19 drops defaultProps on function components; defaults live in
      // the destructured params instead (see Logo.tsx).
      'react/require-default-props': ['error', { functions: 'defaultArguments' }],
    },
  },
  {
    // React Hook Form is used by spreading: <input {...register(name)} /> and
    // <FormProvider {...form}>.
    files: ['apps/admin/**/*.tsx'],
    rules: {
      'react/jsx-props-no-spreading': 'off',
    },
  },
  {
    files: ['apps/{web,admin}/**/*.{jsx,tsx}'],
    rules: {
      'react/jsx-uses-react': 'off',
      'react/react-in-jsx-scope': 'off',
    },
  },
  {
    // Node runs the API's TypeScript directly (type stripping), including the
    // shared packages it imports, and Node only resolves relative imports that
    // spell out the `.ts` extension.
    files: ['apps/api/**/*.ts', 'packages/**/*.ts'],
    rules: {
      'import-x/extensions': ['error', 'ignorePackages', { ts: 'always' }],
      // Node ESM has no directory imports, so './index.ts' cannot become '.'.
      'import-x/no-useless-path-segments': ['error', { noUselessIndex: false, commonjs: true }],
    },
  },
]);
