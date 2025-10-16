import { Injectable, type OnModuleInit } from '@nestjs/common'
import { ConfigService as NestConfigService } from '@nestjs/config'
import { Cron, CronExpression } from '@nestjs/schedule'

import { PrismaService } from 'src/share/prisma.service'

import { defaultDbConfig, envConfig } from './configuration-env'

@Injectable()
export class ConfigService extends NestConfigService implements OnModuleInit {
  private configValues: Partial<AppConfig> = {
    ...envConfig,
    ...defaultDbConfig,
  }

  constructor(private readonly prisma: PrismaService) {
    super()
  }

  async onModuleInit() {
    await this.reloadDbConfig()
  }

  @Cron(CronExpression.EVERY_10_MINUTES)
  async autoReload(): Promise<void> {
    await this.reloadDbConfig()
  }

  async reloadDbConfig(): Promise<void> {
    const configs = [] //INFO: master config db

    const newConfigValues: Partial<AppConfig> = { ...envConfig, ...defaultDbConfig }
    for (const { configKey, configValue } of configs) {
      newConfigValues[configKey] = configValue
    }

    this.configValues = newConfigValues
  }

  get<K extends AppConfigKey>(key: K): AppConfig[K] {
    if (this.configValues[key] !== undefined) {
      return this.configValues[key] as AppConfig[K]
    }
    return super.get(key) // Fallback to .env or other sources
  }
}
