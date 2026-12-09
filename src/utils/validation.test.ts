import { describe, expect, test } from 'vitest';
import {
  dispatchLeadSubmission,
  generateInquiryRef,
  normalizeAndValidatePhone,
  validateCallbackForm,
  validateEmail,
  validateListPropertyForm,
  validateViewingBookingForm,
  validateViewingDate,
} from './validation';

describe('Kenyan & international conversion form validation', () => {
  test('normalizes valid Kenyan 07xx, 01xx, and +254 numbers', () => {
    expect(normalizeAndValidatePhone('0712 345 678')).toEqual({
      valid: true,
      normalizedE164: '254712345678',
      formattedDisplay: '+254712345678',
    });

    expect(normalizeAndValidatePhone('0110-987-654')).toEqual({
      valid: true,
      normalizedE164: '254110987654',
      formattedDisplay: '+254110987654',
    });

    expect(normalizeAndValidatePhone('+254 722 112 233')).toEqual({
      valid: true,
      normalizedE164: '254722112233',
      formattedDisplay: '+254722112233',
    });

    expect(normalizeAndValidatePhone('+254110223344')).toEqual({
      valid: true,
      normalizedE164: '254110223344',
      formattedDisplay: '+254110223344',
    });
  });

  test('supports diaspora E.164 numbers and rejects malformed Kenyan or short strings', async () => {
    expect(normalizeAndValidatePhone('+44 7700 900077').valid).toBe(true);
    expect(normalizeAndValidatePhone('abc').valid).toBe(false);
    expect(normalizeAndValidatePhone('07123').valid).toBe(false);
    expect(normalizeAndValidatePhone('0900123456').valid).toBe(false);
    expect(normalizeAndValidatePhone('+2540712345678').valid).toBe(false);
    expect(normalizeAndValidatePhone('+254912345678').valid).toBe(false);
    expect(normalizeAndValidatePhone('+0712345678').valid).toBe(false);

    await expect(
      dispatchLeadSubmission({ test: true }, () =>
        Promise.reject(new Error('Network down'))
      )
    ).rejects.toThrow('Network down');
  });

  test('validates RFC-style email format strictly', () => {
    expect(validateEmail('grace@company.co.ke').valid).toBe(true);
    expect(validateEmail('grace@invalid').valid).toBe(false);
    expect(validateEmail('grace').valid).toBe(false);
  });

  test('rejects past viewing dates and accepts today/future dates', () => {
    expect(validateViewingDate('2026-11-28', '2026-11-29').valid).toBe(false);
    expect(validateViewingDate('2026-11-29', '2026-11-29').valid).toBe(true);
    expect(validateViewingDate('2026-12-05', '2026-11-29').valid).toBe(true);
  });

  test('validates complete viewing booking, listing mandate, and callback payloads', () => {
    const okBooking = validateViewingBookingForm({
      fullName: 'Grace Mwangi',
      phone: '0712345678',
      email: 'grace@pamakerhomes.co.ke',
      preferredDate: '2026-12-02',
      todayIso: '2026-11-29',
    });
    expect(okBooking.valid).toBe(true);
    expect(okBooking.normalizedPhone).toBe('+254712345678');

    const badListing = validateListPropertyForm({
      ownerName: 'Samuel Karanja',
      phone: '+254712345678',
      askingPrice: 'negotiable',
    });
    expect(badListing.valid).toBe(false);
    expect(badListing.field).toBe('askingPrice');

    const badBookingPhone = validateViewingBookingForm({
      fullName: 'Grace Mwangi',
      phone: 'abc',
      email: 'grace@pamakerhomes.co.ke',
      preferredDate: '2026-12-02',
      todayIso: '2026-11-29',
    });
    expect(badBookingPhone.valid).toBe(false);
    expect(badBookingPhone.field).toBe('phone');

    const badCallbackName = validateCallbackForm({
      name: 'D',
      phone: '+254722112233',
    });
    expect(badCallbackName.valid).toBe(false);
    expect(badCallbackName.field).toBe('name');

    const okCallback = validateCallbackForm({
      name: 'David',
      phone: '+254722112233',
    });
    expect(okCallback.valid).toBe(true);

    expect(generateInquiryRef('VW', 12345)).toMatch(/^PM-VW-\d{4}$/);
  });
});
