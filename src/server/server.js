import 'dotenv/config'
import express from 'express'
import {
  getAccessToken,
  getAuthorizationUrl,
  validateState,
  exchangeCodeForTokens,
  getStoredRefreshToken,
  saveRefreshToken,
  refreshAccessToken,
} from './authorization.js'

const app = express()
const PORT = process.env.PORT || 3000
const FRONTEND_URL = 'http://localhost:8080'

app.get('/', (req, res) => {
  res.status(200).send('Server is running')
})

// Check if user has authorized (has stored refresh token)
app.get('/auth_status', (req, res) => {
  res.append('Access-Control-Allow-Origin', '*')
  const refreshToken = getStoredRefreshToken()
  res.status(200).send({ authorized: !!refreshToken })
})

// Redirect user to Spotify authorization page
app.get('/authorize', (req, res) => {
  const authUrl = getAuthorizationUrl()
  res.redirect(authUrl)
})

// Handle callback from Spotify after user grants/denies permission
app.get('/callback', async (req, res) => {
  const { code, state, error } = req.query

  if (error) {
    console.error('Authorization error:', error)
    return res.redirect(`${FRONTEND_URL}?auth_error=${encodeURIComponent(error)}`)
  }

  if (!validateState(state)) {
    console.error('State mismatch - possible CSRF attack')
    return res.redirect(`${FRONTEND_URL}?auth_error=state_mismatch`)
  }

  try {
    const response = await exchangeCodeForTokens(code)
    const { access_token, refresh_token, expires_in } = response.data

    saveRefreshToken(refresh_token)
    console.log('Authorization successful, refresh token stored')

    res.redirect(`${FRONTEND_URL}?auth_success=true`)
  } catch (err) {
    console.error('Token exchange error:', err.response?.data || err.message)
    res.redirect(`${FRONTEND_URL}?auth_error=token_exchange_failed`)
  }
})

// Get access token - uses refresh token if available, otherwise falls back to client credentials
app.get('/access_token', async (req, res) => {
  res.append('Access-Control-Allow-Origin', '*')

  const refreshToken = getStoredRefreshToken()

  if (refreshToken) {
    try {
      const response = await refreshAccessToken(refreshToken)
      const { access_token, expires_in } = response.data

      // Spotify may return a new refresh token
      if (response.data.refresh_token) {
        saveRefreshToken(response.data.refresh_token)
      }

      return res.status(200).send({
        token: access_token,
        expires_in,
        authorized: true,
      })
    } catch (error) {
      console.error('Refresh token error:', error.response?.data || error.message)
      // Refresh token might be revoked, fall through to client credentials
    }
  }

  // Fall back to client credentials (limited access, no user data)
  try {
    const response = await getAccessToken()
    res.status(200).send({
      token: response.data.access_token,
      expires_in: response.data.expires_in,
      authorized: false,
    })
  } catch (error) {
    console.error(error)
    res.status(500).send('something went wrong...')
  }
})

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`)
})
