import { HttpClient } from '@angular/common/http'
import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'

@Injectable()
export class ConfigService {
  private appConfig
  public metaConfig
  private CMSDetails = [
    {
      program: 'ardent',
      code: 'ARDENT',
      version: 'V1',
    },
    {
      program: 'ardent-bmm',
      code: 'ARDENT',
      version: 'V1',
    },
    {
      program: 'konami',
      code: 'SYNKROSV2',
      version: 'v2',
    },
    {
      program: 'acres',
      code: 'ACRESV3',
      version: 'v3',
    },
    {
      program: 'lnw-sds',
      code: 'LNW',
      version: 'V1',
    },
    {
      program: 'kgi-gli',
      code: 'SYNKROSV2',
      version: 'V2',
    },
  ]

  reportList = [
    {
      reportName: 'UserAccessLogs_REPORT_TIME',
      reportDescription: 'User Access Logs',
    },
    {
      reportName: 'CashierSummaryReports_REPORT_TIME',
      reportDescription: 'Cashier Summary Report',
    },
    {
      reportName: 'LiabilityReports_REPORT_TIME',
      reportDescription: 'Liability Report',
    },
    {
      reportName: 'SystemAlterationLog_REPORT_TIME',
      reportDescription: 'System Alteration Report/Log',
    },
    {
      reportName: 'DataAlterationLog_REPORT_TIME',
      reportDescription: 'Data Alteration Log Report',
    },
    {
      reportName: 'ExceptionReport/Log_REPORT_TIME',
      reportDescription: 'Exception Report/Log',
    },
    {
      reportName: 'WageringBalanceSummaryPerAccount_REPORT_TIME',
      reportDescription: 'Wagering Balance Summary Report (Per Account)',
    },
    {
      reportName: 'WageringDetailedReportPerAccount_REPORT_TIME',
      reportDescription: 'Wagering Balance Detailed Report (Per Account)',
    },
    {
      reportName: 'WageringBalanceSummaryOverall_REPORT_TIME',
      reportDescription: 'Wagering Balance Summary Report (Overall)',
    },
    {
      reportName: 'PlayerAccountDetails_REPORT_TIME',
      reportDescription: '-1',
    },
    {
      reportName: 'PlayerAccountSummary_REPORT_TIME',
      reportDescription: '-1',
    },
    {
      reportName: 'WatSummaryReportByGamingArea_REPORT_TIME',
      reportDescription: 'Wagering Account Transfer Summary Report (Gaming Area)',
    },
    {
      reportName: 'WatSummaryReportOverall_REPORT_TIME',
      reportDescription: 'Wagering Account Transfer Summary Report (Overall)',
    },
    {
      reportName: 'WatDetailReport_REPORT_TIME',
      reportDescription: 'Wagering Account Transfer Detail Report (Gaming Area)',
    },
    {
      reportName: 'LiabilityReportSummary_REPORT_TIME',
      reportDescription: 'Liability Report (Old report)',
    },
    {
      reportName: 'ActivityReport_REPORT_TIME',
      reportDescription: 'Player Activity Report',
    },
    {
      reportName: 'ActivityReportSummary_REPORT_TIME',
      reportDescription: 'Patron / Player Account Summary Report',
    },
    {
      reportName: 'WAT_In_Recon_REPORT_TIME',
      reportDescription: 'WAT-In Recon Report',
    },
    {
      reportName: 'WAT_Out_Recon_REPORT_TIME',
      reportDescription: 'WAT-Out Recon Report',
    },
    {
      reportName: 'SystemErrorAndException_REPORT_TIME',
      reportDescription: 'System Errors and Exception',
    },
    {
      reportName: 'FailedTransaction_REPORT_TIME',
      reportDescription: 'Failed Transactions Report',
    },
    {
      reportName: 'AuditTrail_REPORT_TIME',
      reportDescription: 'Audit Trail Report',
    },
    {
      reportName: 'CashlessMonthEndRecon_REPORT_TIME',
      reportDescription: 'Cashless Month End Recon Report',
    },
    {
      reportName: 'CashierTransaction_REPORT_TIME',
      reportDescription: 'Cashier Transaction Report',
    },
    {
      reportName: 'CashierDetailedReports_REPORT_TIME',
      reportDescription: 'Cashier Detail Reports',
    },
    {
      reportName: 'PlayerStatusChange_REPORT_TIME',
      reportDescription: 'PlayerS Status Change Report',
    },
    {
      reportName: 'LimitActivity_REPORT_TIME',
      reportDescription: 'Limit Activity Report',
    },
    {
      reportName: 'DetailedPlayerActivity_REPORT_TIME',
      reportDescription: 'Patron / Player Account Detailed Report',
    },
    {
      reportName: 'PlayerSession_REPORT_TIME',
      reportDescription: '-1',
    },
    {
      reportName: 'TransactionSession_REPORT_TIME',
      reportDescription: '-1',
    },
    {
      reportName: 'PatronInfoSessionReport_REPORT_TIME',
      reportDescription: 'Player Session Report',
    },
    {
      reportName: 'ExceededDailyTransfer_REPORT_TIME',
      reportDescription: 'Exceeded Daily Transfer Report',
    },
    {
      reportName: 'CashierAdjustment_REPORT_TIME',
      reportDescription: 'Cashier Adjustment Report',
    },
  ]

  constructor(private http: HttpClient) {}

  getReportList() {
    return this.reportList
  }

  loadAppConfig() {
    return this.http
      .get('/assets/config/env.json')
      .toPromise()
      .then(data => {
        this.appConfig = data
        this.loadAppMetadata()
      })
      .catch((response: any) => {
        console.log(`Failed to load the config file`)
      })
  }

  getProgramVersion() {
    return this.appConfig.version
  }

  getVersion() {
    return '.01(J)'
  }

  getConfig() {
    return this.appConfig ? this.appConfig : ''
  }

  getAppMetadata(): Observable<any> {
    return this.http.get('/assets/config/metadata.json')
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
      cms = this.CMSDetails.filter(c => {
        return c.program == this.appConfig.program
      })
    } else {
      cms = []
    }
    return cms ? cms[0] : []
  }

  loadAppMetadata() {
    return this.http
      .get('/assets/config/metadata.json')
      .toPromise()
      .then(data => {
        this.metaConfig = data
        this.loadStyle(this.metaConfig.client)
      })
      .catch((response: any) => {
        console.log(`Failed to load the config file`)
      })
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
