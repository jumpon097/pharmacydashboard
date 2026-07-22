# UBCH Pharmacy Digital Portal V4.2


## V4.2 — Video KM Gallery Carousel

- เปลี่ยนส่วน Video KM จากวิดีโอเดียวเป็นแกลเลอรี Carousel 4 รายการ
- เลือกวิดีโอด้วยปุ่มก่อนหน้า–ถัดไป ภาพตัวอย่าง หรือปุ่มลูกศรซ้าย–ขวา
- รองรับเวลาเริ่มต้นเฉพาะของแต่ละวิดีโอตามลิงก์ YouTube
- ใช้ YouTube Privacy-Enhanced Embed (`youtube-nocookie.com`) และโหลดวิดีโอเพียงรายการเดียวในแต่ละครั้ง

## V4.1 — ปรับลำดับหน้าแรก

ลำดับเนื้อหาหลักเปลี่ยนเป็น:

1. Pharmacy Dashboard และรายงาน
2. Pharmacy AI Analyst
3. เครื่องมือและ Web App
4. Video KM

เมนูด้านบนและปุ่มหลักใน Hero ถูกปรับให้เปิด Dashboard ก่อนเช่นเดียวกัน


เวอร์ชันนี้รวม Web App, Pharmacy Dashboard, Pharmacy AI Analyst, Google Login และระบบ **ขอสิทธิ์ผ่านอีเมลผู้ดูแล**

## การทำงานของระบบสิทธิ์

1. ผู้ใช้กดเข้าสู่ระบบด้วยบัญชี Google
2. Cloudflare Pages Functions ตรวจ Google ID token
3. ระบบตรวจสิทธิ์จาก Google Sheet ผ่าน Google Apps Script
4. ถ้ายังไม่มีสิทธิ์ ผู้ใช้กด **ส่งคำขออนุมัติทางอีเมล**
5. ผู้ดูแลได้รับอีเมลพร้อมปุ่ม **อนุมัติ** และ **ปฏิเสธ**
6. ผู้ดูแลเปิดหน้าตรวจสอบและกดยืนยันอีกครั้ง
7. สถานะถูกบันทึกในชีท `Portal_Users`
8. ผู้ใช้ได้รับอีเมลผลการพิจารณาและกลับมา Login ใหม่

ระบบใช้หน้ากดยืนยันอีกชั้นหลังเปิดลิงก์จากอีเมล เพื่อป้องกันระบบสแกนลิงก์ของอีเมลดำเนินการอนุมัติโดยไม่ได้ตั้งใจ

---

# โครงสร้างระบบ

```text
Google Sign-In
      ↓
Cloudflare Pages Functions
      ↓
Google Apps Script Approval API
      ↓
Google Sheet: Portal_Users
      ↓
Email แจ้งผู้ดูแล
```

GitHub ใช้เก็บ Source Code ส่วน Cloudflare Pages ใช้เผยแพร่หน้าเว็บและรัน Functions

---

# ขั้นตอนติดตั้ง

## 1. สร้าง Cloudflare Pages Project

อัปโหลดไฟล์ทั้งหมดในโฟลเดอร์นี้ขึ้น GitHub โดยให้ `index.html` อยู่ระดับบนสุด แล้วเชื่อม Repository กับ Cloudflare Pages

ค่าพื้นฐาน:

- Framework preset: `None`
- Build command: เว้นว่าง
- Build output directory: `/` หรือเว้นว่างตามหน้าตั้งค่า

เมื่อ Deploy ครั้งแรกแล้ว ให้จด URL เช่น:

```text
https://ubch-pharmacy.pages.dev
```

## 2. สร้าง Google OAuth Web Client ID

Google Cloud Console → APIs & Services → Credentials → Create Credentials → OAuth client ID

เลือก:

```text
Application type: Web application
```

เพิ่ม Authorized JavaScript origins เช่น:

```text
https://ubch-pharmacy.pages.dev
https://pharmacy.example.go.th
```

ใส่เฉพาะ Origin ไม่ใส่ `/` หรือ path ต่อท้าย แล้วคัดลอก Web Client ID

## 3. ติดตั้งระบบอนุมัติใน Google Apps Script

เปิดไฟล์:

```text
gas/README-ระบบอนุมัติ.md
```

สรุปขั้นตอน:

1. สร้าง Google Sheet ใหม่
2. เปิด **ส่วนขยาย → Apps Script**
3. วาง `gas/Code.gs`
4. ใส่ `gas/appsscript.json`
5. แก้ `PORTAL_SETUP.adminEmail` เป็นอีเมลของผู้ดูแล
6. แก้ `PORTAL_SETUP.portalUrl` เป็น URL Cloudflare Pages
7. รัน `setupPortalApproval()`
8. คัดลอก `APPROVAL_API_SECRET` จาก Execution log
9. Deploy เป็น Web app แบบ **Execute as Me / Anyone**
10. คัดลอก URL ที่ลงท้าย `/exec`

## 4. ตั้ง Cloudflare Variables and Secrets

Cloudflare Dashboard → Workers & Pages → โปรเจกต์ → Settings → Variables and Secrets

