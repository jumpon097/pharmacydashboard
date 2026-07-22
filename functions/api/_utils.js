const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders
    }
  });
}

export function splitList(value = '') {
  return String(value).split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
}

export function normalizedProfile(profile = {}) {
  return {
    sub: String(profile.sub || ''),
    email: String(profile.email || '').trim().toLowerCase(),
    name: String(profile.name || profile.email || 'ผู้ใช้งาน').trim(),
    picture: String(profile.picture || ''),
    hd: String(profile.hd || '').trim().toLowerCase()
  };
}

export function isPreauthorized(profile, env) {
  const user = normalizedProfile(profile);
  const emailDomain = user.email.includes('@') ? user.email.split('@').pop() : '';
  const allowedEmails = splitList(env.ALLOWED_EMAILS);
  const allowedDomains = splitList(env.ALLOWED_DOMAINS);
  const emailAllowed = allowedEmails.includes(user.email);
  const workspaceDomainAllowed = Boolean(user.hd) && user.hd === emailDomain && allowedDomains.includes(user.hd);
  return emailAllowed || workspaceDomainAllowed;
}

function base64UrlToBytes(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(value.length / 4) * 4, '=');
  const binary = atob(normalized);
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}

function bytesToBase64Url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function encodePart(value) {
  return bytesToBase64Url(encoder.encode(JSON.stringify(value)));
}

async function importGoogleKey(kid) {
  const response = await fetch('https://www.googleapis.com/oauth2/v3/certs', {
    cf: { cacheTtl: 3600, cacheEverything: true }
  });
  if (!response.ok) throw new Error('โหลดกุญแจยืนยันตัวตนจาก Google ไม่สำเร็จ');
  const { keys = [] } = await response.json();
  const jwk = keys.find(key => key.kid === kid && key.kty === 'RSA');
  if (!jwk) throw new Error('ไม่พบกุญแจ Google ที่ตรงกับโทเค็น');
  return crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
}

export async function verifyGoogleIdToken(token, clientId) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw new Error('รูปแบบ Google ID token ไม่ถูกต้อง');
  const header = JSON.parse(decoder.decode(base64UrlToBytes(parts[0])));
  const payload = JSON.parse(decoder.decode(base64UrlToBytes(parts[1])));
  if (header.alg !== 'RS256' || !header.kid) throw new Error('อัลกอริทึมของโทเค็นไม่ถูกต้อง');

  const key = await importGoogleKey(header.kid);
  const validSignature = await crypto.subtle.verify(
    { name: 'RSASSA-PKCS1-v1_5' },
    key,
    base64UrlToBytes(parts[2]),
    encoder.encode(`${parts[0]}.${parts[1]}`)
  );
  if (!validSignature) throw new Error('ลายเซ็น Google ID token ไม่ถูกต้อง');

  const now = Math.floor(Date.now() / 1000);
  const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!audiences.includes(clientId)) throw new Error('Google Client ID ไม่ตรงกับระบบ');
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(payload.iss)) throw new Error('ผู้ออกโทเค็นไม่ถูกต้อง');
  if (!payload.exp || payload.exp <= now) throw new Error('Google ID token หมดอายุ');
  if (payload.nbf && payload.nbf > now + 60) throw new Error('Google ID token ยังไม่เริ่มใช้งาน');
  if (payload.email_verified !== true) throw new Error('อีเมล Google ยังไม่ได้รับการยืนยัน');
  return payload;
}

async function hmac(secret, content) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  return { key, signature: await crypto.subtle.sign('HMAC', key, encoder.encode(content)) };
}

export async function createSessionToken(user, secret, maxAge = 28800) {
  const now = Math.floor(Date.now() / 1000);
  const header = encodePart({ alg: 'HS256', typ: 'JWT' });
  const payload = encodePart({
    sub: user.sub,
    email: user.email,
    name: user.name || user.email,
    picture: user.picture || '',
    hd: user.hd || '',
    role: user.role || 'USER',
    authSource: user.authSource || 'approval',
    iat: now,
    exp: now + maxAge
  });
  const content = `${header}.${payload}`;
  const { signature } = await hmac(secret, content);
  return `${content}.${bytesToBase64Url(new Uint8Array(signature))}`;
}

export async function verifySessionToken(token, secret) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  const content = `${parts[0]}.${parts[1]}`;
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  const valid = await crypto.subtle.verify('HMAC', key, base64UrlToBytes(parts[2]), encoder.encode(content));
  if (!valid) return null;
  const payload = JSON.parse(decoder.decode(base64UrlToBytes(parts[1])));
  if (!payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) return null;
  return payload;
}

export function getCookie(request, name) {
  const cookie = request.headers.get('Cookie') || '';
  for (const part of cookie.split(';')) {
    const [key, ...value] = part.trim().split('=');
    if (key === name) return decodeURIComponent(value.join('='));
  }
  return '';
}

export function secureCookie(name, value, maxAge) {
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function clearSessionCookie() {
  return 'ubch_portal_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0';
}

export function hasApprovalBackend(env) {
  return Boolean(env.APPROVAL_API_URL && env.APPROVAL_API_SECRET);
}

export async function callApprovalBackend(env, payload) {
  if (!hasApprovalBackend(env)) {
    throw new Error('ยังไม่ได้ตั้งค่า APPROVAL_API_URL หรือ APPROVAL_API_SECRET');
  }

  const response = await fetch(env.APPROVAL_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify({
      ...payload,
      apiSecret: env.APPROVAL_API_SECRET,
      portalUrl: env.PORTAL_URL || ''
    }),
    redirect: 'follow'
  });

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch (_) {
    throw new Error(`ระบบอนุมัติส่งข้อมูลกลับไม่ถูกต้อง (${response.status})`);
  }

  if (!response.ok || data.ok === false) {
    throw new Error(data.message || `ระบบอนุมัติตอบกลับด้วยสถานะ ${response.status}`);
  }
  return data;
}
