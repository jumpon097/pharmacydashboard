import {
  callApprovalBackend,
  createSessionToken,
  hasApprovalBackend,
  isPreauthorized,
  json,
  normalizedProfile,
  secureCookie,
  verifyGoogleIdToken
} from './_utils.js';

export async function onRequestPost({ request, env }) {
  try {
    if (!env.GOOGLE_CLIENT_ID || !env.SESSION_SECRET) {
      return json({ authorized: false, message: 'Cloudflare environment variables are incomplete' }, 500);
    }

    const body = await request.json();
    const tokenProfile = await verifyGoogleIdToken(body.credential, env.GOOGLE_CLIENT_ID);
    const profile = normalizedProfile(tokenProfile);

    let role = 'USER';
    let authSource = 'approval';
    let approved = false;
    let approval = { status: 'NONE' };

    if (isPreauthorized(profile, env)) {
      approved = true;
      role = 'USER';
      authSource = 'allowlist';
    } else {
      if (!hasApprovalBackend(env)) {
        return json({ authorized: false, message: 'ยังไม่ได้เชื่อมต่อระบบอนุมัติ Google Sheet' }, 500);
      }
      approval = await callApprovalBackend(env, {
        action: 'check',
        user: profile
      });
      approved = String(approval.status || '').toUpperCase() === 'APPROVED';
      role = approval.role || 'USER';
    }

    if (!approved) {
      const status = String(approval.status || 'NONE').toUpperCase();
      const messages = {
        NONE: 'บัญชีนี้ยังไม่มีสิทธิ์ กรุณาส่งคำขออนุมัติ',
        PENDING: 'คำขอของคุณถูกส่งแล้วและกำลังรอผู้ดูแลอนุมัติ',
        REJECTED: 'คำขอเดิมไม่ได้รับอนุมัติ คุณสามารถส่งคำขอใหม่ได้'
      };
      return json({
        authorized: false,
        approvalRequired: true,
        code: 'APPROVAL_REQUIRED',
        status,
        message: messages[status] || 'บัญชีนี้ยังไม่ได้รับอนุมัติ',
        user: profile
      }, 403);
    }

    const maxAge = 8 * 60 * 60;
    const sessionUser = { ...profile, role, authSource };
    const token = await createSessionToken(sessionUser, env.SESSION_SECRET, maxAge);

    if (authSource === 'approval') {
      await callApprovalBackend(env, { action: 'markLogin', user: profile }).catch(() => {});
    }

    return json({
      authorized: true,
      user: { ...profile, role }
    }, 200, {
      'Set-Cookie': secureCookie('ubch_portal_session', token, maxAge)
    });
  } catch (error) {
    return json({ authorized: false, message: error.message || 'Authentication failed' }, 401);
  }
}
