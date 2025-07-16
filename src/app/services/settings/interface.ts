import { IDefaultResponse } from '../interface'

export interface ILoginSettings extends IDefaultResponse {
  data: ILoginSettingsData[]
}
export interface IAuthSettings extends IDefaultResponse {
  data: IAuthSettingsData[]
}

interface IAuthSettingsData {
  lS_CODE: string
  lS_CREATE_DATE: string
  lS_DESCRIPTION: string
  lS_ID: string
  lS_LOGIN_TYPE: string
  lS_STATUS: string
  lS_UPDATE_DATE: string
  lS_VALUE: string
}

interface ILoginSettingsData {
  pas_code: string
  pas_created_date: string
  pas_default: string
  pas_description: string
  pas_id: string
  pas_update_date: string
  pas_value: string
}
