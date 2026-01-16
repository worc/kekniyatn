import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter, Switch, Route, Link } from 'react-router-dom'
import styled, { createGlobalStyle } from 'styled-components'

import store from './store'

import Home from './home'
import Timeline from './timeline'
import Playlists from './views/Playlists'
import Playlist from './views/Playlist'

const Navigation = styled.nav`
  flex-flow: column nowrap;
  gap: 8px;
`

const root = ReactDOM.createRoot(document.getElementById('app') as HTMLElement)

const GlobalStyle = createGlobalStyle`
  * {
    box-sizing: border-box;
  }
`

root.render(
  <Provider store={ store }>
    <GlobalStyle/>
    <BrowserRouter>
      <Switch>
        <Route exact path='/' component={ Home }/>
        <Route path='/timeline' component={Timeline}/>
        <Route path='/playlists/:id' component={Playlist}/>
        <Route path='/playlists' component={Playlists}/>
      </Switch>
      <footer>
        <Navigation>
          <Link to='/'>Home</Link>
          <Link to='/timeline'>Timeline</Link>
          <Link to='/playlists'>Playlists</Link>
        </Navigation>
      </footer>
    </BrowserRouter>
  </Provider>
)
