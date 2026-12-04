import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import './index.css'
import Home from './pages/Home'
import Game from './pages/Game'
import Museum from './pages/Museum'
import Curateur from './pages/Curateur'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jeu" element={<Game />} />
          <Route path="/musee" element={<Museum />} />
          <Route path="/curateur" element={<Curateur />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  </React.StrictMode>,
)
