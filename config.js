/**
 * UBCH Pharmacy Portal V4 public configuration
 * Google OAuth Client ID is public by design; do not place client secrets here.
 * Production approval settings belong in Cloudflare Variables and Secrets.
 */
window.PORTAL_CONFIG = Object.freeze({
  portalName: 'UBCH Pharmacy Digital Portal',
  botUrl: 'https://script.google.com/macros/s/AKfycbwzKiIBM77wLahgCOmh-DwP8xt3jYFmuHFs9ffa_ZUzkOq0NA_rc96MENZM6GI4MnfaAw/exec',

  // Cloudflare Pages: leave authMode as auto and configure GOOGLE_CLIENT_ID in Cloudflare.
  googleClientId: 'PASTE_YOUR_GOOGLE_WEB_CLIENT_ID_HERE.apps.googleusercontent.com',
  authMode: 'auto', // auto | cloudflare | static
  apiBase: './api',

  // Static mode does not support email approval and is not recommended for production.
  allowStaticAuthFallback: false,
  allowedEmails: [],
  allowedDomains: [],

  // Keep false in production. Add ?preview=1 only for controlled local UI testing.
  developmentPreview: false
});
