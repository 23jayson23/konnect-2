import { HttpClient } from '@angular/common/http'
import { Injectable } from '@angular/core'
import { default as envConfig } from 'src/assets/config/env.json'
import { default as metaConfig } from 'src/assets/config/metadata.json'
import { reportConfig } from '../pages/koin-life/reports/reports-config'

@Injectable()
export class ConfigService {
  private appConfig
  public metaConfig

  reportList = reportConfig

  constructor(private http: HttpClient) {}

  getReportList() {
    return this.reportList
  }

  loadAppConfig() {
    this.appConfig = envConfig
    this.loadAppMetadata()
  }

  getProgramVersion() {
    return this.appConfig.version
  }

  getVersion() {
    return ''
  }

  getConfig() {
    return this.appConfig ? this.appConfig : ''
  }

  getAppMetadata() {
    return metaConfig
  }

  getCMS() {
    return (
      this.appConfig || {
        program: '',
        code: '',
        version: '',
      }
    )
  }

  loadAppMetadata() {
    this.metaConfig = metaConfig
    this.loadStyle(this.metaConfig.client)
  }
  getMetadataConfig() {
    return this.metaConfig ? this.metaConfig : ''
  }

  loadStyle(styleName: string) {
    // Branding styles are now bundled directly into global.scss via src/branding/_active.scss
    // No separate CSS file to load at runtime
  }
}
