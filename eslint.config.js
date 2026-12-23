// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierRecommended = require('eslint-plugin-prettier/recommended');

// Hex colors, color functions and the named colors most likely to slip in.
const COLOR_LITERAL =
  '/^(#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$|(rgba?|hsla?)\\(|(white|black|transparent)$)/i';
const COLOR_FUNCTION_IN_TEMPLATE = '/(rgba?|hsla?)\\(/i';

module.exports = defineConfig([
  expoConfig,
  prettierRecommended,
  {
    ignores: [
      'dist/*',
      '.expo/*',
      '.expo-export-check/*',
      'android/*',
      'ios/*',
      'coverage/*',
      'expo-env.d.ts',
      'src/db/migrations/*',
    ],
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'no-restricted-imports': [
        'error',
        {
          name: 'react-native',
          importNames: ['Alert'],
          message: 'Use showDialog from src/ui, which looks like the app.',
        },
      ],
    },
  },
  {
    files: ['app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}'],
    ignores: ['src/ui/theme/**'],
    rules: {
      // Flat config replaces, not merges, rule options: add further selectors to this array.
      'no-restricted-syntax': [
        'error',
        {
          selector: `Literal[value=${COLOR_LITERAL}]`,
          message: 'Use a color token from src/ui/theme instead of a color literal.',
        },
        {
          selector: `TemplateElement[value.raw=${COLOR_FUNCTION_IN_TEMPLATE}]`,
          message: 'Use a color token from src/ui/theme instead of a color literal.',
        },
      ],
    },
  },
]);
