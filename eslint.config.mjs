import expoConfig from 'eslint-config-expo/flat.js';
import { edumatePlugin } from './scripts/eslint-edumate-plugin.mjs';

export default [
  {
    ignores: [
      '.expo/**',
      'android/**',
      'ios/**',
      'dist/**',
      'web-build/**',
      'node_modules/**',
    ],
  },
  ...expoConfig,
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: {
      edumate: edumatePlugin,
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-ignore': 'allow-with-description' },
      ],
      'edumate/app-route-boundary': 'error',
      'edumate/no-db-client-in-components': 'error',
      'edumate/no-cross-feature-imports': 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/components/ui/**', 'src/db/migrations/**', '**/*.d.ts'],
    rules: {
      'max-lines': [
        'error',
        { max: 300, skipBlankLines: false, skipComments: false },
      ],
    },
  },
];
