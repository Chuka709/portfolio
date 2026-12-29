import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      // Нийтийн сайт санаатайгаар MPA: энгийн <a> (cross-document view transition, next/link-ийн
      // клиент кодгүй тул нүүрний JS 140 KB-д багтана). docs/security.md «Хурд».
      '@next/next/no-html-link-for-pages': 'off',
    },
  },
  {
    ignores: [
      '.next/',
      'node_modules/',
      'src/payload-types.ts',
      'src/app/(payload)/**',
      'src/migrations/*_initial.ts',
      'playwright-report/',
      'test-results/',
    ],
  },
]

export default eslintConfig
