import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { playBubblePop } from '../bubblePop'
import { playCalmSound } from '../calmSounds'
import { addStar, getSession, getStars } from '../session'
import { isSpeaking, speakArabic, stopSpeaking } from '../speak'
import { BackButton } from '../ui'

// Child (4-6) screens. Stars start at 0 and grow when tasks are finished.

const KID = '/kid'
const ar = (n) => n.toLocaleString('ar-EG')
const kidName = () => getSession()?.childName?.trim() || getSession()?.name?.trim() || 'يوسف'

function useStars() {
  const [stars, setStars] = useState(getStars)
  useEffect(() => {
    const sync = () => setStars(getStars())
    window.addEventListener('tawasol:stars', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('tawasol:stars', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return stars
}

const Star = ({ size = 40, fill = '#F4C866', stroke }) => (
  <svg width={size} height={size} viewBox="0 0 24 23" aria-hidden="true">
    <path d="M12 1.5l3 6.3 6.8.8-5 4.7 1.3 6.8L12 16.8l-6.1 3.3 1.3-6.8-5-4.7 6.8-.8z" fill={fill} stroke={stroke} strokeWidth=".9" strokeLinejoin="round" />
  </svg>
)
const Ball = ({ size = 64, fill = '#C9BFF0' }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="28" fill={fill} />
    <path d="M8 24c14 8 34 8 48 0M8 40c14-8 34-8 48 0" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
)
const Waves = ({ size = 58 }) => (
  <svg width={size} height={size * 0.7} viewBox="0 0 58 40" fill="none" stroke="#4E82BE" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
    <path d="M4 12c6-6 10-6 16 0s10 6 16 0 10-6 16 0" />
    <path d="M4 26c6-6 10-6 16 0s10 6 16 0 10-6 16 0" stroke="#8DB7E2" />
  </svg>
)
const Face = ({ mood, size = 60 }) => {
  const fill = { happy: '#F4C866', sad: '#8DB7E2', angry: '#EE8E6E', scared: '#CEC6EE' }[mood]
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <circle cx="30" cy="30" r="28" fill={fill} />
      {mood === 'scared' ? (
        <>
          <circle cx="21" cy="24" r="6" fill="#fff" stroke="#1F2D3D" strokeWidth="2.5" />
          <circle cx="39" cy="24" r="6" fill="#fff" stroke="#1F2D3D" strokeWidth="2.5" />
          <circle cx="21" cy="24" r="2" fill="#1F2D3D" />
          <circle cx="39" cy="24" r="2" fill="#1F2D3D" />
          <ellipse cx="30" cy="41" rx="5" ry="6" fill="#1F2D3D" />
        </>
      ) : (
        <g stroke="#1F2D3D" strokeWidth="3.5" strokeLinecap="round" fill="none">
          {mood === 'angry' && <path d="M15 18l10 5M45 18l-10 5" />}
          <circle cx="21" cy="25" r="1.8" fill="#1F2D3D" />
          <circle cx="39" cy="25" r="1.8" fill="#1F2D3D" />
          <path d={mood === 'happy' ? 'M18 36c6 7 18 7 24 0' : 'M19 42c6-6 16-6 22 0'} />
        </g>
      )}
    </svg>
  )
}
const Avatar = () => (
  <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
    <circle cx="28" cy="28" r="27" fill="#fff" />
    <circle cx="28" cy="31" r="18" fill="#F6C7A6" />
    <path d="M10 24c0-10 8-15 18-15s18 5 18 15c-6-3-30-3-36 0z" fill="#24384D" />
    <circle cx="22" cy="31" r="2" fill="#1F2D3D" />
    <circle cx="34" cy="31" r="2" fill="#1F2D3D" />
    <path d="M24 39h8" stroke="#E07B5F" strokeWidth="3" strokeLinecap="round" />
  </svg>
)

function KidPage({ tone = '', children }) {
  return (
    <div className={`kid ${tone}`}>
      <main className="kid-col">{children}</main>
    </div>
  )
}

function KidHeader({ title, back = KID, backState }) {
  const navigate = useNavigate()
  const go = () => navigate(back, backState ? { state: backState } : undefined)
  return (
    <div className="header">
      <BackButton back={back} onClick={go} />
      <h1>{title}</h1>
    </div>
  )
}

const CHOICE_ORDINAL = ['الأول', 'التاني', 'التالت', 'الرابع']

function SpeakButton({ parts, label = 'اسمع الكلام' }) {
  const [talking, setTalking] = useState(false)
  const [loading, setLoading] = useState(false)
  const key = Array.isArray(parts) ? parts.join('|') : String(parts || '')
  useEffect(() => () => stopSpeaking(), [])
  useEffect(() => {
    stopSpeaking()
    setTalking(false)
    setLoading(false)
  }, [key])
  const stop = () => {
    stopSpeaking()
    setTalking(false)
    setLoading(false)
  }
  const start = async () => {
    if (talking || loading || isSpeaking()) {
      stop()
      return
    }
    setLoading(true)
    const ok = await speakArabic(parts, {
      onStart: () => {
        setLoading(false)
        setTalking(true)
      },
      onEnd: () => {
        setLoading(false)
        setTalking(false)
      },
    })
    if (!ok) {
      setLoading(false)
      setTalking(false)
    }
  }
  if (talking || loading) {
    return (
      <button type="button" className="speak-btn stop" aria-label="إيقاف القراءة" onClick={stop}>
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
        </svg>
        <span>{loading ? '...' : 'إيقاف'}</span>
      </button>
    )
  }
  return (
    <button type="button" className="speak-btn" aria-label={label} onClick={start}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3 10v4h4l5 4V6L7 10H3z" fill="currentColor" />
        <path d="M16 8.5a5 5 0 0 1 0 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M18.5 5.5a9 9 0 0 1 0 13" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity=".55" />
      </svg>
      <span>اسمع</span>
    </button>
  )
}

const rewardsBack = { from: `${KID}/rewards` }
const reopenTips = { openTips: true }

export function KidHome() {
  const name = kidName()
  const stars = useStars()
  return (
    <KidPage>
      <div className="header">
        <h1 style={{ flexGrow: 1 }}>أهلاً يا {name}!</h1>
        <span className="pill" aria-label={`عندك ${ar(stars)} نجمة`}><Star size={16} stroke="#D9A43A" />{ar(stars)}</span>
        <button type="button" className="icon-btn" aria-label="القائمة">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
      </div>
      <Link to={`${KID}/games`} className="kid-tile" style={{ background: '#F4C866', minHeight: 168, fontSize: 32 }}><Ball />العب</Link>
      <div className="kid-grid">
        <Link to={`${KID}/calm`} className="kid-tile" style={{ background: '#DCEAF7' }}><Waves />اهدأ</Link>
        <Link to={`${KID}/feelings`} className="kid-tile" style={{ background: '#FCDCD0' }}><Face mood="happy" />مشاعري</Link>
        <span className="kid-tile" style={{ background: '#DFF1E5' }} aria-disabled="true">
          <svg width="40" height="52" viewBox="0 0 40 52" aria-hidden="true"><path d="M8 26V10a4 4 0 0 1 8 0v12V6a4 4 0 0 1 8 0v16V10a4 4 0 0 1 8 0v24c0 8-6 14-14 14S8 42 8 34z" fill="#F4C866" /></svg>
          أتكلم
        </span>
        <Link to={`${KID}/rewards`} className="kid-tile" style={{ background: '#CEC6EE' }}><Star size={60} stroke="#D9A43A" />جوائزي</Link>
        <span className="kid-tile small" aria-disabled="true">
          <svg width="22" height="30" viewBox="0 0 22 30" aria-hidden="true"><rect x="7" y="2" width="8" height="20" rx="4" fill="#8DB7E2" /><circle cx="11" cy="24" r="5" fill="#4E82BE" /></svg>
          يومي
        </span>
        <span className="kid-tile small" aria-disabled="true">
          <svg width="32" height="28" viewBox="0 0 32 28" aria-hidden="true"><rect x="2" y="10" width="28" height="16" rx="3" fill="#1F2D3D" /><path d="M2 4l26-3 1.5 7L3.5 11z" fill="#1F2D3D" /></svg>
          فيديوهاتي
        </span>
      </div>
    </KidPage>
  )
}

const FEELINGS = [
  { id: 'happy', label: 'سعيد', bg: '#FFF1C9' },
  { id: 'sad', label: 'حزين', bg: '#E1EEF9' },
  { id: 'angry', label: 'غاضب', bg: '#FCE1D6' },
  { id: 'scared', label: 'خائف', bg: '#ECE8F8' },
]
const HARD_FEELINGS = new Set(['sad', 'angry', 'scared'])

export function KidFeelings() {
  const [picked, setPicked] = useState(null)
  const [askCalm, setAskCalm] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const backTo = location.state?.from || KID
  const pick = (id) => {
    setPicked(id)
    setAskCalm(HARD_FEELINGS.has(id))
  }
  return (
    <KidPage>
      <KidHeader title="كيف تشعر؟" back={backTo} backState={backTo === `${KID}/rewards` ? reopenTips : undefined} />
      <div className="kid-grid" style={{ flexGrow: 1 }}>
        {FEELINGS.map((f) => (
          <button key={f.id} type="button" className="kid-tile" aria-pressed={picked === f.id} style={{ background: f.bg, minHeight: 220 }} onClick={() => pick(f.id)}>
            <Face mood={f.id} size={84} />{f.label}
          </button>
        ))}
      </div>
      {askCalm ? (
        <div className="feel-prompt" role="group" aria-label="اقتراح ركن الهدوء">
          <p>إيه رأيك نروح ركن الهدوء؟</p>
          <div className="feel-prompt-actions">
            <button type="button" className="btn" style={{ height: 56, fontSize: 20 }} onClick={() => navigate(`${KID}/calm`, { state: location.state })}>موافق</button>
            <button type="button" className="btn outline" style={{ height: 56, fontSize: 20 }} onClick={() => setAskCalm(false)}>لا</button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="btn"
          style={{ height: 60, fontSize: 22 }}
          disabled={!picked}
          onClick={() => {
            if (picked) addStar()
            navigate(backTo, backTo === `${KID}/rewards` ? { state: reopenTips } : undefined)
          }}
        >
          تم
        </button>
      )}
    </KidPage>
  )
}

const SOUNDS = [
  { id: 'waves', label: 'صوت الموج', icon: <Waves size={48} /> },
  { id: 'rain', label: 'صوت المطر', icon: <svg width="48" height="32" viewBox="0 0 48 32" aria-hidden="true"><path d="M14 30a10 10 0 0 1-1-20 12 12 0 0 1 23 3 8 8 0 0 1-1 17z" fill="#CFE3F6" stroke="#8DB7E2" strokeWidth="2" /></svg> },
]

const BREATH_CYCLE_MS = 8000

function BreathBuddy({ phase }) {
  return (
    <div className={`breath-buddy ${phase}`} role="img" aria-label={phase === 'in' ? 'الطفل بيشهق' : 'الطفل بيزفّر'}>
      <svg viewBox="0 0 200 210" width="190" height="200" aria-hidden="true">
        <ellipse cx="100" cy="200" rx="40" ry="6" fill="#c5ddd6" />

        {/* Cute short legs */}
        <path d="M78 155c0 14 4 24 12 26" fill="none" stroke="#F8D2B8" strokeWidth="12" strokeLinecap="round" />
        <path d="M122 155c0 14-4 24-12 26" fill="none" stroke="#F8D2B8" strokeWidth="12" strokeLinecap="round" />
        <ellipse cx="88" cy="182" rx="11" ry="6" fill="#FF9F7A" />
        <ellipse cx="112" cy="182" rx="11" ry="6" fill="#FF9F7A" />

        {/* Round body + belly that grows on inhale */}
        <g className="buddy-body">
          <ellipse className="buddy-torso" cx="100" cy="132" rx="42" ry="38" fill="#7EC8F0" />
          <ellipse className="buddy-belly" cx="100" cy="138" rx="30" ry="26" fill="#A8DCF7" />
          <ellipse className="buddy-belly-shine" cx="90" cy="128" rx="10" ry="8" fill="#fff" opacity=".45" />
          {/* Little heart on tummy */}
          <path d="M100 136c-1.5-3-5-3-5 0 0 3 5 7 5 7s5-4 5-7c0-3-3.5-3-5 0z" fill="#FF8FA3" opacity=".85" />
          <g className="buddy-hands">
            <circle cx="62" cy="140" r="10" fill="#F8D2B8" />
            <circle cx="138" cy="140" r="10" fill="#F8D2B8" />
          </g>
        </g>

        {/* Big cute head */}
        <g className="buddy-head">
          <circle cx="100" cy="62" r="42" fill="#F8D2B8" />
          {/* Soft fluffy hair */}
          <path d="M62 66c2-32 18-46 38-46s36 14 38 46c-10-16-24-22-38-22S72 50 62 66z" fill="#5B4B7A" />
          <circle cx="72" cy="40" r="10" fill="#5B4B7A" />
          <circle cx="100" cy="30" r="12" fill="#5B4B7A" />
          <circle cx="128" cy="40" r="10" fill="#5B4B7A" />
          <circle cx="58" cy="72" r="8" fill="#F0B897" />
          <circle cx="142" cy="72" r="8" fill="#F0B897" />
          {/* Sparkly eyes */}
          <g className="buddy-eyes">
            <ellipse cx="84" cy="64" rx="7" ry="8" fill="#2C2340" />
            <ellipse cx="116" cy="64" rx="7" ry="8" fill="#2C2340" />
            <circle cx="81" cy="61" r="2.4" fill="#fff" />
            <circle cx="113" cy="61" r="2.4" fill="#fff" />
            <circle cx="86" cy="67" r="1.2" fill="#fff" opacity=".7" />
            <circle cx="118" cy="67" r="1.2" fill="#fff" opacity=".7" />
          </g>
          {/* Blush */}
          <ellipse cx="72" cy="80" rx="8" ry="5" fill="#FF9AA8" opacity=".85" />
          <ellipse cx="128" cy="80" rx="8" ry="5" fill="#FF9AA8" opacity=".85" />
          <ellipse className="buddy-nose" cx="100" cy="78" rx="4" ry="3" fill="#E9A888" />
          <ellipse className="buddy-mouth" cx="100" cy="94" rx="9" ry="7" fill="#E56B6B" />
          <ellipse className="buddy-tongue" cx="100" cy="97" rx="4.5" ry="2.8" fill="#FF9AA8" />
        </g>

        {/* Inhale: air into nose */}
        <g className="buddy-air buddy-air-in" aria-hidden="true">
          <circle className="puff p1" cx="100" cy="78" r="6" fill="#9FD6E8" />
          <circle className="puff p2" cx="100" cy="78" r="8" fill="#C8EBF4" />
          <circle className="puff p3" cx="100" cy="78" r="5" fill="#7EC8E3" />
        </g>
        {/* Exhale: air out of mouth */}
        <g className="buddy-air buddy-air-out" aria-hidden="true">
          <circle className="puff p1" cx="100" cy="94" r="7" fill="#9FD6E8" />
          <circle className="puff p2" cx="100" cy="94" r="9" fill="#C8EBF4" />
          <circle className="puff p3" cx="100" cy="94" r="6" fill="#8BC9B8" />
        </g>
      </svg>
      <span className="buddy-phase-tag">{phase === 'in' ? 'شهيق ↑ بطن كبير' : 'زفير ↓ بطن صغير'}</span>
    </div>
  )
}

export function KidCalmPick() {
  const navigate = useNavigate()
  const location = useLocation()
  const backTo = location.state?.from || KID
  const go = (path) => navigate(path, { state: { from: backTo, via: `${KID}/calm` } })
  return (
    <KidPage tone="calm">
      <KidHeader title="اهدأ" back={backTo} backState={backTo === `${KID}/rewards` ? reopenTips : undefined} />
      <h1 className="center" style={{ fontSize: 28, marginTop: 12 }}>اختار إيه تحب تعمل</h1>
      <p className="sub center" style={{ marginBottom: 8 }}>ركن الهدوء أو فرقّع الفقاقيع</p>
      <div className="spacer" />
      <button type="button" className="kid-tile" style={{ background: '#DCEAF7', minHeight: 180, fontSize: 28 }} onClick={() => go(`${KID}/breathe`)}>
        <Waves size={64} />
        ركن الهدوء
      </button>
      <button type="button" className="kid-tile" style={{ background: '#FFF4E0', minHeight: 180, fontSize: 28 }} onClick={() => go(`${KID}/bubbles`)}>
        <Ball size={64} fill="#F4C866" />
        فرقّع الفقاقيع
      </button>
      <div className="spacer" />
    </KidPage>
  )
}

const CALM_STAR_SECONDS = 60

export function KidCalm() {
  const navigate = useNavigate()
  const location = useLocation()
  // Prefer the calm picker; keep rewards (or other) as the page after that.
  const backTo = location.state?.via || `${KID}/calm`
  const [playing, setPlaying] = useState(null)
  const [phase, setPhase] = useState('in')
  const [left, setLeft] = useState(CALM_STAR_SECONDS)
  const [earned, setEarned] = useState(false)
  const [askBubbles, setAskBubbles] = useState(false)
  useEffect(() => {
    if (!playing) return undefined
    return playCalmSound(playing)
  }, [playing])
  useEffect(() => {
    const started = performance.now()
    let frame = 0
    const tick = (now) => {
      const t = ((now - started) % BREATH_CYCLE_MS) / BREATH_CYCLE_MS
      setPhase(t < 0.5 ? 'in' : 'out')
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])
  useEffect(() => {
    if (earned) return undefined
    const started = Date.now()
    const id = setInterval(() => {
      const passed = Math.floor((Date.now() - started) / 1000)
      const remain = Math.max(CALM_STAR_SECONDS - passed, 0)
      setLeft(remain)
      if (remain === 0) {
        addStar()
        setEarned(true)
        setAskBubbles(true)
        setPlaying(null)
        clearInterval(id)
      }
    }, 250)
    return () => clearInterval(id)
  }, [earned])
  const label = phase === 'in' ? 'شهيق' : 'زفير'
  return (
    <KidPage tone="calm">
      <KidHeader title="ركن الهدوء" back={backTo} backState={{ from: location.state?.from }} />
      <div style={{ flexGrow: 1, display: 'grid', placeItems: 'center', gap: 10, alignContent: 'center' }}>
        <BreathBuddy phase={phase} />
        <div className={`breath-ring ${phase}`}>
          <div className="breath" aria-live="polite">{label}</div>
        </div>
        <p style={{ margin: 0, fontSize: 18, color: 'var(--blue-dark)' }}>
          {phase === 'in' ? 'خد نفس كبير من أنفك… بطنك بتكبر' : 'طلّع النفس من بقك… بطنك بتصغّر'}
        </p>
        <p className="calm-star-hint" role="status" aria-live="polite">
          {earned ? 'برافو! خدّت نجمة ⭐' : `اقعد دقيقة هنا… باقي ${ar(left)} ثانية لنجمة`}
        </p>
      </div>
      <div className="kid-grid">
        {SOUNDS.map((s) => (
          <button
            key={s.id}
            type="button"
            className="kid-tile"
            aria-pressed={playing === s.id}
            aria-label={playing === s.id ? `إيقاف ${s.label}` : `تشغيل ${s.label}`}
            style={{ background: '#fff', minHeight: 128, fontSize: 18 }}
            onClick={() => setPlaying(playing === s.id ? null : s.id)}
          >
            {s.icon}{s.label}
          </button>
        ))}
      </div>
      {askBubbles && (
        <div className="feel-prompt" role="group" aria-label="اقتراح فرقعة الفقاقيع">
          <p>إيه رأيك نفرقّع الفقاقيع؟</p>
          <div className="feel-prompt-actions">
            <button type="button" className="btn" style={{ height: 56, fontSize: 20 }} onClick={() => navigate(`${KID}/bubbles`, { state: location.state })}>موافق</button>
            <button type="button" className="btn outline" style={{ height: 56, fontSize: 20 }} onClick={() => setAskBubbles(false)}>لا</button>
          </div>
        </div>
      )}
      <button
        type="button"
        className="btn outline"
        style={{ borderColor: playing ? 'var(--blue)' : '#c5d0dc', color: 'var(--ink)' }}
        disabled={!playing}
        onClick={() => setPlaying(null)}
      >
        إيقاف الصوت
      </button>
    </KidPage>
  )
}

const STAR_WAYS = [
  { to: `${KID}/calm`, label: 'اهدأ' },
  { to: `${KID}/games/what-to-do`, label: 'أعمل إيه؟' },
]

export function KidRewards() {
  const stars = useStars()
  const location = useLocation()
  const [openTips, setOpenTips] = useState(() => !!location.state?.openTips)
  useEffect(() => {
    if (location.state?.openTips) setOpenTips(true)
  }, [location.state])
  const rem = stars % 4
  const filled = stars === 0 ? 0 : rem === 0 ? 4 : rem
  return (
    <KidPage>
      <KidHeader title="جوائزي" />
      <div role="img" aria-label={`${ar(filled)} نجوم من ٤`} style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 6 }}>
        {[1, 2, 3, 4].map((i) => (
          <Star key={i} size={56} fill={i <= filled ? '#F4C866' : '#EFE3CC'} stroke={i <= filled ? '#D9A43A' : '#D9C7A3'} />
        ))}
      </div>
      <div className="center" style={{ fontSize: 30, fontWeight: 700 }}>{ar(stars)} نجمة!</div>
      <div className="kid-grid">
        <div className="kid-tile" style={{ background: '#F4C866', minHeight: 148, fontSize: 20 }}>
          <Star size={52} fill="none" stroke="#D9A43A" />
          كل مهمة = نجمة
        </div>
        <div className={`earn-card ${openTips ? 'open' : ''}`}>
          <button type="button" className="earn-toggle" aria-expanded={openTips} onClick={() => setOpenTips((v) => !v)}>
            <Ball size={44} fill="#8C7BD6" />
            <span>كمّل عشان تكسب</span>
            <span className="earn-arrow" aria-hidden="true">▼</span>
          </button>
          {openTips && (
            <div className="earn-tips" role="group" aria-label="اقتراحات عشان تاخد نجمة">
              <p>اقتراحات تاخد بيها نجمة</p>
              {STAR_WAYS.map((w) => (
                <Link key={w.to} to={w.to} state={rewardsBack} className="earn-tip">{w.label}</Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </KidPage>
  )
}

const GoArrow = ({ bg }) => (
  <span className="go" style={{ background: bg }} aria-hidden="true">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
  </span>
)

export function KidGames() {
  const navigate = useNavigate()
  return (
    <KidPage tone="play">
      <BackButton back={KID} withText onClick={() => navigate(KID)} />
      <h1 className="center" style={{ marginTop: 16 }}>اختار لعبة جديدة</h1>
      <p className="sub center" style={{ fontSize: 14, marginBottom: 8 }}>يلا نلعب! اختار لعبة</p>
      <Link to={`${KID}/games/what-to-do`} className="game-card" style={{ background: '#CEC6EE' }}>
        <span className="badge" aria-hidden="true"><Face mood="happy" size={34} /></span>
        <span style={{ flexGrow: 1 }}><b>أعمل إيه؟</b><small>تمثيل وتخمين بالحركة</small></span>
        <GoArrow bg="var(--blue)" />
      </Link>
      {/* TODO-DESIGN: these two games are in the next row of the Figma; they open nothing yet. */}
      <div className="game-card" style={{ background: '#FCE8C3' }} aria-disabled="true">
        <span className="badge" aria-hidden="true">
          <svg width="34" height="34" viewBox="0 0 34 34"><circle cx="9" cy="9" r="6" fill="#4376AD" /><rect x="19" y="3" width="12" height="12" rx="3" fill="#F4C866" /><path d="M9 19l6 11H3z" fill="#EE8E6E" /><circle cx="25" cy="25" r="6" fill="none" stroke="#1F2D3D" strokeWidth="2" strokeDasharray="3 3" /></svg>
        </span>
        <span style={{ flexGrow: 1 }}><b>إيه اللي ناقص؟</b><small>دوّر على الشكل اللي مش موجود</small></span>
        <GoArrow bg="#E0A93B" />
      </div>
      <div className="game-card" style={{ background: '#DFF1E5' }} aria-disabled="true">
        <span className="badge" style={{ background: '#EEF2F7', fontSize: 18, fontWeight: 700, color: 'var(--blue)' }} aria-hidden="true">أ</span>
        <span style={{ flexGrow: 1 }}><b>كتابة وفهم</b><small>رتّب الصور واسمع الحكاية</small></span>
        <GoArrow bg="var(--blue)" />
      </div>
    </KidPage>
  )
}

const SCENARIOS = [
  {
    id: 'sad',
    prompt: 'صاحبك زعلان',
    ok: 'برافو! الطبطبة بتفرّح صاحبك',
    options: [
      { id: 'hug', label: 'أطبطب عليه', bg: '#F4C866', right: true },
      { id: 'leave', label: 'أسيبه وامشي', bg: '#C5DBF0' },
      { id: 'laugh', label: 'أضحك عليه', bg: '#F29A78' },
    ],
  },
  {
    id: 'share',
    prompt: 'صاحبك عايز يلعب بلعبتك',
    ok: 'برافو! المشاركة بتفرّح الكل',
    options: [
      { id: 'share', label: 'أشاركه وألعب معاه', bg: '#F4C866', right: true },
      { id: 'hide', label: 'أخبي اللعبة', bg: '#C5DBF0' },
      { id: 'shout', label: 'أزعق وأقول لا', bg: '#F29A78' },
    ],
  },
  {
    id: 'help',
    prompt: 'صاحبك وقع الكتب منه',
    ok: 'برافو! المساعدة حاجة حلوة',
    options: [
      { id: 'help', label: 'أساعده يجمعهم', bg: '#F4C866', right: true },
      { id: 'watch', label: 'أتفرج ومش أعمل حاجة', bg: '#C5DBF0' },
      { id: 'kick', label: 'أرفس الكتب', bg: '#F29A78' },
    ],
  },
  {
    id: 'turn',
    prompt: 'دور صاحبك على الأرجوحة',
    ok: 'برافو! نستنى دورنا بهدوء',
    options: [
      { id: 'wait', label: 'أستنى دوري بصبر', bg: '#F4C866', right: true },
      { id: 'push', label: 'أدفعه وأنزل', bg: '#F29A78' },
      { id: 'cry', label: 'أعيّط عشان ألعب دلوقتي', bg: '#C5DBF0' },
    ],
  },
]

export function KidWhatToDo() {
  const navigate = useNavigate()
  const location = useLocation()
  const backTo = location.state?.from || `${KID}/games`
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState(null)
  const [starred, setStarred] = useState(() => new Set())
  const [askNext, setAskNext] = useState(false)
  const scenario = SCENARIOS[step]
  const choice = scenario.options.find((o) => o.id === picked)
  const last = step >= SCENARIOS.length - 1
  const choose = (id) => {
    setPicked(id)
    const option = scenario.options.find((o) => o.id === id)
    if (!option?.right) {
      setAskNext(false)
      return
    }
    if (!starred.has(scenario.id)) {
      addStar()
      setStarred(new Set(starred).add(scenario.id))
    }
    setAskNext(true)
  }
  const goNext = () => {
    if (last) {
      navigate(backTo, backTo === `${KID}/rewards` ? { state: reopenTips } : undefined)
      return
    }
    setStep(step + 1)
    setPicked(null)
    setAskNext(false)
  }
  const speakParts = [
    'أعمل إيه؟',
    scenario.prompt,
    ...scenario.options.map((o, i) => `الاختيار ${CHOICE_ORDINAL[i] || ar(i + 1)}، ${o.label}`),
  ]
  return (
    <KidPage tone="play">
      <div className="bubbles-top">
        <BackButton
          back={backTo}
          withText
          onClick={() => navigate(backTo, backTo === `${KID}/rewards` ? { state: reopenTips } : undefined)}
        />
        <SpeakButton parts={speakParts} label="اسمع السؤال والاختيارات" />
      </div>
      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14 }}>
        <h1 className="center" style={{ fontSize: 30 }}>أعمل إيه؟</h1>
        <p className="sub center" style={{ margin: 0, fontSize: 14 }}>سؤال {ar(step + 1)} من {ar(SCENARIOS.length)}</p>
        <p className="center" style={{ margin: '0 0 16px', fontSize: 21, fontWeight: 700 }}>{scenario.prompt}</p>
        {scenario.options.map((o) => (
          <button key={o.id} type="button" className="choice" aria-pressed={picked === o.id} style={{ background: o.bg }} onClick={() => choose(o.id)}>{o.label}</button>
        ))}
        {choice && (
          <p role="status" className="center" style={{ margin: '8px 0 0', padding: 14, borderRadius: 16, fontSize: 17, fontWeight: 700, background: choice.right ? '#E7F4EA' : '#fff', color: choice.right ? '#23683A' : '#8A3B1E' }}>
            {choice.right
              ? `${scenario.ok}${starred.has(scenario.id) ? ' ⭐' : ''}`
              : 'فكّر تاني... اختار حاجة ألطف'}
          </p>
        )}
        {askNext && (
          <div className="feel-prompt" role="group" aria-label={last ? 'خلصت الأسئلة' : 'السؤال الجاي'}>
            <p>{last ? 'خلّصت الأسئلة! نرجع للرئيسية؟' : 'إيه رأيك نجاوب سؤال كمان؟'}</p>
            <div className="feel-prompt-actions">
              <button type="button" className="btn" style={{ height: 56, fontSize: 20 }} onClick={goNext}>موافق</button>
              <button type="button" className="btn outline" style={{ height: 56, fontSize: 20 }} onClick={() => (last ? navigate(backTo, backTo === `${KID}/rewards` ? { state: reopenTips } : undefined) : setAskNext(false))}>لا</button>
            </div>
          </div>
        )}
      </div>
    </KidPage>
  )
}

// x is a % of the field width so the layout holds on narrow phones.
const BUBBLES = [
  { id: 1, color: 'blue', x: 2.4, y: 60, size: 92 },
  { id: 2, color: 'yellow', x: 35.2, y: 48, size: 72 },
  { id: 3, color: 'orange', x: 61.2, y: 58, size: 112 },
  { id: 4, color: 'yellow', x: 7.8, y: 178, size: 72 },
  { id: 5, color: 'light', x: 37.6, y: 168, size: 82 },
  { id: 6, color: 'blue', x: 67.5, y: 180, size: 82 },
]

export function KidBubbles() {
  const [popped, setPopped] = useState([])
  const [popping, setPopping] = useState(null)
  const [earned, setEarned] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const totalStars = useStars()
  const n = popped.length
  const progressStars = Math.floor(n / 2)
  const done = n === BUBBLES.length
  useEffect(() => {
    if (!done || earned) return
    addStar()
    setEarned(true)
  }, [done, earned])
  const playAgain = () => {
    setPopped([])
    setPopping(null)
    setEarned(false)
  }
  const pop = (id) => {
    if (soundOn) playBubblePop()
    setPopping(id)
  }
  const navigate = useNavigate()
  const location = useLocation()
  const backTo = location.state?.via || `${KID}/calm`
  return (
    <KidPage tone="play">
      <div className="bubbles-top">
        <BackButton
          back={backTo}
          withText
          onClick={() => navigate(backTo, { state: { from: location.state?.from } })}
        />
        <button
          type="button"
          className={`sound-toggle ${soundOn ? '' : 'off'}`}
          aria-pressed={!soundOn}
          aria-label={soundOn ? 'إيقاف صوت الفرقعة' : 'تشغيل صوت الفرقعة'}
          onClick={() => setSoundOn((on) => !on)}
        >
          {soundOn ? '🔊 صوت' : '🔇 واقف'}
        </button>
      </div>
      <h1 className="center">فرقّع الفقاقيع</h1>
      <p className="sub center" style={{ fontSize: 17 }}>فرّغ زعلك</p>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <Avatar />
        <span style={{ padding: '10px 18px', borderRadius: 22, background: '#fff', fontSize: 20, fontWeight: 700 }}>
          {done ? (earned ? 'برافو! خدّت نجمة ⭐' : 'برافو! خلّصتهم كلهم') : 'شاطر! كمّل فرقعة'}
        </span>
      </div>
      <div className="bubble-field">
        {BUBBLES.filter((b) => !popped.includes(b.id)).map((b) => (
          <button
            key={b.id}
            type="button"
            aria-label="فرقّع الفقاعة"
            className={`bubble ${popping === b.id ? 'popping' : b.color}`}
            style={{ left: `${b.x}%`, top: b.y, width: b.size, height: b.size }}
            disabled={popping !== null}
            onClick={() => pop(b.id)}
            onAnimationEnd={() => { setPopped([...popped, b.id]); setPopping(null) }}
          >
            {popping === b.id && <Star size={b.size * 0.6} stroke="#D9A43A" />}
          </button>
        ))}
        {done && (
          <button type="button" className="btn" style={{ position: 'absolute', inset: 'auto 20% 40% 20%', width: 'auto' }} onClick={playAgain}>العب تاني</button>
        )}
      </div>
      <div className="chip-white" aria-live="polite">فرقعت {ar(n)} من {ar(BUBBLES.length)} · نجومك {ar(totalStars)}</div>
      <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={BUBBLES.length} aria-valuenow={n}>
        <span style={{ width: `${(n / BUBBLES.length) * 100}%` }} />
      </div>
      <div role="img" aria-label={`${ar(progressStars)} نجوم من ${ar(3)}`} style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
        {[0, 1, 2].map((i) => <Star key={i} fill={i < progressStars ? '#F4C866' : '#E3EAF3'} />)}
      </div>
    </KidPage>
  )
}
