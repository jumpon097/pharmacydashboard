/**
 * UBCH Pharmacy Portal V4 - Access Approval Backend
 * Google Apps Script + Google Sheet + Email approval links
 *
 * ขั้นตอนแรก:
 * 1) แก้ PORTAL_SETUP.adminEmail และ PORTAL_SETUP.portalUrl
 * 2) รัน setupPortalApproval()
 * 3) คัดลอก APPROVAL_API_SECRET จาก Execution log ไปใส่ Cloudflare
 * 4) Deploy เป็น Web app: Execute as Me / Who has access: Anyone
 */

const PORTAL_SETUP = Object.freeze({
  adminEmail: 'PUT_YOUR_ADMIN_EMAIL_HERE@gmail.com',
  portalUrl: 'https://YOUR-PROJECT.pages.dev',
  sheetName: 'Portal_Users'
});

const USER_HEADERS = Object.freeze([
  'Google Sub',
  'Email',
  'Name',
  'Picture',
  'Status',
  'Role',
  'Requested At',
  'Decision At',
  'Decision By',
  'Last Login At',
  'Request Token',
  'Request Count',
  'Note',
  'Updated At'
]);

const COL = Object.freeze({
  SUB: 1,
  EMAIL: 2,
  NAME: 3,
  PICTURE: 4,
  STATUS: 5,
  ROLE: 6,
  REQUESTED_AT: 7,
  DECISION_AT: 8,
  DECISION_BY: 9,
  LAST_LOGIN_AT: 10,
  TOKEN: 11,
  REQUEST_COUNT: 12,
  NOTE: 13,
  UPDATED_AT: 14
});

function setupPortalApproval() {
  validateSetup_();

  const props = PropertiesService.getScriptProperties();
  let spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) spreadsheet = SpreadsheetApp.create('UBCH Pharmacy Portal - Access Control');

  const currentSecret = props.getProperty('APPROVAL_API_SECRET');
  const apiSecret = currentSecret || generateSecret_();

  props.setProperties({
    SPREADSHEET_ID: spreadsheet.getId(),
    SHEET_NAME: PORTAL_SETUP.sheetName,
    ADMIN_EMAILS: PORTAL_SETUP.adminEmail,
    PORTAL_URL: PORTAL_SETUP.portalUrl,
    APPROVAL_API_SECRET: apiSecret
  }, false);

  const sheet = getUserSheet_();
  formatUserSheet_(sheet);

  console.log('=== UBCH PORTAL APPROVAL SETUP ===');
  console.log('Spreadsheet URL: ' + spreadsheet.getUrl());
  console.log('APPROVAL_API_SECRET: ' + apiSecret);
  console.log('หลัง Deploy Web app ให้นำ URL /exec ไปใส่ Cloudflare ตัวแปร APPROVAL_API_URL');
  console.log('นำค่าด้านบนไปใส่ Cloudflare ตัวแปร APPROVAL_API_SECRET');

  return {
    spreadsheetUrl: spreadsheet.getUrl(),
    approvalApiSecret: apiSecret,
    adminEmail: PORTAL_SETUP.adminEmail,
    portalUrl: PORTAL_SETUP.portalUrl
  };
}

function doPost(e) {
  try {
    const body = parseJsonBody_(e);
    verifyApiSecret_(body.apiSecret);

    if (body.portalUrl) {
      PropertiesService.getScriptProperties().setProperty('PORTAL_URL', String(body.portalUrl));
    }

    const action = String(body.action || '').trim();
    const user = normalizeUser_(body.user || {});

    if (action === 'check') return jsonOutput_(checkUser_(user));
    if (action === 'requestAccess') return jsonOutput_(requestAccess_(user));
    if (action === 'markLogin') return jsonOutput_(markLogin_(user));

    return jsonOutput_({ ok: false, message: 'Unknown action' });
  } catch (error) {
    console.error(error);
    return jsonOutput_({ ok: false, message: error.message || String(error) });
  }
}

