import { call, put, takeLatest } from 'redux-saga/effects'
import axios from 'axios'

const AUTH_SERVER_URL = 'http://localhost:3000'

export const request = () => {
  return axios.request({
    method: 'GET',
    url: `${AUTH_SERVER_URL}/access_token`,
  }).catch(error => {
    console.error(error)
  })
}

export function* getAccessToken(): any | unknown {
  try {
    const response = yield call(request)
    const { token, authorized } = response.data
    yield put({
      type: 'RECEIVED_ACCESS_TOKEN',
      token,
      authorized,
    })
    return token
  } catch (e) {
    yield put({
      type: 'RECEIVED_ACCESS_TOKEN_FAILED',
      // @ts-ignore
      error_type: e.response?.data?.error,
      // @ts-ignore
      error_description: e.response?.data?.description,
    })
  }
}

export default function* () {
  yield takeLatest('REQUEST_ACCESS_TOKEN', getAccessToken)
}
