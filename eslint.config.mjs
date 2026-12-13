import { defineConfig } from 'eslint/config';
import next from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';

const noApp = {
  group: ['@/app/**', '**/app/**'],
  message: 'Routes compose modules, not the reverse.',
};
const noServer = {
  group: [
    '@/server/**',
    '**/server/**',
    'node:fs',
    'node:fs/**',
    'fs',
    'fs/**',
  ],
  message:
    'Pass data from the server boundary instead of importing server code.',
};
const noFeatures = {
  group: ['@/features/**', '**/features/**'],
  message: 'Shared modules must not depend on business features.',
};

export default defineConfig([
  ...next,
  ...typescript,
  {
    files: ['src/**/*.tsx'],
    plugins: { 'better-tailwindcss': betterTailwindcss },
    settings: {
      'better-tailwindcss': { entryPoint: './src/styles/globals.css' },
    },
    rules: { 'better-tailwindcss/enforce-canonical-classes': 'warn' },
  },
  {
    files: ['src/{components,config,hooks,lib,types}/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [noApp, noFeatures, noServer] },
      ],
    },
  },
  {
    files: ['src/server/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [noApp, noFeatures] }],
    },
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    ignores: ['src/features/*/server/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [noApp, noServer] }],
    },
  },
  {
    files: ['src/features/*/server/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', { patterns: [noApp] }] },
  },
]);
