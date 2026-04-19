import { useState, useEffect } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

const PLATFORMS = [
  { key: 'linkedin', label: 'LinkedIn', icon: '💼', cls: 'linkedin' },
  { key: 'instagram', label: 'Instagram', icon: '📸', cls: 'instagram' },
  { key: 'facebook', label: 'Facebook', icon: '📘', cls: 'facebook' },
  { key: 'twitter', label: 'Twitter / X', icon: '🐦', cls: 'twitter' },
]

const SHARE_URLS = {
  linkedin: (text) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(text)}`,
  facebook: (text) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(text)}&quote=${encodeURIComponent(text)}`,
  twitter: (text) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
  instagram: () => null, // no direct share API
}

export default function ContentGenerator() {
  const [gigs, setGigs] = useState([])
  const [selectedGig, setSelectedGig] = useState('')
  const [form, setForm] = useState({ service: '', link: '', platform: 'all', provider: 'gemini' })
  const [captions, setCaptions] = useState(null)
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(0)

  useEffect(() => {
    // Fetch gigs for the selector
    axios.get('/api/gigs').then(res => setGigs(res.data)).catch(() => {})

    if (countdown > 0) {
      const timer = setInterval(() => setCountdown(c => c - 1), 1000)
      return () => clearInterval(timer)
    }
  }, [countdown])

  const handleGigSelect = (id) => {
    const gig = gigs.find(g => g._id === id)
    if (gig) {
      const trackLink = `${window.location.origin.replace('3000', '5001')}/api/track/click/${gig._id}`
      setForm(f => ({ ...f, service: gig.title, link: trackLink }))
      setSelectedGig(id)
    }
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const generate = async () => {
    if (!form.service || loading) return toast.error('Enter a service name!')
    setLoading(true)
    try {
      const { data } = await axios.post('/api/generate-content', form)
      setCaptions(data.captions)
      toast.success(`Content generated using ${data.provider || form.provider}! 🎉`)
    } catch (err) {
      const data = err.response?.data
      if (data?.isQuotaError) {
        setCountdown(data.retryAfterSeconds || 60)
        toast.error(`⏳ AI limit reached. Wait ${data.retryAfter}.`, { duration: 5000 })
      } else {
        toast.error('Content generation failed.')
      }
    }
    setLoading(false)
  }

  const copy = (text) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard! 📋')
  }

  const share = async (platform, text) => {
    const url = SHARE_URLS[platform]?.(text)
    
    // Log the share event if we have a selected gig
    if (selectedGig) {
      try {
        await axios.post('/api/track/share', { gigId: selectedGig, platform })
      } catch (err) {
        console.error('Share tracking failed:', err.message)
      }
    }

    if (url) window.open(url, '_blank', 'width=600,height=500')
    else toast('Copy the caption and paste into Instagram manually 📱', { icon: '💡' })
  }

  const activePlatforms = form.platform === 'all' ? PLATFORMS : PLATFORMS.filter(p => p.key === form.platform)

  return (
    <div className="fade-up">
      <div className="page-header">
        <h2>✍️ Content Generator</h2>
        <p>Generate ready-to-post social media captions for your gig in one click.</p>
      </div>

      {/* Input */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 18 }}>Generate Captions</h3>
        
        {/* AI Selection */}
        <div className="form-group" style={{ marginBottom: 18 }}>
          <label className="form-label">🤖 Select AI Engine</label>
          <div style={{ display: 'flex', gap: 10 }}>
            <button 
              className={`btn btn-sm ${form.provider === 'gemini' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => set('provider', 'gemini')}
              style={{ flex: 1 }}
            >
              ✨ Google Gemini (Default)
            </button>
            <button 
              className={`btn btn-sm ${form.provider === 'openrouter' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => set('provider', 'openrouter')}
              style={{ flex: 1 }}
            >
              🚀 OpenRouter AI (Stable)
            </button>
          </div>
        </div>


        <div className="grid-2" style={{ marginBottom: 16 }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Select Your Gig (Optional)</label>
            <select className="form-select" value={selectedGig} onChange={e => handleGigSelect(e.target.value)}>
              <option value="">-- Manual Entry --</option>
              {gigs.map(g => (
                <option key={g._id} value={g._id}>{g.title}</option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Service / Niche *</label>
            <input className="form-input" placeholder="e.g. Logo Design, SEO Writing..." value={form.service} onChange={e => set('service', e.target.value)} />
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: 16 }}>
          <label className="form-label">Gig Link (Tracking Link recommended)</label>
          <input className="form-input" placeholder="https://fiverr.com/your-gig" value={form.link} onChange={e => set('link', e.target.value)} />
        </div>

        <div className="form-group" style={{ marginBottom: 18 }}>
          <label className="form-label">Platform</label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {[{ value: 'all', label: '🌐 All Platforms' }, ...PLATFORMS.map(p => ({ value: p.key, label: `${p.icon} ${p.label}` }))].map(opt => (
              <button
                key={opt.value}
                className={`btn btn-sm ${form.platform === opt.value ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => set('platform', opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <button 
          className="btn btn-primary btn-lg" 
          onClick={generate} 
          disabled={loading || countdown > 0}
        >
          {loading ? <><span className="spinner" /> Generating...</> : 
           countdown > 0 ? `⏳ Wait ${countdown}s` : '✨ Generate Content'}
        </button>
      </div>

      {/* Captions */}
      {captions && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {activePlatforms.map(p => captions[p.key] && (
            <div key={p.key} className="card fade-up">
              <div className="caption-platform-label">
                <span className={`platform-tag ${p.cls}`}>{p.icon} {p.label}</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-sm btn-secondary" onClick={() => copy(captions[p.key])}>📋 Copy</button>
                  <button className="btn btn-sm btn-primary" onClick={() => share(p.key, captions[p.key])}>
                    {p.key === 'instagram' ? '📲 Open Instagram' : `🔗 Share`}
                  </button>
                </div>
              </div>
              <div className="caption-box">{captions[p.key]}</div>
            </div>
          ))}
        </div>
      )}

      {!captions && (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">✍️</div>
            <p>Fill in your service details and click Generate!</p>
          </div>
        </div>
      )}
    </div>
  )
}

