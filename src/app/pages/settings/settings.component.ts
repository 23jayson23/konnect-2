// import { Observable } from 'rxjs'
// import { MapLoaderService } from './../../services/map.loader'
import { NzNotificationService, NzRadioGroupComponent } from 'ng-zorro-antd'
import { settingsService } from './../../services/settings/index'
import { AfterViewInit, Component, OnInit } from '@angular/core'
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal'
import * as moment from 'moment'
import Fuse from 'fuse.js'
import { Permission } from 'src/app/services/permission/index'
import { MiscFunctions } from 'src/app/misc/index'
import { MapsAPILoader } from '@agm/core'
import { ConfigService } from 'src/app/services/config.service'
// import { parse } from 'path'
import { LocalService } from 'src/app/services/local.service'
import { IdleTimeoutService } from 'src/app/services/idle-timeout.service'
import { CurrencyPipe } from '@angular/common'
import { ReportDate } from 'src/app/services/date.service'

declare const google
@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
})
export class SettingsComponent implements OnInit {
  seDayLimit: string = '30'
  rgHourLimit: string = '30'
  rgDayLimit: string = '30'
  kycToggle: boolean = false
  isEdit: boolean = false
  approval: boolean = false
  approval_num = '2'
  viewUnderwriting: boolean = false
  map: any
  drawingManager: any
  _myPolygon: any
  timezone: any
  all_overlays = []
  current_overlays = []
  getPaymentTypeArray = []
  getpaymentPayload: any[] = []
  timezoneList = []
  ipAddress = []
  filteredIpAddress = []
  versionList = []
  addIPModal = false
  newIPAddress: any
  newIPDesc: any
  newIPStat: any
  newIPStats: any
  ipEdit: any
  limitChangeEffectivity: any
  LimitDays: any
  DateNow: any
  DateRestriction: any
  EnterDays: any
  sDayAllowIncrease: any
  sDayAllowDecrease: any
  limitChangeRestriction: boolean = false
  sDaySettings: boolean = false
  infoMessage = ''
  enableIP = false
  enableSelfIP = false
  enableGeo = false
  ChangeRgEffectivity = false
  ChangeSameDaySettings = false
  ChangeAllowIncrease = false
  ChangeAllowDecrease = false
  ChangeRgRestriction = false
  notifSettings = {
    NOTIFICATION_SENDER_KEY: '',
    NOTIFICATION_SENDER_EMAIL_ADDRESS: '',
    NOTIFICATION_NEW_TEMPLATE_ID: '',
    NOTIFICATION_FORGOT_PASSWORD_ID: '',
    NOTIFICATION_FORGOT_PASSWORD_URL: '',
  }
  existingDraw: any
  disabled = {
    AtleastLowerCase: false,
    AtleastUpperCase: false,
    AtleastNumber: false,
    AtleastSpecialCharacter: false,
  }
  makePaymentForm: any = {
    amount: '0.00',
    whole: '',
    decimal: '',
  }
  loginSettings = {}
  patronId = ''
  version: any = ''
  uwg: any = {
    isBankLinked: '',
    isOFAC: '',
    hotAddress: '',
    cardTier: '',
    age: '',
    THEO: '',
    vantageScore: '',
    incomePerMonth: '',
    verifiedModeledIncome: '',
    monthsInPlayersClub: '',
  }
  card_tier_opt = []
  required_uwg: boolean = true
  simulate_response: any = {
    Response: '',
    RuleName: '',
    Message: '',
  }
  origAuthSettings = {}
  perimeters = []
  statColors: any = []
  perimeterShapes = []
  authSettings = {
    LoginType: '',
    USERNAME_LABEL: '',
    PASSWORD_LABEL: '',
    PASSWORD_TYPE: '',
    PASSWORD_MIN_CHAR: '',
    PASSWORD_MAX_CHAR: '',
    PASSWORD_AL_NUMBER: 0,
    PASSWORD_AL_SML_LETTER: 0,
    PASSWORD_AL_CAP_LETTER: 0,
    PASSWORD_AL_SPL_CHAR: 0,
    MULTI_SESSION: '',
    SESSION_TIMEOUT: '',
    MAX_ATTEMP: '',
    USER_LOCK_TIMEOUT: '',
    DAYS_LAST_PASSWORD: '',
  }
  selectMap: any
  keyword: any = ''
  ipCols = [
    {
      title: 'IP Address',
      dataIndex: 'IPAddress',
      sortFn: (a, b) => a.iP_ADDRESS.localeCompare(b.iP_ADDRESS),
    },
    {
      title: 'Description',
      dataIndex: 'Description',
      sortFn: (a, b) => a.description.localeCompare(b.description),
    },
    {
      title: 'Date Transaction',
      dataIndex: 'CreateDate',
      sortFn: (a, b) => a.CreateDate.localeCompare(b.CreateDate),
    },
    {
      title: 'Processed By',
      dataIndex: 'CreateBy',
      sortFn: (a, b) => a.processeD_BY.localeCompare(b.processeD_BY),
    },
  ]
  ReportingTimeColumn = [
    {
      title: 'Report Name',
      dataIndex: 'reportName',
      class: 'text-center',
    },
    {
      title: 'Report Time',
      dataIndex: 'reportTime',
      class: 'text-center',
    },
  ]
  GlobalLimitsTitle = [
    {
      title: 'GameType',
      class: 'text-gray-7 text-uppercase text-bold text-right',
    },
    {
      title: 'Daily',
      class: 'text-gray-7 text-uppercase text-bold text-right',
    },
    // {
    //   title: ' ',
    //   // title: 'Weekly',
    //   class: 'text-gray-7 text-uppercase text-bold',
    // },
    // {
    //   title: '',
    //   // title: 'Monthly',
    //   class: 'text-gray-7 text-uppercase text-bold',
    // },
  ]
  kycDocuments: any = [
    {
      name: 'Signed Terms and Agreement',
      playerDocType: 'TERMS',
      icon: '../assets/icons/icon-note-green.svg',
      docStatus: 'Not Uploaded',
      isRequired: '',
      status: 'pending',
    },
    {
      name: 'CWA Agreement',
      playerDocType: 'CWA',
      icon: '../assets/icons/icon-note-green.svg',
      docStatus: 'Not Uploaded',
      isRequired: '',
      status: 'pending',
    },
    {
      name: 'Player Signature',
      playerDocType: 'SIGNATURE',
      icon: '../assets/icons/icon-signature-green.svg',
      docStatus: 'Not Uploaded',
      isRequired: '',
      status: 'pending',
    },
    {
      name: 'Selfie Photo',
      playerDocType: 'SELFIE',
      icon: '../assets/icons/icon-smile-green.svg',
      docStatus: 'Not Uploaded',
      isRequired: '',
      status: 'pending',
    },
    {
      name: 'ID Capture Back',
      playerDocType: 'ID_BACK',
      icon: '../assets/icons/icon-id-green.svg',
      docStatus: 'Not Uploaded',
      isRequired: '',
      status: 'pending',
    },
    {
      name: 'ID Capture Front',
      playerDocType: 'ID_FRONT',
      icon: '../assets/icons/icon-id-green.svg',
      docStatus: 'Not Uploaded',
      isRequired: '',
      status: 'pending',
    },
    {
      name: 'Dynamic Knowledge Based Authentication',
      playerDocType: 'OOW',
      icon: '../assets/icons/icon-oow.svg',
      docStatus: 'Not Uploaded',
      isRequired: '',
      status: 'pending',
    },
  ]
  kycDocumentsAPI: any = []
  filtered_ReportingTimeColumn: any = []

  message = ''
  showAlert = false
  showLocationUpdate = false
  zoom = 15
  lat: number
  long: number
  pointList: {
    lat: number
    lng: number
    long: number
    coordinates: number
  }[] = []
  selectedArea = 0
  selectedShape: any
  edit = false
  days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']
  cutoff = {
    TimeStart: '',
    TimeEnd: '',
    WeekDayStart: '',
    WeekTimeStart: '',
    WeekDayEnd: '',
    WeekTimeEnd: '',
  }
  pageSize = 10
  pageTotal = 0
  pageIndex = 1
  loading: boolean = false

