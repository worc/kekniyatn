import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'

interface PlaylistState {
  playlists: Array<Record<string, any>>
  loading: boolean
  total: number | null
}

interface RootState {
  playlistReducer: PlaylistState
}

export default function Playlists() {
  const dispatch = useDispatch()
  const { playlists, loading, total } = useSelector<RootState, PlaylistState>(
    (state) => state.playlistReducer
  )

  useEffect(() => {
    dispatch({ type: 'REQUEST_PLAYLISTS' })
  }, [])

  return (
    <>
      <h1>Playlists</h1>
      {loading && total !== null && (
        <p>Loading... {playlists.length} / {total}</p>
      )}
      {!loading && total !== null && (
        <p>{total} playlists</p>
      )}
      <div style={{ width: '100%' }}>
        {playlists.map((playlist) => (
          <div key={playlist.id}>
            <Link to={`/playlists/${playlist.id}`}>{playlist.name}</Link>
          </div>
        ))}
      </div>
    </>
  )
}