const portalSystems = [
  {
    "title": "จัดเวรเภสัชกรด้วย AI",
    "description": "เครื่องมือช่วยจัดตารางเวรสำหรับเภสัชกร ลดเวลาจัดเวรและตรวจสอบตารางได้สะดวก",
    "category": "จัดเวร",
    "icon": "🧑‍⚕️",
    "url": "https://jumpon097.github.io/otpharmacist/"
  },
  {
    "title": "จัดเวรเจ้าหน้าที่เภสัชกรรมด้วย AI",
    "description": "จัดตารางเวรสำหรับเจ้าหน้าที่เภสัชกรรม พร้อมใช้งานผ่านเว็บเบราว์เซอร์",
    "category": "จัดเวร",
    "icon": "🗓️",
    "url": "https://jumpon097.github.io/otpharstaff/"
  },
  {
    "title": "จัดเวรบุคลากรเภสัชกรรม AI",
    "description": "เครื่องมือจัดเวรภาพรวมสำหรับบุคลากรภายในกลุ่มงานเภสัชกรรม",
    "category": "จัดเวร",
    "icon": "👥",
    "url": "https://jumpon097.github.io/OTPharmacy/"
  },
  {
    "title": "PharmaShift",
    "description": "ระบบจัดการเวรที่รองรับการปรับเปลี่ยนและบริหารตารางเวรได้ยืดหยุ่น",
    "category": "จัดเวร",
    "icon": "🔄",
    "url": "https://jumpon097.github.io/PharmaShiftDEMO/"
  },
  {
    "title": "รายงาน ยส. อัตโนมัติ",
    "description": "ช่วยจัดเตรียมข้อมูลและสร้างรายงานยาเสพติดให้เป็นระบบมากขึ้น",
    "category": "รายงาน",
    "icon": "📑",
    "url": "https://jumpon097.github.io/narcoticreport/"
  },
  {
    "title": "รายงาน บจ. อัตโนมัติ",
    "description": "เครื่องมือสนับสนุนการจัดทำรายงานวัตถุออกฤทธิ์และข้อมูลที่เกี่ยวข้อง",
    "category": "รายงาน",
    "icon": "🧾",
    "url": "https://jumpon097.github.io/controlreport/"
  },
  {
    "title": "ระบบสื่อสารด้วยใจ",
    "description": "ช่องทางสื่อสารระหว่างหอผู้ป่วยและหน่วยงานเภสัชกรรมอย่างเป็นระบบ",
    "category": "สื่อสารและ BCP",
    "icon": "💬",
    "url": "https://jumpon097.github.io/PharmaCom/"
  },
  {
    "title": "ระบบ BCP Pharmacy",
    "description": "เครื่องมือสนับสนุนความต่อเนื่องของบริการเภสัชกรรมเมื่อระบบหลักไม่พร้อมใช้งาน",
    "category": "สื่อสารและ BCP",
    "icon": "🛡️",
    "url": "https://jumpon097.github.io/bcppharmacy/"
  },
  {
    "title": "ระบบ BCP UBCH",
    "description": "ระบบสำรองเพื่อสนับสนุนการดำเนินงานของโรงพยาบาลในภาวะฉุกเฉิน",
    "category": "สื่อสารและ BCP",
    "icon": "🏥",
    "url": "https://a0f78ea6.ubchbcp.pages.dev/"
  },
  {
    "title": "Activity Base P4P",
    "description": "เครื่องมือจัดทำและสรุปข้อมูลผลการปฏิบัติงานตามกิจกรรมสำหรับ P4P",
    "category": "P4P",
    "icon": "📈",
    "url": "https://jumpon097.github.io/P4PreportGen/"
  },
  {
    "title": "Quality Base P4P",
    "description": "สนับสนุนการรวบรวมและจัดทำรายงานผลงานด้านคุณภาพสำหรับ P4P",
    "category": "P4P",
    "icon": "⭐",
    "url": "https://jumpon097.github.io/P4PQaulityGen/"
  },
  {
    "title": "Stock 1306 Cleaner",
    "description": "เครื่องมือช่วยตรวจสอบและทำความสะอาดข้อมูลรายงานคลังยา 1306",
    "category": "ข้อมูลคลัง",
    "icon": "🧹",
    "url": "https://jumpon097.github.io/Stock1306Cleaner/"
  }
];

