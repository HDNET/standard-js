import prettierConfig from '@hdnet/prettier-config'

// Oxfmt picks the parser itself and rejects the option
const { overrides: _, ...options } = prettierConfig

/** @type {import('oxfmt').OxfmtConfig} */
const config = {
  ...options,
  sortImports: true,
  ignorePatterns: ['CHANGELOG.md'],
}

export default config
