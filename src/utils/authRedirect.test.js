import { describe, expect, it } from 'vitest';

import { getPostLoginRedirect } from './authRedirect';

describe('getPostLoginRedirect for the dispatch app', () => {
  const manager = { Permission: ['Vehicle.View', 'Dispatch.View', 'DriverMessages.Send'] };

  it('returns an installed dispatch app to the page it opened', () => {
    expect(getPostLoginRedirect(manager, '/dispatch/messages')).toBe('/dispatch/messages');
  });

  it('ignores the dispatch path for users without dispatch permissions', () => {
    expect(getPostLoginRedirect({ Permission: ['Vehicle.View'] }, '/dispatch')).toBe('/dashboard');
  });

  it('never redirects to other remembered paths', () => {
    expect(getPostLoginRedirect(manager, '/admin/users')).toBe('/dashboard');
  });

  it('keeps sending drivers to their app', () => {
    expect(getPostLoginRedirect({ Permission: ['Mission.RecordGps'] }, null)).toBe('/driver/missions');
  });
});

describe('getPostLoginRedirect for the partner app', () => {
  const partner = { Permission: ['PartnerPortal.Access'] };

  it('returns an installed partner app to the page it opened', () => {
    expect(getPostLoginRedirect(partner, '/partner/app/messages')).toBe('/partner/app/messages');
  });

  it('sends partners without a remembered page to the partner panel', () => {
    expect(getPostLoginRedirect(partner, null)).toBe('/partner');
  });

  it('does not open the partner app for other users', () => {
    expect(getPostLoginRedirect({ Permission: ['Vehicle.View'] }, '/partner/app')).toBe('/dashboard');
  });
});

describe('platform staff (owner and sales managers)', () => {
  it('sends the owner to the owner dashboard', () => {
    expect(getPostLoginRedirect({ tenant_kind: 'platform', Permission: ['Tenant.ManageAll', 'SalesReports.View'] }, null)).toBe('/owner');
  });

  it('sends a sales manager to the sales dashboard', () => {
    expect(getPostLoginRedirect({ tenant_kind: 'platform', Permission: ['SalesReports.View'] }, null)).toBe('/admin/sales/reports');
  });

  it('keeps customer users on the fleet dashboard', () => {
    expect(getPostLoginRedirect({ tenant_kind: 'customer', Permission: ['Vehicle.View'] }, null)).toBe('/dashboard');
  });
});
