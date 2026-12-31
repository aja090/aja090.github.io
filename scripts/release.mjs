import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const env = {
  ...process.env,
  PORTFOLIO_ORIGIN: 'https://aseel.design',
  PORTFOLIO_PUBLIC: 'true',
}
const run = (...args) => execFileSync(process.execPath, args, { env, stdio: 'inherit' })
run('node_modules/next/dist/bin/next', 'build', '--webpack')
run('scripts/check-release.mjs', '--public')
writeFileSync('out/.nojekyll', '')
writeFileSync('out/CNAME', new URL(env.PORTFOLIO_ORIGIN).hostname + '\n')
