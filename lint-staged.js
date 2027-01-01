const scripts = '*.{js,cjs,mjs,jsx,ts,cts,mts,tsx,vue}'

export default {
  [scripts]: ['oxlint --fix --no-error-on-unmatched-pattern', 'oxfmt --no-error-on-unmatched-pattern'],
  [`!(${scripts})`]: 'oxfmt --no-error-on-unmatched-pattern',
}
