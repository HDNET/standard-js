import { fileURLToPath } from 'node:url'

// Stylelint would look for the configs in the project and not in this package
export const resolve = (name) => fileURLToPath(import.meta.resolve(name))

export const rules = {
  'alpha-value-notation': 'number',
  'color-function-notation': ['modern', { ignore: ['with-var-inside'] }],
  'no-descending-specificity': null,
  // kebab-case, lowerCamelCase for CSS modules, BEM, and a symbol as prefix
  'selector-class-pattern': String.raw`^([\p{So}a-z][a-zA-Z0-9]*)([-_]{1,2}[a-zA-Z0-9]+)*$`,
}