  filtered_version = []
  filtered_uwg_fields = []
  versionHistory = [
    {
      title: 'Version Name',
      dataIndex: 'uD_VERSION_NAME',
      sortFn: (a, b) => a.uD_VERSION_NAME - b.uD_VERSION_NAME,
    },
    {
      title: 'Description',
      dataIndex: 'uD_DESCRIPTION',
      sortFn: (a, b) => a.uD_DESCRIPTION.localeCompare(b.uD_DESCRIPTION),
    },
    {
      title: 'Date of Approval',
      dataIndex: 'uD_DATE_APPROVAL',
      sortFn: (a, b) =>
        new Date(a.uD_DATE_APPROVAL).getTime() - new Date(b.uD_DATE_APPROVAL).getTime(),
    },
    {
      title: 'Date of Implementation',
      dataIndex: 'uD_DATE_IMPLEMENTATION',
      sortFn: (a, b) =>
        new Date(a.uD_DATE_IMPLEMENTATION).getTime() - new Date(b.uD_DATE_IMPLEMENTATION).getTime(),
    },
    {
      title: 'Date Created',
      dataIndex: 'uD_DATE_CREATED',
      sortOrder: 'ascend',
      sortFn: (a, b) =>
        new Date(a.uD_DATE_CREATED).getTime() - new Date(b.uD_DATE_CREATED).getTime(),
      sortDirections: ['ascend', null],
    },
    {
      title: 'Date Updated',
      dataIndex: 'uD_DATE_UPDATED',
      sortFn: (a, b) =>
        new Date(a.uD_DATE_UPDATED).getTime() - new Date(b.uD_DATE_UPDATED).getTime(),
    },
    {
      title: 'Status',
      dataIndex: 'uD_STATUS',
      sortFn: (a, b) => a.uD_STATUS.localeCompare(b.uD_STATUS),
    },
  ]
  underwritingSimulator: boolean = false
  underwritingSimulatorResult: boolean = false
  linelimit_read: boolean = false
  linelimit_edit: boolean = false
  reportDaySelected = ''
  metadata
  constructor(
    private settings: settingsService,
    private notification: NzNotificationService,
    private modal: NzModalService,
    public permission: Permission,
    public misc: MiscFunctions,
    private loader: MapsAPILoader,
    private config: ConfigService,
    private localService: LocalService,
    private idleService: IdleTimeoutService,
    public currencyPipe: CurrencyPipe,
    public reportDate: ReportDate,
  ) {}

  ngOnInit(): void {
    this.linelimit_read = this.permission.hasAccessTo('sett_line_activity', 'R')
    this.linelimit_edit = this.permission.hasAccessTo('sett_line_activity', 'E')
    let tabToSelect = 1
    if (this.permission.hasAccessTo('general', 'R')) {
      tabToSelect = 1
    } else if (this.permission.hasAccessTo('ip_whitelisting', 'R')) {
      tabToSelect = 2
    } else if (this.permission.hasAccessTo('authentication', 'R')) {
      tabToSelect = 3
    } else if (this.permission.hasAccessTo('notification', 'R')) {
      tabToSelect = 4
    } else if (this.permission.hasAccessTo('cut_off', 'R')) {
      tabToSelect = 6
    } else if (this.permission.hasAccessTo('reporting_time', 'R')) {
      tabToSelect = 10
    } else if (this.permission.hasAccessTo('global_limits', 'R')) {
      tabToSelect = 11
    } else if (this.permission.hasAccessTo('global_exclusion', 'R')) {
      tabToSelect = 12
    } else if (this.permission.hasAccessTo('responsible_gaming', 'R')) {
      tabToSelect = 13
    } else if (this.permission.hasAccessTo('responsible_gaming', 'R')) {
      tabToSelect = 14
    } else if (this.permission.hasAccessTo('transaction', 'R')) {
      tabToSelect = 15
    }
    this.clickTab(tabToSelect)
    // this.setCurrentPosition()
    this.metadata = this.config.getMetadataConfig()
    this.metadata.dashboard.doughnut.labels.map((l, i) => {
      this.statColors[l.toLowerCase()] = this.metadata.dashboard.doughnut.backgroundColors[i]
    })
    this.card_tier_opt =
      this.metadata.client == 'emerald'
        ? ['Emerald', 'Sapphire', 'Ruby', 'Jade', 'Jade+']
        : ['Select', 'Infinite', 'Iconic', 'Legend', 'Elite', 'Premier']
  }

  clickTab(id) {
    this.edit = false
    this.isEdit = false
    switch (id) {
      case 1:
        this.getCurrentTimezone()
        this.getTimezoneList()
        break
      case 2:
        this.loginSettings = this.permission.loginSettings()
        this.enableSelfIP = this.loginSettings['ALLOW_SELF_WHITELIST'] == 'true' ? true : false
        this.getCurrentIP()
        this.getIPAddress()
        this.keyword = ''
        break
      case 3:
        this.getAuthSettings()
        break
      case 4:
        this.getNotificationSettings()
        break
      case 5:
        this.getCurrentGeo()
        break
      case 6:
        this.getCurrentCutoff()
        break
      case 7:
        this.getUnderwritingVersions()
        break
      case 8:
        this.getCurrentCheckPayment()
        break
      case 9:
        this.getApprovalSetting()
        break
      case 10:
        this.getReportingTime()
        break
      case 11:
        this.getLimits()
        this.resetLimitsDefault()
        break
      case 12:
        this.getExclusion()
        break
      case 13:
        this.getLimitChangeEffectivity()
        this.getSameDaySettings()
        this.getAllowIncreaseLimit()
        this.getAllowDecreaseLimit()
        break
      case 14:
        this.getKYCDocuments()
        break
      case 15:
        this.getPaymentType()
        break
    }
  }

  // googleMap(){
  //   this.loader.load().then(() => {
  //     this.theRanchPolygon = new google.maps.Polygon({ paths: this.polygon });
  //   });
  // }
  getApprovalSetting() {
    return this.settings.getApprovalSettings().subscribe(async (data: any) => {
      this.approval_num = data.message
      this.approval = parseFloat(this.approval_num) > 1 ? true : false
    })
  }
  updateApproval() {
    this.approval_num = this.approval == false ? '1' : this.approval_num
    return this.settings
      .updateApprovalSettings({
        approvercount: this.approval_num.toString(),
      })
      .subscribe(
        async (data: any) => {
          this.notification.success('Success', data.message)
        },
        err => {
          this.notification.success('Error', err.message)
        },
      )
  }
  approvalChange(event) {
    this.approval = event
    this.approval_num = this.approval == true ? '2' : '1'
  }
  updateIP() {
    this.enableIP = !this.enableIP
    let status = this.enableIP ? 'enable' : 'disable'
    this.modal.confirm({
      nzWidth: '600',
      nzTitle: 'Confirm',
      nzContent: `Are you sure you want to <b>${status}</b> IP Whitelisting?`,
      nzOkText: 'Confirm',
      nzOnOk: () => {
        this.processIPSwitch()
      },
      nzOnCancel: () => {
        this.enableIP = !this.enableIP
      },
    })
  }
  processIPSwitch() {
    return this.settings.updateIP().subscribe(async (data: any) => {
      this.notification.success(
        'Success',
        'IP Whitelisting successfully ' + (this.enableIP ? 'enabled' : 'disabled'),
      )
      this.getCurrentIP()
    })
  }

  updateSelfIP() {
    this.enableSelfIP = !this.enableSelfIP
    let status = this.enableSelfIP ? 'enable' : 'disable'
    this.modal.confirm({
      nzWidth: '600',
      nzTitle: 'Confirm',
      nzContent: `Are you sure you want to <b>${status}</b> Self Whitelisting?`,
      nzOkText: 'Confirm',
      nzOnOk: () => {
        this.processSelfIPSwitch()
      },
      nzOnCancel: () => {
        this.enableSelfIP = !this.enableSelfIP
      },
    })
  }
  processSelfIPSwitch() {
    return this.settings.updateSelfIP().subscribe(async (data: any) => {
      this.notification.success(
        'Success',
        'Self Whitelisting successfully ' + (this.enableSelfIP ? 'enabled' : 'disabled'),
      )

      this.enableSelfIP = this.enableSelfIP
    })
  }

  updateGeo() {
    this.enableGeo = !this.enableGeo
    let status = this.enableGeo ? 'enable' : 'disable'
    this.modal.confirm({
      nzWidth: '600',
      nzTitle: 'Please Confirm',
      nzContent: `Do you want to <b>${status}</b> Geofence ?`,
      nzOkText: 'Confirm',
      nzOnOk: () => {
        this.processGeofence()
      },
      nzOnCancel: () => {
        this.enableGeo = !this.enableGeo
      },
    })
  }

  processGeofence() {
    return this.settings.updateGeo().subscribe(async (data: any) => {
      this.notification.success('Success', `${data.message}`)
      this.getCurrentGeo()
    })
  }

  getCurrentGeo() {
    return this.settings.getGeoStat().subscribe(async (data: any) => {
      this.enableGeo = data.data.settinG_VALUE == 'true' ? true : false
    })
  }

  getCurrentCutoff() {
    return this.settings.getCutOff().subscribe(async (data: any) => {
      this.cutoff = data.data
      let def = moment(new Date()).format('YYYY-MM-DD')
      this.cutoff.TimeStart =
        this.cutoff.TimeStart != '00:00:00' &&
        this.cutoff.TimeStart != '' &&
        this.cutoff.TimeStart != 'Invalid date'
          ? def + 'T' + this.cutoff[3].pas_value
          : def + 'T00:00:00'
      this.cutoff.TimeEnd =
        this.cutoff.TimeEnd != '00:00:00' &&
        this.cutoff.TimeEnd != '' &&
        this.cutoff.TimeEnd != 'Invalid date'
          ? def + 'T' + this.cutoff[4].pas_value
          : def + 'T00:00:00'
      this.cutoff.WeekTimeStart =
        this.cutoff.WeekTimeStart != '00:00:00' &&
        this.cutoff.WeekTimeStart != '' &&
        this.cutoff.WeekTimeStart != 'Invalid date'
          ? def + 'T' + this.cutoff[7].pas_value
          : def + 'T00:00:00'
      this.cutoff.WeekTimeEnd =
        this.cutoff.WeekTimeEnd != '00:00:00' &&
        this.cutoff.WeekTimeEnd != '' &&
        this.cutoff.WeekTimeEnd != 'Invalid date'
          ? def + 'T' + this.cutoff[8].pas_value
          : def + 'T00:00:00'
      this.cutoff.WeekDayStart = this.cutoff.WeekDayStart != '' ? this.cutoff[5].pas_value : ''
      this.cutoff.WeekDayEnd = this.cutoff.WeekDayEnd != '' ? this.cutoff[6].pas_value : ''

      this.reportDate.setTime({
        cutOffStartTime: this.cutoff.TimeStart,
        cutOffEndTime: this.cutoff.TimeEnd,
      })
    })
  }

