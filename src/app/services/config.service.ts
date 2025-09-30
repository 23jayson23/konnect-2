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
      walletId: '',
    },
    {
      program: 'ardent-bmm',
      code: 'ARDENT',
      version: 'V1',
      walletId: '',
    },
    {
      program: 'konami',
      code: 'SYNKROSV2',
      version: 'v2',
      walletId: '',
    },
    {
      program: 'acres',
      code: 'ACRESV3',
      version: 'v3',
      walletId: '',
    },
    {
      program: 'lnw-sds',
      code: 'LNW',
      version: 'V1',
      walletId: '',
    },
    {
      program: 'kgi-gli',
      code: 'KONAMI',
      version: 'V3',
      walletId: 'KOIN',
    },
    {
      program: 'gli',
      code: 'KONAMI',
      version: 'V3',
      walletId: 'KOIN',
    },
    {
      program: 'golden',
      code: 'KONAMI',
      version: 'V3',
      walletId: 'KOIN',
    },
    {
      program: 'morongo',
      code: 'KONAMI',
      version: 'V3',
      walletId: 'KOIN',
    },
    {
      program: 'pauma',
      code: 'KONAMI',
      version: 'V3',
      walletId: 'KOIN',
    },
    {
      program: 'konami-gli',
      code: 'KONAMI',
      version: 'V3',
      walletId: 'KOIN',
    },
    {
      program: 'eclipse',
      code: 'KONAMI',
      version: 'V3',
      walletId: 'KOIN',
    },
  ]

  reportList = [
    {
      reportName: 'UserAccessLogs_REPORT_TIME',
      reportDescription: 'User Access Logs',
      reportId: '12',
    },
    {
      reportName: 'CashierSummaryReports_REPORT_TIME',
      reportDescription: 'Cashier Summary Report',
      reportId: '23',
    },
    {
      reportName: 'LiabilityReports_REPORT_TIME',
      reportDescription: 'Liability Report',
      reportId: '15',
    },
    {
      reportName: 'SystemAlterationLog_REPORT_TIME',
      reportDescription: 'System Alteration Report/Log',
      reportId: '8',
    },
    {
      reportName: 'DataAlterationLog_REPORT_TIME',
      reportDescription: 'Data Alteration Log Report',
      reportId: '-1',
    },
    {
      reportName: 'ExceptionReport/Log_REPORT_TIME',
      reportDescription: 'Exception Report/Log',
      reportId: '13',
    },
    {
      reportName: 'WageringBalanceSummaryPerAccount_REPORT_TIME',
      reportDescription: 'Wagering Balance Summary Report (Per Account)',
      reportId: '3',
    },
    {
      reportName: 'WageringDetailedReportPerAccount_REPORT_TIME',
      reportDescription: 'Wagering Balance Detailed Report (Per Account)',
      reportId: '2',
    },
    {
      reportName: 'WageringBalanceSummaryOverall_REPORT_TIME',
      reportDescription: 'Wagering Balance Summary Report (Overall)',
      reportId: '1',
    },
    {
      reportName: 'PlayerAccountDetails_REPORT_TIME',
      reportDescription: '-1',
      reportId: '-1',
    },
    {
      reportName: 'PlayerAccountSummary_REPORT_TIME',
      reportDescription: '-1',
      reportId: '-1',
    },
    {
      reportName: 'WatSummaryReportByGamingArea_REPORT_TIME',
      reportDescription: 'Wagering Account Transfer Summary Report (Gaming Area)',
      reportId: '10',
    },
    {
      reportName: 'WatSummaryReportOverall_REPORT_TIME',
      reportDescription: 'Wagering Account Transfer Summary Report (Overall)',
      reportId: '11',
    },
    {
      reportName: 'WatDetailReport_REPORT_TIME',
      reportDescription: 'Wagering Account Transfer Detail Report (Gaming Area)',
      reportId: '9',
    },
    {
      reportName: 'LiabilityReportSummary_REPORT_TIME',
      reportDescription: 'Liability Report (Old report)',
      reportId: '-1',
    },
    {
      reportName: 'ActivityReport_REPORT_TIME',
      reportDescription: 'Player Activity Report',
      reportId: '14',
    },
    {
      reportName: 'ActivityReportSummary_REPORT_TIME',
      reportDescription: 'Patron / Player Account Summary Report',
      reportId: '4',
    },
    {
      reportName: 'WAT_In_Recon_REPORT_TIME',
      reportDescription: 'WAT-In Recon Report',
      reportId: '16',
    },
    {
      reportName: 'WAT_Out_Recon_REPORT_TIME',
      reportDescription: 'WAT-Out Recon Report',
      reportId: '17',
    },
    {
      reportName: 'SystemErrorAndException_REPORT_TIME',
      reportDescription: 'System Errors and Exception',
      reportId: '19',
    },
    {
      reportName: 'FailedTransaction_REPORT_TIME',
      reportDescription: 'Failed Transactions Report',
      reportId: '18',
    },
    {
      reportName: 'AuditTrail_REPORT_TIME',
      reportDescription: 'Audit Trail Report',
      reportId: '20',
    },
    {
      reportName: 'CashlessMonthEndRecon_REPORT_TIME',
      reportDescription: 'Cashless Month End Recon Report',
      reportId: '21',
    },
    {
      reportName: 'CashierTransaction_REPORT_TIME',
      reportDescription: 'Cashier Transaction Report',
      reportId: '22',
    },
    {
      reportName: 'CashierDetailedReports_REPORT_TIME',
      reportDescription: 'Cashier Detail Reports',
      reportId: '7',
    },
    {
      reportName: 'PlayerStatusChange_REPORT_TIME',
      reportDescription: 'Player Status Change Report',
      reportId: '25',
    },
    {
      reportName: 'LimitActivity_REPORT_TIME',
      reportDescription: 'Limit Activity Report',
      reportId: '24',
    },
    {
      reportName: 'DetailedPlayerActivity_REPORT_TIME',
      reportDescription: 'Patron / Player Account Detailed Report',
      reportId: '5',
    },
    {
      reportName: 'PlayerSession_REPORT_TIME',
      reportDescription: '-1',
      reportId: '-1',
    },
    {
      reportName: 'TransactionSession_REPORT_TIME',
      reportDescription: '-1',
      reportId: '-1',
    },
    {
      reportName: 'PatronInfoSessionReport_REPORT_TIME',
      reportDescription: 'Player Session Report',
      reportId: '26',
    },
    {
      reportName: 'ExceededDailyTransfer_REPORT_TIME',
      reportDescription: 'Exceeded Daily Transfer Report',
      reportId: '27',
    },
    {
      reportName: 'CashierAdjustment_REPORT_TIME',
      reportDescription: 'Cashier Adjustment Report',
      reportId: '28',
    },
    {
      reportName: 'CustomerActivity_REPORT_TIME',
      reportDescription: 'KOD Customer Activity Report',
      reportId: '29',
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
    return ''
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