function doGet(e) {
  const action = String((e && e.parameter && e.parameter.action) || '').toLowerCase();
  const token = String((e && e.parameter && e.parameter.token) || '');
  const decision = String((e && e.parameter && e.parameter.decision) || '').toLowerCase();

  if (action === 'review' && token && (decision === 'approve' || decision === 'reject')) {
    return reviewDecisionPage_(token, decision);
  }

  if (action === 'confirm' && token && (decision === 'approve' || decision === 'reject')) {
    try {
      const result = decideRequest_(token, decision === 'approve' ? 'APPROVED' : 'REJECTED');
      return decisionPage_(result);
    } catch (error) {
      return messagePage_('ดำเนินการไม่สำเร็จ', error.message || String(error), false);
    }
  }

  return messagePage_(
    'UBCH Pharmacy Portal Approval API',
    'ระบบรับคำขออนุมัติพร้อมใช้งาน กรุณาใช้งานผ่าน Portal หรือปุ่มในอีเมลแจ้งเตือน',
    true
  );
}

function checkUser_(user) {
  validateUser_(user);
  const sheet = getUserSheet_();
  const row = findUserRow_(sheet, user);
  if (!row) return { ok: true, status: 'NONE', role: 'USER' };

  return {
    ok: true,
    status: String(sheet.getRange(row, COL.STATUS).getValue() || 'NONE').toUpperCase(),
    role: String(sheet.getRange(row, COL.ROLE).getValue() || 'USER').toUpperCase()
  };
}

function requestAccess_(user) {
  validateUser_(user);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);

  try {
    const sheet = getUserSheet_();
    let row = findUserRow_(sheet, user);
    const now = new Date();

    if (!row) {
      row = sheet.getLastRow() + 1;
      sheet.getRange(row, 1, 1, USER_HEADERS.length).setValues([[
        safeCellText_(user.sub),
        safeCellText_(user.email),
        safeCellText_(user.name),
        safeCellText_(user.picture),
        'PENDING',
        'USER',
        now,
        '',
        '',
        '',
        generateRequestToken_(),
        1,
        '',
        now
      ]]);
    } else {
      const status = String(sheet.getRange(row, COL.STATUS).getValue() || '').toUpperCase();
      if (status === 'APPROVED') {
        return { ok: true, status: 'APPROVED', message: 'บัญชีนี้ได้รับอนุมัติแล้ว', emailSent: false };
      }

      const previousRequest = sheet.getRange(row, COL.REQUESTED_AT).getValue();
      const stillFresh = previousRequest instanceof Date && (now.getTime() - previousRequest.getTime()) < 3 * 60 * 1000;
      if (status === 'PENDING' && stillFresh) {
        return { ok: true, status: 'PENDING', message: 'คำขอถูกส่งไปแล้ว กรุณารอผู้ดูแลพิจารณา', emailSent: false };
      }

      const count = Number(sheet.getRange(row, COL.REQUEST_COUNT).getValue() || 0) + 1;
      sheet.getRange(row, COL.SUB).setValue(safeCellText_(user.sub));
      sheet.getRange(row, COL.EMAIL).setValue(safeCellText_(user.email));
      sheet.getRange(row, COL.NAME).setValue(safeCellText_(user.name));
      sheet.getRange(row, COL.PICTURE).setValue(safeCellText_(user.picture));
      sheet.getRange(row, COL.STATUS).setValue('PENDING');
      sheet.getRange(row, COL.REQUESTED_AT).setValue(now);
      sheet.getRange(row, COL.DECISION_AT, 1, 2).clearContent();
      sheet.getRange(row, COL.TOKEN).setValue(generateRequestToken_());
      sheet.getRange(row, COL.REQUEST_COUNT).setValue(count);
      sheet.getRange(row, COL.NOTE).clearContent();
      sheet.getRange(row, COL.UPDATED_AT).setValue(now);
    }

    const token = String(sheet.getRange(row, COL.TOKEN).getValue());
    let emailSent = true;
    let emailError = '';
    try {
      sendAdminApprovalEmail_(user, token, now);
    } catch (error) {
      emailSent = false;
      emailError = error.message || String(error);
      sheet.getRange(row, COL.NOTE).setValue('ส่งอีเมลแจ้งผู้ดูแลไม่สำเร็จ: ' + emailError);
    }

    return {
      ok: true,
      status: 'PENDING',
      emailSent: emailSent,
      message: emailSent
        ? 'บันทึกคำขอและส่งอีเมลแจ้งผู้ดูแลแล้ว'
        : 'บันทึกคำขอแล้ว แต่ส่งอีเมลแจ้งผู้ดูแลไม่สำเร็จ: ' + emailError
    };
  } finally {
    lock.releaseLock();
  }
}

