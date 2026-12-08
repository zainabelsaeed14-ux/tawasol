import { describe, it, expect } from 'vitest'
import { validate } from './validation'

describe('validate', () => {
  it('flags empty required fields', () => {
    expect(validate({ name: '  ' })).toEqual({ name: 'الحقل ده مطلوب' })
  })
  it('checks email format', () => {
    expect(validate({ email: 'a@b' }).email).toBeTruthy()
    expect(validate({ email: 'mona@example.com' })).toEqual({})
  })
  it('accepts Egyptian mobile numbers only', () => {
    expect(validate({ phone: '01012345678' })).toEqual({})
    expect(validate({ phone: '0101234567' }).phone).toBeTruthy()
    expect(validate({ phone: '02012345678' }).phone).toBeTruthy()
  })
  it('needs 8+ char password and a matching confirm', () => {
    expect(validate({ password: '1234567' }).password).toBeTruthy()
    expect(validate({ password: '12345678', confirm: '12345679' }).confirm).toBeTruthy()
    expect(validate({ password: '12345678', confirm: '12345678' })).toEqual({})
  })
})
