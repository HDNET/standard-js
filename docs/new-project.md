# New JavaScript or TypeScript project

The defaults for a new project. Deviate where the project needs it.

1. **Checks:** Install `@hdnet/standard` and copy the configs and scripts from the [README](../README.md).
2. **Hooks:** Set up both Git hooks from the README.
3. **Package manager:** npm, or pnpm for a monorepo. Commit the lock file and set `packageManager`.
4. **Node:** Put the current LTS version (26) into `.nvmrc` and `engines.node`.
5. **Editor:** Copy `node_modules/@hdnet/standard/.editorconfig` into the project. It covers the files Oxfmt does not format. Existing projects keep their own.
6. **CI:** Run `npm ci`, `npm run code-check` and `npm test` on every pull request. Nothing else, so that a local run and the CI give the same result.
7. **Tests:** Vitest. CDK projects check the synthesized template with `aws-cdk-lib/assertions`. Never use real customer data.

## Optional

**Known vulnerabilities:** Run `npm audit` in the CI, once per week and on every pull request that changes the lock file. Do not put it into `code-check`, or a new advisory blocks unrelated work.

**Secrets:** Scan for committed credentials with [`gitleaks`](https://github.com/gitleaks/gitleaks):

```sh
gitleaks git --redact                         # whole history, for the CI
gitleaks git --pre-commit --staged --redact   # before a commit
```

A secret that was pushed once has to be rotated, removing the commit is not enough.
