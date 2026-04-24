import { Routes, Route } from 'react-router-dom'
import Library from './pages/Library'
import SplitEditorPage from './pages/SplitEditor'
import NoteView from './pages/NoteView'
import Login from './pages/Login'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Library />} />
      <Route path="/login" element={<Login />} />
      <Route path="/editor/split" element={<SplitEditorPage />} />
      <Route path="/editor/split/:id" element={<SplitEditorPage />} />
      <Route path="/note/:id" element={<NoteView />} />
    </Routes>
  )
}
