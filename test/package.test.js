import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'

const root = path.resolve(import.meta.dirname, '..')
const project = mkdtempSync(path.join(tmpdir(), 'hdnet-standard-'))

const write = (file, content) => {
  mkdirSync(path.dirname(path.join(project, file)), { recursive: true })
  writeFileSync(path.join(project, file), content)
}
const run = (command, ...args) => {
  const { status, stdout, stderr } = spawnSync(command, args, { cwd: project, encoding: 'utf8' })
  return { status, output: stdout + stderr }
}
const bin = (name, ...args) => run(path.join(project, 'node_modules/.bin', name), ...args)
const oxlintConfig = (names) =>
  `${names.map((name, i) => `import c${i} from '@hdnet/standard/${name}'`).join('\n')}
import { defineConfig } from 'oxlint'
export default defineConfig({ extends: [${names.map((_, i) => `c${i}`).join(', ')}] })\n`

before(() => {
  const tarball = execFileSync('npm', ['pack', '--silent', '--pack-destination', project], {
    cwd: root,
    encoding: 'utf8',
  })
  write('package.json', '{ "name": "project", "private": true, "type": "module" }')
  execFileSync(
    'npm',
    ['install', '--no-audit', '--no-fund', '-D', `./${tarball.trim()}`, 'typescript@6', '@types/node@26'],
    {
      cwd: project,
    },
  )
  write('.gitignore', 'node_modules/\nignored/\n*.tgz\n')
  write('oxfmt.config.ts', "export { default } from '@hdnet/standard/oxfmt'\n")
  write('oxlint.config.ts', oxlintConfig(['oxlint']))
  write('lint-staged.config.js', "export { default } from '@hdnet/standard/lint-staged'\n")
  write('commitlint.config.js', "export default { extends: ['@hdnet/commitlint-config'] }\n")
  write('tsconfig.json', '{ "extends": "@hdnet/standard/tsconfig/node.json" }\n')
  run('git', 'init', '-q')
})

after(() => rmSync(project, { recursive: true, force: true }))

test('Oxlint reports mistakes and accepts the CDK idioms', () => {
  write('ignored/a.ts', 'export const a: any = 1\n')
  write('src/a.ts', 'export const a = (b: any) => b == 2\n')
  const bad = bin('oxlint')
  assert.equal(bad.status, 1)
  assert.match(bad.output, /no-explicit-any/)
  assert.match(bad.output, /eqeqeq/)
  assert.doesNotMatch(bad.output, /ignored/)

  write('src/a.ts', "import { App, Stack } from './cdk.ts'\n\nnew Stack(new App())\nconsole.log('done')\n")
  write(
    'src/cdk.ts',
    'export class App {\n  readonly name = "app"\n}\n\nexport class Stack {\n  constructor(public readonly app: App) {}\n}\n',
  )
  const good = bin('oxlint')
  assert.equal(good.status, 0, good.output)
})

test('TypeScript accepts the shared settings and the typed configs', () => {
  const { status, output } = bin('tsc')
  assert.equal(status, 0, output)
})

test('Vue and React add their own rules', () => {
  write('ui/a.vue', '<script setup lang="ts">\nconst { a } = defineProps<{ a: string }>()\nconsole.log(a)\n</script>\n')
  write('ui/b.jsx', 'export const B = ({ items }) => items.map((item) => <img src={item} />)\n')
  write('oxlint.config.ts', oxlintConfig(['oxlint', 'oxlint/vue', 'oxlint/react']))
  const { output } = bin('oxlint', 'ui')
  write('oxlint.config.ts', oxlintConfig(['oxlint']))
  rmSync(path.join(project, 'ui'), { recursive: true })
  assert.match(output, /no-console/)
  assert.match(output, /jsx-key/)
  assert.match(output, /alt-text/)
})

