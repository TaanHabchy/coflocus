import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Home } from './routes/Home'
import { RoomPage } from './routes/Room'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/r/:roomId" element={<RoomPage />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  )
}
