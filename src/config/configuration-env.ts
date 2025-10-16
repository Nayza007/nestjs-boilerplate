import { type DbConfig } from 'src/types'

export const envConfig = {
  PORT: String(process.env.PORT || '5000'),
  CORS: String(process.env.CORS || ''),
  JWT_SECRET: String(process.env.JWT_SECRET || ''),
  THROTTLER_TTL_MS: Number(process.env.THROTTLER_TTL_MS || 60000),
  THROTTLER_LIMIT: Number(process.env.THROTTLER_LIMIT || 100),
  AXIOS_TIMEOUT_MS: Number(process.env.AXIOS_TIMEOUT_MS || 30000),
}

export const defaultDbConfig: DbConfig = {
  DEFAULT: '',
}