  updateCutoff() {
    let data = []
    this.cutoff.TimeStart =
      this.cutoff.TimeStart != '00:00:00' &&
      this.cutoff.TimeStart != '' &&
      this.cutoff.TimeStart != 'Invalid date'
        ? moment(this.cutoff.TimeStart).format('HH:mm:ss')
        : '00:00:00'
    this.cutoff.TimeEnd =
      this.cutoff.TimeEnd != '00:00:00' &&
      this.cutoff.TimeEnd != '' &&
      this.cutoff.TimeEnd != 'Invalid date'
        ? moment(this.cutoff.TimeEnd).format('HH:mm:ss')
        : '00:00:00'
    this.cutoff.WeekTimeStart =
      this.cutoff.WeekTimeStart != '00:00:00' &&
      this.cutoff.WeekTimeStart != '' &&
      this.cutoff.WeekTimeStart != 'Invalid date'
        ? moment(this.cutoff.WeekTimeStart).format('HH:mm:ss')
        : '00:00:00'
    this.cutoff.WeekTimeEnd =
      this.cutoff.WeekTimeEnd != '00:00:00' &&
      this.cutoff.WeekTimeEnd != '' &&
      this.cutoff.WeekTimeEnd != 'Invalid date'
        ? moment(this.cutoff.WeekTimeEnd).format('HH:mm:ss')
        : '00:00:00'

    if (this.cutoff[3].pas_value != this.cutoff.TimeStart) {
      this.cutoff[3].pas_value = this.cutoff.TimeStart
      data.push(this.cutoff[3])
    }
    if (this.cutoff[4].pas_value != this.cutoff.TimeEnd) {
      this.cutoff[4].pas_value = this.cutoff.TimeEnd
      data.push(this.cutoff[4])
    }
    if (this.cutoff[5].pas_value != this.cutoff.WeekDayStart) {
      this.cutoff[5].pas_value = this.cutoff.WeekDayStart
      data.push(this.cutoff[5])
    }
    if (this.cutoff[6].pas_value != this.cutoff.WeekDayEnd) {
      this.cutoff[6].pas_value = this.cutoff.WeekDayEnd
      data.push(this.cutoff[6])
    }
    if (this.cutoff[7].pas_value != this.cutoff.WeekTimeStart) {
      this.cutoff[7].pas_value = this.cutoff.WeekTimeStart
      data.push(this.cutoff[7])
    }
    if (this.cutoff[8].pas_value != this.cutoff.WeekTimeEnd) {
      this.cutoff[8].pas_value = this.cutoff.WeekTimeEnd
      data.push(this.cutoff[8])
    }

    if (
      this.cutoff[3].pas_value == this.cutoff[4].pas_value ||
      this.cutoff[5].pas_value == this.cutoff[6].pas_value ||
      this.cutoff[7].pas_value == this.cutoff[8].pas_value
    ) {
      this.notification.error('Error', 'Start time and End time should not be the same')
      this.getCurrentCutoff()
    } else {
      return this.settings
        .updatetCutOff(data.length ? data : this.cutoff)
        .subscribe(async (data: any) => {
          this.notification.success('Success', `${data.message}`)
          this.getCurrentCutoff()
        })
    }
  }

  filterIpAddress() {
    const options = {
      tokenize: true,
      fieldNormWeight: 0,
      threshold: 0.0,
      location: 0,
      distance: 300,
      maxPatternLength: 32,
      minMatchCharLength: 1,
      ignoreLocation: true,
      keys: ['iP_ADDRESS', 'description', 'status', 'CreateDate', 'processeD_BY'],
    }

    const lists = this.ipAddress
    const fuse = new Fuse(lists, options)
    this.filteredIpAddress = this.keyword
      ? fuse.search(this.keyword).map(item => {
          return item.item
        })
      : lists
  }

  filterUnderwritingVersion() {
    if (this.keyword !== '') {
      const options = {
        tokenize: true,
        fieldNormWeight: 0,
        threshold: 0.0,
        location: 0,
        distance: 300,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        ignoreLocation: true,
        keys: [
          'VersionName',
          'VersionDescription',
          'DateOfApproval',
          'DateOfImplementation',
          'VersionCreateDate',
          'VersionUpdateDate',
          'VersionStatus',
        ],
      }

      const lists = this.versionList
      const fuse = new Fuse(lists, options)
      this.filtered_version = this.keyword
        ? fuse.search(this.keyword).map(item => {
            return item.item
          })
        : lists
    }
  }

  getUnderwritingFields(data) {
    this.filtered_uwg_fields = []
    return this.settings.getUnderwritingFields(data).subscribe(async (data: any) => {
      let fields = data.Data
      fields.map(d => {
        this.filtered_uwg_fields.push(d.ParameterName)
      })
    })
    // this.filtered_uwg_fields = ['isBankLinked', 'monthsInPlayersClub', 'vantageScore']
  }

  getUnderwritingVersions() {
    return this.settings.getUnderwritingVersions().subscribe(async (data: any) => {
      this.versionList = data.data
      this.filtered_version = this.versionList
    })
  }
  getTimezoneList() {
    return this.settings.getTimezoneList().subscribe(async (data: any) => {
      this.timezoneList = data.data
    })
  }

  getCurrentTimezone() {
    return this.settings.getCurrentTimezone().subscribe(async (data: any) => {
      this.timezone = data.data
    })
  }

  updateTimezone() {
    let tz = this.timezone.split(';')
    let data = {
      tzTime: tz[0],
      tzName: tz[1],
    }
    return this.settings.updateTimezone(data).subscribe(async (data: any) => {
      this.notification.success('Success', `${data.message}`)
      this.getCurrentTimezone()
    })
  }

  getCurrentIP() {
    return this.settings.getCurrentIP().subscribe(async (data: any) => {
      this.enableIP = data.data.settinG_VALUE == 'true' ? true : false
    })
  }

  getIPAddress() {
    return this.settings.getIPAddress().subscribe(async (data: any) => {
      this.ipAddress = data.data.map(v => {
        v.CreateDate = v.transactioN_DATE
        v.status = v.status == 'A' ? 'Active' : 'Inactive'
        return v
      })
      this.ipAddress.reverse()
      this.filteredIpAddress = this.ipAddress
    })
  }

  addIPAddress() {
    if (this.ipEdit) {
      return this.settings
        .updateIPAddress({
          ip: this.newIPAddress,
          desc: this.newIPDesc,
          id: this.ipEdit,
          stat: this.newIPStat == true ? 'A' : 'I',
        })
        .subscribe(
          async (data: any) => {
            this.notification.success('Success', `${data.message}`)
            this.getIPAddress()
            this.isIpValid = false
            this.isIpModified = false
            this.newIPAddress = false
            this.newIPDesc = false
            this.addIPModal = false
            this.newIPAddress = ''
            this.newIPDesc = ''
          },
          error => {
            this.notification.error('Error', `${error.error.message}`)
          },
        )
    } else {
      return this.settings
        .addIPAddress({
          ip: this.newIPAddress,
          desc: this.newIPDesc,
          date: new Date()
            .toLocaleString()
            .split(',')
            .join(''),
          processed_by: JSON.parse(this.localService.getJsonValue('userInfo')).data.username,
        })
        .subscribe(
          async (data: any) => {
            this.notification.success('Success', `${data.message}`)
            this.getIPAddress()
            this.addIPModal = false
            this.newIPAddress = ''
            this.newIPDesc = ''
          },
          error => {
            let err = error.error.message
            err =
              err == 'IPAddress already exist.' ? 'IP Address already exist.' : error.error.message
            this.notification.error('Error', `${err}`)
          },
        )
    }
  }

  deleteIPAddress(id) {
    return this.settings.deleteIPAddress(id).subscribe(async (data: any) => {
      this.notification.success('Success', `${data.message}`)
      this.getIPAddress()
    })
  }

  getNotificationSettings() {
    return this.settings.getNotificationSettings().subscribe(async (data: any) => {
      data.data.map(val => {
        this.notifSettings[val['settinG_CODE']] = val['settinG_VALUE']
      })
    })
  }

  updateNotification() {
    return this.settings
      .updateNotificationSettings(this.notifSettings)
      .subscribe(async (data: any) => {
        this.notification.success('Success', `${data.message}`)
        this.getNotificationSettings()
      })
  }

