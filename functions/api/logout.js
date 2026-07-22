import { clearSessionCookie, json } from './_utils.js';

export function onRequestPost() {
  return json({ success: true }, 200, { 'Set-Cookie': clearSessionCookie() });
}
