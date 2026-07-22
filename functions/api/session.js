import {
  callApprovalBackend,
  clearSessionCookie,
  getCookie,
  isPreauthorized,
  json,
  verifySessionToken
} from './_utils.js';

export async function onRequestGet({ request, env }) {
  if (!env.SESSION_SECRET) return json({ authenticated: false }, 500);

  const token = getCookie(request, 'ubch_portal_session');
  const user = token ? await verifySessionToken(token, env.SESSION_SECRET) : null;
  if (!user) return json({ authenticated: false }, 401);

  if (user.authSource === 'allowlist' && !isPreauthorized(user, env)) {
    return json({ authenticated: false, reason: 'ACCESS_REVOKED' }, 401, {
      'Set-Cookie': clearSessionCookie()
    });
  }

  if (user.authSource === 'approval') {
    try {
      const approval = await callApprovalBackend(env, {
        action: 'check',
        user: { sub: user.sub, email: user.email, name: user.name, picture: user.picture }
      });
      if (String(approval.status || '').toUpperCase() !== 'APPROVED') {
        return json({ authenticated: false, reason: 'ACCESS_REVOKED' }, 401, {
          'Set-Cookie': clearSessionCookie()
        });
      }
      user.role = approval.role || user.role || 'USER';
    } catch (_) {
      return json({ authenticated: false, reason: 'APPROVAL_BACKEND_UNAVAILABLE' }, 503);
    }
  }

  return json({
    authenticated: true,
    user: {
      sub: user.sub,
      email: user.email,
      name: user.name,
      picture: user.picture,
      role: user.role || 'USER'
    }
  });
}
