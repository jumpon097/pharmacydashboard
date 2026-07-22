(() => {
  'use strict';

  const cfg = window.PORTAL_CONFIG || {};
  const state = {
    runtimeConfig: null,
    user: null,
    credential: null,
    pendingProfile: null,
    approvalStatus: null
  };

  const $ = (selector) => document.querySelector(selector);
  const gate = $('#authGate');
  const shell = $('#appShell');
  const message = $('#authMessage');
  const signInSlot = $('#googleSignInButton');
  const userChip = $('#userChip');
  const logoutButton = $('#logoutButton');
  const approvalPanel = $('#approvalPanel');
  const requestAccessButton = $('#requestAccessButton');
  const retrySignInButton = $('#retrySignInButton');

  const SESSION_KEY = 'ubch_portal_static_session_v4';

  function setMessage(text = '', type = '') {
    message.textContent = text;
    message.className = `auth-message ${type}`.trim();
  }

  function normalizeList(value) {
    if (Array.isArray(value)) return value.map(x => String(x).trim().toLowerCase()).filter(Boolean);
    return String(value || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  }

  function decodeJwtPayload(token) {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) throw new Error('รูปแบบโทเค็นไม่ถูกต้อง');
    const input = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = input.padEnd(Math.ceil(input.length / 4) * 4, '=');
    const json = decodeURIComponent(Array.from(atob(padded), c => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`).join(''));
    return JSON.parse(json);
  }

  function isAllowedStaticUser(user) {
    const allowedEmails = normalizeList(cfg.allowedEmails);
    const allowedDomains = normalizeList(cfg.allowedDomains);
    const email = String(user.email || '').toLowerCase();
    const domain = email.includes('@') ? email.split('@').pop() : '';
    if (!allowedEmails.length && !allowedDomains.length) return false;
    return allowedEmails.includes(email) || allowedDomains.includes(domain);
  }

  function isValidStaticSession(user) {
    const now = Math.floor(Date.now() / 1000);
    const configuredClientId = state.runtimeConfig?.googleClientId || cfg.googleClientId;
    return Boolean(
      user && user.email && user.email_verified !== false &&
      Number(user.exp || 0) > now &&
      (!configuredClientId || configuredClientId.startsWith('PASTE_') || user.aud === configuredClientId) &&
      isAllowedStaticUser(user)
    );
  }

  function resetApprovalPanel() {
    approvalPanel.hidden = true;
    state.pendingProfile = null;
    state.approvalStatus = null;
    requestAccessButton.hidden = false;
    requestAccessButton.disabled = false;
    requestAccessButton.textContent = 'ส่งคำขออนุมัติทางอีเมล';
    $('#approvalHint').textContent = 'เมื่อผู้ดูแลกดอนุมัติจากอีเมล ให้กลับมาเข้าสู่ระบบอีกครั้ง';
  }

  function showApprovalPanel(data = {}) {
    const status = String(data.status || data.code || 'NONE').toUpperCase();
    const user = data.user || state.pendingProfile || {};
    state.pendingProfile = user;
    state.approvalStatus = status;

    approvalPanel.hidden = false;
    $('#approvalUser').hidden = !user.email;
    $('#approvalName').textContent = user.name || user.email || 'ผู้ใช้งาน';
    $('#approvalEmail').textContent = user.email || '';
    const avatar = $('#approvalAvatar');
    avatar.src = user.picture || 'assets/ubch-mark.png';
    avatar.onerror = () => { avatar.src = 'assets/ubch-mark.png'; };

    if (status === 'PENDING') {
      $('#approvalIcon').textContent = '⏳';
      $('#approvalTitle').textContent = 'ส่งคำขอแล้ว กำลังรออนุมัติ';
      $('#approvalText').textContent = data.message || 'ระบบส่งคำขอไปยังอีเมลผู้ดูแลแล้ว เมื่อได้รับอนุมัติให้กลับมาเข้าสู่ระบบอีกครั้ง';
      requestAccessButton.hidden = true;
      $('#approvalHint').textContent = 'ผู้ดูแลสามารถกด “อนุมัติ” หรือ “ปฏิเสธ” จากอีเมลแจ้งเตือนได้';
    } else if (status === 'REJECTED') {
      $('#approvalIcon').textContent = '🚫';
      $('#approvalTitle').textContent = 'คำขอเดิมไม่ได้รับอนุมัติ';
      $('#approvalText').textContent = data.message || 'คุณสามารถส่งคำขอใหม่เพื่อให้ผู้ดูแลพิจารณาอีกครั้ง';
      requestAccessButton.hidden = false;
      requestAccessButton.textContent = 'ส่งคำขอใหม่';
      $('#approvalHint').textContent = 'คำขอใหม่จะถูกส่งไปยังอีเมลผู้ดูแลอีกครั้ง';
    } else {
      $('#approvalIcon').textContent = '✉️';
      $('#approvalTitle').textContent = 'บัญชีนี้ยังไม่มีสิทธิ์';
      $('#approvalText').textContent = data.message || 'กดปุ่มด้านล่างเพื่อส่งคำขออนุมัติไปยังอีเมลผู้ดูแลระบบ';
      requestAccessButton.hidden = false;
      requestAccessButton.textContent = 'ส่งคำขออนุมัติทางอีเมล';
      $('#approvalHint').textContent = 'ระบบจะบันทึกคำขอไว้ใน Google Sheet และแจ้งผู้ดูแลทางอีเมล';
    }
  }

  function showPortal(user) {
    state.user = user;
    resetApprovalPanel();
    gate.hidden = true;
    shell.classList.remove('is-locked');
    shell.removeAttribute('inert');
    shell.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-authenticated');
    userChip.hidden = false;
    $('#userName').textContent = user.name || user.email || 'ผู้ใช้งาน';
    $('#userEmail').textContent = user.email || '';
    const avatar = $('#userAvatar');
    avatar.src = user.picture || 'assets/ubch-mark.png';
    avatar.onerror = () => { avatar.src = 'assets/ubch-mark.png'; };
    window.dispatchEvent(new CustomEvent('ubch:authenticated', { detail: { user } }));
  }

  function showLogin(reason = '') {
    state.user = null;
    document.body.classList.remove('is-authenticated');
    gate.hidden = false;
    shell.classList.add('is-locked');
    shell.setAttribute('inert', '');
    shell.setAttribute('aria-hidden', 'true');
    userChip.hidden = true;
    if (reason) setMessage(reason, 'error');
  }

  async function loadRuntimeConfig() {
    if (cfg.authMode === 'static') return { ...cfg, secureBackend: false };
    try {
      const response = await fetch(`${cfg.apiBase || './api'}/config`, { credentials: 'include', cache: 'no-store' });
      if (!response.ok) throw new Error('No Cloudflare auth endpoint');
      const data = await response.json();
      if (!data.googleClientId) throw new Error('Missing client ID');
      return { ...cfg, ...data, secureBackend: true };
    } catch (error) {
      if (cfg.authMode === 'cloudflare' || !cfg.allowStaticAuthFallback) {
        return { ...cfg, secureBackend: false, backendUnavailable: true };
      }
      return { ...cfg, secureBackend: false };
    }
  }

  async function restoreSession() {
    if (state.runtimeConfig.secureBackend) {
      try {
        const response = await fetch(`${cfg.apiBase || './api'}/session`, { credentials: 'include', cache: 'no-store' });
        if (response.ok) {
          const data = await response.json();
          if (data.authenticated && data.user) return data.user;
        }
      } catch (_) {}
      return null;
    }
    try {
      const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      return isValidStaticSession(saved) ? saved : null;
    } catch (_) {
      return null;
    }
  }

  async function verifyCredential(credential) {
    if (state.runtimeConfig.secureBackend) {
      const response = await fetch(`${cfg.apiBase || './api'}/auth`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential })
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.authorized && data.user) return { authorized: true, user: data.user };
      if (response.status === 403 && data.approvalRequired) {
        return { authorized: false, approvalRequired: true, ...data };
      }
      throw new Error(data.message || 'ไม่สามารถตรวจสอบสิทธิ์ได้');
    }

    if (!cfg.allowStaticAuthFallback) {
      throw new Error('ยังไม่ได้เปิด Cloudflare Auth กรุณาตั้งค่าตาม README');
    }
    const payload = decodeJwtPayload(credential);
    if (!isValidStaticSession(payload)) throw new Error('โหมด Static อนุญาตเฉพาะอีเมลที่กำหนดไว้ใน config.js');
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
    return { authorized: true, user: payload };
  }

  async function handleCredentialResponse(response) {
    try {
      resetApprovalPanel();
      setMessage('กำลังตรวจสอบบัญชี Google…', 'loading');
      state.credential = response.credential;
      const result = await verifyCredential(response.credential);
      if (result.authorized) {
        setMessage('เข้าสู่ระบบสำเร็จ', 'success');
        showPortal(result.user);
        return;
      }
      state.pendingProfile = result.user || null;
      setMessage('', '');
      showApprovalPanel(result);
    } catch (error) {
      setMessage(error.message || 'ไม่สามารถเข้าสู่ระบบได้', 'error');
    }
  }

  async function requestAccess() {
    if (!state.runtimeConfig?.secureBackend) {
      setMessage('ระบบขออนุมัติทางอีเมลใช้ได้เมื่อเผยแพร่ผ่าน Cloudflare Pages Functions', 'error');
      return;
    }
    if (!state.credential) {
      setMessage('กรุณาเข้าสู่ระบบด้วย Google อีกครั้งก่อนส่งคำขอ', 'error');
      return;
    }

    requestAccessButton.disabled = true;
    requestAccessButton.textContent = 'กำลังส่งคำขอ…';
    setMessage('กำลังบันทึกคำขอและส่งอีเมลแจ้งผู้ดูแล…', 'loading');

    try {
      const response = await fetch(`${cfg.apiBase || './api'}/request-access`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: state.credential })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'ส่งคำขอไม่สำเร็จ');
      setMessage('ส่งคำขอเรียบร้อยแล้ว', 'success');
      showApprovalPanel({ ...data, status: 'PENDING', user: data.user || state.pendingProfile });
    } catch (error) {
      requestAccessButton.disabled = false;
      requestAccessButton.textContent = state.approvalStatus === 'REJECTED' ? 'ส่งคำขอใหม่' : 'ส่งคำขออนุมัติทางอีเมล';
      setMessage(error.message || 'ส่งคำขอไม่สำเร็จ', 'error');
    }
  }

  function waitForGoogleIdentity(timeoutMs = 12000) {
    return new Promise((resolve, reject) => {
      const started = Date.now();
      const timer = setInterval(() => {
        if (window.google?.accounts?.id) {
          clearInterval(timer);
          resolve(window.google.accounts.id);
        } else if (Date.now() - started > timeoutMs) {
          clearInterval(timer);
          reject(new Error('โหลดบริการ Google Sign-In ไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ต'));
        }
      }, 120);
    });
  }

  async function renderGoogleButton() {
    const clientId = state.runtimeConfig.googleClientId || cfg.googleClientId;
    if (!clientId || clientId.startsWith('PASTE_YOUR_')) {
      setMessage('ยังไม่ได้ตั้งค่า Google Web Client ID กรุณาดูขั้นตอนใน README.md', 'error');
      signInSlot.innerHTML = '<div class="auth-config-warning">ต้องตั้งค่า GOOGLE_CLIENT_ID ก่อนเผยแพร่</div>';
      return;
    }
    try {
      const googleId = await waitForGoogleIdentity();
      googleId.initialize({
        client_id: clientId,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: false,
        use_fedcm_for_prompt: true
      });
      signInSlot.innerHTML = '';
      googleId.renderButton(signInSlot, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'signin_with',
        shape: 'pill',
        logo_alignment: 'left',
        width: Math.min(340, Math.max(250, signInSlot.clientWidth || 320))
      });
    } catch (error) {
      setMessage(error.message, 'error');
    }
  }

  async function chooseAnotherAccount() {
    state.credential = null;
    state.pendingProfile = null;
    resetApprovalPanel();
    setMessage('เลือกบัญชี Google ที่ต้องการใช้งาน', '');
    if (window.google?.accounts?.id) window.google.accounts.id.disableAutoSelect();
    await renderGoogleButton();
  }

  async function logout() {
    try {
      if (state.runtimeConfig.secureBackend) {
        await fetch(`${cfg.apiBase || './api'}/logout`, { method: 'POST', credentials: 'include' });
      }
    } catch (_) {}
    sessionStorage.removeItem(SESSION_KEY);
    state.credential = null;
    if (window.google?.accounts?.id) window.google.accounts.id.disableAutoSelect();
    showLogin('ออกจากระบบแล้ว');
    resetApprovalPanel();
    await renderGoogleButton();
  }

  async function init() {
    state.runtimeConfig = await loadRuntimeConfig();

    if (cfg.developmentPreview && new URLSearchParams(location.search).get('preview') === '1') {
      showPortal({ name: 'Preview User', email: 'preview@local', picture: 'assets/ubch-mark.png', exp: Math.floor(Date.now() / 1000) + 3600 });
      return;
    }

    const restored = await restoreSession();
    if (restored) {
      showPortal(restored);
      return;
    }

    showLogin();
    resetApprovalPanel();
    if (state.runtimeConfig.backendUnavailable && !cfg.allowStaticAuthFallback) {
      setMessage('ไม่พบ Cloudflare Auth Functions กรุณา deploy โฟลเดอร์ functions และตั้ง Environment Variables ตาม README', 'error');
    }
    await renderGoogleButton();
  }

  logoutButton.addEventListener('click', logout);
  requestAccessButton.addEventListener('click', requestAccess);
  retrySignInButton.addEventListener('click', chooseAnotherAccount);

  window.UBCH_AUTH = {
    logout,
    requestAccess,
    getUser: () => state.user,
    getConfig: () => state.runtimeConfig
  };

  window.addEventListener('DOMContentLoaded', init, { once: true });
})();
