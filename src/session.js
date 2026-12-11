const SESSION_KEY = 'tawasol.session'
const USERS_KEY = 'tawasol.users'

export const DEMO = {
  child: {
    name: 'يوسف',
    email: 'yusuf@tawasol.com',
    phone: '01012345678',
    password: 'password1',
    confirm: 'password1',
    role: 'child',
  },
  parent: {
    name: 'سارة أحمد',
    email: 'sara@tawasol.com',
    phone: '01123456789',
    password: 'password1',
    confirm: 'password1',
    role: 'parent',
  },
  specialist: {
    name: 'د. منى',
    email: 'mona@tawasol.com',
    phone: '01234567890',
    password: 'password1',
    confirm: 'password1',
    role: 'specialist',
  },
}

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '{}')
  } catch {
    return {}
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function ensureDemoUsers() {
  const users = readUsers()
  for (const demo of Object.values(DEMO)) {
    const key = demo.email.toLowerCase()
    if (!users[key]) {
      users[key] = {
        name: demo.name,
        email: demo.email,
        phone: demo.phone,
        password: demo.password,
        role: demo.role,
      }
    }
  }
  writeUsers(users)
}

export function registerUser({ name, email, phone, password, role }) {
  const users = readUsers()
  users[email.toLowerCase()] = { name, email, phone, password, role }
  writeUsers(users)
  return setSession({ name, email, role })
}

export function loginUser({ email, password }) {
  ensureDemoUsers()
  const user = readUsers()[email.toLowerCase()]
  if (!user || user.password !== password) return null
  const children = Array.isArray(user.children) ? user.children : []
  const active = children.find((c) => c.age >= 4 && c.age <= 6) || children[0]
  return setSession({
    name: user.name,
    email: user.email,
    role: user.role,
    children,
    childName: active?.childName || user.childName,
    childBirth: active?.birth || user.childBirth,
    childAge: active?.age ?? user.childAge,
    focus: user.focus,
    specialistId: user.specialistId,
    specialistName: user.specialistName,
  })
}

export function setSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
  } catch {
    return null
  }
}

export function homeFor(role) {
  if (role === 'specialist') return '/specialist'
  if (role === 'child') return '/kid'
  if (role === 'parent') return getChildren().length > 1 ? '/child/pick' : '/kid'
  return '/welcome'
}

/** Append a child to the parent's list and mark them as the active child. */
export function saveChildProfile({ childName, birth, age }) {
  const session = getSession() || {}
  const existing = Array.isArray(session.children) ? session.children.slice() : []
  // Migrate older single-child sessions into the list once.
  if (!existing.length && session.childName) {
    existing.push({
      id: 'legacy',
      childName: session.childName,
      birth: session.childBirth,
      age: session.childAge,
    })
  }
  const child = {
    id: `${Date.now()}-${existing.length + 1}`,
    childName,
    birth,
    age,
  }
  const children = [...existing, child]
  const next = {
    ...session,
    children,
    childName: child.childName,
    childBirth: child.birth,
    childAge: child.age,
  }

  if (session.email) {
    const users = readUsers()
    const key = session.email.toLowerCase()
    if (users[key]) {
      users[key] = {
        ...users[key],
        children,
        childName: child.childName,
        childBirth: child.birth,
        childAge: child.age,
      }
      writeUsers(users)
    }
  }
  return setSession(next)
}

export function getChildren() {
  const session = getSession()
  if (Array.isArray(session?.children) && session.children.length) return session.children
  if (session?.childName) {
    return [{ childName: session.childName, birth: session.childBirth, age: session.childAge }]
  }
  return []
}

/** Prefer a 4–6 year old as the active kid profile. */
export function setActiveChild(child) {
  if (!child) return getSession()
  return remember({
    childName: child.childName,
    childBirth: child.birth,
    childAge: child.age,
  })
}

function remember(patch) {
  const session = getSession() || {}
  const next = { ...session, ...patch }
  if (session.email) {
    const users = readUsers()
    const key = session.email.toLowerCase()
    if (users[key]) {
      users[key] = { ...users[key], ...patch }
      writeUsers(users)
    }
  }
  return setSession(next)
}

export function saveFocus(focus) {
  return remember({ focus })
}

export function saveSpecialist(person) {
  return remember({ specialistId: person.id, specialistName: person.name })
}

const STARS_KEY = 'tawasol.stars'

export function getStars() {
  const n = Number(localStorage.getItem(STARS_KEY) || 0)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
}

export function addStar() {
  const next = getStars() + 1
  localStorage.setItem(STARS_KEY, String(next))
  window.dispatchEvent(new CustomEvent('tawasol:stars', { detail: next }))
  return next
}
