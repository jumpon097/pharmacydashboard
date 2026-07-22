import { json } from './_utils.js';

export function onRequestGet({ env }) {
  if (!env.GOOGLE_CLIENT_ID) return json({ message: 'Missing GOOGLE_CLIENT_ID' }, 500);
  return json({
    googleClientId: env.GOOGLE_CLIENT_ID,
    authMode: 'cloudflare',
    approvalWorkflow: Boolean(env.APPROVAL_API_URL && env.APPROVAL_API_SECRET)
  });
}
