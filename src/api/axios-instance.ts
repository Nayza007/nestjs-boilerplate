import { Injectable } from '@nestjs/common'
import axios, { AxiosRequestConfig } from 'axios'

import { ConfigService } from 'src/config/config.service'

@Injectable()
export class AxiosInstance {
  private timeout: number

  constructor(private readonly configService: ConfigService) {
    this.timeout = this.configService.get('AXIOS_TIMEOUT_MS')
  }

  public axiosInstance(config: AxiosRequestConfig) {
    return axios.create({
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: this.timeout,
      ...config,
    })
  }
}
