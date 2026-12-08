import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DEMO, ensureDemoUsers, homeFor, loginUser } from '../session'
import { Field, Header, LogoTile, Shell, useForm } from '../ui'

const LOGIN_ROLES = [
  { id: 'parent', chip: 'ولي أمر' },
  { id: 'specialist', chip: 'أخصائي' },
]

// shortcut: no backend yet; every submit below only validates and moves on. Wire the auth API in these handlers.

export function Login() {
  const navigate = useNavigate()
  const [role, setRole] = useState('parent')
  const [authError, setAuthError] = useState('')
  const { field, submit, fill } = useForm({ email: '', password: '' })
  const onSubmit = submit((values) => {
    const session = loginUser(values)
    if (!session) {
      setAuthError('البريد أو كلمة المرور مش صح')
      return
    }
    setAuthError('')
    navigate(homeFor(session.role))
  })
  const fillDemo = () => {
    ensureDemoUsers()
    const demo = DEMO[role] ?? DEMO.parent
    fill({ email: demo.email, password: demo.password })
    setAuthError('')
  }
  return (
    <Shell onSubmit={onSubmit}>
      <Header title="تسجيل الدخول" back="/welcome" />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, margin: '32px 0 16px' }}>
        <LogoTile />
        <div style={{ fontSize: 26, fontWeight: 700, color: 'var(--blue-dark)' }}>تواصُل</div>
      </div>
      <div style={{ fontWeight: 700 }} id="login-role-label">نوع الحساب</div>
      <div className="chips" role="group" aria-labelledby="login-role-label">
        {LOGIN_ROLES.map((r) => (
          <button key={r.id} type="button" className="chip" aria-pressed={role === r.id} onClick={() => setRole(r.id)}>{r.chip}</button>
        ))}
      </div>
      <Field label="البريد الإلكتروني" type="email" placeholder="name@example.com" autoComplete="email" dir="ltr" {...field('email')} />
      <Field label="كلمة المرور" type="password" placeholder="••••••••" autoComplete="current-password" {...field('password')} />
      {authError && <p className="error" role="alert">{authError}</p>}
      <button type="button" className="btn ghost" onClick={fillDemo}>ملء بيانات تجريبية</button>
      <button type="submit" className="btn" style={{ marginTop: 4 }}>تسجيل الدخول</button>
      <Link to="/forgot" style={{ alignSelf: 'center', fontSize: 17, fontWeight: 700, textDecoration: 'none', padding: 8 }}>نسيت كلمة المرور؟</Link>
      <div className="divider">أو</div>
      <p className="sub center" style={{ fontSize: 14 }}>
        ما عندك حساب؟ <Link to="/account-type" style={{ fontWeight: 700 }}>إنشاء حساب</Link>
      </p>
    </Shell>
  )
}

export function ForgotPassword() {
  const navigate = useNavigate()
  const [sent, setSent] = useState(false)
  const emailForm = useForm({ email: '' })
  const codeForm = useForm({ code: '' })
  return (
    <Shell>
      <Header title="استعادة كلمة المرور" back="/login" />
      <p className="sub" style={{ fontSize: 14 }}>اكتبي بريدك وسنرسل لك رابطاً أو رمزاً.</p>
      <form className="contents" noValidate onSubmit={emailForm.submit(() => setSent(true))}>
        <Field label="البريد الإلكتروني" type="email" placeholder="name@example.com" autoComplete="email" dir="ltr" {...emailForm.field('email')} />
        <button type="submit" className="btn">إرسال الرابط / الرمز</button>
      </form>
      {sent && (
        <form className="contents" noValidate onSubmit={codeForm.submit(() => navigate('/reset'))}>
          <div className="success" role="status">تم الإرسال. افتحي بريدك واتبعي الخطوات.</div>
          <Field label="رمز التحقق" placeholder="اكتبي الرمز هنا" inputMode="numeric" autoComplete="one-time-code" {...codeForm.field('code')} />
          <button type="submit" className="btn outline">تأكيد</button>
        </form>
      )}
    </Shell>
  )
}

export function ResetPassword() {
  const [done, setDone] = useState(false)
  const { field, submit } = useForm({ password: '', confirm: '' })
  return (
    <Shell onSubmit={submit(() => setDone(true))}>
      <Header title="كلمة مرور جديدة" back="/forgot" />
      <p className="sub" style={{ fontSize: 14 }}>اكتبي كلمة المرور الجديدة وأكديها.</p>
      <Field label="كلمة المرور الجديدة" type="password" placeholder="٨ أحرف على الأقل" autoComplete="new-password" {...field('password')} />
      <Field label="تأكيد كلمة المرور" type="password" placeholder="أعيدي كتابتها" autoComplete="new-password" {...field('confirm')} />
      <button type="submit" className="btn">حفظ كلمة المرور</button>
      {done && <div className="success center" role="status">تم تغيير كلمة المرور بنجاح</div>}
      <div className="spacer" />
      <Link to="/login" className="btn outline">تسجيل الدخول</Link>
    </Shell>
  )
}

