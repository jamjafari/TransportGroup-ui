import { describe, expect, it } from 'vitest';

import { isPartnerOnly, getPostLoginRedirect } from '@/utils/authRedirect';

import { partnerStatus, referralLink, revenueType, toApiDate } from './partnerLabels';

describe('partner helpers', () => {
  it('builds the referral link from the code', () => {
    expect(referralLink('AB12CD34', 'https://example.com')).toBe('https://example.com/?ref=AB12CD34');
    expect(referralLink(null, 'https://example.com')).toBe('');
  });

  it('maps enum names to labels and falls back to the raw value', () => {
    expect(partnerStatus('Active').color).toBe('success');
    expect(partnerStatus('Unknown').label).toBe('Unknown');
    expect(revenueType('FixedBonus').kind).toBe('amount');
    expect(revenueType('Renewal').months).toBe(true);
  });

  it('sends picked dates as ISO strings', () => {
    expect(toApiDate(new Date(Date.UTC(2026, 11, 1)))).toBe('2026-12-01T00:00:00.000Z');
    expect(toApiDate(null)).toBeNull();
  });
});

describe('partner sign-in routing', () => {
  it('sends partner-only users to the partner portal', () => {
    const partner = { Permission: ['PartnerPortal.Access'] };
    expect(isPartnerOnly(partner)).toBe(true);
    expect(getPostLoginRedirect(partner)).toBe('/partner');
  });

  it('handles a single permission claim (string, not array)', () => {
    expect(isPartnerOnly({ Permission: 'PartnerPortal.Access' })).toBe(true);
  });

  it('keeps super admins and normal users on the dashboard', () => {
    expect(isPartnerOnly({ Permission: ['PartnerPortal.Access', 'Tenant.ManageAll'] })).toBe(false);
    expect(getPostLoginRedirect({ Permission: ['Vehicle.View'] })).toBe('/dashboard');
  });
});