const dashboardSections = [
  {
    "title": "คลังยา (Inventory)",
    "items": [
      {
        "name": "ยอดคงคลัง",
        "url": "https://lookerstudio.google.com/embed/reporting/c17b536f-c8af-493b-9ee7-f39c1872e1ce/page/pXgpC",
        "icon": "boxes"
      },
      {
        "name": "การยืมยา",
        "url": "https://lookerstudio.google.com/embed/reporting/e18ff411-8231-471e-84b3-58ae11024ec0/page/LOPpC",
        "icon": "arrow-left-right"
      },
      {
        "name": "เบิกยาคลังใหญ่",
        "url": "https://lookerstudio.google.com/embed/reporting/3c850f5d-6e3c-4020-8a86-56bcc8320761/page/oGBcD",
        "icon": "warehouse"
      },
      {
        "name": "การรับยาเข้า",
        "url": "https://lookerstudio.google.com/embed/reporting/0534b358-71ec-455f-b02e-52dd98c25534/page/PkdED",
        "icon": "archive-restore"
      },
      {
        "name": "ราคาขายยา",
        "url": "https://lookerstudio.google.com/embed/reporting/e43f1c82-a6ed-4599-99b5-e2910dc608af/page/c155C",
        "icon": "badge-dollar-sign"
      },
      {
        "name": "รายการยาใหม่",
        "url": "https://lookerstudio.google.com/embed/reporting/9210465b-7954-4170-b244-15f09ca008d0/page/Ju0EE",
        "icon": "sparkles"
      },
      {
        "name": "รายงานใบเบิกยาด่วน",
        "url": "https://lookerstudio.google.com/embed/reporting/f9d04fa1-b12d-4abc-86df-4fcc56005a53/page/bBPpC",
        "icon": "siren"
      },
      {
        "name": "อุณหภูมิห้องคลัง",
        "url": "https://lookerstudio.google.com/embed/reporting/29fa0148-8fb4-4b74-b7f6-7ab0c86bcc9b/page/yskEF",
        "icon": "thermometer"
      },
      {
        "name": "อุณหภูมิตู้เย็น",
        "url": "https://lookerstudio.google.com/embed/reporting/a27fab24-f44a-40ed-8322-b432d2ae8719/page/yskEF",
        "icon": "snowflake"
      },
      {
        "name": "รายงานยาขาดคลัง",
        "url": "https://lookerstudio.google.com/embed/reporting/c7a5d7f1-de03-4fbd-96ec-5fda453ab4df/page/UfeGF",
        "icon": "file-warning"
      },
      {
        "name": "คงคลัง Mobile",
        "url": "https://lookerstudio.google.com/embed/reporting/ccb90499-f111-4557-90cf-f46e9325953c/page/A9OIF",
        "icon": "smartphone"
      }
    ],
    "emoji": "📦",
    "slug": "inventory",
    "desc": "ติดตามคงคลัง รับเข้า เบิกจ่าย ราคา อุณหภูมิ และสถานะยาขาดคลัง"
  },
  {
    "title": "การแพ้ยา (Allergy)",
    "items": [
      {
        "name": "การแจ้งแพ้ยา",
        "url": "https://lookerstudio.google.com/embed/reporting/535d7329-be07-49c5-810d-9835b0cc4066/page/KcPpC",
        "icon": "megaphone"
      },
      {
        "name": "บันทึกแพ้ยาใน รพ.",
        "url": "https://lookerstudio.google.com/embed/reporting/75da2431-bfd0-490a-a27d-4e9a529b0915/page/TnOUD",
        "icon": "clipboard-list"
      },
      {
        "name": "Naranjo's algorithm",
        "url": "https://lookerstudio.google.com/embed/reporting/23d25568-1446-40ae-96bd-725b591b3e55/page/bRSKD",
        "icon": "calculator"
      },
      {
        "name": "ค้นหาประวัติแพ้ยา",
        "url": "https://script.google.com/macros/s/AKfycbxUrkL6Vnx-vyA33zQAyXvOsxTRl9TKZjoSe6_gTJiFpawvdgxAbLiOXzWDwoTlfPTmUA/exec",
        "icon": "search"
      }
    ],
    "emoji": "⚠️",
    "slug": "allergy",
    "desc": "รายงานและค้นประวัติการแพ้ยา รวมถึงการประเมิน Naranjo"
  },
  {
    "title": "เคมีบำบัด (Chemo)",
    "items": [
      {
        "name": "เตรียมยาเคมี",
        "url": "https://lookerstudio.google.com/embed/reporting/0b6752c5-97b8-4837-8588-622235774bfa/page/jEeTD",
        "icon": "flask-conical"
      },
      {
        "name": "รายงานการจ่ายยาเคมี (คีย์ยา)",
        "url": "https://lookerstudio.google.com/embed/reporting/3fd06b49-93f6-4b4c-9a01-db35fdd622f9/page/e6dcD",
        "icon": "keyboard"
      },
      {
        "name": "คำสั่งใช้ยาเคมี",
        "url": "https://lookerstudio.google.com/embed/reporting/29b43702-9351-4f40-b18a-33ff192f1c55/page/IL6WD",
        "icon": "scroll-text"
      },
      {
        "name": "ปรับยอดเคมีบำบัด",
        "url": "https://lookerstudio.google.com/embed/reporting/4f8b2543-e006-4af0-8a63-cd470a37a487/page/aaUTD",
        "icon": "bar-chart-2"
      },
      {
        "name": "Cumulative Dose",
        "url": "https://lookerstudio.google.com/embed/reporting/0b6752c5-97b8-4837-8588-622235774bfa/page/p_gug25198ed",
        "icon": "layers"
      },
      {
        "name": "ค้นประวัติรับยาเคมี",
        "url": "https://script.google.com/macros/s/AKfycbz6oNx4ulDFq280PJ1eM7rvnBcxIZ-7R5r9ACbzq9DvRMEy8ujvTDn4-ZxrPSVOS4-u3A/exec",
        "icon": "history"
      },
      {
        "name": "รายงานหุ่นยนต์AYA",
        "url": "https://lookerstudio.google.com/embed/reporting/1002f386-6835-4907-9d62-8b9dc2e6ed43/page/e1NFE",
        "icon": "bot"
      },
      {
        "name": "Chemo Order Mobile",
        "url": "https://lookerstudio.google.com/s/p6PXAJmUxH4",
        "icon": "tablet"
      },
      {
        "name": "ค้นคำสั่งยาเคมี",
        "url": "https://script.google.com/macros/s/AKfycbypeC--s7v1ApInkRbe6jJORINjZg7ts3Hrnm3FPYax2h03jbOBpN2lY9hnPdtfIZVHjQ/exec",
        "icon": "file-search"
      }
    ],
    "emoji": "🧪",
    "slug": "chemo",
    "desc": "ติดตามการเตรียมยา คำสั่งใช้ยา ประวัติผู้ป่วย และหุ่นยนต์ AYA"
  },
  {
    "title": "การบริการเภสัชกรรม (Service)",
    "items": [
      {
        "name": "เวลารอคอยห้องยา",
        "url": "https://sites.google.com/site/ubccmedstock/%E0%B9%80%E0%B8%A7%E0%B8%A5%E0%B8%B2%E0%B8%A3%E0%B8%AD%E0%B8%84%E0%B8%AD%E0%B8%A2%E0%B9%84%E0%B8%A1%E0%B8%A3%E0%B8%A7%E0%B8%A1%E0%B9%80%E0%B8%84%E0%B8%A1",
        "icon": "hourglass"
      },
      {
        "name": "รายงานการคืนยา",
        "url": "https://lookerstudio.google.com/embed/reporting/28c665d9-b055-4015-8d68-c5f18f935f01/page/UyTUD",
        "icon": "undo-2"
      },
      {
        "name": "ยาเสพติด",
        "url": "https://lookerstudio.google.com/embed/reporting/7bb7afff-cd8b-439a-8df2-e60f3784d4a5/page/4kAID",
        "icon": "lock"
      },
      {
        "name": "ส่งยาทางไปรษณีย์",
        "url": "https://lookerstudio.google.com/embed/reporting/d554fbe2-4f9a-408c-adb5-08ff71baed89/page/ystNF",
        "icon": "truck"
      },
      {
        "name": "คำสั่งใช้ยา (IPD)",
        "url": "https://lookerstudio.google.com/embed/reporting/358e0e56-76e9-4236-92c6-50adfb2c05bd/page/p_72mg26xv3c",
        "icon": "bed-double"
      },
      {
        "name": "เวลารอคอยเคมี",
        "url": "https://lookerstudio.google.com/embed/reporting/95993153-2643-44fc-b941-2aafcdb13007/page/sIqnD",
        "icon": "timer"
      },
      {
        "name": "อายุยา คลังย่อย",
        "url": "https://lookerstudio.google.com/embed/reporting/78ad5850-41fc-4039-a481-a71289137242/page/p_9kvbelw73c",
        "icon": "calendar-clock"
      },
      {
        "name": "รายงานยาเดิมผู้ป่วย MRC",
        "url": "https://lookerstudio.google.com/embed/reporting/8d726c92-018e-4cf6-ac93-7a48b49f9e18/page/uIWEF",
        "icon": "file-bar-chart"
      },
      {
        "name": "ค้นประวัติยาเดิม MRC",
        "url": "https://script.google.com/macros/s/AKfycbyHWVUNA2m5z4EfeF4bsbeuEDtzv2IsXv87y7D8-7AIu7JySIFwMLTL9l2hZx6vP2thsQ/exec",
        "icon": "folder-search"
      },
      {
        "name": "ความพึงพอใจห้องยา",
        "url": "https://datastudio.google.com/embed/reporting/cc4e5e1f-d191-4cb1-bf4b-270d9d6e44d5/page/HrcIB",
        "icon": "folder-search"
      }
    ],
    "emoji": "💊",
    "slug": "service",
    "desc": "เวลารอคอย การคืนยา ยาเสพติด ส่งยาทางไปรษณีย์ และ MRC"
  },
  {
    "title": "ภาพรวม รพ. (Hospital)",
    "items": [
      {
        "name": "รายงานยอดผู้ป่วยใหม่",
        "url": "https://lookerstudio.google.com/embed/reporting/f731f57b-2c46-40bc-b555-a0050570302c/page/SkYRF",
        "icon": "user-plus"
      },
      {
        "name": "รายงานยอดผู้ป่วยนอก (OPD)",
        "url": "https://lookerstudio.google.com/embed/reporting/972f28ed-df15-489b-97d6-3c1dee2a1ea7/page/3pmUF",
        "icon": "users"
      },
      {
        "name": "รายงานยอดผู้ป่วยใน (IPD)",
        "url": "https://lookerstudio.google.com/embed/reporting/f0d7dced-cde9-40d7-b330-9a82a2b3b49a/page/zM8bF",
        "icon": "hospital"
      }
    ],
    "emoji": "🏥",
    "slug": "hospital",
    "desc": "ภาพรวมผู้ป่วยใหม่ ผู้ป่วยนอก และผู้ป่วยในของโรงพยาบาล"
  }
];

