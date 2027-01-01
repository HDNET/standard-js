/** @type {import('oxlint').OxlintConfig} */
const config = {
  plugins: ['typescript'],
  rules: {
    // Its fix turns injected services into type imports, and NestJS can no longer resolve them
    'typescript/consistent-type-imports': 'off',
    'typescript/no-extraneous-class': ['error', { allowWithDecorator: true }],
  },
}

export default config
