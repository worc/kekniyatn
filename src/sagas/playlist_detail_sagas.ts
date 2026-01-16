import axios from 'axios'
import { call, put, takeLatest } from 'redux-saga/effects'

import { getAccessToken } from '../authorization.sagas'

const TRACKS_LIMIT = 50

interface PlaylistMetadata {
  id: string
  name: string
  description: string | null
  owner: { display_name: string }
  images: Array<{ url: string }>
  external_urls: { spotify: string }
}

interface Track {
  name: string
  artists: Array<{ name: string }>
  album: { name: string }
  duration_ms: number
  explicit: boolean
  added_at: string
}

export interface PlaylistDetailState {
  playlist: PlaylistMetadata | null
  tracks: Track[]
  loading: boolean
  total: number | null
}

const initialState: PlaylistDetailState = {
  playlist: null,
  tracks: [],
  loading: false,
  total: null,
}

export function playlistDetailReducer(
  state = initialState,
  action: Record<string, any>
): PlaylistDetailState {
  switch (action.type) {
    case 'REQUEST_PLAYLIST_DETAIL':
      return { ...initialState, loading: true }
    case 'RECEIVED_PLAYLIST_METADATA':
      return { ...state, playlist: action.playlist }
    case 'RECEIVED_PLAYLIST_TRACKS_PAGE':
      return {
        ...state,
        tracks: [...state.tracks, ...action.tracks],
        total: action.total,
      }
    case 'RECEIVED_PLAYLIST_DETAIL_COMPLETE':
      return { ...state, loading: false }
    case 'RECEIVED_PLAYLIST_DETAIL_FAILED':
      return { ...state, loading: false }
    case 'CLEAR_PLAYLIST_DETAIL':
      return initialState
    default:
      return state
  }
}

function fetchPlaylist(access_token: string, playlist_id: string) {
  return axios({
    method: 'GET',
    url: `https://api.spotify.com/v1/playlists/${playlist_id}`,
    headers: {
      Authorization: `Bearer ${access_token}`,
    },
  })
}

function fetchPlaylistTracks(access_token: string, url: string) {
  return axios({
    method: 'GET',
    url,
    headers: {
      Authorization: `Bearer ${access_token}`,
    },
  })
}

function extractTrack(item: any): Track | null {
  const track = item.track
  if (!track || track.type === 'episode') {
    return null
  }
  return {
    name: track.name,
    artists: track.artists.map((a: any) => ({ name: a.name })),
    album: { name: track.album.name },
    duration_ms: track.duration_ms,
    explicit: track.explicit,
    added_at: item.added_at,
  }
}

export function* getPlaylistDetail(action: { type: string; playlist_id: string }): Generator<any, void, any> {
  const access_token: string = yield call(getAccessToken)
  const playlist_id = action.playlist_id

  try {
    // Fetch playlist metadata
    const playlistResponse: any = yield call(fetchPlaylist, access_token, playlist_id)
    const playlistData = playlistResponse.data

    yield put({
      type: 'RECEIVED_PLAYLIST_METADATA',
      playlist: {
        id: playlistData.id,
        name: playlistData.name,
        description: playlistData.description,
        owner: { display_name: playlistData.owner.display_name },
        images: playlistData.images,
        external_urls: playlistData.external_urls,
      },
    })

    // Fetch tracks with pagination
    const baseUrl = `https://api.spotify.com/v1/playlists/${playlist_id}/tracks?limit=${TRACKS_LIMIT}`
    let nextUrl: string | null = baseUrl

    while (nextUrl) {
      const response: any = yield call(fetchPlaylistTracks, access_token, nextUrl)
      const items = response.data.items
      const next: string | null = response.data.next
      const total: number = response.data.total

      const tracks = items
        .map(extractTrack)
        .filter((t: Track | null): t is Track => t !== null)

      yield put({
        type: 'RECEIVED_PLAYLIST_TRACKS_PAGE',
        tracks,
        total,
      })

      nextUrl = next
    }

    yield put({ type: 'RECEIVED_PLAYLIST_DETAIL_COMPLETE' })
  } catch (e) {
    console.error(e)
    yield put({ type: 'RECEIVED_PLAYLIST_DETAIL_FAILED' })
  }
}

export default function* () {
  yield takeLatest('REQUEST_PLAYLIST_DETAIL', getPlaylistDetail)
}