const $ = selector => document.querySelector(selector);
const portalGrid = $('#portalGrid');
const portalFilters = $('#portalFilters');
const portalSearch = $('#portalSearch');
const portalEmpty = $('#portalEmpty');
const dashboardSearch = $('#dashboardSearch');
const dashboardGroups = $('#dashboardGroups');
const dashboardJumps = $('#dashboardJumps');
const dashboardEmpty = $('#dashboardEmpty');
const themeToggle = $('#themeToggle');
const backToTop = $('#backToTop');
let activePortalCategory = 'ทั้งหมด';

const portalCategories = ['ทั้งหมด', ...new Set(portalSystems.map(x => x.category))];
const dashboardTotal = dashboardSections.reduce((sum, section) => sum + section.items.length, 0);
$('#portalCount').textContent = portalSystems.length;
$('#dashboardCount').textContent = dashboardTotal;
$('#totalCount').textContent = portalSystems.length + dashboardTotal + 1;

function safeText(value='') { return String(value).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
function normalize(value='') { return String(value).toLocaleLowerCase('th-TH').normalize('NFKC'); }

function renderPortalFilters(){
  portalFilters.innerHTML = portalCategories.map(category => `<button class="filter-button ${category===activePortalCategory?'active':''}" type="button" data-category="${safeText(category)}">${safeText(category)}</button>`).join('');
  portalFilters.querySelectorAll('button').forEach(btn => btn.addEventListener('click',()=>{activePortalCategory=btn.dataset.category;renderPortalFilters();renderPortal();}));
}
function renderPortal(){
  const q=normalize(portalSearch.value.trim());
  const visible=portalSystems.filter(x=>(activePortalCategory==='ทั้งหมด'||x.category===activePortalCategory)&&normalize(`${x.title} ${x.description} ${x.category}`).includes(q));
  portalGrid.innerHTML=visible.map(x=>`<article class="system-card"><div class="card-head"><div class="card-icon" aria-hidden="true">${x.icon}</div><span class="card-status">พร้อมใช้งาน</span></div><h3>${safeText(x.title)}</h3><p>${safeText(x.description)}</p><div class="card-footer"><span class="card-category">${safeText(x.category)}</span><a class="open-link" href="${x.url}" target="_blank" rel="noopener" aria-label="เปิด ${safeText(x.title)}">↗</a></div></article>`).join('');
  portalEmpty.hidden=visible.length!==0;
}

function reportEmoji(icon){
  const map={boxes:'📦','arrow-left-right':'↔️',warehouse:'🏬','archive-restore':'📥','badge-dollar-sign':'💰',sparkles:'✨',siren:'🚨',thermometer:'🌡️',snowflake:'❄️','file-warning':'⚠️',smartphone:'📱',megaphone:'📣','clipboard-list':'📋',calculator:'🧮',search:'🔎','flask-conical':'🧪',keyboard:'⌨️','scroll-text':'📜','bar-chart-2':'📊',layers:'🗂️',history:'🕘',bot:'🤖',tablet:'📱','file-search':'🔍',hourglass:'⌛','undo-2':'↩️',lock:'🔐',truck:'🚚','bed-double':'🛏️',timer:'⏱️','calendar-clock':'📅','file-bar-chart':'📈','folder-search':'🗃️','user-plus':'👤',users:'👥',hospital:'🏥'};
  return map[icon]||'📊';
}
function renderDashboardJumps(){
  dashboardJumps.innerHTML=dashboardSections.map(s=>`<a class="jump-link" href="#dash-${s.slug}">${s.emoji} ${safeText(s.title)}</a>`).join('');
}
function renderDashboard(){
  const q=normalize(dashboardSearch.value.trim());
  let totalVisible=0;
  dashboardGroups.innerHTML=dashboardSections.map(section=>{
    const items=section.items.filter(item=>normalize(`${section.title} ${section.desc} ${item.name}`).includes(q));
    totalVisible += items.length;
    if(!items.length) return '';
    return `<section class="dashboard-group" id="dash-${section.slug}"><div class="dashboard-group-head"><div class="group-icon">${section.emoji}</div><div class="group-title"><h3>${safeText(section.title)}</h3><p>${safeText(section.desc)}</p></div><span class="group-count">${items.length} รายการ</span></div><div class="report-grid">${items.map(item=>`<a class="report-link" href="${item.url}" target="_blank" rel="noopener"><span class="report-name"><i>${reportEmoji(item.icon)}</i><span>${safeText(item.name)}</span></span><span class="arrow">↗</span></a>`).join('')}</div></section>`;
  }).join('');
  dashboardEmpty.hidden=totalVisible!==0;
}

portalSearch.addEventListener('input',renderPortal);
dashboardSearch.addEventListener('input',renderDashboard);
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&document.activeElement!==portalSearch&&document.activeElement!==dashboardSearch){e.preventDefault();portalSearch.focus();}
  if((e.key==='d'||e.key==='D')&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();dashboardSearch.focus();}
  if(e.key==='Escape'&&['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){document.activeElement.value='';document.activeElement.blur();renderPortal();renderDashboard();}
});

