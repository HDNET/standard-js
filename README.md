# @hdnet/standard

One package for linting, formatting, TypeScript settings and commit messages in every JavaScript and TypeScript project: Vue, React, NestJS, Node and AWS CDK. The PHP counterpart is [`hdnet/standard`](https://github.com/HDNET/standard).

The package brings Oxlint, Oxfmt, Stylelint, lint-staged and commitlint in tested versions. Tests stay in the project (Vitest).

## Installation

Needs Node 22.18 or newer, TypeScript 5 or newer and `"type": "module"` in the `package.json`. Without it, name the two Ox configs `*.config.mts` and the other two `*.config.mjs`.

```sh
npm install --save-dev @hdnet/standard husky npm-run-all2
```

pnpm only links the commands of direct dependencies. Install `oxlint`, `oxfmt`, `stylelint`, `lint-staged` and `@commitlint/cli` there as well, `oxlint` and `oxfmt` in the version this package pins.

`oxlint.config.ts`

```ts
import standard from '@hdnet/standard/oxlint'
import { defineConfig } from 'oxlint'

export default defineConfig({
  extends: [standard],
  ignorePatterns: ['constructs'], // .gitignore is respected anyway
})
```

Add the rules of the framework after `standard`: `@hdnet/standard/oxlint/vue`, `/react` or `/nest`. CDK and Node projects need only `standard`.

NestJS needs its addition. Without it, `oxlint --fix` turns injected services into type imports and breaks the dependency injection.

In a monorepo, put an `oxlint.config.ts` into every app. Oxlint uses the one closest to the file.

`oxfmt.config.ts`

```ts
export { default } from '@hdnet/standard/oxfmt'
```

To add options: `export default { ...standard, ignorePatterns: [...standard.ignorePatterns, 'constructs'] }`.

`tsconfig.json`

```json
{
  "extends": "@hdnet/standard/tsconfig/node.json",
  "exclude": ["cdk.out", "constructs"]
}
```

| File           | For                                       |
| -------------- | ----------------------------------------- |
| `node.json`    | CDK and Node, imports with file extension |
| `nest.json`    | NestJS, set `outDir` and `rootDir`        |
| `browser.json` | Vue and React with Vite                   |
| `base.json`    | bundled code without a DOM                |

`stylelint.config.js`, only for projects with styles

```js
export default { extends: ['@hdnet/standard/stylelint'] }
```

It covers CSS, Tailwind CSS 4 and the styles in Vue files, and sorts the properties. For SCSS use `@hdnet/standard/stylelint/scss`, which keeps the order of the properties.

`lint-staged.config.js`

```js
export { default } from '@hdnet/standard/lint-staged'
// with Stylelint: export { withStylelint as default } from '@hdnet/standard/lint-staged'
```

`commitlint.config.js`

```js
export default { extends: ['@hdnet/commitlint-config'] }
```

## Scripts

```json
{
  "check:format": "oxfmt --check",
  "check:script": "oxlint",
  "check:types": "tsc",
  "code-check": "run-p check:*",
  "code-fix": "run-s fix:script fix:format",
  "fix:format": "oxfmt",
  "fix:script": "oxlint --fix",
  "prepare": "husky || exit 0"
}
```

Vue projects use `vue-tsc` for `check:types`. Projects with styles add Stylelint:

```json
{
  "check:style": "stylelint '**/*.{css,pcss,scss,vue}' --ignore-path .gitignore",
  "code-fix": "run-s fix:script fix:style fix:format",
  "fix:style": "npm run check:style -- --fix"
}
```

## Hooks

```sh
npx husky init
echo 'npx lint-staged' > .husky/pre-commit
echo 'npx commitlint --edit "$1"' > .husky/commit-msg
```

## Migration from ESLint and Prettier

1. Set up the files above, remove ESLint, Prettier and their plugins and configs.
2. Run `code-fix` and commit the result on its own. Add the commit to `.git-blame-ignore-revs`.
3. Fix what `code-check` still reports. For large projects, switch a rule off in `oxlint.config.ts` and remove the exception later.

## Limits

- Oxlint checks the script part of Vue files, not the template.
- `fix:style` sorts CSS properties, which can change the result when a shorthand follows its longhand (`margin-top`, then `margin`). Compare the pages after the first run.

See [docs/new-project.md](docs/new-project.md) for the defaults of a new project.
