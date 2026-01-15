interface AuthState {
  token: string
  authorized: boolean
}

const initialState: AuthState = {
  token: '',
  authorized: false,
}

interface AuthAction {
  type: string
  token?: string
  authorized?: boolean
}

export function accessToken(state: AuthState = initialState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'RECEIVED_ACCESS_TOKEN':
      return {
        token: action.token || '',
        authorized: action.authorized || false,
      }
    default:
      return state
  }
}

