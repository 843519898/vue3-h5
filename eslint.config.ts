import antfu from '@antfu/eslint-config'

export default antfu(
  {
    vue: true,
    typescript: true,

    // enable UnoCSS support
    // https://unocss.dev/integrations/vscode
    unocss: true,

    formatters: {
      css: true,
    },

  },
  {
    rules: {
      'perfectionist/sort-imports': 'off',
      'perfectionist/sort-exports': 'off',
      'perfectionist/sort-named-exports': 'off',
      'no-console': 'off',
      'vue/component-tags-order': 'off',
      'vue/block-order': 'off',
      'vue/blocks-order': 'off',
      'style/top-level-function': 'off',
      'style/function-style': 'off',
      'style/arrow-functions': 'off',
      'antfu/top-level-function': 'off',
      'ts/no-use-before-define': 'off',
      'eslint-comments/no-unlimited-disable': 'off',
      'no-throw-literal': 'off',
      'regexp/no-unused-capturing-group': 'off',
      'regexp/no-super-linear-backtracking': 'off',
      'antfu/no-top-level-await': 'off',
      'unicorn/prefer-dom-node-text-content': 'off',
      'unused-imports/no-unused-vars': 'off',
      'vue/no-parsing-error': 'off',
      'unicorn/prefer-includes': 'off',
      'unicorn/prefer-number-properties': 'off',
    },
  },
  {
    ignores: [
      '.github/**',
      'scripts/**',
      'dist/**',
      'node_modules/**',
      '*.min.js',
      'src/pages/kj/download/**',
    ],
  },
)
