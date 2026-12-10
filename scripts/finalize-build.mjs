import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  renameSync,
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const installDirectory = join(projectRoot, 'dist')
const distDirectory = process.argv[2] ? resolve(process.argv[2]) : installDirectory
const publicDirectory = join(distDirectory, 'public')
const serverDirectory = join(distDirectory, 'server')
const webRoot = join(serverDirectory, 'wwwroot')

if (!existsSync(join(publicDirectory, 'index.html'))) {
  throw new Error('dist/public/index.html is missing. Run the client build first.')
}

if (!existsSync(join(serverDirectory, 'PersonalCalendar.Api.dll'))) {
  throw new Error('dist/server/PersonalCalendar.Api.dll is missing. Run the .NET publish first.')
}

function copyFile(source, destination) {
  const temporaryPath = `${destination}.copy-${process.pid}`
  copyFileSync(source, temporaryPath)
  renameSync(temporaryPath, destination)
}

copyFile(join(projectRoot, 'server', 'boot.mjs'), join(distDirectory, 'boot.js'))

function copyDirectory(source, destination) {
  mkdirSync(destination, { recursive: true })
  for (const entry of readdirSync(source, { withFileTypes: true })) {
    const sourcePath = join(source, entry.name)
    const destinationPath = join(destination, entry.name)
    if (entry.isDirectory()) {
      copyDirectory(sourcePath, destinationPath)
    } else {
      copyFile(sourcePath, destinationPath)
    }
  }
}

copyDirectory(join(projectRoot, 'public'), publicDirectory)
copyDirectory(publicDirectory, webRoot)

if (distDirectory !== installDirectory) {
  copyDirectory(distDirectory, installDirectory)
}

console.log('Production entry: dist/boot.js')
console.log('Static frontend: dist/public/index.html')
console.log('ASP.NET Core application: dist/server/PersonalCalendar.Api.dll')
