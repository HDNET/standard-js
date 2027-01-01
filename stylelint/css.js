import { resolve, rules } from './shared.js'

/** @type {import('stylelint').Config} */
const config = {
  extends: [
    'stylelint-config-standard',
    'stylelint-config-html',
    'stylelint-config-recommended-vue',
    'stylelint-config-clean-order',
  ].map(resolve),
  rules: {
    ...rules,
    'at-rule-no-unknown': [
      true,
      {
        // Tailwind CSS 4
        ignoreAtRules: [
          'apply',
          'config',
          'custom-variant',
          'plugin',
          'reference',
          'source',
          'theme',
          'utility',
          'variant',
        ],
      },
    ],
    'import-notation': 'string',
    'value-keyword-case': ['lower', { ignoreFunctions: ['v-bind'] }],
  },
}

export default config
