import { describe, expect, it } from 'vitest';

import { WAYBILL_QUESTIONS, parseAnswer } from '@/modules/drivers/utils/waybillSpeech';

import { DEMO_WAYBILL_ANSWERS } from './demoWaybillConversation';

// باید با DemoCatalog.VoiceWaybill* و فرستنده/گیرنده‌ی بارنامه‌ی 4700003 در DemoSeeder یکی باشد
const SEEDED = {
  waybillNumber: '4700003',
  senderName: 'صنایع غذایی نمونه مهرگان',
  receiverName: 'انبار پخش نمونه ساوه',
  origin: 'تهران',
  destination: 'ساوه',
  cargoType: 'مواد غذایی',
  weightKg: '21000',
  packageCount: '1750',
  freightAmount: '25200000',
};

describe('demo waybill conversation', () => {
  it('answers every driver-app question in order', () => {
    expect(DEMO_WAYBILL_ANSWERS.map((a) => a.key)).toEqual(WAYBILL_QUESTIONS.map((q) => q.key));
  });

  it('parses to exactly the seeded demo waybill', () => {
    const parsed = Object.fromEntries(
      DEMO_WAYBILL_ANSWERS.map((a) => [a.key, parseAnswer(WAYBILL_QUESTIONS.find((q) => q.key === a.key).kind, a.said)]),
    );
    expect(parsed).toEqual(SEEDED);
  });
});
