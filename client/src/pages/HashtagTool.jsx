import { useState, useEffect } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function HashtagTool() {
  const [keyword, setKeyword] = useState('')
  const [provider, setProvider] = useState('gemini')
  const [hashtags, setHashtags] = useState([])
  const [powerHashtags, setPowerHashtags] = useState([])
  const [strategy, setStrategy] = useState('')
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState(new Set())
  const [countdown, setCountdown] = useState(0)

  useEffect(() => {
    if (countdown > 0) {
      const timer = setInterval(() => setCountdown(c => c - 1), 1000)
      return () => clearInterval(timer)
    }
  }, [countdown])

  const generate = async () => {
    if (!keyword.trim()) return toast.error('Enter a keyword!')
    setLoading(true)
    setSelected(new Set())
    setPowerHashtags([])
    setStrategy('')
    try {
      const { data } = await axios.get(`/api/hashtags?keyword=${encodeURIComponent(keyword)}&provider=${provider}`)
      setHashtags(data.hashtags || [])
      setPowerHashtags(data.powerHashtags || [])
      setStrategy(data.strategy || '')
      toast.success(`${data.hashtags?.length || 0} hashtags generated via ${data.provider || provider}! 🤖🎯`)
    } catch (err) {
      const data = err.response?.data
      if (data?.isQuotaError) {
        setCountdown(data.retryAfterSeconds || 60)
        toast.error(`⏳ AI limit reached. Wait ${data.retryAfter}.`, { duration: 5000 })
      } else {
        toast.error('Could not generate hashtags. Try again later.')
      }
    }
    setLoading(false)
  }

  const toggle = (tag) => {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(tag) ? next.delete(tag) : next.add(tag)
      return next
    })
  }

  const copySelected = () => {
    const tags = selected.size > 0 ? [...selected] : hashtags
    navigator.clipboard.writeText(tags.join(' '))
    toast.success(`${tags.length} hashtags copied! 📋`)
  }

  const copyAll = () => {
    navigator.clipboard.writeText(hashtags.join(' '))
    toast.success('All hashtags copied! 📋')
  }

  const QUICK_KEYWORDS = ['logo design', 'web development', 'content writing', 'social media', 'seo', 'video editing', 'data entry', 'voice over', 'translation']

  return (
    <div className="fade-up">
      <div className="page-header">
        <h2>#️⃣ Hashtag Generator</h2>
        <p>Generate niche-relevant hashtags to boost your social media reach.</p>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 16 }}>Enter Your Niche</h3>

        {/* Provider Selection */}
        <div className="form-group" style={{ marginBottom: 18 }}>
          <label className="form-label">🤖 Select AI Engine</label>
          <div style={{ display: 'flex', gap: 10 }}>
            <button 
              className={`btn btn-sm ${provider === 'gemini' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setProvider('gemini')}
              style={{ flex: 1 }}
            >
              ✨ Gemini
            </button>
            <button 
              className={`btn btn-sm ${provider === 'openrouter' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setProvider('openrouter')}
              style={{ flex: 1 }}
            >
              🚀 OpenRouter (Stable)
            </button>
          </div>
        </div>


        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          <input
            className="form-input"
            placeholder="e.g. logo design, web development, seo..."
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && generate()}
            style={{ flex: 1 }}
          />
          <button 
            className="btn btn-primary" 
            onClick={generate} 
            disabled={loading || countdown > 0} 
            style={{ minWidth: 100 }}
          >
            {loading ? <span className="spinner" /> : 
             countdown > 0 ? `⏳ ${countdown}s` : '⚡ Generate'}
          </button>
        </div>

        <div>
          <div className="form-label" style={{ marginBottom: 8 }}>Quick pick:</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {QUICK_KEYWORDS.map(kw => (
              <button
                key={kw}
                className="btn btn-secondary btn-sm"
                onClick={() => { setKeyword(kw); }}
                style={{ textTransform: 'capitalize' }}
              >
                {kw}
              </button>
            ))}
          </div>
        </div>
      </div>


      {hashtags.length > 0 && (
        <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Power Hashtags */}
          {powerHashtags.length > 0 && (
            <div className="card" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.12), rgba(236,72,153,0.08))', border: '1px solid rgba(124,58,237,0.4)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: '1.1rem' }}>⚡</span>
                <h4 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--accent)' }}>Power Hashtags</h4>
                <span style={{ fontSize: '0.72rem', background: 'rgba(124,58,237,0.2)', color: 'var(--accent)', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>AI Pick</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: strategy ? 14 : 0 }}>
                {powerHashtags.map(tag => (
                  <span key={tag} onClick={() => { navigator.clipboard.writeText(tag); toast.success('Copied!') }}
                    style={{ cursor: 'pointer', background: 'rgba(124,58,237,0.25)', border: '1px solid rgba(124,58,237,0.5)', borderRadius: 20, padding: '5px 14px', fontSize: '0.84rem', color: 'var(--accent)', fontWeight: 600, transition: 'all 0.15s' }}
                  >{tag}</span>
                ))}
              </div>
              {strategy && (
                <div style={{ background: 'rgba(0,0,0,0.15)', borderRadius: 8, padding: '10px 14px', fontSize: '0.82rem', color: 'var(--text-secondary)', borderLeft: '3px solid var(--accent)' }}>
                  💡 <strong style={{ color: 'var(--text-primary)' }}>AI Strategy:</strong> {strategy}
                </div>
              )}
            </div>
          )}

          {/* All Hashtags */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>All Hashtags <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-muted)' }}>({hashtags.length})</span></h3>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  Click to select • {selected.size > 0 ? `${selected.size} selected` : 'none selected'}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {selected.size > 0 && (
                  <button className="btn btn-primary btn-sm" onClick={copySelected}>📋 Copy Selected ({selected.size})</button>
                )}
                <button className="btn btn-secondary btn-sm" onClick={copyAll}>📋 Copy All</button>
              </div>
            </div>

            <div className="tags-wrap">
              {hashtags.map((tag) => (
                <span
                  key={tag}
                  className="tag-chip"
                  onClick={() => toggle(tag)}
                  style={{
                    cursor: 'pointer',
                    background: selected.has(tag) ? 'rgba(124,58,237,0.35)' : undefined,
                    borderColor: selected.has(tag) ? 'var(--accent)' : undefined,
                    transform: selected.has(tag) ? 'scale(1.05)' : undefined,
                    transition: 'all 0.15s',
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="divider" />

            <div style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', padding: 14, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.9, wordBreak: 'break-word' }}>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6, fontSize: '0.78rem', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Preview</div>
              {hashtags.join(' ')}
            </div>
          </div>
        </div>
      )}

      {hashtags.length === 0 && (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">#️⃣</div>
            <p>Enter a keyword above to generate relevant hashtags.</p>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="card" style={{ marginTop: 20, background: 'var(--gradient-card)', border: '1px solid rgba(124,58,237,0.3)' }}>
        <h4 style={{ fontWeight: 700, marginBottom: 12 }}>💡 Hashtag Best Practices</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
          {[
            '📸 Instagram: Use 20–30 hashtags',
            '💼 LinkedIn: Use 3–5 hashtags',
            '🐦 Twitter: Use 1–2 hashtags',
            '📘 Facebook: Use 3–5 hashtags',
            '🎯 Mix popular + niche tags',
            '📊 Rotate hashtags regularly',
          ].map(tip => (
            <div key={tip} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{tip}</div>
          ))}
        </div>
      </div>
    </div>
  )
}