const savedTheme=localStorage.getItem('ubch-theme'); if(savedTheme) document.documentElement.dataset.theme=savedTheme; updateThemeIcon();
themeToggle.addEventListener('click',()=>{const dark=document.documentElement.dataset.theme==='dark';document.documentElement.dataset.theme=dark?'light':'dark';localStorage.setItem('ubch-theme',dark?'light':'dark');updateThemeIcon();});
function updateThemeIcon(){const dark=document.documentElement.dataset.theme==='dark';themeToggle.textContent=dark?'☀':'☾';themeToggle.setAttribute('aria-label',dark?'เปลี่ยนเป็นโหมดสว่าง':'เปลี่ยนเป็นโหมดมืด');}
window.addEventListener('scroll',()=>backToTop.classList.toggle('show',window.scrollY>500));backToTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));

async function initVisitorCounter(){
  const el=$('#visitorCount'); const namespace='pharmacy-dashboard-ubon-cancer-hospital-v2'; const key='visit'; const seen=sessionStorage.getItem('ubch-visited');
  const endpoint=seen?`https://api.counterapi.dev/v1/${namespace}/${key}`:`https://api.counterapi.dev/v1/${namespace}/${key}/up`;
  try{const r=await fetch(endpoint);if(!r.ok)throw new Error('counter');const data=await r.json();const count=Number(data.count);if(!Number.isFinite(count))throw new Error('counter');sessionStorage.setItem('ubch-visited','1');el.textContent=count.toLocaleString('th-TH');}
  catch{let count=Number(localStorage.getItem('ubch-local-visits')||0)+1;localStorage.setItem('ubch-local-visits',String(count));el.textContent=count.toLocaleString('th-TH')+'*';el.title='ตัวนับสำรองในอุปกรณ์นี้';}
}

