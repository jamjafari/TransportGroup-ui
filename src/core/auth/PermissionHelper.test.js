import { describe, expect, it } from 'vitest';

import { hasAllPermissions, hasAnyPermission, hasPermission } from './PermissionHelper';

describe('PermissionHelper', () => {
  it('treats a single permission claim (string) as a list, not a substring', () => {
    const user = { Permission: 'PartnerPortal.Access' };
    expect(hasPermission(user, 'PartnerPortal.Access')).toBe(true);
    expect(hasPermission(user, 'Portal.Access')).toBe(false);
    expect(hasAnyPermission(user, ['Access', 'PartnerPortal.Access'])).toBe(true);
    expect(hasAllPermissions(user, ['PartnerPortal.Access', 'Vehicle.View'])).toBe(false);
  });

  it('works with arrays and missing claims', () => {
    expect(hasPermission({ Permission: ['Vehicle.View'] }, 'Vehicle.View')).toBe(true);
    expect(hasPermission({}, 'Vehicle.View')).toBe(false);
    expect(hasPermission(null, 'Vehicle.View')).toBe(false);
  });
});
