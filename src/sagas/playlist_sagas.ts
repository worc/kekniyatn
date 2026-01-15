import axios from 'axios'
import { call, put, takeLatest } from 'redux-saga/effects'

import { getAccessToken } from '../authorization.sagas'

const PLAYLIST_LIMIT = 50

function fetchPlaylistPage(access_token: string, url: string) {
  return axios({
    method: 'GET',
    url,
    headers: {
      Authorization: `Bearer ${access_token}`,
    },
  })
}

interface PlaylistState {
  playlists: any[]
  loading: boolean
  total: number | null
}

const initialState: PlaylistState = {
  playlists: [],
  loading: false,
  total: null,
}

export function playlistReducer(state = initialState, action: Record<string, any>): PlaylistState {
  switch (action.type) {
    case 'REQUEST_PLAYLISTS':
      return { ...state, loading: true, playlists: [] }
    case 'RECEIVED_PLAYLISTS_PAGE':
      return {
        ...state,
        playlists: [...state.playlists, ...action.playlists],
        total: action.total,
      }
    case 'RECEIVED_PLAYLISTS_COMPLETE':
      return { ...state, loading: false }
    case 'RECEIVED_PLAYLISTS_FAILED':
      return { ...state, loading: false }
    default:
      return state
  }
}

export function* getPlaylists(): Generator<any, void, any> {
  const access_token: string = yield call(getAccessToken)
  const baseUrl = `https://api.spotify.com/v1/me/playlists?limit=${PLAYLIST_LIMIT}`

  try {
    let nextUrl: string | null = baseUrl

    while (nextUrl) {
      const response: any = yield call(fetchPlaylistPage, access_token, nextUrl)
      const items = response.data.items
      const next: string | null = response.data.next
      const total: number = response.data.total

      yield put({
        type: 'RECEIVED_PLAYLISTS_PAGE',
        playlists: items,
        total,
      })

      nextUrl = next
    }

    yield put({ type: 'RECEIVED_PLAYLISTS_COMPLETE' })
  } catch (e) {
    console.error(e)
    yield put({ type: 'RECEIVED_PLAYLISTS_FAILED' })
  }
}

export default function* () {
  yield takeLatest('REQUEST_PLAYLISTS', getPlaylists)
}