renderPortalFilters();renderPortal();renderDashboardJumps();renderDashboard();initVisitorCounter();
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));


// ==========================================
// Video KM gallery carousel V4.2
// ==========================================
const videoKmItems = [
  {
    id: 'rNA_QfQHXqA',
    title: 'วิดีโอ KM ตอนที่ 1',
    note: 'เริ่มเล่นตั้งแต่ต้นวิดีโอ',
    start: 0,
    watchUrl: 'https://www.youtube.com/watch?v=rNA_QfQHXqA'
  },
  {
    id: 'hDa_hqMpC_8',
    title: 'วิดีโอ KM ตอนที่ 2',
    note: 'เริ่มเล่นที่เวลา 00:25',
    start: 25,
    watchUrl: 'https://www.youtube.com/watch?v=hDa_hqMpC_8&t=25s'
  },
  {
    id: '9i3Gwr-IZTE',
    title: 'วิดีโอ KM ตอนที่ 3',
    note: 'เริ่มเล่นที่เวลา 00:21',
    start: 21,
    watchUrl: 'https://www.youtube.com/watch?v=9i3Gwr-IZTE&t=21s'
  },
  {
    id: 'Fr7rOUJxU9g',
    title: 'วิดีโอ KM ตอนที่ 4',
    note: 'เริ่มเล่นที่เวลา 32:17',
    start: 1937,
    watchUrl: 'https://www.youtube.com/watch?v=Fr7rOUJxU9g&t=1937s'
  }
];

