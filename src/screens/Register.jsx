import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { DEMO, getChildren, homeFor, registerUser, saveChildProfile, setActiveChild } from '../session'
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
  const [kids, setKids] = useState(() => getChildren())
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
  const storeChild = (formValues) => {
    const age = ageFromBirth(formValues.year, formValues.month, formValues.day)
    const session = saveChildProfile({
      childName: formValues.childName.trim(),
      birth: { day: formValues.day, month: formValues.month, year: formValues.year },
      age,
    })
    const list = session.children || getChildren()
    setKids(list)
    return list
  }
  const clearForm = () => fill({ childName: '', day: '', month: '', year: '' })
  const finishWith = (list) => {
    if (list.length > 1) {
      navigate('/child/pick', { replace: true })
      return
    }
    const active = list[0]
    if (active) setActiveChild(active)
    navigate(isKidAge(active?.age) ? '/kid' : '/welcome', { replace: true })
  }
  const onStart = submit((formValues) => {
    finishWith(storeChild(formValues))
  })
  const onAddAnother = submit((formValues) => {
    storeChild(formValues)
    clearForm()
  })
  const fillDemoKid = () => {
    const born = new Date()
    born.setFullYear(born.getFullYear() - 5)
    fill({
      childName: kids.length ? `طفل ${kids.length + 1}` : 'يوسف',
      day: String(born.getDate()),
      month: String(born.getMonth() + 1),
      year: String(born.getFullYear()),
    })
  }
  return (
    <Shell onSubmit={onStart}>
      <Header title="بيانات الطفل" back="/signup" />
      <h1 className="center" style={{ fontSize: 28, marginTop: 16 }}>بيانات الطفل</h1>
      <p className="sub center" style={{ marginBottom: 16 }}>عشان نظبط المحتوى والأنشطة على سن طفلك — تقدري تضيفي أكثر من طفل</p>
      {kids.length > 0 && (
        <div className="chips" role="list" aria-label="الأطفال المضافين" style={{ marginBottom: 8 }}>
          {kids.map((k) => (
            <span key={k.id || k.childName} className="chip" role="listitem" style={{ cursor: 'default' }}>
              {k.childName}
              {k.age != null ? ` · ${Number(k.age).toLocaleString('ar-EG')} سنه` : ''}
            </span>
          ))}
        </div>
      )}
      <label style={{ display: 'flex', flexDirection: 'column', gap: 8, fontWeight: 700 }}>
        اسم الطفل{kids.length > 0 ? ` (${(kids.length + 1).toLocaleString('ar-EG')})` : ''}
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
          {isKidAge(previewAge) ? ' — مساحة الطفل هتبقى جاهزة' : ''}
        </p>
      )}
      {Object.keys(errors).length > 0 && <p className="error" role="alert" style={{ marginTop: 4 }}>اكتب اسم الطفل واختار تاريخ الميلاد كامل</p>}
      <button type="button" className="btn ghost" style={{ marginTop: 12 }} onClick={fillDemoKid}>ملء بيانات طفل ٥ سنوات</button>
      <div className="spacer" />
      <button type="button" className="btn outline" onClick={onAddAnother}>إضافة طفل آخر</button>
      <button type="submit" className="btn">ابدأ</button>
    </Shell>
  )
}

export function ChildPick() {
  const navigate = useNavigate()
  const kids = getChildren()
  if (!kids.length) {
    return <Navigate to="/child" replace />
  }
  const openChild = (child) => {
    setActiveChild(child)
    navigate(isKidAge(child.age) ? '/kid' : '/welcome', { replace: true })
  }
  return (
    <Shell>
      <Header title="اختاري الطفل" back="/child" />
      <h1 className="center" style={{ fontSize: 28, marginTop: 16 }}>مين هيلعب دلوقتي؟</h1>
      <p className="sub center" style={{ marginBottom: 20 }}>اختاري صفحة مين طفل عايزة تدخلي عليها</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {kids.map((k) => (
          <button
            key={k.id || `${k.childName}-${k.age}`}
            type="button"
            className="role"
            style={{ background: '#fff' }}
            onClick={() => openChild(k)}
          >
            <span>
              <b>{k.childName}</b>
              <small>
                {k.age != null ? `سن حوالي ${Number(k.age).toLocaleString('ar-EG')} سنة` : 'من غير سن محدد'}
                {isKidAge(k.age) ? ' · مساحة الألعاب' : ''}
              </small>
            </span>
            <span className="avatar" aria-hidden="true">{(k.childName || 'ط').trim().charAt(0)}</span>
          </button>
        ))}
      </div>
      <div className="spacer" />
      <button type="button" className="btn outline" onClick={() => navigate('/child')}>إضافة طفل كمان</button>
    </Shell>
  )
}
