import { resolve, rules } from './shared.js'

/** @type {import('stylelint').Config} */
const config = {
  extends: ['stylelint-config-standard-scss', 'stylelint-config-recommended-vue/scss'].map(resolve),
  rules: {
    ...rules,
    'import-notation': null,
    // Oxfmt sets the spaces, and these rules take minutes on large Sass maps
    'scss/operator-no-newline-after': null,
    'scss/operator-no-newline-before': null,
    'scss/operator-no-unspaced': null,
  },
}

export default config
