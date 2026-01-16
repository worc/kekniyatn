import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useParams } from 'react-router-dom'
import styled from 'styled-components'

import { PlaylistDetailState } from '../sagas/playlist_detail_sagas'

interface RootState {
  playlistDetailReducer: PlaylistDetailState
}

const Header = styled.div`
  display: flex;
  gap: 20px;
  margin-bottom: 24px;
`

const CoverImage = styled.img`
  width: 160px;
  height: 160px;
  object-fit: cover;
`

const HeaderInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const PlaylistName = styled.h1`
  margin: 0;
`

const Description = styled.p`
  margin: 0;
  color: #888;
`

const OwnerInfo = styled.p`
  margin: 0;
  font-size: 14px;
`

const SpotifyButton = styled.a`
  display: inline-block;
  padding: 8px 16px;
  background: #1db954;
  color: white;
  text-decoration: none;
  border-radius: 20px;
  font-size: 14px;
  margin-top: 8px;
  width: fit-content;

  &:hover {
    background: #1ed760;
  }
`

const TrackTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
`

const TableHeader = styled.th`
  text-align: left;
  padding: 8px;
  border-bottom: 1px solid #333;
`

const TableCell = styled.td`
  padding: 8px;
  border-bottom: 1px solid #222;
`

const ExplicitBadge = styled.span`
  background: #888;
  color: white;
  padding: 2px 4px;
  border-radius: 2px;
  font-size: 10px;
  margin-left: 4px;
`

function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

function formatDate(isoDate: string): string {
  return isoDate.split('T')[0]
}

export default function Playlist() {
  const { id } = useParams<{ id: string }>()
  const dispatch = useDispatch()
  const { playlist, tracks, loading, total } = useSelector<RootState, PlaylistDetailState>(
    (state) => state.playlistDetailReducer
  )

  useEffect(() => {
    dispatch({ type: 'REQUEST_PLAYLIST_DETAIL', playlist_id: id })

    return () => {
      dispatch({ type: 'CLEAR_PLAYLIST_DETAIL' })
    }
  }, [id])

  const coverUrl = playlist?.images?.[0]?.url

  return (
    <>
      <Header>
        {coverUrl && <CoverImage src={coverUrl} alt="Playlist cover" />}
        <HeaderInfo>
          <PlaylistName>{playlist?.name || 'Loading...'}</PlaylistName>
          {playlist?.description && <Description>{playlist.description}</Description>}
          {playlist?.owner && <OwnerInfo>by {playlist.owner.display_name}</OwnerInfo>}
          {total !== null && <OwnerInfo>{total} tracks</OwnerInfo>}
          {playlist?.external_urls?.spotify && (
            <SpotifyButton
              href={playlist.external_urls.spotify}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open in Spotify
            </SpotifyButton>
          )}
        </HeaderInfo>
      </Header>

      {loading && total !== null && (
        <p>Loading tracks... {tracks.length} / {total}</p>
      )}

      <TrackTable>
        <thead>
          <tr>
            <TableHeader>#</TableHeader>
            <TableHeader>Title</TableHeader>
            <TableHeader>Artist(s)</TableHeader>
            <TableHeader>Album</TableHeader>
            <TableHeader>Duration</TableHeader>
            <TableHeader>Added</TableHeader>
          </tr>
        </thead>
        <tbody>
          {tracks.map((track, index) => (
            <tr key={`${track.name}-${index}`}>
              <TableCell>{index + 1}</TableCell>
              <TableCell>
                {track.name}
                {track.explicit && <ExplicitBadge>E</ExplicitBadge>}
              </TableCell>
              <TableCell>{track.artists.map((a) => a.name).join(', ')}</TableCell>
              <TableCell>{track.album.name}</TableCell>
              <TableCell>{formatDuration(track.duration_ms)}</TableCell>
              <TableCell>{formatDate(track.added_at)}</TableCell>
            </tr>
          ))}
        </tbody>
      </TrackTable>
    </>
  )
}
