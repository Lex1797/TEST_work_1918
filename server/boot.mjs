import { spawn } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const distDirectory = dirname(fileURLToPath(import.meta.url))
const serverDirectory = join(distDirectory, 'server')
const port = process.env.PORT || '3000'

const server = spawn('dotnet', ['PersonalCalendar.Api.dll'], {
  cwd: serverDirectory,
  env: {
    ...process.env,
    ASPNETCORE_URLS: `http://0.0.0.0:${port}`,
  },
  stdio: 'inherit',
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.kill(signal))
}

server.on('error', (error) => {
  console.error('Не удалось запустить ASP.NET Core. Убедитесь, что установлен .NET 8 runtime.', error)
  process.exit(1)
})

server.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
    return
  }

  process.exit(code ?? 1)
})