const videoCarousel = document.querySelector('#videoCarousel');
const videoPlayer = document.querySelector('#videoPlayer');
const videoTitle = document.querySelector('#videoTitle');
const videoNote = document.querySelector('#videoNote');
const videoPosition = document.querySelector('#videoPosition');
const videoYoutubeLink = document.querySelector('#videoYoutubeLink');
const videoThumbnails = document.querySelector('#videoThumbnails');
const videoPrev = document.querySelector('#videoPrev');
const videoNext = document.querySelector('#videoNext');
let activeVideoIndex = 0;

function buildVideoEmbedUrl(item) {
  const params = new URLSearchParams({ rel: '0', modestbranding: '1', playsinline: '1' });
  if (item.start > 0) params.set('start', String(item.start));
  return `https://www.youtube-nocookie.com/embed/${item.id}?${params.toString()}`;
}

function renderVideoThumbnails() {
  if (!videoThumbnails) return;
  videoThumbnails.innerHTML = videoKmItems.map((item, index) => `
    <button class="video-thumb" type="button" role="tab" aria-selected="${index === activeVideoIndex}" tabindex="${index === activeVideoIndex ? '0' : '-1'}" data-video-index="${index}" aria-label="เปิด ${safeText(item.title)}">
      <span class="video-thumb-number">${index + 1}</span>
      <img src="https://i.ytimg.com/vi/${item.id}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer">
      <span class="video-thumb-copy"><strong>${safeText(item.title)}</strong><span>${safeText(item.note)}</span></span>
    </button>
  `).join('');

  videoThumbnails.querySelectorAll('.video-thumb').forEach(button => {
    button.addEventListener('click', () => selectVideo(Number(button.dataset.videoIndex), true));
  });
}

