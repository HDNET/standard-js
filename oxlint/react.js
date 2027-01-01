/** @type {import('oxlint').OxlintConfig} */
const config = {
  plugins: ['react', 'jsx-a11y'],
  env: { browser: true },
  rules: {
    'no-console': ['error', { allow: ['warn', 'error', 'debug'] }],
  },
  overrides: [{ files: ['scripts/**'], rules: { 'no-console': 'off' } }],
}

export default config