function markLogin_(user) {
  validateUser_(user);
  const sheet = getUserSheet_();
  const row = findUserRow_(sheet, user);
  if (!row) return { ok: true, updated: false };
  sheet.getRange(row, COL.LAST_LOGIN_AT).setValue(new Date());
  sheet.getRange(row, COL.UPDATED_AT).setValue(new Date());
  return { ok: true, updated: true };
}

function decideRequest_(token, decision) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);

  try {
    const sheet = getUserSheet_();
    const row = findRowByToken_(sheet, token);
    if (!row) throw new Error('ลิงก์ไม่ถูกต้องหรือหมดอายุ');

    const currentStatus = String(sheet.getRange(row, COL.STATUS).getValue() || '').toUpperCase();
    const email = String(sheet.getRange(row, COL.EMAIL).getDisplayValue() || '');
    const name = String(sheet.getRange(row, COL.NAME).getDisplayValue() || email);

    if (currentStatus === 'APPROVED' || currentStatus === 'REJECTED') {
      return {
        ok: true,
        alreadyDecided: true,
        status: currentStatus,
        email: email,
        name: name,
        portalUrl: getPortalUrl_()
      };
    }

    const now = new Date();
    const adminEmails = getAdminEmails_();
    sheet.getRange(row, COL.STATUS).setValue(decision);
    sheet.getRange(row, COL.DECISION_AT).setValue(now);
    sheet.getRange(row, COL.DECISION_BY).setValue(adminEmails);
    sheet.getRange(row, COL.TOKEN).clearContent();
    sheet.getRange(row, COL.UPDATED_AT).setValue(now);

    sendDecisionEmail_(email, name, decision);

    return {
      ok: true,
      alreadyDecided: false,
      status: decision,
      email: email,
      name: name,
      portalUrl: getPortalUrl_()
    };
  } finally {
    lock.releaseLock();
  }
}

function sendAdminApprovalEmail_(user, token, requestedAt) {
  const adminEmails = getAdminEmails_();
  const serviceUrl = ScriptApp.getService().getUrl();
  if (!serviceUrl) throw new Error('ยังไม่พบ Web app URL กรุณา Deploy Apps Script ก่อน');

  const approveUrl = serviceUrl + '?action=review&decision=approve&token=' + encodeURIComponent(token);
  const rejectUrl = serviceUrl + '?action=review&decision=reject&token=' + encodeURIComponent(token);
  const timeText = formatDateTime_(requestedAt);
  const subject = '[UBCH Pharmacy Portal] คำขอเข้าใช้งานจาก ' + user.name;

  const plainBody = [
    'มีคำขอเข้าใช้งาน UBCH Pharmacy Portal',
    '',
    'ชื่อ: ' + user.name,
    'อีเมล: ' + user.email,
    'เวลาขอสิทธิ์: ' + timeText,
    '',
    'อนุมัติ: ' + approveUrl,
    'ปฏิเสธ: ' + rejectUrl
  ].join('\n');

  const htmlBody = '<div style="font-family:Tahoma,Arial,sans-serif;max-width:620px;margin:auto;color:#35202d">' +
    '<div style="background:linear-gradient(135deg,#8c1b67,#d44683);color:#fff;padding:24px 28px;border-radius:22px 22px 0 0">' +
      '<div style="font-size:13px;opacity:.86">UBCH PHARMACY DIGITAL PORTAL</div>' +
      '<h2 style="margin:6px 0 0;font-size:24px">คำขอเข้าใช้งานใหม่</h2>' +
    '</div>' +
    '<div style="border:1px solid #eadde5;border-top:0;padding:26px 28px;border-radius:0 0 22px 22px;background:#fff">' +
      '<p style="margin-top:0">มีบุคลากรส่งคำขอเข้าใช้งานระบบ กรุณาตรวจสอบก่อนอนุมัติ</p>' +
      '<table style="width:100%;border-collapse:collapse;background:#fff7fb;border-radius:14px;overflow:hidden">' +
        '<tr><td style="padding:10px 14px;color:#866779;width:120px">ชื่อ</td><td style="padding:10px 14px;font-weight:bold">' + escapeHtml_(user.name) + '</td></tr>' +
        '<tr><td style="padding:10px 14px;color:#866779">อีเมล</td><td style="padding:10px 14px;font-weight:bold">' + escapeHtml_(user.email) + '</td></tr>' +
        '<tr><td style="padding:10px 14px;color:#866779">เวลาขอสิทธิ์</td><td style="padding:10px 14px">' + escapeHtml_(timeText) + '</td></tr>' +
      '</table>' +
      '<div style="margin-top:24px;text-align:center">' +
        '<a href="' + escapeHtml_(approveUrl) + '" style="display:inline-block;margin:4px;padding:12px 22px;border-radius:12px;background:#18864b;color:#fff;text-decoration:none;font-weight:bold">อนุมัติการเข้าใช้งาน</a>' +
        '<a href="' + escapeHtml_(rejectUrl) + '" style="display:inline-block;margin:4px;padding:12px 22px;border-radius:12px;background:#b9344f;color:#fff;text-decoration:none;font-weight:bold">ปฏิเสธคำขอ</a>' +
      '</div>' +
      '<p style="margin:22px 0 0;color:#927986;font-size:12px">ลิงก์นี้ใช้ได้ครั้งเดียว กรุณาอย่าส่งต่ออีเมลฉบับนี้</p>' +
    '</div>' +
  '</div>';

  MailApp.sendEmail({
    to: adminEmails,
    subject: subject,
    body: plainBody,
    htmlBody: htmlBody,
    name: 'UBCH Pharmacy Portal'
  });
}

