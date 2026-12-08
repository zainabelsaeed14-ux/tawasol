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
  const age = user.childAge
  const role = age >= 4 && age <= 6 ? 'child' : user.role
  return setSession({
    name: user.name,
    email: user.email,
    role,
    childName: user.childName,
    childBirth: user.childBirth,
    childAge: user.childAge,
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
  return role === 'child' ? '/kid' : '/welcome'
}

/** Save child info after parent signup. Ages 4–6 use the kid interface. */
export function saveChildProfile({ childName, birth, age }) {
  const session = getSession() || {}
  const next = {
    ...session,
    childName,
    childBirth: birth,
    childAge: age,
  }
  if (age >= 4 && age <= 6) next.role = 'child'

  if (session.email) {
    const users = readUsers()
    const key = session.email.toLowerCase()
    if (users[key]) {
      users[key] = {
        ...users[key],
        childName,
        childBirth: birth,
        childAge: age,
        role: age >= 4 && age <= 6 ? 'child' : users[key].role,
      }
      writeUsers(users)
    }
  }
  return setSession(next)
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
