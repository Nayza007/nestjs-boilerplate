import { type defaultDbConfig, type envConfig } from './configuration-env'

declare global {
  type AppConfig = typeof envConfig & typeof defaultDbConfig
  type AppConfigKey = keyof AppConfig
}
