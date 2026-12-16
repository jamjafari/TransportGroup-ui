import { describe, expect, it } from 'vitest';

import { formatNumber } from '@/utils';

import { quoteParams, quoteTierPrice, tierLabel, tiersFromDto, validateTiers } from './pricingLabels';

const t = (key, options) =>
  key.replace(/\{\{(\w+)\}\}/g, (_, name) => String(options?.[name] ?? ''));

describe('pricing helpers', () => {
  it('validates contiguous tiers from vehicle 1', () => {
    const tiers = [
      { fromVehicle: 1, toVehicle: 10, unitPrice: 450000 },
      { fromVehicle: 11, toVehicle: 50, unitPrice: 300000 },
      { fromVehicle: 51, toVehicle: null, unitPrice: 220000 },
    ];
    expect(validateTiers(tiers, t)).toEqual([]);
    expect(validateTiers([], t)).toHaveLength(1);
  });

  it('reports gaps, bad prices and an open tier that is not last', () => {
    expect(validateTiers([{ fromVehicle: 2, toVehicle: null, unitPrice: 1 }], t)[0]).toContain('1');
    expect(validateTiers([{ fromVehicle: 1, toVehicle: 10, unitPrice: '' }], t)).toHaveLength(1);
    expect(
      validateTiers(
        [
          { fromVehicle: 1, toVehicle: null, unitPrice: 1 },
          { fromVehicle: 50, toVehicle: null, unitPrice: 1 },
        ],
        t,
      ),
    ).not.toHaveLength(0);
  });

  it('formats tier labels and sample amounts', () => {
    expect(tierLabel({ fromVehicle: 11, toVehicle: 50 }, t)).toBe('11 تا 50 خودرو');
    expect(tierLabel({ fromVehicle: 101, toVehicle: null }, t)).toBe('از 101 خودرو به بالا');
    expect(quoteTierPrice({ fromVehicle: 1, toVehicle: 10, unitPrice: 450000 }, t)).toContain(formatNumber(4_500_000));
  });

  it('builds quote query parameters and drops empty values', () => {
    expect(quoteParams({ planId: 3, vehicleCount: 50, periodMonths: 12, addOnCodes: ['AiAssistant'], extraDiscountPercent: '', onboardingFee: 0 })).toEqual({
      planId: 3,
      vehicleCount: 50,
      periodMonths: 12,
      addOnCodes: ['AiAssistant'],
      onboardingFee: 0,
    });
  });

  it('maps a stored price version back into editable tiers', () => {
    expect(tiersFromDto([{ fromVehicle: 1, toVehicle: null, unitPrice: 100 }])).toEqual([{ fromVehicle: 1, toVehicle: null, unitPrice: 100 }]);
    expect(tiersFromDto(undefined)).toEqual([]);
  });
});
