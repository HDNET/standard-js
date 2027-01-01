const oxlint = 'oxlint --fix --no-error-on-unmatched-pattern'
const oxfmt = 'oxfmt --no-error-on-unmatched-pattern'
const stylelint = 'stylelint --fix --allow-empty-input'

const script = 'js,cjs,mjs,jsx,ts,cts,mts,tsx'
const style = 'css,pcss,scss'

// Every file matches only one pattern, because lint-staged runs the patterns in parallel
export default {
  [`*.{${script},vue}`]: [oxlint, oxfmt],
  [`!(*.{${script},vue})`]: oxfmt,
}

export const withStylelint = {
  [`*.{${script}}`]: [oxlint, oxfmt],
  '*.vue': [oxlint, stylelint, oxfmt],
  [`*.{${style}}`]: [stylelint, oxfmt],
  [`!(*.{${script},${style},vue})`]: oxfmt,
}
