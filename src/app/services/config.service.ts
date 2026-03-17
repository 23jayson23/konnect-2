import { HttpClient } from '@angular/common/http'
import { Injectable } from '@angular/core'
import { firstValueFrom } from 'rxjs'
import { default as envConfig } from 'src/assets/config/env.json'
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

  loadAppConfig(): Promise<void> {
    this.appConfig = envConfig
    return this.loadAppMetadata()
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
    return this.metaConfig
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

  loadAppMetadata(): Promise<void> {
    const program = this.appConfig?.program || 'konnect-kontrol'
    const metadataUrl = `assets/branding/${program}/config/metadata.json`

    return firstValueFrom(this.http.get(metadataUrl))
      .then((data: any) => {
        this.metaConfig = data
      })
      .catch((err) => {
        console.warn(`Failed to load metadata from ${metadataUrl}, using fallback.`, err)
        this.metaConfig = {
          client: program,
          title: '',
          home: { title: '' },
          receipt: { title: '' },
          footer: { copyright: '', privacy: '' },
        }
      })
  }

  getMetadataConfig() {
    return this.metaConfig ? this.metaConfig : ''
  }

  loadStyle(styleName: string) {
    // Branding styles are now bundled directly into global.scss via src/branding/_active.scss
    // No separate CSS file to load at runtime
  }
}
