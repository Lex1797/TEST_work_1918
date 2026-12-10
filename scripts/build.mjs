import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const temporaryDist = mkdtempSync(join(tmpdir(), 'personal-calendar-dist-'))
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: projectRoot,
    stdio: 'inherit',
    env: process.env,
  })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

try {
  run(npmCommand, [
    'run',
    'build:client',
    '--',
    '--outDir',
    join(temporaryDist, 'public'),
    '--emptyOutDir',
  ])
  run('dotnet', [
    'publish',
    'server/PersonalCalendar.Api.csproj',
    '-c',
    'Release',
    '-o',
    join(temporaryDist, 'server'),
    '-p:Version=1.0.0',
    '-p:VersionPrefix=1.0.0',
  ])
  run(process.execPath, ['scripts/finalize-build.mjs', temporaryDist])
} finally {
  rmSync(temporaryDist, { recursive: true, force: true })
}
