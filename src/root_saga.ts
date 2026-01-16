import { all } from 'redux-saga/effects'

import authorizationSagas from './authorization.sagas'
import artistSagas from './artist.sagas'
import playlistSagas from './sagas/playlist_sagas'
import playlistDetailSagas from './sagas/playlist_detail_sagas'

export default function * rootSaga () {
  yield all([
    authorizationSagas(),
    artistSagas(),
    playlistSagas(),
    playlistDetailSagas(),
  ])
}
