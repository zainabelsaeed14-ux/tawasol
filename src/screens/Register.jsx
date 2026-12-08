import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { DEMO, homeFor, registerUser, saveChildProfile } from '../session'
import { Field, Header, Shell, useForm } from '../ui'

const ROLES = [
  { id: 'parent', title: 'ولي أمر', chip: 'ولي أمر', desc: 'أضيف طفلي وأتابع تقدمه', letter: 'أ' },
  { id: 'specialist', title: 'أخصائي', chip: 'أخصائي', desc: 'أتابع الأطفال المرتبطين بي', letter: 'د' },
]

export function AccountType() {
  const [role, setRole] = useState('parent')
  const navigate = useNavigate()
  return (
    <Shell>
      <Header title="نوع الحساب" back="/welcome" />
      <h1 style={{ marginTop: 8 }}>من يستخدم المنصة؟</h1>
      <p className="sub" style={{ marginBottom: 6 }}>اختاري نوع الحساب لتبدأ</p>
      {ROLES.map((r) => (
        <button key={r.id} type="button" className="role" aria-pressed={role === r.id} onClick={() => setRole(r.id)}>
          <span><b>{r.title}</b><small>{r.desc}</small></span>
          <span className="avatar" aria-hidden="true">{r.letter}</span>
        </button>
      ))}
      <div className="spacer" />
      <button type="button" className="btn" onClick={() => navigate('/signup', { state: { role } })}>متابعة</button>
    </Shell>
  )
}

export function SignUp() {
  const navigate = useNavigate()
  const [role, setRole] = useState(useLocation().state?.role ?? 'parent')
  const { field, submit, fill } = useForm({ name: '', email: '', phone: '', password: '', confirm: '' })
  // shortcut: accounts are stored locally for the demo; replace with the real auth API.
  const onSubmit = submit((values) => {
    registerUser({ ...values, role })
    navigate(role === 'parent' ? '/child' : homeFor(role))
  })
  const fillDemo = () => {
    const demo = DEMO[role] ?? DEMO.parent
    setRole(demo.role)
    fill({
      name: demo.name,
      email: demo.email,
      phone: demo.phone,
      password: demo.password,
      confirm: demo.confirm,
    })
  }
  return (
    <Shell onSubmit={onSubmit}>
      <Header title="إنشاء حساب" back="/account-type" />
      <Field label="الاسم" placeholder="اكتب اسمك" autoComplete="name" {...field('name')} />
      <Field label="البريد الإلكتروني" type="email" placeholder="name@example.com" autoComplete="email" dir="ltr" {...field('email')} />
      <Field label="رقم الهاتف" type="tel" placeholder="اكتب رقم هاتفك" autoComplete="tel" inputMode="numeric" {...field('phone')} />
      <Field label="كلمة المرور" type="password" placeholder="••••••••" autoComplete="new-password" {...field('password')} />
      <Field label="تأكيد كلمة المرور" type="password" placeholder="••••••••" autoComplete="new-password" {...field('confirm')} />
      <div style={{ fontWeight: 700, marginTop: 6 }} id="role-label">نوع الحساب</div>
      <div className="chips" role="group" aria-labelledby="role-label">
        {ROLES.map((r) => (
          <button key={r.id} type="button" className="chip" aria-pressed={role === r.id} onClick={() => setRole(r.id)}>{r.chip}</button>
        ))}
      </div>
      <button type="button" className="btn ghost" onClick={fillDemo}>ملء بيانات تجريبية</button>
      <div className="spacer" />
      <button type="submit" className="btn">إنشاء الحساب</button>
    </Shell>
  )
}

const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
const THIS_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 15 }, (_, i) => THIS_YEAR - i)
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1)

function ageFromBirth(year, month, day) {
  const y = Number(year)
  const m = Number(month)
  const d = Number(day)
  if (!y || !m || !d) return null
  const born = new Date(y, m - 1, d)
  if (Number.isNaN(born.getTime())) return null
  const now = new Date()
  let age = now.getFullYear() - born.getFullYear()
  const monthDiff = now.getMonth() - born.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < born.getDate())) age -= 1
  return age
}

function isKidAge(age) {
  return age >= 4 && age <= 6
}

export function ChildData() {
  const navigate = useNavigate()
  const { errors, field, submit, fill, values } = useForm({ childName: '', day: '', month: '', year: '' })
  const bind = (name) => {
    const { error, ...rest } = field(name)
    return { ...rest, 'aria-invalid': !!error }
  }
  const select = (name, label, options) => (
    <select aria-label={label} {...bind(name)}>
      <option value="">{label}</option>
      {options}
    </select>
  )
  const previewAge = ageFromBirth(values.year, values.month, values.day)
  const onSubmit = submit((formValues) => {
    const age = ageFromBirth(formValues.year, formValues.month, formValues.day)
    saveChildProfile({
      childName: formValues.childName.trim(),
      birth: { day: formValues.day, month: formValues.month, year: formValues.year },
      age,
    })
    // Parent + child age 4–6 → kid home (games / calm corner).
    navigate(isKidAge(age) ? '/kid' : '/welcome', { replace: true })
  })
  const fillDemoKid = () => {
    // ~5 years old so "ابدأ" opens the kid interface.
    const born = new Date()
    born.setFullYear(born.getFullYear() - 5)
    fill({
      childName: 'يوسف',
      day: String(born.getDate()),
      month: String(born.getMonth() + 1),
      year: String(born.getFullYear()),
    })
  }
  return (
    <Shell onSubmit={onSubmit}>
      <Header title="بيانات الطفل" back="/signup" />
      <h1 className="center" style={{ fontSize: 28, marginTop: 16 }}>بيانات الطفل</h1>
      <p className="sub center" style={{ marginBottom: 28 }}>عشان نظبط المحتوى والأنشطة على سن طفلك</p>
      <label style={{ display: 'flex', flexDirection: 'column', gap: 8, fontWeight: 700 }}>
        اسم الطفل
        <input className="plain-input" placeholder="اكتب اسم طفلك" {...bind('childName')} />
      </label>
      <div style={{ fontWeight: 700, marginTop: 24 }}>تاريخ الميلاد</div>
      <div className="select-row">
        {select('day', 'اليوم', DAYS.map((d) => <option key={d} value={d}>{d}</option>))}
        {select('month', 'الشهر', MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>))}
        {select('year', 'السنة', YEARS.map((y) => <option key={y} value={y}>{y}</option>))}
      </div>
      {previewAge != null && (
        <p className="sub center" style={{ marginTop: 8 }}>
          سن الطفل حوالي {previewAge.toLocaleString('ar-EG')} سنة
          {isKidAge(previewAge) ? ' — هيفتح صفحة الألعاب' : ''}
        </p>
      )}
      {Object.keys(errors).length > 0 && <p className="error" role="alert" style={{ marginTop: 4 }}>اكتب اسم الطفل واختار تاريخ الميلاد كامل</p>}
      <button type="button" className="btn ghost" style={{ marginTop: 12 }} onClick={fillDemoKid}>ملء بيانات طفل ٥ سنوات</button>
      <div className="spacer" />
      <button type="submit" className="btn">ابدأ</button>
    </Shell>
  )
}