  getAuthSettings() {
    this.settings.getLoginType().subscribe(async (data: any) => {
      data.data.map(d => {
        if (d['pas_code'] == 'LOGIN') {
          this.authSettings.LoginType = d.pas_value
        }
      })
    })

    return this.settings.getAuthSettings().subscribe(async (data: any) => {
      data.data.map(d => {
        this.authSettings.LoginType == d.lS_LOGIN_TYPE
          ? (this.origAuthSettings[d.lS_CODE] = d.lS_VALUE)
          : !d.lS_LOGIN_TYPE
          ? d.lS_LOGIN_TYPE == '' && d.lS_CODE == 'MULTI_SESSION'
            ? (this.origAuthSettings[d.lS_CODE] = d.lS_VALUE)
            : ''
          : ''
      })
      this.authSettings.PASSWORD_AL_SML_LETTER = this.origAuthSettings['PASSWORD_AL_SML_LETTER']
      this.authSettings.PASSWORD_AL_NUMBER = this.origAuthSettings['PASSWORD_AL_NUMBER']
      this.authSettings.PASSWORD_AL_SPL_CHAR = this.origAuthSettings['PASSWORD_AL_SPL_CHAR']
      this.authSettings.PASSWORD_AL_CAP_LETTER = this.origAuthSettings['PASSWORD_AL_CAP_LETTER']
      this.authSettings.PASSWORD_TYPE = this.origAuthSettings['PASSWORD_TYPE']
      this.authSettings.MAX_ATTEMP = this.origAuthSettings['MAX_ATTEMP']
      this.authSettings.MULTI_SESSION = this.origAuthSettings['MULTI_SESSION']
      this.authSettings.SESSION_TIMEOUT = this.origAuthSettings['SESSION_TIMEOUT']
      this.authSettings.USERNAME_LABEL = this.origAuthSettings['USERNAME_LABEL']
      this.authSettings.PASSWORD_LABEL = this.origAuthSettings['PASSWORD_LABEL']
      this.authSettings.USER_LOCK_TIMEOUT = this.origAuthSettings['USER_LOCK_TIMEOUT']
      this.authSettings.DAYS_LAST_PASSWORD = this.origAuthSettings['DAYS_LAST_PASSWORD']
      this.authSettings.PASSWORD_MIN_CHAR = this.origAuthSettings['PASSWORD_MIN_CHAR']
      this.authSettings.PASSWORD_MAX_CHAR = this.origAuthSettings['PASSWORD_MAX_CHAR']
      this.authSettings.MULTI_SESSION = this.origAuthSettings['MULTI_SESSION']
    })
  }

  minMaxError = ''
  checkMinMax(changedValue) {
    if (changedValue == 'min') {
      if (
        parseInt(this.authSettings.PASSWORD_MAX_CHAR) <
        parseInt(this.authSettings.PASSWORD_MIN_CHAR)
      ) {
        return (this.minMaxError = 'You cannot enter a number higher than the maximum length.')
      }

      this.minMaxError = ''
    } else {
      if (
        parseInt(this.authSettings.PASSWORD_MIN_CHAR) >
        parseInt(this.authSettings.PASSWORD_MAX_CHAR)
      ) {
        return (this.minMaxError = 'You cannot enter a number less than the minimum length.')
      }

      this.minMaxError = ''
    }
  }

  updateAuthSettings() {
    if (this.minMaxError) {
      return this.notification.warning('Error', this.minMaxError)
    }
    let data = [
      {
        pas_id: '3',
        pas_code: 'LOGIN',
        pas_value: this.authSettings.LoginType,
      },
    ]
    return this.settings.updateLoginType(data).subscribe(
      async (x: any) => {
        this.settings.updateAuthSettings(this.authSettings).subscribe(async (data: any) => {
          this.edit = false
          this.notification.success('Success', `${data.message}`)
          if (this.authSettings.SESSION_TIMEOUT) {
            this.idleService.watcherEnd.subscribe()
            this.idleService.setIdle(this.authSettings.SESSION_TIMEOUT)
          }
          this.getAuthSettings()
        })
      },
      (error: any) => {
        this.notification.warning('Error', `${error.error.message}`)
      },
    )
  }

  confirmIPDelete(id, ip): void {
    this.modal.confirm({
      nzWidth: '600',
      nzTitle: 'Please Confirm',
      nzContent: `Do you want to delete this IP Address: <b>${ip}</b> ?`,
      nzOkText: 'Confirm',
      nzOnOk: () => {
        this.deleteIPAddress(id)
      },
    })
  }

  showAddIP(data?) {
    this.newIPAddress = this.newIPDesc = this.newIPStat = ''

    if (data) {
      this.newIPAddress = data.iP_ADDRESS
      this.newIPDesc = data.description
      this.newIPStat = this.newIPStats ? true : false
      this.ipEdit = data.id
    } else {
      this.ipEdit = ''
    }
    this.addIPModal = true
  }

  onMapReady(map) {
    this.setCurrentPosition(map)
  }

  setCurrentPosition(map) {
    this.pointList = []
    return
    // return this.settings.getPointLits().subscribe(
    //   async (data: any) => {
    //     this.lat = parseFloat(data.List[0].Lat)
    //     this.long = parseFloat(data.List[0].Long)
    //     this.pointList = data.List.map(item => {
    //       item.lat = parseFloat(item.Lat)
    //       item.lng = parseFloat(item.Long)
    //       item.coordinates = parseFloat(item.Coordinates)
    //       return item
    //     })
    //     this.initDrawingManager(map, 1)
    //   },
    //   err => {
    //     this.initDrawingManager(map, 2)
    //   },
    // )
  }

  updatePointList(path) {
    const len = path.getLength()
    for (let i = 0; i < len; i++) {
      this.pointList.push(path.getAt(i).toJSON())
    }
    this.selectedArea = google.maps.geometry.spherical.computeArea(path)
    let newPoint = []
    newPoint = this.pointList
    this.pointList = newPoint.map(item => {
      item.lat = item.lat.toString()
      item.long = item.lng.toString()
      item.coordinates = item.coordinates
        ? item.coordinates.toString()
        : this.selectedArea.toString()
      return item
    })
  }
  savePointList() {
    return this.settings.savePointLits(this.pointList).subscribe(
      async (data: any) => {
        this.notification.success('Success', `${data.message}`)
      },
      error => {
        if (error) {
          let err_msg = error.error ? error.error : error.errors.title
          this.notification.warning('Error', `${err_msg}`)
        }
      },
    )
  }

  initDrawingManager = (map: any, num) => {
    const self = this
    this.selectMap = map

    this.pointList.forEach(({ coordinates, ...rest }) => {
      this.perimeterShapes[coordinates] = this.perimeterShapes[coordinates] || {
        coordinates,
        series: [],
      }
      this.perimeterShapes[coordinates].series.push(rest)
    })
    for (var key in this.perimeterShapes) {
      this.existingDraw = new google.maps.Polygon({
        paths: this.perimeterShapes[key].series,
      })
      this.existingDraw.setMap(map)
      this.current_overlays.push(this.existingDraw)
    }
    const options = {
      drawingControl: true,
      drawingControlOptions: {
        drawingModes: ['polygon'],
      },
      // polygonOptions: {
      //   draggable: true,
      //   editable: true,
      // },
      // drawingMode: google.maps.drawing.OverlayType.POLYGON,
    }
    this.drawingManager = new google.maps.drawing.DrawingManager(options)
    this.drawingManager.setMap(map)
    google.maps.event.addListener(this.drawingManager, 'overlaycomplete', event => {
      if (event.type === google.maps.drawing.OverlayType.POLYGON) {
        this.all_overlays.push(event)
        this._myPolygon = event.overlay
        const paths = event.overlay.getPaths()
        for (let p = 0; p < paths.getLength(); p++) {
          google.maps.event.addListener(paths.getAt(p), 'set_at', () => {
            if (!event.overlay.drag) {
              self.updatePointList(event.overlay.getPath())
            }
          })
          google.maps.event.addListener(paths.getAt(p), 'insert_at', () => {
            self.updatePointList(event.overlay.getPath())
          })
          google.maps.event.addListener(paths.getAt(p), 'remove_at', () => {
            self.updatePointList(event.overlay.getPath())
          })
        }
        self.updatePointList(event.overlay.getPath())
      }
      if (event.type !== google.maps.drawing.OverlayType.MARKER) {
        self.drawingManager.setDrawingMode(null)
        // self.drawingManager.setOptions({
        //   drawingControl: false,
        // });
      }
    })
  }

  deletePerimeter() {
    if (this.pointList) {
      return this.settings.deletePerimeter().subscribe(
        async (data: any) => {
          this.notification.success('Success', `${data.message}`)
          this.pointList = []
          for (var i = 0; i < this.all_overlays.length; i++) {
            if (this.all_overlays[i].overlay) {
              this.all_overlays[i].overlay.setMap(null)
            }
          }
          this.all_overlays = []
          this.current_overlays.map(item => {
            item.setMap(null)
          })
        },
        error => {
          if (error) {
            let err_msg = error.error ? error.error : error.errors.title
            this.notification.warning('Error', `${err_msg}`)
          }
        },
      )
    }
  }
  changeStatus(e, data) {
    this.newIPStats = e
    return this.settings
      .updateIPStatus({
        ID: data.id,
        IP_ADDRESS: data.iP_ADDRESS,
        DESCRIPTION: data.description,
        STATUS: e ? 'A' : 'I',
      })
      .subscribe(
        async (data: any) => {
          this.notification.success(
            'Success',
            e ? 'IP Address successfully whitelisted' : 'IP Address successfully blocked ',
          )
        },
        error => {
          if (error) {
            let err_msg = error.error ? error.error.message : error.errors.title
            this.notification.warning('Error', `${err_msg}`)
          }
        },
      )
  }
  versionData: any = {
    VersionName: '',
    Base64Document: '',
  }
  openUnderwriting(data) {
    this.viewUnderwriting = true
    this.versionData = data
  }
  checkpayment_stat: any = 'false'

