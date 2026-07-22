import {
  callApprovalBackend,
  isPreauthorized,
  json,
  normalizedProfile,
  verifyGoogleIdToken
} from './_utils.js';

export async function onRequestPost({ request, env }) {
  try {
    if (!env.GOOGLE_CLIENT_ID) {
      return json({ ok: false, message: 'Missing GOOGLE_CLIENT_ID' }, 500);
    }

    const body = await request.json();
    const tokenProfile = await verifyGoogleIdToken(body.credential, env.GOOGLE_CLIENT_ID);
    const profile = normalizedProfile(tokenProfile);

    if (isPreauthorized(profile, env)) {
      return json({ ok: true, status: 'APPROVED', message: 'บัญชีนี้ได้รับอนุญาตอยู่แล้ว', user: profile });
    }

    const result = await callApprovalBackend(env, {
      action: 'requestAccess',
      user: profile
    });

    return json({
      ok: true,
      status: result.status || 'PENDING',
      message: result.message || 'ส่งคำขออนุมัติเรียบร้อยแล้ว',
      user: profile,
      emailSent: result.emailSent !== false
    });
  } catch (error) {
    return json({ ok: false, message: error.message || 'ส่งคำขออนุมัติไม่สำเร็จ' }, 400);
  }
}
