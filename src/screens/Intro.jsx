import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo, LogoTile, Photo, Shell, TAGLINE } from '../ui'

export function Splash() {
  const navigate = useNavigate()
  useEffect(() => {
    const t = setTimeout(() => navigate('/onboarding', { replace: true }), 2000)
    return () => clearTimeout(t)
  }, [navigate])
  return (
    <button type="button" className="splash" onClick={() => navigate('/onboarding', { replace: true })}>
      <Logo size={110} ring="var(--blue)" />
      <h1>تواصُل</h1>
      <p>{TAGLINE}</p>
    </button>
  )
}

const SLIDES = [
  { img: '/images/onboarding-1.jpg', alt: 'ولي أمر يلعب مع طفله', title: 'العب وتعلّم', text: 'أنشطة تفاعلية بتساعد طفلك يتواصل ويعبّر عن مشاعره ويتعلّم مهارات جديدة.' },
  { img: '/images/onboarding-2.jpg', alt: 'أم تبتسم لطفلها', title: 'مناسب لسن طفلك', text: 'أنشطة مناسبة لسن طفلك، عشان يلعب ويتعلّم براحته.' },
  { img: '/images/onboarding-3.jpg', alt: 'أخصائية تتابع طفلاً', title: 'إنتي بتختاري الأخصائي', text: 'ولي الأمر يختار أخصائي الكلام أو التوحد للطفل، ويتابع كل خطوة بصلاحياته.' },
]

// Steps live in state, so the URL stays /onboarding for all three slides.
export function Onboarding() {
  const [step, setStep] = useState(1)
  const navigate = useNavigate()
  const slide = SLIDES[step - 1]
  const next = () => (step < SLIDES.length ? setStep(step + 1) : navigate('/welcome'))
  return (
    <Shell>
      <Link to="/welcome" className="sub" style={{ alignSelf: 'flex-start', padding: '10px 4px', textDecoration: 'none' }}>تخطّي</Link>
      <div className="spacer" />
      <Photo src={slide.img} alt={slide.alt} className="onb-photo" />
      <h1 className="center" style={{ fontSize: 26, marginTop: 20 }}>{slide.title}</h1>
      <p className="sub center" style={{ fontSize: 16, lineHeight: 1.9 }}>{slide.text}</p>
      <div className="spacer" />
      <div className="dots" aria-label={`الخطوة ${step} من ${SLIDES.length}`}>
        {SLIDES.map((_, i) => <span key={i} className={i === step - 1 ? 'on' : ''} />)}
      </div>
      <button type="button" className="btn" onClick={next}>التالي</button>
    </Shell>
  )
}

const TOPICS = [
  { img: '/images/welcome-activities.jpg', label: 'أنشطة' },
  { img: '/images/welcome-calm.jpg', label: 'هدوء' },
  { img: '/images/welcome-feelings.jpg', label: 'مشاعر' },
  { img: '/images/welcome-communication.jpg', label: 'تواصل' },
]

export function Welcome() {
  return (
    <Shell>
      <div style={{ fontSize: 20, fontWeight: 700 }}>تواصُل</div>
      <div style={{ alignSelf: 'center' }}><LogoTile /></div>
      <h1 className="center" style={{ fontSize: 26, lineHeight: 1.5 }}>معاً لتواصل أفضل مع طفلك</h1>
      <p className="sub center">للأطفال اللي عندهم صعوبة في الكلام أو توحد. ولي الأمر هو اللي يختار الأخصائي.</p>
      <div className="cards">
        {TOPICS.map((t) => (
          <div key={t.label} className="card">
            <Photo src={t.img} alt={t.label} />
            <div>{t.label}</div>
          </div>
        ))}
      </div>
      <div className="spacer" />
      <Link to="/account-type" className="btn">إنشاء حساب</Link>
      <Link to="/login" className="btn outline">تسجيل الدخول</Link>
    </Shell>
  )
}