  updateCheckpayment(event) {
    this.checkpayment_stat = event
    let status = event == true ? 'enable' : 'disable'
    let tooltiptitle =
      event == true
        ? 'Transactions will be posted to Synkros. Post check page will be disabled.'
        : 'Transactions will be completed through the Post Check page.'
    this.modal.confirm({
      nzWidth: '600',
      nzTitle: 'Confirm',
      nzContent: `Are you sure you want to <b>${status}</b> Check Payment? <br><br><b>${tooltiptitle}</b>`,
      nzOkText: 'Confirm',
      nzOnOk: () => {
        this.processCheckPayment()
      },
      nzOnCancel: () => {
        this.getCurrentCheckPayment()
      },
    })
  }
  processCheckPayment() {
    return this.settings
      .updateCheckPayment(this.checkpayment_stat)
      .subscribe(async (event: any) => {
        this.notification.success('Success', event.message)
        this.getCurrentCheckPayment()
      })
  }
  getCurrentCheckPayment() {
    return this.settings.getCurrentCheckPayment().subscribe(
      async (event: any) => {
        this.checkpayment_stat = event.isSuccess
      },
      err => {
        this.checkpayment_stat = err.error.isSuccess
      },
    )
  }
  simulateUnderwriting() {
    if (this.uwg.incomePerMonth)
      this.uwg.incomePerMonth = this.uwg.incomePerMonth.replace(/,/gi, '')
    let params = {
      VersionName: this.version,
      PatronID: this.uwg.PatronID ? this.uwg.PatronID : 0,
      Request: this.uwg,
    }
    return this.settings.underwriteSimulator(params).subscribe(
      async (data: any) => {
        this.underwritingSimulator = false
        this.underwritingSimulatorResult = true
        this.simulate_response.Response = data.Response
        this.simulate_response.RuleName = data.RuleName
        this.simulate_response.message = data.message
      },
      err => {
        let data = err.error
        this.underwritingSimulator = false
        this.underwritingSimulatorResult = true
        this.simulate_response.Response = data.Response
        this.simulate_response.RuleName = data.RuleName
        this.simulate_response.message = data.message
      },
    )
  }

  openSimulate(data) {
    this.uwg = {
      isBankLinked: '',
      isOFAC: '',
      hotAddress: '',
      cardTier: '',
      age: '',
      THEO: '',
      vantageScore: '',
      incomePerMonth: '',
      verifiedModeledIncome: '',
      monthsInPlayersClub: '',
    }
    this.underwritingSimulator = true
    this.required_uwg = true
    this.version = data
    this.getUnderwritingFields(data)
  }
  validateSimulator() {
    let required = []
    if (this.uwg) {
      this.filtered_uwg_fields.map(a => {
        required.push(!this.uwg[a])
      })
    }
    this.required_uwg = required.includes(true)
  }
  async validateAmount(event, pass?) {
    if (event.target.value.charAt(0) == '0' && event.target.value.length >= 5) {
      event.target.value = event.target.value.slice(1)
    }

    if (event.target.value != '' && event.target.value != '.') {
      let value = event.target.value.replace('.', '')
      let length = value.length
      let decimal = value.slice(-2)
      let whole = value.substring(0, length - 2).replace(/,/gi, '')

      whole = whole.split(/(?=(?:\d{3})+$)/).join(',')
      this.makePaymentForm.whole = whole.replace(/,/gi, '')
      this.makePaymentForm.decimal = decimal
      this.makePaymentForm.amount = whole + '.' + decimal
    }
    if (event.target.value == '' || event.target.value == '.' || event.target.value == '0.0') {
      this.makePaymentForm.amount = '0.00'
    } else if (event.target.value.length == 3) {
      this.makePaymentForm.amount = '0' + this.makePaymentForm.amount
    }
    this.uwg[pass] = this.makePaymentForm.amount
  }

  approvalUpdate(e) {
    this.approval = e
  }
  getReportingTime() {
    return this.settings.getReportTime().subscribe(async (data: any) => {
      data.data.map(report => {
        let list = this.config.getReportList()
        let filt = list.filter(l => {
          return l.reportName == report.reportName
        })
        report.reportLabel = filt[0] ? filt[0].reportDescription : '-1'
      })
      this.filtered_ReportingTimeColumn = data.data.sort((a, b) =>
        a.reportLabel.localeCompare(b.reportLabel),
      )
    })
  }

  updateReportTime(name, time) {
    return this.settings
      .updateReportTime({
        reportName: name,
        reportTime: time,
      })
      .subscribe(
        async (data: any) => {
          // this.notification.success('Success', data.message)
        },
        err => {
          this.notification.success('Error', err.message)
        },
      )
  }

  isIpValid = false
  isIpModified = false
  onIpChange() {
    let ipCheck = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/
    this.isIpValid = this.newIPAddress.match(ipCheck)
  }

  limitGameType = 'TABLE'
  limits = []
  limitsClean = {}
  limitsEdit = {}
  limitsType = []

  newLimit = {
    gameType: '',
    dailyMaxAmount: '0.00',
    weeklyMaxAmount: '0.00',
    monthlyMaxAmount: '0.00',
  }

  Aggregation = [
    {
      gameType: '',
      dailyMaxAmount: '',
      weeklyMaxAmount: '',
      monthlyMaxAmount: '',
    },
  ]
  aggregateClean = {
    dailyMaxAmount: '',
    weeklyMaxAmount: '',
    monthlyMaxAmount: '',
  }
  aggregateEdit = {
    dailyMaxAmount: '',
    weeklyMaxAmount: '',
    monthlyMaxAmount: '',
  }

  isAdd = false
  isDelete = false
  limitDelete = {
    gameType: '',
  }

  getLimits() {
    return this.settings.getLimits().subscribe(
      async (data: any) => {
        this.limits = data.data.filter(limit => limit.gameTypeId != '3')
        this.limitsType = []
        this.limits.map(limit => {
          limit.dailyMaxAmount = this.currencyPipe
            .transform(limit.dailyMaxAmount, 'USD', '', '1.2-2')
            .replace(',', '')
          limit.weeklyMaxAmount = this.currencyPipe
            .transform(limit.weeklyMaxAmount, 'USD', '', '1.2-2')
            .replace(',', '')
          limit.monthlyMaxAmount = this.currencyPipe
            .transform(limit.monthlyMaxAmount, 'USD', '', '1.2-2')
            .replace(',', '')

          this.limitsEdit[limit.gameType] = {
            gameType: limit.gameType,
            gameTypeId: limit.gameTypeId,
            dailyMaxAmount: limit.dailyMaxAmount,
            weeklyMaxAmount: '0',
            monthlyMaxAmount: '0',
          }
          this.limitsClean[limit.gameType] = {
            dailyMaxAmount: limit.dailyMaxAmount,
            weeklyMaxAmount: '0',
            monthlyMaxAmount: '0',
          }
          this.limitsType.push(limit.gameType)

          return limit
        })

        // this.limitsEdit['TABLE'] = this.limitsEdit['TABLE']
        //   ? {
        //       ...this.limitsEdit['TABLE'],
        //       dailyMaxAmount: this.currencyPipe
        //         .transform(this.limitsEdit['TABLE'].dailyMaxAmount, 'USD', '', '0.0-0')
        //         .replace(',', ''),
        //       weeklyMaxAmount: this.currencyPipe
        //         .transform(this.limitsEdit['TABLE'].weeklyMaxAmount, 'USD', '', '0.0-0')
        //         .replace(',', ''),
        //       monthlyMaxAmount: this.currencyPipe
        //         .transform(this.limitsEdit['TABLE'].monthlyMaxAmount, 'USD', '', '0.0-0')
        //         .replace(',', ''),
        //     }
        //   : {}
        // this.limitsClean['TABLE'] = this.limitsClean['TABLE']
        //   ? {
        //       ...this.limitsClean['TABLE'],
        //       dailyMaxAmount: this.currencyPipe
        //         .transform(this.limitsClean['TABLE'].dailyMaxAmount, 'USD', '', '0.0-0')
        //         .replace(',', ''),
        //       weeklyMaxAmount: this.currencyPipe
        //         .transform(this.limitsClean['TABLE'].weeklyMaxAmount, 'USD', '', '0.0-0')
        //         .replace(',', ''),
        //       monthlyMaxAmount: this.currencyPipe
        //         .transform(this.limitsClean['TABLE'].monthlyMaxAmount, 'USD', '', '0.0-0')
        //         .replace(',', ''),
        //     }
        //   : {}

        // this.Aggregation = []
        // this.Aggregation = data.data.filter(limit => limit.gameTypeId == '3')
        // this.Aggregation.map(limit => {
        //   limit.dailyMaxAmount = this.currencyPipe
        //     .transform(limit.dailyMaxAmount, 'USD', '', '1.2-2')
        //     .replace(',', '')
        //   limit.weeklyMaxAmount = this.currencyPipe
        //     .transform(limit.weeklyMaxAmount, 'USD', '', '1.2-2')
        //     .replace(',', '')
        //   limit.monthlyMaxAmount = this.currencyPipe
        //     .transform(limit.monthlyMaxAmount, 'USD', '', '1.2-2')
        //     .replace(',', '')

        //   this.aggregateEdit = {
        //     dailyMaxAmount: limit.dailyMaxAmount,
        //     weeklyMaxAmount: limit.weeklyMaxAmount,
        //     monthlyMaxAmount: limit.monthlyMaxAmount,
        //   }
        //   this.aggregateClean = {
        //     dailyMaxAmount: limit.dailyMaxAmount,
        //     weeklyMaxAmount: limit.weeklyMaxAmount,
        //     monthlyMaxAmount: limit.monthlyMaxAmount,
        //   }

        //   return limit
        // })
      },
      error => {
        return this.notification.error('Error', error.error.message)
      },
    )
  }

