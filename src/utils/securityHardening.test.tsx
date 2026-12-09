import React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  claimStudioPasscode,
  getStudioAuthState,
  resetStudioPasscodeStorage,
  rotateStudioPasscode,
  verifyStudioPasscode,
} from './adminAuth';
import {
  DEFAULT_SAFE_IMAGE_URL,
  escapeJsonForHtmlScript,
  isSafeMediaUrl,
  isSafeSiteOrigin,
  isSafeWebhookUrl,
  sanitizeMediaUrl,
  sanitizeSiteOrigin,
  sanitizeSlug,
  stripDangerousKeys,
} from './urlSecurity';
import { loadStudioInventoryState } from './propertyStorage';
import { loadSiteControlConfig } from './siteControlStorage';
import { dispatchLeadSubmission } from './validation';
import { buildGoogleMapsDirectionsUrl, buildPropertyCanonicalUrl } from './propertySearch';
import { PROPERTIES } from '../data/properties';
import { AppErrorBoundary } from '../components/AppErrorBoundary';

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  resetStudioPasscodeStorage();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('Pamaker Security Hardening Safeguards', () => {
  test('urlSecurity rejects dangerous schemes/vectors and escapes script-closing JSON sequences', () => {
    expect(isSafeMediaUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeMediaUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeMediaUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false);
    expect(isSafeMediaUrl('//evil.example.com/photo.jpg')).toBe(false);
    expect(isSafeMediaUrl('http://insecure.example.com/photo.jpg')).toBe(false);

    expect(isSafeMediaUrl('https://cdn.pamakerhomes.co.ke/villa.webp')).toBe(true);
    expect(isSafeMediaUrl('/src/assets/images/prop.jpg')).toBe(true);
    expect(isSafeMediaUrl('data:image/png;base64,iVBORw0KGgo=')).toBe(true);

    expect(sanitizeMediaUrl('javascript:alert(1)')).toBe(DEFAULT_SAFE_IMAGE_URL);
    expect(isSafeSiteOrigin('http://pamakerhomes.co.ke')).toBe(false);
    expect(isSafeSiteOrigin('https://user:pass@pamakerhomes.co.ke')).toBe(false);
    expect(sanitizeSiteOrigin('javascript:alert(1)')).toBe('https://pamakerhomes.co.ke');

    expect(isSafeWebhookUrl('http://169.254.169.254/latest/meta-data/')).toBe(false);
    expect(isSafeWebhookUrl('https://hooks.pamakerhomes.co.ke/leads')).toBe(true);
    expect(isSafeWebhookUrl('/api/leads')).toBe(true);

    const escaped = escapeJsonForHtmlScript(
      JSON.stringify({ name: '</script><script>alert(1)</script>' })
    );
    expect(escaped).not.toContain('</script>');
    expect(escaped).toContain('\\u003c/script\\u003e');

    expect(sanitizeSlug('../admin?x=1')).toBe('admin-x-1');
    expect(
      buildPropertyCanonicalUrl(
        { ...PROPERTIES[0], slug: '../bad/slug' },
        'http://evil.com'
      )
    ).toBe('https://pamakerhomes.co.ke/property/bad-slug');
    expect(
      buildGoogleMapsDirectionsUrl({ ...PROPERTIES[0], lat: 999, lng: 999 })
    ).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=-1.286389,36.817223&travelmode=driving'
    );
  });

  test('adminAuth claims salted SHA-256 hash, enforces 5-attempt lockout, and rotates passcode cleanly', () => {
    expect(getStudioAuthState().mode).toBe('setup');

    const claim = claimStudioPasscode('Kitisuru2026!', 'Kitisuru2026!');
    expect(claim.ok).toBe(true);
    expect(getStudioAuthState().mode).toBe('unlock');

    const storedRaw = window.localStorage.getItem('pamaker_studio_pin_hash_v1') ?? '';
    expect(storedRaw).not.toContain('Kitisuru2026!');
    expect(JSON.parse(storedRaw).hash).toMatch(/^[0-9a-f]{64}$/);

    // Duplicate claim blocked once initialized
    expect(claimStudioPasscode('Other2026!', 'Other2026!').ok).toBe(false);

    // 5 failed attempts trigger 30s lockout
    const baseNow = 1_700_000_000_000;
    for (let i = 0; i < 4; i++) {
      const attempt = verifyStudioPasscode('wrongpass', baseNow);
      expect(attempt.ok).toBe(false);
    }
    const fifth = verifyStudioPasscode('wrongpass', baseNow);
    expect(fifth.ok).toBe(false);
    expect(fifth.lockoutRemainingMs).toBe(30_000);

    // Even valid passcode is blocked during lockout window
    expect(verifyStudioPasscode('Kitisuru2026!', baseNow + 5_000).ok).toBe(false);

    // After lockout window expires, valid passcode succeeds and rotates cleanly
    expect(verifyStudioPasscode('Kitisuru2026!', baseNow + 31_000).ok).toBe(true);

    expect(
      rotateStudioPasscode('Kitisuru2026!', 'KarenLuxury2027!', 'KarenLuxury2027!').ok
    ).toBe(true);
    expect(verifyStudioPasscode('Kitisuru2026!').ok).toBe(false);
    expect(verifyStudioPasscode('KarenLuxury2027!').ok).toBe(true);
  });

  test('storage hydrators block prototype pollution and sanitize hostile persisted payloads', () => {
    const poisonedObj = JSON.parse(
      '{"__proto__":{"polluted":true},"nested":{"constructor":{"prototype":{"x":1}},"ok":42}}'
    );
    const cleaned = stripDangerousKeys(poisonedObj) as Record<string, unknown>;
    expect(Object.prototype.hasOwnProperty.call(cleaned, '__proto__')).toBe(false);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();

    window.localStorage.setItem(
      'pamaker_studio_custom_listings_v1',
      JSON.stringify([
        {
          id: 'evil-1',
          refCode: 'PM-EVIL',
          slug: '../../evil',
          title: 'Hostile Listing',
          imageUrl: 'javascript:alert(1)',
          images: [{ url: 'data:text/html,<script>', caption: 'x' }],
          priceKes: -500,
          __proto__: { polluted: true },
        },
      ])
    );
    const inv = loadStudioInventoryState();
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(inv.customListings[0].imageUrl).toBe(DEFAULT_SAFE_IMAGE_URL);
    expect(inv.customListings[0].images[0].url).toBe(DEFAULT_SAFE_IMAGE_URL);
    expect(inv.customListings[0].slug).toBe('evil');
    expect(inv.customListings[0].priceKes).toBe(0);

    window.localStorage.setItem(
      'pamaker_site_control_v1',
      JSON.stringify({
        currency: { defaultCurrency: 'KES', kesPerUsd: 999999, autoConvertFromKes: true },
        desks: { siteOrigin: 'http://evil.example.com' },
      })
    );
    const cfg = loadSiteControlConfig();
    expect(cfg.desks.siteOrigin).toBe('https://pamakerhomes.co.ke');
    expect(cfg.currency.kesPerUsd).toBe(129);
  });

  test('dispatchLeadSubmission rejects unsafe webhook URLs and AppErrorBoundary hides raw traces', async () => {
    vi.stubEnv('VITE_LEAD_WEBHOOK_URL', 'http://169.254.169.254/latest/meta-data/');
    await expect(dispatchLeadSubmission({ name: 'Grace' })).rejects.toThrow(
      /must use HTTPS or an \/api\/ path/i
    );

    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const BrokenChild: React.FC = () => {
      throw new Error('SECRET_INTERNAL_STACK_MARKER');
    };
    render(
      <AppErrorBoundary>
        <BrokenChild />
      </AppErrorBoundary>
    );
    expect(
      screen.getByRole('heading', { name: /Something interrupted this view/i })
    ).toBeInTheDocument();
    expect(screen.queryByText(/SECRET_INTERNAL_STACK_MARKER/i)).toBeNull();
    spy.mockRestore();
  });
});
