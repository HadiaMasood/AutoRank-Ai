import { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const navigate = useNavigate()
  const [gigs, setGigs] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [gigsRes, analyticsRes] = await Promise.all([
          axios.get('/api/gigs'),
          axios.get('/api/analytics'),
        ])
        setGigs(gigsRes.data)
        setAnalytics(analyticsRes.data)
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err.message)
        setGigs([])
        setAnalytics(null)
      }
      setLoading(false)
    }
    fetchData()
  }, [])

  const scoreColor = (s) => s >= 70 ? '#10b981' : s >= 40 ? '#f59e0b' : '#ef4444'
  const scoreBadge = (s) => s >= 70 ? 'badge-green' : s >= 40 ? 'badge-warn' : 'badge-danger'

  return (
    <div className="fade-up">
      <div className="page-header">
        <h2>🏠 Dashboard</h2>
        <p>Welcome back! Here's your gig promotion overview.</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">🎯</div>
          <div>
            <div className="stat-value">{loading ? '—' : gigs.length}</div>
            <div className="stat-label">Active Gigs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon cyan">👆</div>
          <div>
            <div className="stat-value">{loading ? '—' : analytics?.summary?.totalClicks}</div>
            <div className="stat-label">Total Clicks</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">📤</div>
          <div>
            <div className="stat-value">{loading ? '—' : analytics?.summary?.totalShares}</div>
            <div className="stat-label">Total Shares</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon warn">📈</div>
          <div>
            <div className="stat-value">{loading ? '—' : analytics?.summary?.avgEngagement}</div>
            <div className="stat-label">Avg Engagement</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Saved Gigs */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700 }}>🎯 Your Gigs</h3>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/add-gig')}>+ Add Gig</button>
          </div>
          {loading ? (
            <div className="empty-state"><div className="spinner" /></div>
          ) : gigs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <p>No gigs yet. Add your first gig!</p>
            </div>
          ) : (
            gigs.slice(0, 5).map((gig) => (
              <div key={gig._id} className="card" style={{ marginBottom: 12, padding: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{gig.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{gig.platform}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, fontSize: '1.2rem', color: scoreColor(gig.score) }}>{gig.score}</div>
                    <span className={`badge ${scoreBadge(gig.score)}`} style={{ fontSize: '0.6rem' }}>SEO SCORE</span>
                  </div>
                </div>

                <div style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    🔗 {window.location.origin.replace('3000', '5001')}/api/track/click/{gig._id}
                  </div>
                  <button 
                    className="btn btn-secondary btn-sm" 
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin.replace('3000', '5001')}/api/track/click/${gig._id}`);
                      toast.success('Real tracking link copied! 📋');
                    }}
                    style={{ fontSize: '0.65rem', padding: '4px 8px' }}
                  >
                    Copy Link
                  </button>
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--accent)', marginTop: 6, fontWeight: 600 }}>
                  💡 Share this link on social media to track REAL clicks!
                </div>
              </div>
            ))
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, marginBottom: 16 }}>⚡ Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { icon: '🔍', label: 'Analyze a Gig', sub: 'Get SEO score & suggestions', path: '/add-gig', color: 'var(--accent)' },
              { icon: '✍️', label: 'Generate Content', sub: 'Create social media posts', path: '/content', color: '#06b6d4' },
              { icon: '📊', label: 'View Analytics', sub: 'Track your performance', path: '/analytics', color: '#10b981' },
              { icon: '#️⃣', label: 'Get Hashtags', sub: 'Boost social reach', path: '/hashtags', color: '#f59e0b' },
            ].map((a) => (
              <button
                key={a.path}
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', gap: 14, padding: '12px 16px', textAlign: 'left' }}
                onClick={() => navigate(a.path)}
              >
                <span style={{ fontSize: '1.3rem' }}>{a.icon}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{a.label}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{a.sub}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tips Banner */}
      <div className="card card-glow" style={{ marginTop: 20, background: 'var(--gradient-card)' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 10 }}>💡 Pro Tips to Rank Higher</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          {[
            '📝 Keep titles between 20–80 characters',
            '🔑 Use 5–8 relevant niche keywords',
            '📖 Write descriptions over 100 words',
            '📲 Share on social media 3x per week',
            '#️⃣ Use 15–20 hashtags per Instagram post',
            '⭐ Respond to messages within 1 hour',
          ].map((tip) => (
            <div key={tip} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <span>{tip}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
