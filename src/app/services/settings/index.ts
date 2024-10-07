import { CustomHttpService } from './../../services/custom-http.service'
import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { HttpClient } from '@angular/common/http'
import store from 'store'
import { environment } from './../../../environments/environment'
import { Router } from '@angular/router'

@Injectable()
export class settingsService {
  constructor(private http: CustomHttpService, private router: Router) {}

  getTimezoneList(): Observable<any> {
    return this.http.get(`general/TimezoneAll`)
  }
  getCurrentTimezone(): Observable<any> {
    return this.http.get(`general/Timezone`)
  }
  updateTimezone(data): Observable<any> {
    return this.http.put(`general/Timezone`, data)
  }
  updateIP(): Observable<any> {
    return this.http.put(`Identity/EnableDisableIPWhiteListing`, {})
  }
  getIPAddress(): Observable<any> {
    return this.http.get(`general/IPAddress`)
  }
  getCurrentIP(): Observable<any> {
    return this.http.get(`Identity/IPAddressSettings`)
  }
  updateSelfIP(): Observable<any> {
    return this.http.put(`Identity/EnableDisableSelfIPWhitelisting`, {})
  }
  checkValidIp(params): Observable<any> {
    return this.http.post(`Identity/CheckIfIPIsAllowedToAccess`, {
      IP_ADDRESS: params,
    })
  }
  addIPAddress(data): Observable<any> {
    return this.http.post(`general/IPAddress`, {
      IP_ADDRESS: data.ip,
      DESCRIPTION: data.desc,
      PROCESSED_BY: data.processed_by,
      STATUS: 'A',
    })
  }
  updateIPAddress(data): Observable<any> {
    return this.http.put(`general/IPAddress`, {
      IP_ADDRESS: data.ip,
      DESCRIPTION: data.desc,
      ID: data.id,
      STATUS: data.stat,
    })
  }
  updateIPStatus(ip): Observable<any> {
    return this.http.put(`general/IPAddress`, ip)
  }
  deleteIPAddress(id): Observable<any> {
    return this.http.delete(`general/IPAddress/${id}`)
  }
  getNotificationSettings(): Observable<any> {
    return this.http.get(`settings/Notification`)
  }
  updateNotificationSettings(params): Observable<any> {
    return this.http.put(`settings/Notification`, params)
  }
  getAuthSettings(): Observable<any> {
    return this.http.get(`settings/LoginSettings`)
  }
  getLoginType(): Observable<any> {
    return this.http.get('general/AdminSettings')
  }
  updateAuthSettings(params): Observable<any> {
    let method = params.LoginType == 'EMAIL' ? 'LoginSettingsEmail' : 'LoginSettingsNonEmail'
    return this.http.put(`settings/${method}`, params)
  }
  updateLoginType(params): Observable<any> {
    return this.http.put(`general/AdminSettings`, params)
  }
  savePointLits(params): Observable<any> {
    return this.http.post(`Identity/AddRemovePerimeter`, params)
  }
  // getPointLits(): Observable<any> {
  //   return this.http.get(`Identity/Perimeter`)
  // }
  deletePerimeter(): Observable<any> {
    return this.http.delete(`Identity/ResetPerimeter`)
  }
  updateGeo(): Observable<any> {
    return this.http.patch(`Identity/EnableDisableGeoFence`, {})
  }
  getGeoStat(): Observable<any> {
    return this.http.get(`settings/Geofence`)
  }
  getCutOff(): Observable<any> {
    return this.http.get(`general/AdminSettings`)
  }
  updatetCutOff(params): Observable<any> {
    return this.http.put(`general/AdminSettings`, params)
  }
  getUnderwritingVersions(): Observable<any> {
    return this.http.get(`settings/Underwriting`)
  }
  getCurrentCheckPayment(): Observable<any> {
    return this.http.get(`Identity/GetDefaultCheckSetting`)
  }
  updateCheckPayment(data): Observable<any> {
    return this.http.post(`Identity/CheckAutoPostSetting`, {
      value: data.toString(),
    })
  }
  getUnderwritingFields(data): Observable<any> {
    return this.http.get(`Dashboard/GetParameterByVersionName/` + data)
  }
  underwriteSimulator(params): Observable<any> {
    return this.http.post(
      `Dashboard/UnderwriteSimulator/${params.PatronID}/${params.VersionName}`,
      params.Request,
    )
  }
  getCssStyles(): Observable<any> {
    return this.http.post(`Dashboard/GetCssStyles`, {})
  }
  getApprovalSettings(): Observable<any> {
    return this.http.get(`Dashboard/GetApprovalSetting`)
  }
  updateApprovalSettings(data): Observable<any> {
    return this.http.post(`Dashboard/UpdateApproverCount`, data)
  }
  getReportTime(): Observable<any> {
    return this.http.get(`settings/RetrieveReportTime`)
  }
  updateReportTime(data): Observable<any> {
    return this.http.put(`settings/SetReportTime`, data)
  }
  getLimits(): Observable<any> {
    return this.http.get(`General/GlobalPropertyLimits`)
  }
  updateLimits(params): Observable<any> {
    return this.http.put(`General/GlobalPropertyLimits`, params)
  }
  addNewLimit(data): Observable<any> {
    return this.http.post('General/AddGlobalPropertyLimits', data)
  }
  deleteLimit(data): Observable<any> {
    return this.http.post('General/DeleteGlobalPropertyLimits', data)
  }
  getExclusion(): Observable<any> {
    return this.http.get('General/GlobalSelfExclusion')
  }
  updateExclusion(params): Observable<any> {
    return this.http.put('General/GlobalSelfExclusion', {
      settingValue: params.days,
      settingCode: params.code,
    })
  }
  getLimitChangeRestriction(): Observable<any> {
    return this.http.get(`General/GetRGSetting/LimitChangeRestriction`)
  }
  getAllowDecreaseLimit(): Observable<any> {
    return this.http.get(`General/GetRGSetting/AllowDecreaseLimitOnSameDay`)
  }
  getAllowIncreaseLimit(): Observable<any> {
    return this.http.get(`General/GetRGSetting/AllowIncreaseLimitOnSameDay`)
  }
  getLimitChangeEffectivity(): Observable<any> {
    return this.http.get(`General/GetRGSetting/LimitChangeEffectivity`)
  }
  getSameDaySettings(): Observable<any> {
    return this.http.get(`General/GetRGSetting/SameDaySettings`)
  }
  updateLimitChangeEffectivity(params): Observable<any> {
    return this.http.put(`General/LimitChangeEffectivity`, {
      settingCode: 'LimitChangeEffectivity',
      settingValue: params,
    })
  }
  updateLimitChangeRestriction(params): Observable<any> {
    return this.http.put(`General/LimitChangeRestriction`, {
      settingCode: 'LimitChangeRestriction',
      settingValue: params,
    })
  }
  updateSameDaySettings(params): Observable<any> {
    return this.http.put(`general/SameDaySettings`, {
      settingCode: 'SameDaySettings',
      settingValue: params,
    })
  }
  updateAllowIncreaseLimit(params): Observable<any> {
    return this.http.put(`general/AllowIncreaseLimitOnSameDay`, {
      settingCode: 'AllowIncreaseLimitOnSameDay',
      settingValue: params,
    })
  }
  updateAllowDecreaseLimit(params): Observable<any> {
    return this.http.put(`general/AllowDecreaseLimitOnSameDay`, {
      settingCode: 'AllowDecreaseLimitOnSameDay',
      settingValue: params,
    })
  }
  getKYCDocuments(): Observable<any> {
    return this.http.get(`general/GetAllKYCDocType`)
  }
  updateKYC(params: any): Observable<any> {
    return this.http.put(`general/UpdateKYCDocType`, {
      playerDocTypeCode: params.playerDocTypeCode,
      isRequired: params.isRequired,
    })
  }
  getPaymentType(): Observable<any> {
    return this.http.get(`general/GetAllPaymentTypes`)
  }
  updatePaymentType(params): Observable<any> {
    return this.http.put(`general/UpdatePaymentType`, {
      paymentType: params.paymentType,
      isEnabled: params.isEnabled,
    })
  }
}
