import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import styled from 'styled-components'

interface AuthState {
  token: string
  authorized: boolean
}

interface RootState {
  accessToken: AuthState
}

const AuthStatus = styled.div`
  padding: 12px;
  margin: 8px 0;
  border-radius: 4px;
  background: ${(props: { authorized: boolean }) =>
    props.authorized ? '#1db954' : '#b3b3b3'};
  color: white;
`

const ConnectButton = styled.a`
  display: inline-block;
  padding: 12px 24px;
  background: #1db954;
  color: white;
  text-decoration: none;
  border-radius: 24px;
  font-weight: bold;
  margin: 8px 0;

  &:hover {
    background: #1ed760;
  }
`

const AUTH_SERVER_URL = 'http://localhost:3000'

export default function () {
  const dispatch = useDispatch()
  const { token, authorized } = useSelector<RootState, AuthState>(
    (state) => state.accessToken
  )

  useEffect(() => {
    dispatch({ type: 'REQUEST_ACCESS_TOKEN' })
  }, [])

  return (
    <div>
      <AuthStatus authorized={authorized}>
        {authorized ? 'Connected to Spotify' : 'Not connected (limited access)'}
      </AuthStatus>
      {!authorized && (
        <ConnectButton href={`${AUTH_SERVER_URL}/authorize`}>
          Connect to Spotify
        </ConnectButton>
      )}
      {token && (
        <details>
          <summary>Token debug</summary>
          <code style={{ wordBreak: 'break-all', fontSize: '12px' }}>{token}</code>
        </details>
      )}
    </div>
  )
}
