import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend
} from 'recharts'

const PLATFORM_COLORS = { LinkedIn: '#0a66c2', Instagram: '#e1306c', Facebook: '#1877f2', Twitter: '#1da1f2' }

export default function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get('/api/analytics')
      .then(r => setData(r.data))
      .catch(() => setData({
        summary: { totalClicks: 842, totalShares: 138, avgEngagement: '4.7%', activeGigs: 3 },
        clicks: [
          { day: 'Mon', clicks: 95 }, { day: 'Tue', clicks: 130 }, { day: 'Wed', clicks: 88 },
          { day: 'Thu', clicks: 145 }, { day: 'Fri', clicks: 112 }, { day: 'Sat', clicks: 170 }, { day: 'Sun', clicks: 102 },
        ],
        platformData: [
          { platform: 'LinkedIn', shares: 52, engagement: '5.2', reach: 380 },
          { platform: 'Instagram', shares: 41, engagement: '7.1', reach: 510 },
          { platform: 'Facebook', shares: 28, engagement: '3.4', reach: 220 },
          { platform: 'Twitter', shares: 17, engagement: '2.9', reach: 145 },
        ],
      }))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="empty-state" style={{ paddingTop: 80 }}><div className="spinner" style={{ width: 40, height: 40 }} /></div>

  const tooltipStyle = { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 12 }

  return (
    <div className="fade-up">
      <div className="page-header">
        <h2>📊 Analytics</h2>
        <p>Track your gig promotion performance across platforms.</p>
      </div>

      {/* Summary stats */}
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-icon cyan">👆</div>
          <div><div className="stat-value">{data.summary.totalClicks}</div><div className="stat-label">Total Clicks</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">📤</div>
          <div><div className="stat-value">{data.summary.totalShares}</div><div className="stat-label">Total Shares</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">📈</div>
          <div><div className="stat-value">{data.summary.avgEngagement}</div><div className="stat-label">Avg Engagement</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon warn">🎯</div>
          <div><div className="stat-value">{data.summary.activeGigs}</div><div className="stat-label">Active Gigs</div></div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Clicks Line Chart */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 20 }}>📅 Weekly Clicks</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data.clicks}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="clicks" stroke="#7c3aed" strokeWidth={2.5} dot={{ r: 4, fill: '#7c3aed' }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Platform Shares Bar Chart */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 20 }}>📊 Shares by Platform</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.platformData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="platform" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="shares" radius={[6, 6, 0, 0]}>
                {data.platformData.map((entry) => (
                  <Cell key={entry.platform} fill={PLATFORM_COLORS[entry.platform] || '#7c3aed'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Reach Pie Chart + Table */}
      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 20 }}>🥧 Reach Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={data.platformData} dataKey="reach" nameKey="platform" cx="50%" cy="50%" outerRadius={80} label={({ platform, percent }) => `${platform} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {data.platformData.map((entry) => (
                  <Cell key={entry.platform} fill={PLATFORM_COLORS[entry.platform] || '#7c3aed'} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 16 }}>🔢 Platform Stats</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Platform', 'Shares', 'Reach', 'Eng.%'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '6px 8px', color: 'var(--text-muted)', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.platformData.map((p) => (
                <tr key={p.platform} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '10px 8px', fontWeight: 600, color: PLATFORM_COLORS[p.platform] }}>{p.platform}</td>
                  <td style={{ padding: '10px 8px', color: 'var(--text-secondary)' }}>{p.shares}</td>
                  <td style={{ padding: '10px 8px', color: 'var(--text-secondary)' }}>{p.reach}</td>
                  <td style={{ padding: '10px 8px' }}>
                    <span className={`badge ${parseFloat(p.engagement) >= 5 ? 'badge-green' : 'badge-warn'}`}>{p.engagement}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
