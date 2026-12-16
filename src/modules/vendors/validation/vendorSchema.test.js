import { describe, expect, it } from 'vitest';
import { validate } from '@/validation';

import vendorSchema from './vendorSchema';

describe('vendor phone numbers', () => {
  it('accepts landlines with area code, local numbers and empty', () => {
    const base = { vendorName: 'x', mobileNumber: '09121234567' };
    expect(validate(vendorSchema, { ...base, phoneNumber: '02144556677' }).phoneNumber).toBeFalsy();
    expect(validate(vendorSchema, { ...base, phoneNumber: '44556677' }).phoneNumber).toBeFalsy();
    expect(validate(vendorSchema, { ...base, phoneNumber: '' }).phoneNumber).toBeFalsy();
    expect(validate(vendorSchema, { ...base, phoneNumber: '12' }).phoneNumber).toBeTruthy();
  });
});