function sendDecisionEmail_(email, name, decision) {
  if (!email) return;
  const approved = decision === 'APPROVED';
  const portalUrl = getPortalUrl_();
  const subject = approved
    ? '[UBCH Pharmacy Portal] อนุมัติการเข้าใช้งานแล้ว'
    : '[UBCH Pharmacy Portal] ผลการพิจารณาคำขอเข้าใช้งาน';
  const text = approved
    ? 'คำขอเข้าใช้งาน UBCH Pharmacy Portal ของคุณได้รับการอนุมัติแล้ว กรุณากลับไปเข้าสู่ระบบด้วยบัญชี Google เดิม\n' + portalUrl
    : 'คำขอเข้าใช้งาน UBCH Pharmacy Portal ของคุณยังไม่ได้รับอนุมัติ หากต้องการข้อมูลเพิ่มเติม กรุณาติดต่อผู้ดูแลระบบ';

  const button = approved && portalUrl
    ? '<p style="margin-top:22px"><a href="' + escapeHtml_(portalUrl) + '" style="display:inline-block;padding:12px 20px;border-radius:12px;background:#8c1b67;color:white;text-decoration:none;font-weight:bold">กลับไปเข้าสู่ Portal</a></p>'
    : '';

  MailApp.sendEmail({
    to: email,
    subject: subject,
    body: text,
    htmlBody: '<div style="font-family:Tahoma,Arial,sans-serif;max-width:560px;margin:auto;padding:24px;border:1px solid #eadde5;border-radius:20px">' +
      '<h2 style="color:#8c1b67">' + (approved ? 'อนุมัติเรียบร้อยแล้ว' : 'ผลการพิจารณาคำขอ') + '</h2>' +
      '<p>เรียน ' + escapeHtml_(name || email) + '</p>' +
      '<p>' + (approved
        ? 'บัญชีของคุณได้รับอนุมัติให้เข้าใช้งาน UBCH Pharmacy Portal แล้ว กรุณาเข้าสู่ระบบด้วยบัญชี Google เดิม'
        : 'คำขอเข้าใช้งานของคุณยังไม่ได้รับอนุมัติ กรุณาติดต่อผู้ดูแลระบบหากต้องการสอบถามเพิ่มเติม') + '</p>' +
      button +
    '</div>',
    name: 'UBCH Pharmacy Portal'
  });
}