function selectVideo(index, focusThumbnail = false) {
  if (!videoPlayer || !videoKmItems.length) return;
  activeVideoIndex = (index + videoKmItems.length) % videoKmItems.length;
  const item = videoKmItems[activeVideoIndex];
  videoPlayer.src = buildVideoEmbedUrl(item);
  videoPlayer.title = item.title;
  videoTitle.textContent = item.title;
  videoNote.textContent = item.note;
  videoPosition.textContent = `วิดีโอ ${activeVideoIndex + 1} จาก ${videoKmItems.length}`;
  videoYoutubeLink.href = item.watchUrl;
  renderVideoThumbnails();

  if (focusThumbnail) {
    const activeThumb = videoThumbnails?.querySelector(`[data-video-index="${activeVideoIndex}"]`);
    activeThumb?.focus({ preventScroll: true });
    activeThumb?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }
}

videoPrev?.addEventListener('click', () => selectVideo(activeVideoIndex - 1));
videoNext?.addEventListener('click', () => selectVideo(activeVideoIndex + 1));
videoCarousel?.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    selectVideo(activeVideoIndex - 1, true);
  }
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    selectVideo(activeVideoIndex + 1, true);
  }
});

renderVideoThumbnails();

// ==========================================
// Pharmacy AI Analyst integration
// ==========================================
const aiBotFrame = document.querySelector('#aiBotFrame');
const aiWorkspace = document.querySelector('#aiWorkspace');
const botLoading = document.querySelector('#botLoading');
const botStatus = document.querySelector('#botStatus');
const openBotExternal = document.querySelector('#openBotExternal');
const expandBot = document.querySelector('#expandBot');
const closeExpandedBot = document.querySelector('#closeExpandedBot');
const reloadBot = document.querySelector('#reloadBot');
const aiFloat = document.querySelector('#aiFloat');
let botLoaded = false;

function getBotUrl(){ return window.PORTAL_CONFIG?.botUrl || ''; }
function loadBot(force=false){
  const url=getBotUrl();
  if(!url)return;
  openBotExternal.href=url;
  if(botLoaded&&!force)return;
  botLoaded=true;
  botLoading.hidden=false;
  botStatus.textContent='กำลังเชื่อมต่อ…';
  aiBotFrame.src=force?`${url}${url.includes('?')?'&':'?'}portalReload=${Date.now()}`:url;
}
function closeBotLoading(){botLoading.hidden=true;botStatus.textContent='เชื่อมต่อแล้ว';}
aiBotFrame?.addEventListener('load',()=>setTimeout(closeBotLoading,500));
reloadBot?.addEventListener('click',()=>loadBot(true));
expandBot?.addEventListener('click',()=>{
  if(aiWorkspace.requestFullscreen){aiWorkspace.requestFullscreen().catch(()=>aiWorkspace.classList.add('is-expanded'));}
  else aiWorkspace.classList.add('is-expanded');
});
closeExpandedBot?.addEventListener('click',()=>{
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  aiWorkspace.classList.remove('is-expanded');
});
document.addEventListener('fullscreenchange',()=>aiWorkspace.classList.toggle('is-native-fullscreen',document.fullscreenElement===aiWorkspace));
aiFloat?.addEventListener('click',()=>{document.querySelector('#ai-analyst')?.scrollIntoView({behavior:'smooth'});loadBot();});
window.addEventListener('ubch:authenticated',()=>loadBot(),{once:true});
openBotExternal.href=getBotUrl();
