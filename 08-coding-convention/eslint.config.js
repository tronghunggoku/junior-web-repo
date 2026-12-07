import js from '@eslint/js';
import prettierConfig from 'eslint-config-prettier';
import checkFile from 'eslint-plugin-check-file';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import globals from 'globals';

/**
 * ESLint lo phần "đúng" (bắt lỗi + ép quy ước), Prettier lo phần "đẹp" (format).
 * eslint-config-prettier đặt cuối để tắt mọi rule format có thể đá nhau với Prettier.
 */
export default [
  // Code "before" giữ nguyên làm bằng chứng → không lint mặc định (xem `npm run lint:before`)
  { ignores: ['dist/**', 'node_modules/**', '**/before/**'] },

  js.configs.recommended,
  react.configs.flat.recommended,
  react.configs.flat['jsx-runtime'],
  reactHooks.configs.flat.recommended,

  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    settings: { react: { version: 'detect' } },
    plugins: { 'simple-import-sort': simpleImportSort, 'check-file': checkFile },
    rules: {
      // ---- Thứ tự import: thư viện → nội bộ (@/) → tương đối → CSS ----
      'simple-import-sort/imports': [
        'warn',
        {
          groups: [
            ['^node:'], // built-in của Node (chỉ có trong file config)
            ['^react', '^@?\\w'], // thư viện npm (react đứng đầu)
            ['^@/'], // module nội bộ qua alias
            ['^\\.\\.', '^\\.'], // đường dẫn tương đối: ../ trước ./
            ['\\.css$'], // style luôn cuối
          ],
        },
      ],
      'simple-import-sort/exports': 'warn',

      // ---- Đặt tên ----
      camelcase: ['warn', { properties: 'never' }],
      'id-length': ['warn', { min: 2, exceptions: ['_', 'a', 'b'] }], // cấm `e`, `x`… trừ comparator (a, b)

      // ---- Clean code ----
      eqeqeq: ['error', 'always'],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'prefer-const': 'warn',
      'no-nested-ternary': 'warn',
      'max-params': ['warn', 4], // hàm > 4 tham số → gom vào object
      'react/prop-types': 'off', // dự án JS thuần: dùng JSDoc thay prop-types
      'react/no-array-index-key': 'warn',
    },
  },

  // ---- Tên file & thư mục: kebab-case cho source ----
  {
    files: ['src/**/*.{js,jsx}', 'exercise-*/**/src/**/*.js'],
    rules: {
      'check-file/filename-naming-convention': [
        'warn',
        { '**/*.{js,jsx}': 'KEBAB_CASE' },
        { ignoreMiddleExtensions: true },
      ],
      'check-file/folder-naming-convention': ['warn', { '**/': 'KEBAB_CASE' }],
    },
  },

  // File cấu hình & test chạy trong Node
  {
    files: ['*.config.js', '**/*.test.js'],
    languageOptions: { globals: { ...globals.node } },
  },

  prettierConfig,
];
