import { isSafeWebhookUrl } from './urlSecurity';

export interface PhoneValidationResult {
  valid: boolean;
  normalizedE164: string | null;
  formattedDisplay: string;
  error?: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates and normalizes Kenyan local (+254 / 07xx / 01xx) and international E.164 numbers.
 */
export function normalizeAndValidatePhone(raw: string): PhoneValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalizedE164: null,
      formattedDisplay: '',
      error: 'Please enter a valid Kenyan or international phone/WhatsApp number.',
    };
  }

  // Strip spaces, dashes, and parentheses while preserving leading '+'
  const hasPlus = trimmed.startsWith('+');
  const digitsOnly = trimmed.replace(/[^\d]/g, '');

  // Reject inputs that contain letters
  if (/[a-zA-Z]/.test(trimmed)) {
    return {
      valid: false,
      normalizedE164: null,
      formattedDisplay: trimmed,
      error: 'Phone numbers cannot contain letters.',
    };
  }

  // Local Kenyan format: 07xxxxxxxx or 01xxxxxxxx (10 digits)
  if (!hasPlus && /^0[17]\d{8}$/.test(digitsOnly)) {
    const e164 = `254${digitsOnly.slice(1)}`;
    return {
      valid: true,
      normalizedE164: e164,
      formattedDisplay: `+${e164}`,
    };
  }

  // Kenyan E.164 with 254 prefix: 254[17]xxxxxxxx (12 digits)
  if (/^254[17]\d{8}$/.test(digitsOnly)) {
    return {
      valid: true,
      normalizedE164: digitsOnly,
      formattedDisplay: `+${digitsOnly}`,
    };
  }

  // Reject malformed Kenyan +254 / 254 or 0-prefixed attempts (e.g. +25407..., 2547123, +0712345678, 0900...)
  if (digitsOnly.startsWith('254')) {
    return {
      valid: false,
      normalizedE164: null,
      formattedDisplay: trimmed,
      error:
        'Kenyan +254 numbers must drop the leading 0 and have 9 digits after 254, e.g. +254 712 345 678.',
    };
  }

  if (digitsOnly.startsWith('0')) {
    return {
      valid: false,
      normalizedE164: null,
      formattedDisplay: trimmed,
      error:
        'Kenyan mobile numbers must start with 07 or 01 (10 digits), e.g. 0712 345 678.',
    };
  }

  // International diaspora numbers (UK, US, UAE, etc.): 8–15 digits when prefixed cleanly
  if ((hasPlus || digitsOnly.length >= 10) && digitsOnly.length >= 8 && digitsOnly.length <= 15) {
    return {
      valid: true,
      normalizedE164: digitsOnly,
      formattedDisplay: `+${digitsOnly}`,
    };
  }

  return {
    valid: false,
    normalizedE164: null,
    formattedDisplay: trimmed,
    error: 'Enter a valid Kenyan (+254 7xx / 07xx) or international WhatsApp number.',
  };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(raw: string): ValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter your email address.' };
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return {
      valid: false,
      error: 'Please enter a valid email address (e.g. name@company.co.ke).',
    };
  }
  return { valid: true };
}

export function getTodayIsoDate(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function validateViewingDate(
  dateStr: string,
  todayIso: string = getTodayIsoDate()
): ValidationResult {
  const trimmed = dateStr.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please select a preferred viewing date.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return { valid: false, error: 'Please enter a valid viewing date.' };
  }
  if (trimmed < todayIso) {
    return {
      valid: false,
      error: 'Viewing date cannot be in the past. Please choose today or a future date.',
    };
  }
  return { valid: true };
}

export type ValidationFieldKey =
  | 'fullName'
  | 'phone'
  | 'email'
  | 'preferredDate'
  | 'ownerName'
  | 'askingPrice'
  | 'name';

