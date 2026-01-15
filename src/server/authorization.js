import axios from 'axios'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import crypto from 'crypto'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const TOKEN_FILE = path.join(__dirname, '../../.spotify_refresh_token')

const SCOPES = ['playlist-read-private', 'user-library-read']
const REDIRECT_URI = 'http://[::1]:3000/callback'

// Store state for CSRF protection
let pendingState = null

function getAuthHeader() {
  const client_id = process.env.SPOTIFY_CLIENT_ID
  const client_secret = process.env.SPOTIFY_CLIENT_SECRET
  return 'Basic ' + Buffer.from(`${client_id}:${client_secret}`).toString('base64')
}

// Read stored refresh token from file
export function getStoredRefreshToken() {
  try {
    if (fs.existsSync(TOKEN_FILE)) {
      return fs.readFileSync(TOKEN_FILE, 'utf8').trim()
    }
  } catch (error) {
    console.error('Error reading refresh token:', error)
  }
  return null
}

// Save refresh token to file
export function saveRefreshToken(token) {
  try {
    fs.writeFileSync(TOKEN_FILE, token, 'utf8')
    return true
  } catch (error) {
    console.error('Error saving refresh token:', error)
    return false
  }
}

// Generate authorization URL for user to grant permissions
export function getAuthorizationUrl() {
  const client_id = process.env.SPOTIFY_CLIENT_ID
  pendingState = crypto.randomBytes(16).toString('hex')

  const params = new URLSearchParams({
    client_id,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    scope: SCOPES.join(' '),
    state: pendingState,
  })

  return `https://accounts.spotify.com/authorize?${params.toString()}`
}

// Validate state parameter from callback
export function validateState(state) {
  const valid = state === pendingState
  pendingState = null
  return valid
}

// Exchange authorization code for access and refresh tokens
export function exchangeCodeForTokens(code) {
  const params = new URLSearchParams()
  params.append('grant_type', 'authorization_code')
  params.append('code', code)
  params.append('redirect_uri', REDIRECT_URI)

  return axios({
    method: 'POST',
    url: 'https://accounts.spotify.com/api/token',
    headers: {
      'Authorization': getAuthHeader(),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    data: params,
  })
}

// Get access token using stored refresh token
export function refreshAccessToken(refreshToken) {
  const params = new URLSearchParams()
  params.append('grant_type', 'refresh_token')
  params.append('refresh_token', refreshToken)

  return axios({
    method: 'POST',
    url: 'https://accounts.spotify.com/api/token',
    headers: {
      'Authorization': getAuthHeader(),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    data: params,
  })
}

// Legacy client credentials flow (for non-user-specific data)
export function getAccessToken ({ providedClientId = '', providedClientSecret = '' } = {}) {
  const client_id = providedClientId || process.env.SPOTIFY_CLIENT_ID
  const client_secret = providedClientSecret || process.env.SPOTIFY_CLIENT_SECRET
  const params = new URLSearchParams()
  params.append('grant_type', 'client_credentials')

  return axios({
    method: 'POST',
    url: 'https://accounts.spotify.com/api/token',
    headers: {
      'Authorization': 'Basic ' + Buffer.from(`${client_id}:${client_secret}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    data: params,
  })
}
