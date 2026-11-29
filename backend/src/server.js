import { buildApp } from './bootstrap.js'
import { readConfig } from './config/env.js'

let config
try {
  config = readConfig()
} catch (error) {
  console.error(error.message)
  process.exit(1)
}

buildApp(config).listen(config.port, (error) => {
  if (error) {
    console.error(`Impossible d'écouter sur le port ${config.port} : ${error.message}`)
    process.exit(1)
  }
  console.log(`API SmartRent prête sur http://localhost:${config.port}/api/health`)
})