function reviewDecisionPage_(token, decision) {
  const sheet = getUserSheet_();
  const row = findRowByToken_(sheet, token);
  if (!row) return messagePage_('ลิงก์ไม่ถูกต้อง', 'ลิงก์คำขอนี้หมดอายุหรือถูกใช้ไปแล้ว', false);

  const email = String(sheet.getRange(row, COL.EMAIL).getDisplayValue() || '');
  const name = String(sheet.getRange(row, COL.NAME).getDisplayValue() || email);
  const isApprove = decision === 'approve';
  const title = isApprove ? 'ยืนยันการอนุมัติ' : 'ยืนยันการปฏิเสธ';
  const buttonText = isApprove ? 'ยืนยันอนุมัติการเข้าใช้งาน' : 'ยืนยันปฏิเสธคำขอ';
  const buttonColor = isApprove ? '#18864b' : '#b9344f';
  const serviceUrl = ScriptApp.getService().getUrl();

  const html = '<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escapeHtml_(title) + '</title></head>' +
    '<body style="margin:0;background:#fff7fb;font-family:Tahoma,Arial,sans-serif;color:#3c2633;display:grid;place-items:center;min-height:100vh;padding:20px;box-sizing:border-box">' +
      '<main style="width:min(540px,100%);background:#fff;border:1px solid #eadde5;border-radius:26px;padding:34px;text-align:center;box-shadow:0 24px 70px rgba(84,26,66,.15)">' +
        '<div style="font-size:12px;color:#9a7287;font-weight:bold;letter-spacing:.08em">UBCH PHARMACY DIGITAL PORTAL</div>' +
        '<h1 style="margin:8px 0 12px;color:#67234e">' + escapeHtml_(title) + '</h1>' +
        '<p style="color:#765e6c;line-height:1.7">ชื่อ: <strong>' + escapeHtml_(name) + '</strong><br>อีเมล: <strong>' + escapeHtml_(email) + '</strong></p>' +
        '<p style="color:#8b7481;font-size:13px">เพื่อป้องกันระบบสแกนลิงก์ในอีเมลดำเนินการแทน กรุณากดยืนยันอีกครั้ง</p>' +
        '<form method="get" action="' + escapeHtml_(serviceUrl) + '">' +
          '<input type="hidden" name="action" value="confirm">' +
          '<input type="hidden" name="decision" value="' + escapeHtml_(decision) + '">' +
          '<input type="hidden" name="token" value="' + escapeHtml_(token) + '">' +
          '<button type="submit" style="border:0;margin-top:12px;padding:13px 22px;border-radius:12px;background:' + buttonColor + ';color:#fff;font:inherit;font-weight:bold;cursor:pointer">' + escapeHtml_(buttonText) + '</button>' +
        '</form>' +
      '</main>' +
    '</body></html>';
  return HtmlService.createHtmlOutput(html).setTitle(title);
}

function decisionPage_(result) {
  const approved = result.status === 'APPROVED';
  const title = approved ? 'อนุมัติเรียบร้อยแล้ว' : 'ปฏิเสธคำขอเรียบร้อยแล้ว';
  const message = result.alreadyDecided
    ? 'คำขอนี้ถูกดำเนินการไปแล้ว สถานะปัจจุบันคือ ' + result.status
    : (approved
      ? 'บัญชี ' + result.email + ' สามารถกลับไปเข้าสู่ระบบด้วย Google ได้แล้ว'
      : 'บันทึกการปฏิเสธคำขอของ ' + result.email + ' แล้ว');
  return messagePage_(title, message, approved, result.portalUrl);
}

function messagePage_(title, message, success, portalUrl) {
  const color = success ? '#18864b' : '#b9344f';
  const icon = success ? '✓' : '!';
  const link = portalUrl
    ? '<a href="' + escapeHtml_(portalUrl) + '" style="display:inline-block;margin-top:18px;padding:11px 18px;border-radius:11px;background:#8c1b67;color:#fff;text-decoration:none;font-weight:bold">เปิด UBCH Pharmacy Portal</a>'
    : '';
  const html = '<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escapeHtml_(title) + '</title></head>' +
    '<body style="margin:0;background:#fff7fb;font-family:Tahoma,Arial,sans-serif;color:#3c2633;display:grid;place-items:center;min-height:100vh;padding:20px;box-sizing:border-box">' +
      '<main style="width:min(520px,100%);background:#fff;border:1px solid #eadde5;border-radius:26px;padding:34px;text-align:center;box-shadow:0 24px 70px rgba(84,26,66,.15)">' +
        '<div style="width:70px;height:70px;border-radius:50%;display:grid;place-items:center;margin:0 auto 16px;background:' + color + ';color:#fff;font-size:38px;font-weight:bold">' + icon + '</div>' +
        '<h1 style="margin:0 0 10px;color:#67234e">' + escapeHtml_(title) + '</h1>' +
        '<p style="color:#765e6c;line-height:1.7">' + escapeHtml_(message) + '</p>' + link +
      '</main>' +
    '</body></html>';
  return HtmlService.createHtmlOutput(html).setTitle(title);
}