export function validateViewingBookingForm(input: {
  fullName: string;
  phone: string;
  email: string;
  preferredDate: string;
  todayIso?: string;
}): {
  valid: boolean;
  error?: string;
  field?: ValidationFieldKey;
  normalizedPhone?: string;
} {
  if (input.fullName.trim().length < 2) {
    return {
      valid: false,
      field: 'fullName',
      error: 'Please enter your full name (at least 2 characters).',
    };
  }
  const phoneCheck = normalizeAndValidatePhone(input.phone);
  if (!phoneCheck.valid || !phoneCheck.normalizedE164) {
    return { valid: false, field: 'phone', error: phoneCheck.error };
  }
  const emailCheck = validateEmail(input.email);
  if (!emailCheck.valid) {
    return { valid: false, field: 'email', error: emailCheck.error };
  }
  const dateCheck = validateViewingDate(input.preferredDate, input.todayIso);
  if (!dateCheck.valid) {
    return { valid: false, field: 'preferredDate', error: dateCheck.error };
  }
  return {
    valid: true,
    normalizedPhone: phoneCheck.formattedDisplay,
  };
}

export function validateListPropertyForm(input: {
  ownerName: string;
  phone: string;
  askingPrice: string;
}): {
  valid: boolean;
  error?: string;
  field?: ValidationFieldKey;
  normalizedPhone?: string;
} {
  if (input.ownerName.trim().length < 2) {
    return {
      valid: false,
      field: 'ownerName',
      error: 'Please enter the owner or developer name.',
    };
  }
  const phoneCheck = normalizeAndValidatePhone(input.phone);
  if (!phoneCheck.valid || !phoneCheck.normalizedE164) {
    return { valid: false, field: 'phone', error: phoneCheck.error };
  }
  const priceTrimmed = input.askingPrice.trim();
  if (priceTrimmed.length < 2 || !/\d/.test(priceTrimmed)) {
    return {
      valid: false,
      field: 'askingPrice',
      error: 'Please enter a numeric target price or monthly rate (e.g. KES 45M or KES 180K/mo).',
    };
  }
  return {
    valid: true,
    normalizedPhone: phoneCheck.formattedDisplay,
  };
}

export function validateCallbackForm(input: {
  name: string;
  phone: string;
}): {
  valid: boolean;
  error?: string;
  field?: ValidationFieldKey;
  normalizedPhone?: string;
} {
  if (input.name.trim().length < 2) {
    return {
      valid: false,
      field: 'name',
      error: 'Please enter your name (at least 2 characters).',
    };
  }
  const phoneCheck = normalizeAndValidatePhone(input.phone);
  if (!phoneCheck.valid || !phoneCheck.normalizedE164) {
    return { valid: false, field: 'phone', error: phoneCheck.error };
  }
  return {
    valid: true,
    normalizedPhone: phoneCheck.formattedDisplay,
  };
}

export function generateInquiryRef(
  prefix: 'VW' | 'LST' | 'CB' | 'GRP',
  seed = Date.now()
): string {
  const code = String(Math.abs(seed) % 9000 + 1000);
  return `PM-${prefix}-${code}`;
}

export async function dispatchLeadSubmission(
  payload: Record<string, unknown>,
  onSubmitRequest?: (payload: Record<string, unknown>) => Promise<void>
): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('Offline — continuing via WhatsApp fallback.');
  }

  if (onSubmitRequest) {
    await onSubmitRequest(payload);
    return;
  }

  const webhookUrl = (
    import.meta as unknown as { env?: Record<string, string | undefined> }
  )?.env?.VITE_LEAD_WEBHOOK_URL?.trim();

  if (webhookUrl) {
    if (!isSafeWebhookUrl(webhookUrl)) {
      throw new Error('Configured lead webhook URL must use HTTPS or an /api/ path.');
    }
    const controller =
      typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId =
      controller && typeof window !== 'undefined'
        ? window.setTimeout(() => controller.abort(), 8000)
        : null;
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller?.signal,
      });
      if (!response.ok) {
        throw new Error(`Submission failed with status ${response.status}`);
      }
      return;
    } finally {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    }
  }

  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, 150);
  });
}