  resetLimitsDefault() {
    for (let i = 0; i < this.limitsType.length; i++) {
      this.limitsEdit[this.limitsType[i]].dailyMaxAmount = this.limitsClean[
        this.limitsType[i]
      ].dailyMaxAmount
      this.limitsEdit[this.limitsType[i]].weeklyMaxAmount = this.limitsClean[
        this.limitsType[i]
      ].weeklyMaxAmount
      this.limitsEdit[this.limitsType[i]].monthlyMaxAmount = this.limitsClean[
        this.limitsType[i]
      ].monthlyMaxAmount
    }

    this.aggregateEdit.dailyMaxAmount = this.aggregateClean.dailyMaxAmount
    this.aggregateEdit.weeklyMaxAmount = this.aggregateClean.weeklyMaxAmount
    this.aggregateEdit.monthlyMaxAmount = this.aggregateClean.monthlyMaxAmount
    this.isEdit = false
    this.isAdd = false
    this.cancelList()
  }

  limitGameTypeCounter = 0
  updateLimits() {
    if (this.limitGameTypeCounter < this.limitsType.length) {
      let dma = this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].dailyMaxAmount.replace(
        /\$/g,
        '',
      )
      if (
        parseFloat(dma) === 0 ||
        dma === ''
        // parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].weeklyMaxAmount) ===
        //   0 ||
        // parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].monthlyMaxAmount) ===
        //   0
      ) {
        this.notification.error(
          this.limitsType[this.limitGameTypeCounter],
          `Please enter a valid amount for ${this.limitsType[this.limitGameTypeCounter]} limit.`,
        )
        this.limitGameTypeCounter++
        return this.updateLimits()
      }

      if (
        parseFloat(this.limitsClean[this.limitsType[this.limitGameTypeCounter]].dailyMaxAmount) ==
          parseFloat(dma) &&
        parseFloat(this.limitsClean[this.limitsType[this.limitGameTypeCounter]].weeklyMaxAmount) ==
          parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].weeklyMaxAmount) &&
        parseFloat(this.limitsClean[this.limitsType[this.limitGameTypeCounter]].monthlyMaxAmount) ==
          parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].monthlyMaxAmount)
      ) {
        this.limitGameTypeCounter++
        return this.updateLimits()
      }
      // else if (
      //   parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].dailyMaxAmount) >
      //     parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].weeklyMaxAmount) ||
      //   parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].weeklyMaxAmount) >
      //     parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].monthlyMaxAmount)
      // ) {
      //   this.isEdit = false
      //   return this.notification.error(
      //     'Error',
      //     'Monthly must be equal or more than weekly. Weekly must be equal or more than daily.',
      //   )
      // }
      else {
        this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].dailyMaxAmount = dma
        return this.settings
          .updateLimits(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]])
          .subscribe(
            async data => {
              this.notification.success(this.limitsType[this.limitGameTypeCounter], data.message)
              this.limitGameTypeCounter++
              this.updateLimits()
            },
            error => {
              return this.notification.error('Error', error.error.message)
            },
          )
      }
    } else {
      this.resetLimitsDefault()
      this.getLimits()
      this.isEdit = false
      this.limitGameTypeCounter = 0
    }
  }
  /**
   * Formats the input value dynamically as the user types
   */
  tempInputValue: string = '' // Temporary variable for holding the user input

  formatPatronAmount(event: Event): void {
    const inputElement = event.target as HTMLInputElement // Create a variable for input
    let input = inputElement.value // Create a variable "input" for value passing

    // Remove any non-numeric characters except for the decimal point
    let formattedInput = input.replace(/[^\d.]/g, '')

    // Insert a period after the 6th digit in the whole part, if applicable
    if (formattedInput.includes('.')) {
      let [wholePart, decimalPart] = formattedInput.split('.')
      if (wholePart.length > 6) {
        wholePart = `${wholePart.slice(0, 6)}.${wholePart.slice(6)}`
      }
      decimalPart = decimalPart.substring(0, 2) // Restrict to 2 decimal digits
      formattedInput = `${wholePart}.${decimalPart}`
    } else {
      if (formattedInput.length > 6) {
        formattedInput = `${formattedInput.slice(0, 6)}.${formattedInput.slice(6)}`
      }
    }

    // Update the tempInputValue dynamically
    this.tempInputValue = formattedInput ? `$${formattedInput}` : ''
    inputElement.value = this.tempInputValue // Reflect the formatted value as the user types
  }

  onBlurPatronAmount(): void {
    // Apply formatting logic when the input loses focus
    if (!this.tempInputValue || isNaN(parseFloat(this.tempInputValue.replace(/[^\d.]/g, '')))) {
      this.aggregateEdit.dailyMaxAmount = '' // Default to $0.00 if input is empty or invalid
    } else {
      let formattedInput = this.tempInputValue.replace(/[$,]/g, '') // Remove existing formatting

      // Add missing decimal or zero padding if necessary
      if (formattedInput.includes('.')) {
        let parts = formattedInput.split('.')
        if (parts[1].length === 0) {
          // No decimal digits typed, add "00"
          formattedInput += '00'
        } else if (parts[1].length === 1) {
          // Only one decimal digit typed, add "0"
          formattedInput += '0'
        }
      } else {
        // If no decimal point is included, append ".00"
        formattedInput += '.00'
      }

      // Insert a period after the 6th digit in the whole part, if applicable
      let [wholePart, decimalPart] = formattedInput.split('.')
      if (wholePart.length > 6) {
        wholePart = `${wholePart.slice(0, 6)}.${wholePart.slice(6)}`
      }

      // Format the whole part with commas
      const formattedWholePart = new Intl.NumberFormat('en-US').format(parseInt(wholePart || '0'))
      this.aggregateEdit.dailyMaxAmount = `$${formattedWholePart}.${decimalPart || '00'}` // Add the dollar sign
    }

    // Update the input field with the formatted value
    const inputElement = event.target as HTMLInputElement
    inputElement.value = this.aggregateEdit.dailyMaxAmount
  }

  onFocusPatronAmount(): void {
    // Retain the raw temporary value for user editing
    if (!this.aggregateEdit.dailyMaxAmount || this.aggregateEdit.dailyMaxAmount === '$0.00') {
      this.tempInputValue = '' // Clear the temporary input value
    }
  }

  updateAggregate() {
    this.aggregateEdit = {
      ...this.Aggregation[0],
      ...this.aggregateEdit,
    }
    if (
      parseFloat(this.aggregateEdit.dailyMaxAmount) === 0 ||
      parseFloat(this.aggregateEdit.weeklyMaxAmount) === 0 ||
      parseFloat(this.aggregateEdit.monthlyMaxAmount) === 0
    ) {
      this.notification.error('Aggregate', 'Please enter a valid amount for aggregate limit.')
      return this.updateLimits()
    }
    if (
      parseFloat(this.aggregateEdit.dailyMaxAmount) <
        parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].dailyMaxAmount) ||
      parseFloat(this.aggregateEdit.weeklyMaxAmount) <
        parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].weeklyMaxAmount) ||
      parseFloat(this.aggregateEdit.monthlyMaxAmount) <
        parseFloat(this.limitsEdit[this.limitsType[this.limitGameTypeCounter]].monthlyMaxAmount)
    ) {
      this.notification.error('Error', 'Property Limits cannot be greater than Aggregate Limits')
      return (this.isEdit = false)
    }
    if (
      parseFloat(this.aggregateEdit.dailyMaxAmount) ==
        parseFloat(this.aggregateClean.dailyMaxAmount) &&
      parseFloat(this.aggregateEdit.weeklyMaxAmount) ==
        parseFloat(this.aggregateClean.weeklyMaxAmount) &&
      parseFloat(this.aggregateEdit.monthlyMaxAmount) ==
        parseFloat(this.aggregateClean.monthlyMaxAmount)
    ) {
      return this.updateLimits()
    }

    this.settings.updateLimits(this.aggregateEdit).subscribe(
      async data => {
        this.notification.success('Aggregate', data.message)
        return this.updateLimits()
      },
      error => {
        return this.notification.error('Error', error.error.message)
      },
    )
  }

  newLimitsList = []

  addToList() {
    if (
      this.newLimit.gameType &&
      !this.existingGameType(this.limits, this.newLimit) &&
      parseFloat(this.newLimit.dailyMaxAmount) != 0 &&
      parseFloat(this.newLimit.weeklyMaxAmount) != 0 &&
      parseFloat(this.newLimit.monthlyMaxAmount) != 0
    ) {
      if (
        parseFloat(this.newLimit.dailyMaxAmount) > parseFloat(this.aggregateEdit.dailyMaxAmount) ||
        parseFloat(this.newLimit.weeklyMaxAmount) >
          parseFloat(this.aggregateEdit.weeklyMaxAmount) ||
        parseFloat(this.newLimit.monthlyMaxAmount) > parseFloat(this.aggregateEdit.monthlyMaxAmount)
      ) {
        this.notification.error('Error', 'Cannot accept limits that is greater than aggregate.')
      } else if (
        parseFloat(this.newLimit.dailyMaxAmount) > parseFloat(this.newLimit.weeklyMaxAmount) ||
        parseFloat(this.newLimit.weeklyMaxAmount) > parseFloat(this.newLimit.monthlyMaxAmount)
      ) {
        return this.notification.error(
          'Error',
          'Monthly must be equal or more than weekly. Weekly must be equal or more than daily.',
        )
      } else {
        // Pushes the newly added limits to the limit list
        this.newLimitsList.push(this.newLimit)
        this.limits.push(this.newLimit)
        this.limitsEdit[this.newLimit.gameType] = this.newLimit

        // After adding to the list -> reset and hide fields
        this.newLimit = {
          gameType: '',
          dailyMaxAmount: '0.00',
          weeklyMaxAmount: '0.00',
          monthlyMaxAmount: '0.00',
        }
        this.isAdd = false
      }
    } else if (!this.newLimit.gameType) {
      this.notification.error(
        'Error',
        'Blank Game Type. The game type field must be filled in to proceed. Please enter a valid game type before attempting to save or update the information.',
      )
    } else if (this.existingGameType(this.limits, this.newLimit)) {
      this.notification.error(
        'Error',
        'Duplicate Game Type. The game type you entered already exists in the system. Please choose a different and unique game type.',
      )
    } else if (
      parseFloat(this.newLimit.dailyMaxAmount) == 0 ||
      parseFloat(this.newLimit.weeklyMaxAmount) == 0 ||
      parseFloat(this.newLimit.monthlyMaxAmount) == 0
    ) {
      this.notification.error(
        'Error',
        'Zero Limit. Limits must be greater than zero but less than or equal to the property limits. Please enter a valid limit that is greater than zero and adheres to the overall restrictions.',
      )
    }
  }

  cancelList() {
    for (let i = 0; i < this.limits.length; i++) {
      for (let j = 0; j < this.newLimitsList.length; j++) {
        if (this.limits[i].gameType == this.newLimitsList[j].gameType) {
          this.newLimitsList.splice(j)
          return this.limits.splice(i)
        }
      }
    }
  }

  checkInList(limit) {
    let inList = this.newLimitsList.filter(l => {
      return l.gameType == limit.gameType
    })
    if (inList.length > 0) {
      this.newLimitsList = []
      this.deleteOneInList(limit)
      this.newLimitsList = []
    } else {
      this.isDelete = true
      this.limitDelete = limit
    }
  }

  deleteOneInList(toRemove) {
    let newLimits = []
    for (let i = 0; i < this.limits.length; i++) {
      if (this.limits[i].gameType != toRemove.gameType) {
        newLimits.push(this.limits[i])
      }
    }
    this.limits = newLimits
  }

  existingGameType(array, compare) {
    for (let i = 0; i < array.length; i++) {
      if (array[i].gameType.toLowerCase() == compare.gameType.toLowerCase()) {
        return true
      }
    }
    return false
  }

  newLimitCounter = 0
  addNewLimit() {
    if (this.newLimitCounter < this.newLimitsList.length) {
      this.settings.addNewLimit(this.newLimitsList[this.newLimitCounter]).subscribe(
        async data => {
          this.notification.success('Success', data.message)
          this.newLimitCounter++
          this.addNewLimit()
        },
        error => {
          this.notification.error('Error', error.error.message)
          this.newLimitCounter++
          this.addNewLimit()
        },
      )
    } else {
      this.cancelList()
      // this.updateAggregate()
      this.updateLimits()
      this.newLimitsList = []
      this.newLimitCounter = 0
    }
  }

  cancelNewLimit() {
    this.newLimit = {
      gameType: '',
      dailyMaxAmount: '0.00',
      weeklyMaxAmount: '0.00',
      monthlyMaxAmount: '0.00',
    }
    this.resetValues()
  }

  deleteLimit() {
    return this.settings.deleteLimit(this.limitDelete).subscribe(async data => {
      this.notification.success('Success', data.message)
      this.getLimits()
      this.isDelete = false
    })
  }

  getExclusion() {
    return this.settings.getExclusion().subscribe(async data => {
      let exclusion = data.data.filter(e => {
        if (e.settingCode == 'SELF_EXCLUSION') {
          return e
        }
      })
      this.seDayLimit = exclusion[0].settingValue
      this.newDay = exclusion[0].settingValue
    })
  }

  updateExclusion() {
    let data = {
      days: this.newDay,
      code: 'SELF_EXCLUSION',
    }
    return this.settings.updateExclusion(data).subscribe(
      async e => {
        this.getExclusion()
        this.isEdit = false
        this.notification.success('Success', `${e.message}`)
      },
      error => {
        this.notification.error('Error', `${error.error.message}`)
      },
    )
  }

  newDay
  excludeDefault() {
    this.newDay = this.seDayLimit
  }
  selfExcludeDays(days) {
    this.newDay = days
  }

  resetValues() {
    this.newLimit.gameType = ''
    this.newLimit.dailyMaxAmount = '0.00'
    this.newLimit.weeklyMaxAmount = '0.00'
    this.newLimit.monthlyMaxAmount = '0.00'
  }

  isHiddenReport(reportName: string): boolean {
    const hiddenReportName = [
      'PlayerSession_REPORT_TIME',
      'TransactionSession_REPORT_TIME',
      'PlayerAccountDetails_REPORT_TIME',
      'PlayerAccountSummary_REPORT_TIME',
    ]
    return hiddenReportName.includes(reportName)
  }
  errorMessage = 'If hours is set to zero (0), the change is effective immediately.'
  disclaimerMessage =
    'A "1 day" period is equivalent to 24 hours since the patron last modified their limit settings.'
  hasError = false
  getLimitChangeRestriction() {
    return this.settings.getLimitChangeRestriction().subscribe(
      async (data: any) => {
        this.LimitDays = data.data
        this.EnterDays = this.LimitDays
        if (
          this.sDayAllowIncrease === 'true' &&
          this.sDayAllowDecrease === 'true' &&
          this.sDaySettings == true
        ) {
          return (this.limitChangeRestriction = false)
        } else if (
          this.sDayAllowIncrease === 'true' &&
          this.sDayAllowDecrease === 'true' &&
          this.sDaySettings == false
        ) {
          return (this.limitChangeRestriction = true)
        } else if (
          this.sDayAllowIncrease === 'false' &&
          this.sDayAllowDecrease === 'false' &&
          this.sDaySettings == false
        ) {
          return (this.limitChangeRestriction = true)
        } else {
          return (this.limitChangeRestriction = true)
        }
      },
      error => {
        return this.notification.error('Error', error.error.message)
      },
    )
  }
  getAllowDecreaseLimit() {
    return this.settings.getAllowDecreaseLimit().subscribe(
      async data => {
        this.sDayAllowDecrease = data.data
        return this.getLimitChangeRestriction()
      },
      error => {
        return this.notification.error('Error', error.error)
      },
    )
  }
  getAllowIncreaseLimit() {
    return this.settings.getAllowIncreaseLimit().subscribe(
      async (data: any) => {
        return (this.sDayAllowIncrease = data.data)
      },
      error => {
        return this.notification.error('Error', error.error.message)
      },
    )
  }
  getLimitChangeEffectivity() {
    return this.settings.getLimitChangeEffectivity().subscribe(
      async data => {
        return (this.limitChangeEffectivity = data.data)
      },
      error => {
        return this.notification.error('Error', error.error.message)
      },
    )
  }
  getSameDaySettings() {
    return this.settings.getSameDaySettings().subscribe(
      async sameDay => {
        return (this.sDaySettings = sameDay.data === 'true' ? true : false)
      },
      error => {
        return this.notification.error('Error', error.error.message)
      },
    )
  }

  changeSameDay() {
    if (this.sDayAllowDecrease === 'false' && this.sDayAllowIncrease === 'false') {
      this.sDaySettings = false
    } else if (
      this.sDayAllowDecrease === 'true' &&
      this.sDayAllowIncrease === 'true' &&
      this.sDaySettings == true
    ) {
      this.getLimitChangeRestriction()
    } else if (
      (this.sDayAllowIncrease === 'true' &&
        this.sDayAllowDecrease === 'false' &&
        this.sDaySettings == true) ||
      (this.sDayAllowIncrease === 'false' &&
        this.sDayAllowDecrease === 'true' &&
        this.sDaySettings == true)
    ) {
      this.limitChangeRestriction = true
    }
  }
  updateLimitChangeEffectivity() {
    return this.settings.updateLimitChangeEffectivity(this.limitChangeEffectivity).subscribe(
      async (data: any) => {
        !this.hasError
          ? this.notification.success('Success', 'Update Limit Change Effectivity')
          : ''
        return this.getLimitChangeEffectivity()
      },
      err => {
        return this.notification.error('Error', err.error.message)
      },
    )
  }
  updateLimitChangeRestriction() {
    return this.settings.updateLimitChangeRestriction(this.EnterDays.toString()).subscribe(
      async (data: any) => {
        !this.hasError
          ? this.notification.success('Success', 'Update Limit Change Restriction')
          : ''
        this.limitChangeRestriction = true
        this.isEdit = false
        return this.getLimitChangeRestriction()
      },
      err => {
        this.isEdit = false
        this.limitChangeRestriction = false
        return this.notification.error('Error', err.error.message)
      },
    )
  }
  updateSameDaySettings() {
    return this.settings.updateSameDaySettings(this.sDaySettings.toString()).subscribe(
      async (data: any) => {
        this.getLimitChangeRestriction()
        !this.hasError ? this.notification.success('Success', 'Update SameDay Settings') : ''
        return this.getSameDaySettings()
      },
      err => {
        this.hasError = true
        this.isEdit = false
        return this.notification.error('Error', err.error.message)
      },
    )
  }
  updateAllowIncreaseLimit() {
    return this.settings.updateAllowIncreaseLimit(this.sDayAllowIncrease).subscribe(
      async (data: any) => {
        this.getAllowIncreaseLimit()
        !this.hasError ? this.notification.success('Success', 'Update Allow Increase Limit') : ''
        return this.updateAllowDecreaseLimit()
      },
      err => {
        this.hasError = true
        this.isEdit = false
        return this.sDaySettings ? this.notification.error('Error', err.error.message) : ''
      },
    )
  }
  updateAllowDecreaseLimit() {
    return this.settings.updateAllowDecreaseLimit(this.sDayAllowDecrease).subscribe(
      async (data: any) => {
        !this.hasError ? this.notification.success('Success', 'Update Allow Decrease Limit') : ''
        return this.getAllowDecreaseLimit()
      },
      err => {
        this.hasError = true
        this.isEdit = false
        return this.sDaySettings ? this.notification.error('Error', err.error.message) : ''
      },
    )
  }
  updateSameDayIncreaseDecrease() {
    if (this.sDayAllowDecrease === 'true' && this.sDayAllowIncrease === 'true') {
      this.getAllowDecreaseLimit()
      this.getAllowIncreaseLimit()
      this.hasError = true
      return this.notification.error(
        'Error',
        'Should only allow the Limit change restriction to enabled when one of the same day settings is set to “NO”',
      )
    } else {
      this.updateSameDaySettings()
    }
  }
  updateAllRg() {
    if (this.limitChangeEffectivity < 0 || this.limitChangeEffectivity > 24) {
      this.isEdit = false
      this.hasError = true
      this.getLimitChangeEffectivity()
      return this.notification.error('Error', 'Value must be from 0 to 24 for hours.')
    } else if (this.EnterDays < 1 || this.EnterDays > 31) {
      this.getLimitChangeEffectivity()
      this.isEdit = false
      this.hasError = true
      return this.notification.error('Error', 'Value must be from 1 to 31 for days.')
    } else if (
      this.sDayAllowDecrease === 'true' &&
      this.sDayAllowIncrease === 'true' &&
      this.limitChangeRestriction == true &&
      this.sDaySettings == true
    ) {
      this.isEdit = false
      this.notification.error(
        'Error',
        'Should only allow the Limit change restriction to enabled when one of the same day settings is set to “NO”',
      )
      return this.resetRG()
    } else if (
      this.sDayAllowDecrease === 'false' &&
      this.sDayAllowIncrease === 'false' &&
      this.sDaySettings == true
    ) {
      this.isEdit = false
      this.resetRG()
      return this.notification.error(
        'Error',
        'Cannot set the Same Day Settings to YES since both sub setting are set to NO.',
      )
    } else if (this.limitChangeRestriction == false && this.sDaySettings == false) {
      this.isEdit = false
      this.resetRG()
      return this.notification.error('Error', 'Settings Not Allowed')
    } else {
      this.infoMessage = ''
      this.updateLimitChangeEffectivity()
      this.updateSameDaySettings()
      setTimeout(() => {
        this.sDaySettings ? this.updateAllowIncreaseLimit() : ''
      }, 500)
      return setTimeout(() => {
        this.limitChangeRestriction ? this.updateLimitChangeRestriction() : ''
      }, 100)
    }
  }
  getAllowIncreaseData(params: NzRadioGroupComponent) {
    this.sDayAllowIncrease = params
  }
  getAllowDecreaseData(params: NzRadioGroupComponent) {
    this.sDayAllowDecrease = params
  }
  resetRG() {
    this.getLimitChangeRestriction()
    this.getSameDaySettings()
    this.getAllowIncreaseLimit()
    this.getAllowDecreaseLimit()
    this.getLimitChangeRestriction()
    this.infoMessage = ''
    this.isEdit = false
  }
  forceChange() {
    if (
      (this.limitChangeRestriction == false &&
        this.sDaySettings == true &&
        this.sDayAllowDecrease === 'true' &&
        this.sDayAllowIncrease === 'false') ||
      (this.limitChangeRestriction == false &&
        this.sDaySettings == true &&
        this.sDayAllowDecrease === 'false' &&
        this.sDayAllowIncrease === 'true')
    ) {
      this.infoMessage = 'Limit change restriction must be enabled for No same day settings options'
    } else if (this.limitChangeRestriction) {
      this.infoMessage = ''
    } else {
      this.infoMessage = ''
    }
  }
  filterApi: any = []
  getKYCDocuments() {
    return this.settings.getKYCDocuments().subscribe(
      async (data: any) => {
        this.kycDocumentsAPI = data.data
        // console.log(this.kycDocumentsAPI)
        // let terms = this.kycDocuments.forEach((a,b)=>{
        //   console.log(a,b)
        //   return this.kycDocumentsAPI[b].playerDocTypeCode == a.playerDocType
        // })
        let newData = this.kycDocuments.map((x, y) => {
          x.playerDocType = this.kycDocumentsAPI[y].playerDocTypeCode
          x.isRequired = this.kycDocumentsAPI[y].isRequired
          return x
        })
        // this.filterApi = [
        //   id_front[0],
        //   id_back[0],
        //   selfie[0],
        //   signature[0],
        //   terms[0],
        //   oow[0],
        // ]
        // console.log(this.filterApi)
        // this.kyc.map((x,y)=>{
        //   if(this.kycDocuments[y].playerDocType == x.playerDocTypeCode){

        //   }
        //   return x
        // })
        // console.log(this.filterApi)
      },
      err => {
        console.log(err)
      },
    )
  }
  statusKYC
  changeStatsKYC(doctype: any, status: any) {
    let data = {
      playerDocTypeCode: doctype,
      isRequired: status ? 'Y' : 'N',
    }
    return this.settings.updateKYC(data).subscribe(
      async (data: any) => {
        setTimeout(() => {
          this.getKYCDocuments()
          this.notification.success('Success', data.message)
        }, 500)
      },
      err => {
        this.notification.error('Error', err.error.message)
      },
    )
  }

  getPaymentType() {
    return this.settings.getPaymentType().subscribe(async res => {
      this.getPaymentTypeArray = res.data.map(x => {
        x.label = this.misc.capitalizeFirstLetter(x.paymentType.split('_')[0].toLowerCase())
        x.isEnabled = x.isEnabled === 'true' ? true : false
        x.paymentType = x.paymentType
        return x
      })
    })
  }

  getPaymentValue(x: any, y: any) {
    let arrayData = [y]
    arrayData.map(data => {
      data.isEnabled = x
      this.getpaymentPayload.push(data)
      return data
    })
  }
  transactDisabled = false
  checkDisabled() {
    let disb = this.getPaymentTypeArray.filter(box => {
      return box.isEnabled == false
    })

    this.transactDisabled = disb && disb.length == this.getPaymentTypeArray.length
  }
  updatePaymentType() {
    let data = this.getpaymentPayload.filter((item, index) => {
      return this.getpaymentPayload.indexOf(item) === index
    })
    let list = data.map(x => {
      return {
        paymentType: x.paymentType,
        isEnabled: x.isEnabled.toString(),
      }
    })
    return this.settings.updatePaymentType(list).subscribe(
      async res => {
        this.getPaymentType()
        return this.notification.success('Success', res.message)
      },
      error => {
        return this.notification.error('Error', error.error.message)
      },
    )
  }
}
