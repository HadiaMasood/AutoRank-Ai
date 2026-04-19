import { useState, useEffect } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

function ScoreRing({ score }) {
  const r = 54
  const circ = 2 * Math.PI * r
  const fill = circ - (score / 100) * circ
  const color = score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444'

  return (
    <div className="score-ring-wrap">
      <svg width="130" height="130" viewBox="0 0 130 130">
        <circle cx="65" cy="65" r={r} fill="none" stroke="var(--border)" strokeWidth="10" />
        <circle cx="65" cy="65" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={fill} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }} />
        <text x="65" y="58" textAnchor="middle" fill={color} fontSize="22" fontWeight="800" fontFamily="Outfit,sans-serif" transform="rotate(90,65,65)">{score}</text>
        <text x="65" y="75" textAnchor="middle" fill="var(--text-muted)" fontSize="10" transform="rotate(90,65,65)">/ 100</text>
      </svg>
      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Gig Score</div>
    </div>
  )
}

export default function AddGig() {
  const [form, setForm] = useState({ title: '', description: '', link: '', service: '', platform: 'fiverr', provider: 'gemini' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [improving, setImproving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [errorMsg, setErrorMsg] = useState(null)
  const [countdown, setCountdown] = useState(0)
  const [improvedGig, setImprovedGig] = useState(null)

  useEffect(() => {
    if (countdown > 0) {
      const timer = setInterval(() => setCountdown(c => c - 1), 1000)
      return () => clearInterval(timer)
    }
  }, [countdown])

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const analyze = async () => {
    if (!form.title && !form.service) return toast.error('Enter a gig title or service name!')
    setLoading(true)
    setErrorMsg(null)
    setImprovedGig(null)
    try {
      const { data } = await axios.post('/api/analyze', form)
      setResult(data)
      setSaved(false)
      toast.success(`Analysis complete! 🎉`)
    } catch (err) {
      const data = err.response?.data
      if (data?.isQuotaError) {
        setCountdown(data.retryAfterSeconds || 60)
        toast.error(`⏳ AI quota exceeded. Try again in ${data.retryAfter}.`, { duration: 6000 })
      } else {
        toast.error('Server error — make sure the backend is running.')
      }
    }
    setLoading(false)
  }

  // ── Improve My Gig Button Logic ──
  const improveGig = async () => {
    if (!result || improving) return
    setImproving(true)
    try {
      const { data } = await axios.post('/api/analyze/improve', {
        title: form.title,
        description: form.description,
        service: form.service,
        platform: form.platform,
        provider: form.provider,
        missingKeywords: result.missingKeywords || [],
        suggestions: result.suggestions || [],
        optimizedTitle: result.optimizedTitle || '',
      })
      setImprovedGig(data)
      toast.success('Gig improved! Copy and use it 🚀')
    } catch (err) {
      const d = err.response?.data
      if (d?.isQuotaError) {
        setCountdown(d.retryAfterSeconds || 60)
        toast.error(`⏳ Quota exceeded. Wait ${d.retryAfter}.`, { duration: 6000 })
      } else {
        toast.error('Could not improve gig. Try again.')
      }
    }
    setImproving(false)
  }

  const copyText = (text, label) => {
    navigator.clipboard.writeText(text)
    toast.success(`${label} copied! 📋`)
  }

  const saveGig = async () => {
    try {
      await axios.post('/api/gigs/save', { ...form, score: result.score })
      setSaved(true)
      toast.success('Gig saved to dashboard! 🚀')
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Could not save gig.')
    }
  }

  const statusBadge = (s) => {
    if (s === 'good') return <span className="badge badge-green">✓ Good</span>
    if (s === 'warn') return <span className="badge badge-warn">⚠ Fair</span>
    return <span className="badge badge-danger">✗ Poor</span>
  }

  const breakdown = result?.breakdown || []
  const suggestions = result?.suggestions || []
  const missingKeywords = result?.missingKeywords || []
  const foundKeywords = result?.foundKeywords || []

  return (
    <div className="fade-up">
      <div className="page-header">
        <h2>🔍 Gig Analyzer</h2>
        <p>Paste your gig details to get an SEO score and optimization tips.</p>
      </div>

      <div className="grid-2">
        {/* Form */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 20 }}>Enter Gig Details</h3>

          <div className="form-group" style={{ marginBottom: 20 }}>
            <label className="form-label">🤖 Select AI Engine</label>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className={`btn btn-sm ${form.provider === 'gemini' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => set('provider', 'gemini')} style={{ flex: 1 }}>
                ✨ Gemini
              </button>
              <button className={`btn btn-sm ${form.provider === 'openrouter' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => set('provider', 'openrouter')} style={{ flex: 1 }}>
                🚀 OpenRouter (Stable)
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Gig Title *</label>
            <input className="form-input" placeholder="e.g. I will design a professional logo" value={form.title} onChange={e => set('title', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Service / Niche</label>
            <input className="form-input" placeholder="e.g. Logo Design, Web Development" value={form.service} onChange={e => set('service', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" placeholder="Describe your gig service in detail..." value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Gig Link</label>
            <input className="form-input" placeholder="https://fiverr.com/your-gig" value={form.link} onChange={e => set('link', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Platform</label>
            <select className="form-select" value={form.platform} onChange={e => set('platform', e.target.value)}>
              <option value="fiverr">Fiverr</option>
              <option value="upwork">Upwork</option>
              <option value="other">Other</option>
            </select>
          </div>

          <button className="btn btn-primary btn-full btn-lg" onClick={analyze} disabled={loading || countdown > 0}>
            {loading ? <><span className="spinner" /> Analyzing...</> :
             countdown > 0 ? `⏳ Wait ${countdown}s` : '🔍 Analyze My Gig'}
          </button>

          {/* ── Improve My Gig Button ── */}
          {result && (
            <button
              className="btn btn-full btn-lg"
              onClick={improveGig}
              disabled={improving || countdown > 0}
              style={{
                marginTop: 12,
                background: 'linear-gradient(135deg, #7c3aed, #ec4899)',
                color: '#fff',
                border: 'none',
                fontWeight: 700,
              }}
            >
              {improving ? <><span className="spinner" /> Improving...</> : '✨ Improve My Gig (Auto-Fix)'}
            </button>
          )}

          {errorMsg && (
            <div style={{ marginTop: 14, padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, fontSize: '0.82rem', color: '#ef4444' }}>
              ❌ <strong>Error:</strong> {errorMsg}
            </div>
          )}
        </div>

        {/* Results */}
        <div>
          {!result ? (
            <div className="card" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="empty-state">
                <div className="empty-icon">📊</div>
                <p>Your analysis results will appear here.</p>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Score */}
              <div className="card card-glow" style={{ display: 'flex', alignItems: 'center', gap: 28, background: 'var(--gradient-card)' }}>
                <ScoreRing score={result.score} />
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 800, marginBottom: 6 }}>
                    {result.score >= 70 ? '🔥 Great Score!' : result.score >= 40 ? '⚠️ Needs Work' : '❌ Poor Score'}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
                    {result.score >= 70 ? 'Your gig is well-optimized.' : 'Follow the suggestions below to improve.'}
                  </div>
                  {!saved ? (
                    <button className="btn btn-primary btn-sm" onClick={saveGig}>💾 Save Gig</button>
                  ) : (
                    <span className="badge badge-green">✓ Saved!</span>
                  )}
                </div>
              </div>

              {/* ── Improved Gig Result ── */}
              {improvedGig && (
                <div className="card" style={{ border: '2px solid #7c3aed', background: 'rgba(124,58,237,0.06)' }}>
                  <h4 style={{ fontWeight: 700, marginBottom: 14, color: '#7c3aed' }}>✨ Auto-Improved Gig</h4>

                  {/* Improved Title */}
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Optimized Title</div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      <div className="caption-box" style={{ flex: 1, fontSize: '0.85rem', margin: 0 }}>{improvedGig.improvedTitle}</div>
                      <button className="btn btn-secondary btn-sm" onClick={() => copyText(improvedGig.improvedTitle, 'Title')} style={{ whiteSpace: 'nowrap' }}>📋 Copy</button>
                    </div>
                  </div>

                  {/* Improved Description */}
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Improved Description</div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      <div className="caption-box" style={{ flex: 1, fontSize: '0.82rem', margin: 0, whiteSpace: 'pre-wrap', maxHeight: 200, overflowY: 'auto' }}>{improvedGig.improvedDescription}</div>
                      <button className="btn btn-secondary btn-sm" onClick={() => copyText(improvedGig.improvedDescription, 'Description')} style={{ whiteSpace: 'nowrap' }}>📋 Copy</button>
                    </div>
                  </div>

                  {/* Suggested Tags */}
                  {improvedGig.suggestedTags?.length > 0 && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Suggested Tags</div>
                        <button className="btn btn-secondary btn-sm" onClick={() => copyText(improvedGig.suggestedTags.join(', '), 'Tags')}>📋 Copy Tags</button>
                      </div>
                      <div className="tags-wrap">
                        {improvedGig.suggestedTags.map(t => (
                          <span key={t} className="tag-chip" style={{ borderColor: '#7c3aed', color: '#7c3aed', cursor: 'pointer' }}
                            onClick={() => copyText(t, t)}>{t}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    className="btn btn-full"
                    style={{ marginTop: 14, background: 'linear-gradient(135deg,#7c3aed,#ec4899)', color: '#fff', border: 'none', fontWeight: 700 }}
                    onClick={() => copyText(`TITLE:\n${improvedGig.improvedTitle}\n\nDESCRIPTION:\n${improvedGig.improvedDescription}\n\nTAGS:\n${improvedGig.suggestedTags?.join(', ')}`, 'Everything')}
                  >
                    📋 Copy Everything
                  </button>
                </div>
              )}

              {/* Breakdown */}
              {breakdown.length > 0 && (
                <div className="card">
                  <h4 style={{ fontWeight: 700, marginBottom: 14 }}>Score Breakdown</h4>
                  {breakdown.map((b) => (
                    <div key={b.label} style={{ marginBottom: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: '0.82rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>{b.label}</span>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span style={{ fontWeight: 600 }}>{b.points}/{b.max}</span>
                          {statusBadge(b.status)}
                        </div>
                      </div>
                      <div className="progress-bar-wrap">
                        <div className="progress-bar-fill" style={{
                          width: `${(b.points / b.max) * 100}%`,
                          background: b.status === 'good' ? 'var(--gradient-green)' : b.status === 'warn' ? 'var(--gradient-warn)' : 'linear-gradient(135deg,#ef4444,#dc2626)'
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Optimized Title */}
              {result.optimizedTitle && (
                <div className="card">
                  <h4 style={{ fontWeight: 700, marginBottom: 10 }}>✨ Optimized Title</h4>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                    <div className="caption-box" style={{ flex: 1, fontSize: '0.82rem' }}>{result.optimizedTitle}</div>
                    <button className="btn btn-secondary btn-sm" onClick={() => copyText(result.optimizedTitle, 'Title')}>📋</button>
                  </div>
                </div>
              )}

              {/* Found Keywords */}
              {foundKeywords.length > 0 && (
                <div className="card">
                  <h4 style={{ fontWeight: 700, marginBottom: 10 }}>✅ Found Keywords</h4>
                  <div className="tags-wrap">
                    {foundKeywords.map((t) => <span key={t} className="tag-chip">{t}</span>)}
                  </div>
                </div>
              )}

              {/* Missing Keywords */}
              {missingKeywords.length > 0 && (
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <h4 style={{ fontWeight: 700 }}>🏷️ Missing Keywords</h4>
                    <button className="btn btn-secondary btn-sm" onClick={() => copyText(missingKeywords.join(', '), 'Keywords')}>📋 Copy All</button>
                  </div>
                  <div className="tags-wrap">
                    {missingKeywords.map((t) => (
                      <span key={t} className="tag-chip" style={{ borderColor: '#f59e0b', color: '#f59e0b', cursor: 'pointer' }}
                        onClick={() => copyText(t, t)}>{t}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Competitor Tip */}
              {result.competitorTip && (
                <div className="card" style={{ borderLeft: '3px solid var(--accent-green)' }}>
                  <h4 style={{ fontWeight: 700, marginBottom: 8 }}>🏆 Competitor Tip</h4>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{result.competitorTip}</p>
                </div>
              )}

              {/* Suggestions */}
              {suggestions.length > 0 && (
                <div className="card">
                  <h4 style={{ fontWeight: 700, marginBottom: 10 }}>💡 Suggestions</h4>
                  {suggestions.map((s, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      <span style={{ color: 'var(--accent-warn)' }}>→</span> {s}
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  )
}