function getUserSheet_() {
  const props = PropertiesService.getScriptProperties();
  const spreadsheetId = props.getProperty('SPREADSHEET_ID');
  const sheetName = props.getProperty('SHEET_NAME') || PORTAL_SETUP.sheetName;
  if (!spreadsheetId) throw new Error('ยังไม่ได้ตั้งค่า Spreadsheet กรุณารัน setupPortalApproval()');

  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  let sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) sheet = spreadsheet.insertSheet(sheetName);

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, USER_HEADERS.length).setValues([USER_HEADERS]);
  } else {
    const existing = sheet.getRange(1, 1, 1, USER_HEADERS.length).getValues()[0];
    if (existing.join('|') !== USER_HEADERS.join('|')) {
      sheet.getRange(1, 1, 1, USER_HEADERS.length).setValues([USER_HEADERS]);
    }
  }
  return sheet;
}

function formatUserSheet_(sheet) {
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, USER_HEADERS.length)
    .setBackground('#8c1b67')
    .setFontColor('#ffffff')
    .setFontWeight('bold');
  sheet.setColumnWidth(COL.SUB, 170);
  sheet.setColumnWidth(COL.EMAIL, 220);
  sheet.setColumnWidth(COL.NAME, 180);
  sheet.setColumnWidth(COL.PICTURE, 100);
  sheet.setColumnWidth(COL.STATUS, 110);
  sheet.setColumnWidth(COL.ROLE, 100);
  sheet.setColumnWidths(COL.REQUESTED_AT, 4, 145);
  sheet.setColumnWidth(COL.TOKEN, 110);
  sheet.setColumnWidth(COL.NOTE, 280);
  sheet.getRange('A2:D').setNumberFormat('@');
  sheet.getRange('K2:K').setNumberFormat('@');
  sheet.getRange('E2:E').setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['PENDING', 'APPROVED', 'REJECTED'], true).build()
  );
  sheet.getRange('F2:F').setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['USER', 'STAFF', 'PHARMACIST', 'ADMIN'], true).build()
  );
  sheet.getRange('G2:J').setNumberFormat('dd/MM/yyyy HH:mm:ss');
  sheet.getRange('N2:N').setNumberFormat('dd/MM/yyyy HH:mm:ss');
}

function findUserRow_(sheet, user) {
  if (sheet.getLastRow() < 2) return 0;
  const values = sheet.getRange(2, 1, sheet.getLastRow() - 1, USER_HEADERS.length).getDisplayValues();
  const sub = String(user.sub || '').trim();
  const email = String(user.email || '').trim().toLowerCase();
  for (let i = 0; i < values.length; i++) {
    const rowSub = String(values[i][COL.SUB - 1] || '').trim();
    const rowEmail = String(values[i][COL.EMAIL - 1] || '').trim().toLowerCase();
    if ((sub && rowSub === sub) || (email && rowEmail === email)) return i + 2;
  }
  return 0;
}

function findRowByToken_(sheet, token) {
  if (!token || sheet.getLastRow() < 2) return 0;
  const values = sheet.getRange(2, COL.TOKEN, sheet.getLastRow() - 1, 1).getDisplayValues();
  for (let i = 0; i < values.length; i++) {
    if (safeEqual_(String(values[i][0] || ''), String(token))) return i + 2;
  }
  return 0;
}

function normalizeUser_(user) {
  return {
    sub: String(user.sub || '').trim(),
    email: String(user.email || '').trim().toLowerCase(),
    name: String(user.name || user.email || 'ผู้ใช้งาน').trim(),
    picture: String(user.picture || '').trim()
  };
}

function validateUser_(user) {
  if (!user.email || user.email.indexOf('@') < 1) throw new Error('ไม่พบอีเมล Google ที่ถูกต้อง');
  if (!user.sub) throw new Error('ไม่พบ Google account identifier');
}

