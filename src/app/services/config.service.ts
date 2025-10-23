import { HttpClient } from '@angular/common/http'
import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { default as envConfig } from 'src/assets/config/env.json'
import { default as metaConfig } from 'src/assets/config/metadata.json'
import { reportConfig } from '../pages/reports/reports-config'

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
    let cms = [
      {
        program: '',
        code: '',
        version: '',
      },
    ]
    if (this.appConfig) {
      cms = this.appConfig
    } else {
      cms = []
    }
    return cms ? cms[0] : []
  }

  loadAppMetadata() {
    this.metaConfig = metaConfig
    this.loadStyle(this.metaConfig.client)
  }
  getMetadataConfig() {
    return this.metaConfig ? this.metaConfig : ''
  }

  loadStyle(styleName: string) {
    const head = document.getElementsByTagName('head')[0]
    let themeLink = document.getElementById('client-theme') as HTMLLinkElement
    if (themeLink) {
      themeLink.href = `${styleName}.css`
    } else {
      const style = document.createElement('link')
      style.rel = 'stylesheet'
      style.href = `${styleName}.css`

      head.appendChild(style)
    }
  }
}
