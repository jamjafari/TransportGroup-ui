import { describe, expect, it } from 'vitest';

import { toLatinDigits, validateDriverAccount } from './driverAccount';

describe('driver login account', () => {
  it('accepts an English username and password', () => {
    expect(validateDriverAccount({ userName: 'reza.m_1', password: 'Ab12!x' })).toEqual({});
  });

  it('says exactly what is wrong with each field', () => {
    expect(validateDriverAccount({ userName: '', password: '' })).toEqual({
      userName: 'نام کاربری را وارد کنید.', password: 'رمز عبور اولیه را وارد کنید.',
    });
    expect(validateDriverAccount({ userName: 'رضا', password: '12345' }).userName).toMatch(/انگلیسی/);
    expect(validateDriverAccount({ userName: 'reza', password: '12345' }).password).toBe('رمز عبور باید حداقل ۶ کاراکتر باشد.');
    expect(validateDriverAccount({ userName: 'reza', password: '123 456' }).password).toBe('رمز عبور نباید فاصله داشته باشد.');
    expect(validateDriverAccount({ userName: 'reza', password: 'رمز۱۲۳۴' }).password).toMatch(/صفحه‌کلید را انگلیسی/);
  });

  it('turns Persian and Arabic digits into English ones', () => {
    expect(toLatinDigits('۱۲۳٤٥6')).toBe('123456');
  });
});