test('The NestJS rules keep injected services as value imports', () => {
  const source =
    "import { B } from './b.ts'\n\n@Injectable()\nexport class A {\n  constructor(private readonly b: B) {}\n}\n"
  write('nest/a.ts', source)
  write('oxlint.config.ts', oxlintConfig(['oxlint', 'oxlint/nest']))
  bin('oxlint', '--fix', 'nest')
  write('oxlint.config.ts', oxlintConfig(['oxlint']))
  const { output } = run('cat', 'nest/a.ts')
  rmSync(path.join(project, 'nest'), { recursive: true })
  assert.equal(output, source)
})

test('Oxfmt applies the code style and leaves the changelog alone', () => {
  write('CHANGELOG.md', '*  a\n')
  write('src/b.ts', `export const b = [\n  "${'x'.repeat(60)}", "${'y'.repeat(60)}"];\n`)
  const { output } = bin('oxfmt', '--check')
  assert.match(output, /src\/b\.ts/)
  assert.doesNotMatch(output, /CHANGELOG/)
  bin('oxfmt')
  assert.equal(run('cat', 'src/b.ts').output, `export const b = [\n  '${'x'.repeat(60)}',\n  '${'y'.repeat(60)}',\n]\n`)
})

test('Stylelint checks CSS, SCSS and Vue and knows Tailwind', () => {
  const config = (name) => write('stylelint.config.js', `export default { extends: ['@hdnet/standard/${name}'] }\n`)
  write('css/good.css', "@import 'tailwindcss';\n\n@theme {\n  --color-a: #fff;\n}\n")
  write('css/bad.vue', '<style module>\n.a {\n  colr: red;\n}\n</style>\n')
  config('stylelint')
  const good = bin('stylelint', 'css/good.css')
  assert.equal(good.status, 0, good.output)
  assert.match(bin('stylelint', 'css/bad.vue').output, /property-no-unknown/)

  write('css/a.scss', '$a: 1px;\n\n.a__b {\n  @include c;\n\n  colr: $a;\n}\n')
  config('stylelint/scss')
  const { output } = bin('stylelint', 'css/a.scss')
  assert.match(output, /property-no-unknown/)
  assert.match(output, /1 problem /)
  rmSync(path.join(project, 'css'), { recursive: true })
})

test('lint-staged fixes scripts and other files', () => {
  run('git', 'add', '.')
  run('git', '-c', 'user.name=Test', '-c', 'user.email=test@example.org', 'commit', '-qm', 'Initial')
  write('src/c.ts', 'export const c = "a";\n')
  write('data.json', '{"a":1}')
  write('logo.svg', '<svg/>')
  run('git', 'add', '.')
  const { status, output } = bin('lint-staged')
  assert.equal(status, 0, output)
  assert.equal(run('git', 'show', ':src/c.ts').output, "export const c = 'a'\n")
  assert.equal(run('git', 'show', ':data.json').output, '{ "a": 1 }\n')

  write('src/c.ts', 'export const c: any = 1\n')
  run('git', 'add', '.')
  assert.equal(bin('lint-staged').status, 1)
})

test('commitlint checks the message', () => {
  const lint = (message) => {
    write('message', message)
    return bin('commitlint', '--edit', 'message').status
  }
  assert.equal(lint('feat: Add the list\n'), 0)
  assert.equal(lint('add the list\n'), 1)
})

test('lint-staged with Stylelint fixes styles', () => {
  run('git', 'reset', '-q', '--hard')
  write('stylelint.config.js', "export default { extends: ['@hdnet/standard/stylelint'] }\n")
  write('lint-staged.config.js', "export { withStylelint as default } from '@hdnet/standard/lint-staged'\n")
  write('src/d.css', '.a { color: RED; }\n')
  write(
    'src/e.vue',
    '<script setup>\nconst a = "b"\n</script>\n\n<template>{{ a }}</template>\n\n<style>\n.a { color: RED }\n</style>\n',
  )
  run('git', 'add', '.')
  const { status, output } = bin('lint-staged')
  assert.equal(status, 0, output)
  assert.equal(run('git', 'show', ':src/d.css').output, '.a {\n  color: red;\n}\n')
  assert.match(run('git', 'show', ':src/e.vue').output, /const a = 'b'[^]*color: red;/)
})
