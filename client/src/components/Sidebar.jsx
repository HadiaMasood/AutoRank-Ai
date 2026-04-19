import { useLocation, useNavigate } from 'react-router-dom'

const navItems = [
  { icon: '🏠', label: 'Dashboard', path: '/' },
  { icon: '🎯', label: 'Add Gig', path: '/add-gig' },
  { icon: '✍️', label: 'Content Generator', path: '/content' },
  { icon: '📊', label: 'Analytics', path: '/analytics' },
  { icon: '#️⃣', label: 'Hashtag Tool', path: '/hashtags' },
]

export default function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">🚀</div>
        <div>
          <h1>AutoRank AI</h1>
          <span>Gig Promotion SaaS</span>
        </div>
      </div>

      <div className="nav-section-label">Main Menu</div>
      {navItems.map((item) => (
        <button
          key={item.path}
          className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
          onClick={() => navigate(item.path)}
        >
          <span className="nav-icon">{item.icon}</span>
          {item.label}
        </button>
      ))}

      <div className="sidebar-footer">
        <div className="nav-section-label">About</div>
        <div style={{ padding: '10px 12px', fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
          🤖 AI-powered tool that helps freelancers optimize & promote their gigs smarter.
          <br /><br />
          <span style={{ color: 'var(--accent)', fontWeight: 600 }}>v1.0.0</span>
        </div>
      </div>
    </aside>
  )
}
