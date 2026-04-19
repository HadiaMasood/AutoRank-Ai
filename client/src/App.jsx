import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import AddGig from './pages/AddGig'
import ContentGenerator from './pages/ContentGenerator'
import Analytics from './pages/Analytics'
import HashtagTool from './pages/HashtagTool'

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
          },
        }}
      />
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/add-gig" element={<AddGig />} />
            <Route path="/content" element={<ContentGenerator />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/hashtags" element={<HashtagTool />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
