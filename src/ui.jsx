import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { validate } from './validation'

export const TAGLINE = 'خطوة بخطوة، بالسرعة اللي تناسب كل طفل'
export const HOME = '/welcome'

export function Logo({ size = 52, ring = 'var(--blue)' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="36" fill="none" stroke="#fff" strokeWidth="6" />
      <circle cx="50" cy="14" r="10" fill="#EE8E6E" stroke={ring} strokeWidth="4" />
      <circle cx="19" cy="68" r="10" fill="#fff" stroke={ring} strokeWidth="4" />
      <circle cx="81" cy="68" r="10" fill="#fff" stroke={ring} strokeWidth="4" />
      <circle cx="50" cy="50" r="16" fill="#F4C65E" />
    </svg>
  )
}

export function LogoTile() {
  return <div className="logo-tile"><Logo /></div>
}

// Page frame: the form column, plus a brand panel on wide screens.
export function Shell({ children, onSubmit }) {
  const Tag = onSubmit ? 'form' : 'main'
  return (
    <div className="shell">
      <aside className="brand" aria-hidden="true">
        <Logo size={120} />
        <h2>تواصُل</h2>
        <p>{TAGLINE}</p>
      </aside>
      <Tag className="screen" onSubmit={onSubmit} noValidate={onSubmit ? true : undefined}>
        {children}
      </Tag>
    </div>
  )
}

// `back` is the parent page. Always navigate there so the arrow reliably leaves the screen.
// `onClick` replaces that navigation. `withText` shows "رجوع" beside the arrow.
export function BackButton({ back = '/welcome', onClick, withText }) {
  const navigate = useNavigate()
  const goBack = () => navigate(back)
  return (
    <button type="button" className={withText ? 'text-back' : 'back'} aria-label={withText ? undefined : 'رجوع'} onClick={onClick ?? goBack}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
      {withText && 'رجوع'}
    </button>
  )
}

export function Header({ title, back }) {
  return (
    <div className="header">
      <BackButton back={back} />
      <h1>{title}</h1>
    </div>
  )
}

export function Field({ label, error, ...input }) {
  return (
    <>
      <label className={error ? 'field invalid' : 'field'}>
        <span>{label}</span>
        <input aria-invalid={!!error} {...input} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
    </>
  )
}

export function Photo({ src, alt, className = '' }) {
  // Background image so a missing file falls back to the soft colour instead of a broken icon.
  return <div className={`photo ${className}`} role="img" aria-label={alt} style={{ backgroundImage: `url(${src})` }} />
}

// Minimal form state: values, per-field errors after submit, and a submit guard.
export function useForm(initial) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e) => setValues({ ...values, [name]: e.target.value }),
  })
  const submit = (onValid) => (e) => {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (!Object.keys(found).length) onValid(values)
  }
  const fill = (data) => {
    setValues((current) => ({ ...current, ...data }))
    setErrors({})
  }
  return { errors, field, submit, fill, values }
}
