import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { FOCUS, specialistById, specialistsFor } from '../specialists'
import { getSession, saveFocus, saveSpecialist } from '../session'
import { Logo } from '../ui'

const ar = (n) => n.toLocaleString('ar-EG')

function useFamily() {
  const session = getSession()
  const child = session?.childName?.trim() || ''
  const age = session?.childAge
  const focus = FOCUS[session?.focus] ? session.focus : 'both'
  return {
    session,
    child,
    childLabel: child || 'طفلك',
    age,
    focus,
    chosenId: session?.specialistId || '',
    chosenName: session?.specialistName || '',
    kidReady: age >= 4 && age <= 6,
  }
}

function Brand() {
  return (
    <Link to="/parent" className="parent-brand">
      <span className="parent-logo"><Logo size={30} /></span>
      تواصُل
    </Link>
  )
}

function Topbar({ childLabel, kidReady }) {
  return (
    <header className="parent-nav">
      <Brand />
      <nav className="parent-links">
        <Link to="/parent/specialists">الأخصائيين</Link>
        {kidReady && <Link to="/kid">مساحة {childLabel}</Link>}
        <Link to="/welcome">الحساب</Link>
      </nav>
    </header>
  )
}

function Tags({ focus }) {
  return (
    <span className="tags">
      {focus.includes('speech') && <span className="tag speech">صعوبة الكلام</span>}
      {focus.includes('autism') && <span className="tag autism">التوحد</span>}
    </span>
  )
}

function FocusChips({ value, onChange }) {
  return (
    <div className="chips" role="group" aria-label="احتياج الطفل">
      {Object.values(FOCUS).map((item) => (
        <button key={item.id} type="button" className="chip" aria-pressed={value === item.id} onClick={() => onChange(item.id)}>
          {item.label}
        </button>
      ))}
    </div>
  )
}

