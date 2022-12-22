import * as act from './actions'

export const initialState: object = {}

export function reducer(state = initialState, action: act.Actions): object {
  switch (action.type) {
    case act.UPDATE_PROFILE:
    case act.UPDATE_PASSWORD:
      return {
        ...state,
        loading: true,
      }
    case act.UPDATE_PROFILE_SUCCESSFUL:
    case act.UPDATE_PASSWORD_SUCCESSFUL:
      return {
        ...state,
        ...action.data,
        loading: false,
        authorized: true,
      }
    case act.UPDATE_PROFILE_UNSUCCESSFUL:
    case act.UPDATE_PASSWORD_UNSUCCESSFUL:
      return {
        ...state,
        loading: false,
        authorized: false,
      }
    default:
      return state
  }
}
