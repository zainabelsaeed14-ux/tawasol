const REQUIRED = 'الحقل ده مطلوب'

const rules = {
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'اكتب بريد إلكتروني صحيح',
  phone: (v) => /^01[0125]\d{8}$/.test(v) || 'رقم الموبايل لازم 11 رقم ويبدأ بـ 01',
  password: (v) => v.length >= 8 || 'كلمة المرور ٨ أحرف على الأقل',
  confirm: (v, all) => v === all.password || 'كلمتين المرور مش متطابقين',
}

// Returns { field: message } for every invalid field; empty object means valid.
export function validate(values) {
  const errors = {}
  for (const [key, raw] of Object.entries(values)) {
    const v = String(raw ?? '').trim()
    const result = v ? rules[key]?.(v, values) : REQUIRED
    if (typeof result === 'string') errors[key] = result
  }
  return errors
}