function validateSetup_() {
  if (!PORTAL_SETUP.adminEmail || PORTAL_SETUP.adminEmail.indexOf('PUT_YOUR_') === 0 || PORTAL_SETUP.adminEmail.indexOf('@') < 1) {
    throw new Error('กรุณาแก้ PORTAL_SETUP.adminEmail เป็นอีเมลผู้ดูแลก่อนรัน setupPortalApproval()');
  }
  if (!PORTAL_SETUP.portalUrl || PORTAL_SETUP.portalUrl.indexOf('YOUR-PROJECT') >= 0) {
    throw new Error('กรุณาแก้ PORTAL_SETUP.portalUrl เป็น URL ของ Cloudflare Pages ก่อนรัน setupPortalApproval()');
  }
}

function verifyApiSecret_(receivedSecret) {
  const expected = PropertiesService.getScriptProperties().getProperty('APPROVAL_API_SECRET');
  if (!expected) throw new Error('ยังไม่ได้ตั้งค่า API Secret กรุณารัน setupPortalApproval()');
  if (!safeEqual_(String(receivedSecret || ''), expected)) throw new Error('Unauthorized approval API request');
}

function safeEqual_(a, b) {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return result === 0;
}

function parseJsonBody_(e) {
  if (!e || !e.postData || !e.postData.contents) throw new Error('Request body is empty');
  try {
    return JSON.parse(e.postData.contents);
  } catch (error) {
    throw new Error('Request body is not valid JSON');
  }
}

function jsonOutput_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

function getAdminEmails_() {
  const value = PropertiesService.getScriptProperties().getProperty('ADMIN_EMAILS') || PORTAL_SETUP.adminEmail;
  if (!value) throw new Error('ยังไม่ได้ตั้งค่าอีเมลผู้ดูแล');
  return value;
}

function getPortalUrl_() {
  return PropertiesService.getScriptProperties().getProperty('PORTAL_URL') || PORTAL_SETUP.portalUrl || '';
}

function generateSecret_() {
  return Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
}

function generateRequestToken_() {
  return Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
}

function formatDateTime_(date) {
  return Utilities.formatDate(date, Session.getScriptTimeZone() || 'Asia/Bangkok', 'dd/MM/yyyy HH:mm:ss');
}

function safeCellText_(value) {
  const text = String(value == null ? '' : value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function escapeHtml_(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** อนุมัติด้วยตนเองจาก Apps Script Editor */
function approveUserByEmail(email, role) {
  return setUserStatusByEmail_(email, 'APPROVED', role || 'USER');
}

/** ยกเลิกสิทธิ์/ปฏิเสธด้วยตนเองจาก Apps Script Editor */
function rejectUserByEmail(email) {
  return setUserStatusByEmail_(email, 'REJECTED', 'USER');
}

function setUserStatusByEmail_(email, status, role) {
  const sheet = getUserSheet_();
  const row = findUserRow_(sheet, { email: String(email || '').toLowerCase() });
  if (!row) throw new Error('ไม่พบอีเมลในตาราง: ' + email);
  sheet.getRange(row, COL.STATUS).setValue(status);
  sheet.getRange(row, COL.ROLE).setValue(role);
  sheet.getRange(row, COL.DECISION_AT).setValue(new Date());
  sheet.getRange(row, COL.DECISION_BY).setValue(getAdminEmails_());
  sheet.getRange(row, COL.TOKEN).clearContent();
  sheet.getRange(row, COL.UPDATED_AT).setValue(new Date());
  return { email: email, status: status, role: role };
}

function showPortalSetupInfo() {
  const props = PropertiesService.getScriptProperties();
  const spreadsheetId = props.getProperty('SPREADSHEET_ID');
  console.log({
    spreadsheetUrl: spreadsheetId ? 'https://docs.google.com/spreadsheets/d/' + spreadsheetId + '/edit' : '',
    approvalApiSecret: props.getProperty('APPROVAL_API_SECRET') || '',
    adminEmails: props.getProperty('ADMIN_EMAILS') || '',
    portalUrl: props.getProperty('PORTAL_URL') || '',
    webAppUrl: ScriptApp.getService().getUrl() || ''
  });
}
