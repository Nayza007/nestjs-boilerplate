import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common'
import { PrismaClient } from '@prisma/client'

//info: singleton

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name)

  public async onModuleInit() {
    await this.$connect()
  }

  public async onModuleDestroy() {
    await this.$disconnect()
  }
}