เพิ่มค่าต่อไปนี้ทั้ง Production และ Preview ตามที่ใช้งาน:

| ชื่อตัวแปร | ค่า |
|---|---|
| `GOOGLE_CLIENT_ID` | Google OAuth Web Client ID |
| `SESSION_SECRET` | ข้อความสุ่มยาวอย่างน้อย 32 ตัวอักษร |
| `APPROVAL_API_URL` | URL Apps Script Web App ที่ลงท้าย `/exec` |
| `APPROVAL_API_SECRET` | Secret ที่ได้จาก `setupPortalApproval()` |
| `PORTAL_URL` | URL หน้า Cloudflare Pages |
| `ALLOWED_EMAILS` | อีเมลที่ให้เข้าทันทีโดยไม่ต้องขออนุมัติ เช่นอีเมลผู้ดูแล |
| `ALLOWED_DOMAINS` | โดเมนที่ให้เข้าทันทีทั้งหมด; ปกติควรเว้นว่าง |

ตัวอย่าง:

```text
GOOGLE_CLIENT_ID=1234567890-xxxx.apps.googleusercontent.com
SESSION_SECRET=ใส่ข้อความสุ่มยาวมากกว่า32ตัวอักษร
APPROVAL_API_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
APPROVAL_API_SECRET=ค่าที่คัดลอกจาก Apps Script
PORTAL_URL=https://ubch-pharmacy.pages.dev
ALLOWED_EMAILS=your-admin@gmail.com
ALLOWED_DOMAINS=
```

แนะนำให้นำอีเมลของคุณใส่ `ALLOWED_EMAILS` เพื่อป้องกันผู้ดูแลถูกล็อกออกจากระบบ ส่วนบุคลากรอื่นให้ใช้กระบวนการส่งคำขอ

หลังตั้งค่าแล้ว ให้ Redeploy Cloudflare Pages หนึ่งครั้ง

## 5. ทำให้ Pharmacy AI Analyst แสดงใน Portal

อ่านไฟล์:

```text
gas/README-บอท-iframe.md
```

Apps Script ของบอทต้องตั้ง:

```javascript
.setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
```

แล้ว Deploy เวอร์ชันใหม่ หาก iframe ยังถูกบล็อก ผู้ใช้ยังเปิดบอทด้วยปุ่ม **เปิดบอทโดยตรง** ได้

---

# การอนุมัติผู้ใช้

เมื่อผู้ใช้ส่งคำขอ คุณจะได้รับอีเมลที่ระบุ:

- ชื่อบัญชี Google
- อีเมล
- เวลาส่งคำขอ
- ปุ่มอนุมัติ
- ปุ่มปฏิเสธ

หลังคลิกปุ่ม ระบบจะแสดงหน้าตรวจสอบอีกครั้ง แล้วจึงกดยืนยันการตัดสินใจ

ข้อมูลทั้งหมดอยู่ใน Google Sheet `Portal_Users` โดยสถานะหลักคือ:

- `PENDING` รอพิจารณา
- `APPROVED` เข้าใช้งานได้
- `REJECTED` ไม่อนุญาตหรือยกเลิกสิทธิ์

คุณสามารถแก้สถานะจาก Google Sheet ได้โดยตรง หากเปลี่ยนผู้ใช้เป็น `REJECTED` ระบบจะไม่ยอมคืน Session ในการเปิด Portal ครั้งต่อไป

---

# หมายเหตุด้านความปลอดภัย

- Google Login ของ Portal ป้องกันเฉพาะหน้า Portal
- Looker Studio และ Apps Script ปลายทางแต่ละระบบต้องตั้ง Sharing/Deployment ให้เหมาะสมด้วย
- ไม่ควรตั้งรายงานที่มีข้อมูลผู้ป่วยหรือข้อมูลภายในเป็น Public
- `APPROVAL_API_SECRET` และ `SESSION_SECRET` ต้องเก็บใน Cloudflare Secrets ห้ามใส่ใน `config.js`
- `ALLOWED_DOMAINS` จะอนุญาตทุกบัญชีในโดเมนนั้นทันที จึงควรใช้เฉพาะเมื่อเป็น Google Workspace ที่องค์กรควบคุมจริง
- ระบบอนุมัติทางอีเมลใช้ quota การส่งอีเมลของบัญชี Google Apps Script เจ้าของระบบ

---

# ไฟล์สำคัญ

- `index.html` หน้า Portal และหน้า Login
- `styles.css` รูปแบบเว็บไซต์และหน้าขอสิทธิ์
- `app.js` รายการ Web App, Dashboard และบอท
- `auth.js` Google Login และปุ่มส่งคำขอ
- `config.js` ค่า Public ของหน้าเว็บ
- `functions/api/auth.js` ตรวจ Google token และสิทธิ์
- `functions/api/request-access.js` รับคำขอเข้าใช้งาน
- `functions/api/session.js` ตรวจ Session และสิทธิ์ซ้ำ
- `gas/Code.gs` ฐานข้อมูลสิทธิ์และส่งอีเมล
- `gas/README-ระบบอนุมัติ.md` คู่มือติดตั้ง Apps Script

พัฒนาโดย ภก.จุมพล อุทธา · โทร 2808