export function ParentHome() {
  const family = useFamily()
  const [focus, setFocus] = useState(family.focus)
  const chosen = specialistById(family.chosenId)
  const pickFocus = (next) => {
    setFocus(next)
    saveFocus(next)
  }
  return (
    <div className="parent-app">
      <div className="parent-wrap">
        <Topbar childLabel={family.childLabel} kidReady={family.kidReady} />
        <section className="parent-hero">
          <div>
            <p className="eyebrow">لولي الأمر</p>
            <h1>إنتي بتختاري<br />الأخصائي لطفلك</h1>
            <p className="lead">
              تواصُل للأطفال اللي عندهم صعوبة في الكلام، وللأطفال التوحديين.
              الطفل بيلعب في مساحة هادية، والقرار مين يتابعه يفضل عندك.
            </p>
            <FocusChips value={focus} onChange={pickFocus} />
            <div className="hero-actions">
              <Link className="btn" to={`/parent/specialists?focus=${focus}`}>شوفي الأخصائيين</Link>
              {!family.child && <Link className="btn outline" to="/child">أضيفي بيانات الطفل</Link>}
            </div>
          </div>
          <aside className="child-panel">
            <p className="eyebrow">الطفل</p>
            <h2>{family.child || 'لسه مفيش طفل مضاف'}</h2>
            {family.age != null && <p className="sub">حوالي {ar(family.age)} سنة</p>}
            <Tags focus={['speech', 'autism']} />
            <p className="sub">التركيز دلوقتي: {FOCUS[focus].label}. تقدري تغيّريه والاختيار يفضل بإيدك.</p>
            {chosen ? (
              <div className="chosen">
                <span>الأخصائي المختار</span>
                <b>{chosen.name}</b>
                <small>{chosen.title}</small>
                <Link to="/parent/specialists">تغيير الاختيار</Link>
              </div>
            ) : (
              <p className="sub">لسه مختارتِش أخصائي ل{family.childLabel}.</p>
            )}
          </aside>
        </section>

        <ol className="steps">
          <li><span>١</span><b>حددي الاحتياج</b><small>كلام، توحد، أو الاتنين مع بعض</small></li>
          <li><span>٢</span><b>قارني بهدوء</b><small>الأسلوب، أول جلسة، ودورك فيها</small></li>
          <li><span>٣</span><b>ثبّتي الاختيار</b><small>أخصائي واحد يتابع {family.childLabel} بإذنك</small></li>
        </ol>

        <section className="preview">
          <div className="preview-head">
            <h2>لمحة من الأخصائيين</h2>
            <Link to={`/parent/specialists?focus=${focus}`}>كل القائمة</Link>
          </div>
          <div className="mini-grid">
            {specialistsFor(focus).slice(0, 4).map((person) => (
              <Link key={person.id} className="mini" to={`/parent/specialists/${person.id}`}>
                <span className="avatar" aria-hidden="true">{person.letter}</span>
                <span>
                  <b>{person.name}</b>
                  <small>{person.style}</small>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {family.kidReady && (
          <section className="quiet-band">
            <div>
              <b>مساحة {family.childLabel} منفصلة</b>
              <p>ألعاب ومشاعر وهدوء، من غير قوائم ولا قرارات. الاختيار مش موجود في صفحة الطفل.</p>
            </div>
            <Link className="btn outline" to="/kid">افتحي مساحة الطفل</Link>
          </section>
        )}
      </div>
    </div>
  )
}

export function SpecialistList() {
  const family = useFamily()
  const [params, setParams] = useSearchParams()
  const requested = params.get('focus')
  const focus = FOCUS[requested] ? requested : family.focus
  const people = specialistsFor(focus)
  const setFocus = (next) => {
    saveFocus(next)
    setParams({ focus: next })
  }
  return (
    <div className="parent-app">
      <div className="parent-wrap">
        <Topbar childLabel={family.childLabel} kidReady={family.kidReady} />
        <p className="eyebrow">الاختيار</p>
        <h1>أخصائيين مناسبين ل{family.childLabel}</h1>
        <p className="lead">كل بطاقة فيها الأسلوب، وأول جلسة هتمشي إزاي. الاختيار بيتأكد من صفحة الأخصائي.</p>
        <FocusChips value={focus} onChange={setFocus} />
        <div className="spec-grid">
          {people.map((person) => (
            <article key={person.id} className={person.id === family.chosenId ? 'spec-card is-chosen' : 'spec-card'}>
              <div className="spec-top">
                <span className="avatar lg" aria-hidden="true">{person.letter}</span>
                <div>
                  <h2>{person.name}</h2>
                  <p>{person.title} · {ar(person.years)} سنة · {person.mode}</p>
                </div>
              </div>
              <Tags focus={person.focus} />
              <p>{person.style}</p>
              <p className="fit">مناسب {person.fit}</p>
              <div className="spec-actions">
                <Link className="btn outline" to={`/parent/specialists/${person.id}`}>التفاصيل</Link>
                <Link className="btn" to={`/parent/specialists/${person.id}`}>{person.id === family.chosenId ? 'الاختيار الحالي' : 'كملي للاختيار'}</Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}

export function SpecialistProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const family = useFamily()
  const person = specialistById(id)
  if (!person) {
    return (
      <div className="parent-app">
        <div className="parent-wrap">
          <Topbar childLabel={family.childLabel} kidReady={family.kidReady} />
          <h1>الأخصائي مش موجود</h1>
          <Link className="btn" to="/parent/specialists">الرجوع للقائمة</Link>
        </div>
      </div>
    )
  }
  const choose = () => {
    saveSpecialist(person)
    navigate('/parent')
  }
  const already = family.chosenId === person.id
  return (
    <div className="parent-app">
      <div className="parent-wrap narrow">
        <Topbar childLabel={family.childLabel} kidReady={family.kidReady} />
        <Link className="text-back" to="/parent/specialists">رجوع للقائمة</Link>
        <article className="profile">
          <div className="spec-top">
            <span className="avatar lg" aria-hidden="true">{person.letter}</span>
            <div>
              <h1>{person.name}</h1>
              <p className="sub">{person.title} · {ar(person.years)} سنوات خبرة · {person.mode}</p>
              <Tags focus={person.focus} />
            </div>
          </div>
          <p className="lead">{person.about}</p>
          <dl className="facts">
            <div><dt>أسلوب الجلسة</dt><dd>{person.style}</dd></div>
            <div><dt>أول جلسة</dt><dd>{person.first}</dd></div>
            <div><dt>دورك</dt><dd>إنتي موجودة، وإنتي اللي بتقرري الأخصائي يكمل مع {family.childLabel} ولا لأ.</dd></div>
          </dl>
          <button type="button" className="btn" onClick={choose}>
            {already ? `الاستمرار مع ${person.name}` : `اختاري ${person.name} ل${family.childLabel}`}
          </button>
        </article>
      </div>
    </div>
  )
}

export function SpecialistHome() {
  const family = useFamily()
  const name = family.session?.name || 'أخصائي'
  return (
    <div className="parent-app">
      <div className="parent-wrap narrow">
        <header className="parent-nav">
          <Brand />
          <nav className="parent-links"><Link to="/welcome">الحساب</Link></nav>
        </header>
        <p className="eyebrow">حساب الأخصائي</p>
        <h1>أهلاً {name}</h1>
        <p className="lead">أولياء الأمور هم اللي بيختاروا الأخصائي للطفل من صفحة تواصُل. الأطفال اللي عندهم صعوبة في الكلام أو توحد مش بيفتحوا القائمة دي.</p>
        <Link className="btn outline" to="/parent/specialists">شوفي الصفحة اللي بيشوفها ولي الأمر</Link>
      </div>
    </div>
  )
}
