/** Centralised, typed access to environment configuration. */
export const appConfig = {
  get isProduction() {
    return process.env.NODE_ENV === 'production';
  },
  /** Public URL of the web app, used in e-mails and OAuth redirects. */
  get appUrl() {
    return (process.env.APP_URL || process.env.FRONTEND_URL?.split(',')[0] || 'http://localhost:3001').replace(/\/$/, '');
  },
  /** URL the PDF renderer (headless Chromium) uses to reach the web app. */
  get printBaseUrl() {
    return (process.env.PRINT_BASE_URL || this.appUrl).replace(/\/$/, '');
  },
  get corsOrigins() {
    return (process.env.FRONTEND_URL || 'http://localhost:3001').split(',').map((origin) => origin.trim()).filter(Boolean);
  },
  get cookieSecure() {
    if (process.env.COOKIE_SECURE) return process.env.COOKIE_SECURE === 'true';
    return this.appUrl.startsWith('https://');
  },
  get cookieDomain() {
    return process.env.COOKIE_DOMAIN || undefined;
  },
  get paymentNumber() {
    return process.env.PAYMENT_NUMBER || '01551806306';
  },
  get bkashNumber() {
    return process.env.BKASH_NUMBER || this.paymentNumber;
  },
  get nagadNumber() {
    return process.env.NAGAD_NUMBER || this.paymentNumber;
  },
  get price() {
    return Number(process.env.CV_PRICE_BDT || 20);
  },
  get accessDays() {
    return Number(process.env.CV_ACCESS_DAYS || 7);
  },
  get googleEnabled() {
    return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  },
  get apiPublicUrl() {
    return (process.env.API_PUBLIC_URL || `${this.appUrl}/api`).replace(/\/$/, '');
  },
};

export const SESSION_COOKIE = 'ra_session';
export const SESSION_DAYS = 14;
