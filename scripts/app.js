// เส้นทาง เมนู การค้นหา และหน้ารายละเอียด
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const e = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const assets = portfolio.assets;
const records = [
  ...portfolio.projects,
  ...portfolio.work,
  ...portfolio.education,
  ...portfolio.certificates,
  ...portfolio.blog,
];
const main = $('#content'),
  panel = $('#panel');
// Keep navigation immediate. Only the incoming content moves, never the menu.
const allowEntry = matchMedia('screen and (prefers-reduced-motion: no-preference)');
let entering;
function revealContent(target) {
  entering?.cancel();
  if (!allowEntry.matches || !target?.animate) return;
  const full = target === main;
  const lift = full ? (page === 'home' ? 0 : 4) : 2;
  entering = target.animate(
    [
      { opacity: full ? 0.58 : 0.72, translate: '0 ' + lift + 'px' },
      { opacity: 1, translate: 'none' },
    ],
    { id: 'content-entry', duration: full ? 180 : 140, easing: 'cubic-bezier(.22,.7,.3,1)' },
  );
  entering.onfinish = entering.oncancel = (event) => {
    if (entering === event.target) entering = null;
  };
}
allowEntry.addEventListener('change', () => entering?.cancel());
// Animate only the content below a heading. A second click reverses from
// the current height, including when the first transition hasn't finished.
const folds = new WeakMap();
function unfold(body, show, commit, fromHeight) {
  const previous = folds.get(body);
  const start = fromHeight ?? (show && !previous ? 0 : body.getBoundingClientRect().height);
  const opacity = previous ? Number(getComputedStyle(body).opacity) : show ? 0 : 1;
  if (previous) {
    previous.onfinish = null;
    previous.cancel();
    folds.delete(body);
  }
  if (!allowEntry.matches || !body.animate) {
    commit(show);
    return;
  }
  if (show) commit(true);
  const end = show ? body.getBoundingClientRect().height : 0;
  const motion = body.animate(
    [
      { height: start + 'px', opacity },
      { height: end + 'px', opacity: show ? 1 : 0 },
    ],
    {
      id: 'panel-unfold',
      duration: show ? 390 : 290,
      easing: 'cubic-bezier(.25,.75,.25,1)',
      fill: 'both',
    },
  );
  folds.set(body, motion);
  motion.onfinish = () => {
    if (!show) commit(false);
    folds.delete(body);
    motion.cancel();
  };
}
function setFoldOpen(details, expand) {
  const body = $(':scope > .fold-body', details);
  details.toggleAttribute('data-closing', !expand);
  unfold(body, expand, (visible) => {
    details.open = visible;
    details.removeAttribute('data-closing');
  });
}
main.addEventListener('click', (event) => {
  const summary = event.target.closest('.audit-examples summary, .work-flow summary');
  if (event.defaultPrevented || !summary?.nextElementSibling?.classList.contains('fold-body'))
    return;
  event.preventDefault();
  const details = summary.parentElement,
    group = details.parentElement;
  const expand = !details.open || details.hasAttribute('data-closing');
  if (expand) {
    for (const other of group.querySelectorAll(':scope > details[open]:not([data-closing])')) {
      if (other !== details) setFoldOpen(other, false);
    }
  }
  setFoldOpen(details, expand);
});
const categories = {
  home: ['หน้าแรก', 'home'],
  projects: ['ผลงาน', 'folder'],
  work: ['ประสบการณ์', 'briefcase'],
  education: ['การศึกษา', 'graduation-cap'],
  certificates: ['ใบรับรอง', 'medal'],
  blog: ['บทความ', 'open-book'],
  about: ['ประวัติ', 'person'],
  saved: ['ที่บันทึก', 'page-bookmark'],
};
const titles = {
  projects: 'ผลงานและโครงการ',
  work: 'ประสบการณ์ทำงาน',
  education: 'การศึกษา',
  certificates: 'หลักสูตรและใบรับรอง',
  blog: 'บทความ',
  about: 'ประวัติ',
  saved: 'รายการที่บันทึก',
};
const key = 'makorn-wave.v1.';
function read(keyName, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key + keyName)) ?? fallback;
  } catch {
    return fallback;
  }
}
function write(keyName, value) {
  try {
    localStorage.setItem(key + keyName, JSON.stringify(value));
    return true;
  } catch {
    notify('บันทึกไม่ได้ กรุณาตรวจพื้นที่ว่างและสิทธิ์การจัดเก็บข้อมูลในเบราว์เซอร์');
    return false;
  }
}

// ข้อมูลสำหรับหน้าเว็บและการตั้งค่าของผู้ชม
const emailPattern = /^[\w.+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;
const profile = {
  ...portfolio.profile,
  goals: {
    ...portfolio.goals,
    annual: [...portfolio.goals.annual].sort((a, b) => a.year - b.year),
  },
  email: emailPattern.test(portfolio.profile.email) ? portfolio.profile.email : '',
  phone: contactPhone(portfolio.profile.phone),
  lineId: contactLineId(portfolio.profile.lineId),
  lineUrl: publicChannel(portfolio.profile.lineUrl, 'line'),
  linkedInUrl: publicChannel(portfolio.profile.linkedInUrl, 'linkedin'),
};
let saved = read('saved', []);
if (!Array.isArray(saved)) saved = [];
let page = 'home',
  filter = '',
  timer;
courseView.mode = read('course-view', 'grid') === 'list' ? 'list' : 'grid';
let compactGuide = read('guideSmall', false) === true;

// ท่าทางตัวละครนำทาง
const guidePoses = {
  home: 'wave',
  projects: 'guide',
  certificates: 'certificate',
  blog: 'read',
  education: 'read',
  work: 'guide',
  saved: 'read',
  about: 'wave',
};
// Joint positions in the 432px original mascot artwork. Separate the limbs at
// the cuffs/elbows. Small overlaps at the collar and waist keep the joins covered.
const guideRig = {
  wave: {
    width: 210,
    neck: [128, 161],
    eyes: [
      [101, 102, -6],
      [154, 99, -4],
    ],
    head: 'M42 0H210V151L152 159Q129 176 101 159L76 146 55 120Z',
    jacket: 'M57 191L61 164 105 161 112 157H144L154 164H210V340H176L172 313H0V233H52L61 218Z',
    gesture: 'M0 104H52L55 132 70 140 56 174 58 188Q71 206 59 226L58 235H0Z',
    elbow: [50, 208],
    legs: 'M0 310L82 303H169L172 331H210V432H0Z',
  },
  guide: {
    width: 267,
    neck: [163, 159],
    eyes: [
      [145, 94, 14],
      [195, 106, 15],
    ],
    head: 'M84 0H267V157L183 163Q161 170 137 154L86 136Z',
    jacket: 'M100 177L122 159 142 158 153 153H175L190 164H267V312H0V222H103Z',
    gesture: 'M0 113H78L110 169Q126 192 105 221H0Z',
    elbow: [106, 191],
    legs: 'M0 299H267V432H0Z',
  },
  read: {
    width: 193,
    neck: [101, 162],
    eyes: [
      [84, 117, -2],
      [133, 113, -13],
    ],
    head: 'M0 0H193V143L126 160Q105 174 76 161L0 148Z',
    jacket: 'M0 164L70 161 78 157H119L132 162H193V325H0Z',
    legs: 'M0 307H193V432H0Z',
  },
  certificate: {
    width: 211,
    neck: [106, 163],
    eyes: [
      [80, 104, 0],
      [134, 104, -1],
    ],
    head: 'M0 0H211V147L132 162Q106 177 79 161L0 149Z',
    jacket: 'M0 163L79 162 87 157H125L133 163H211V325H0Z',
    legs: 'M0 307H211V432H0Z',
  },
};
let guideSerial = 0;
function guideArt(pose) {
  const rig = guideRig[pose],
    src = assets['guide-' + pose],
    id = 'makorn-' + ++guideSerial;
  const pivot = ([x, y]) => `transform-origin:${x}px ${y}px`;
  const parts = ['legs', 'jacket', 'head', ...(rig.gesture ? ['gesture'] : [])];
  const layer = (name) => `<g clip-path="url(#${id}-${name})"><use href="#${id}"/></g>`;
  const lids = rig.eyes
    .map(
      ([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">
    <path fill="#ffc58f" d="M-14 3Q-12-8 0-8T14 3Q13 7 0 7T-14 3"/>
    <path fill="none" stroke="#40241f" stroke-linecap="round" stroke-width="3" d="M-11 0Q0 7 11 0"/>
  </g>`,
    )
    .join('');
  return `<span class="guide-actor actor-${pose}" aria-hidden="true">
    <img class="sprite sprite-${pose}" src="${src}" width="${rig.width}" height="432" alt="">
    <svg class="guide-motion" viewBox="0 0 ${rig.width} 432" focusable="false">
      <defs>
        <image id="${id}" href="${src}" width="${rig.width}" height="432"/>
        ${parts.map((name) => `<clipPath id="${id}-${name}"><path d="${rig[name]}"/></clipPath>`).join('')}
      </defs>
      ${layer('legs')}
      <g class="guide-breath">
        <g class="guide-pose">
          ${layer('jacket')}
          ${rig.gesture ? `<g class="guide-arm" style="${pivot(rig.elbow)}">${layer('gesture')}</g>` : ''}
          <g class="guide-head" style="${pivot(rig.neck)}">
            ${layer('head')}<g class="guide-blink">${lids}</g>
          </g>
        </g>
      </g>
    </svg>
  </span>`;
}

// Keep the hit area still. The welcome bubble shares its button with the character.
function followGuidePointer(event) {
  const button = event.currentTarget;
  if (event.pointerType !== 'mouse' || !allowEntry.matches) return;
  const box = button.getBoundingClientRect();
  const actor = button.querySelector('.guide-actor');
  const welcome = button.classList.contains('welcome');
  const cx = welcome ? actor.offsetLeft + actor.offsetWidth / 2 : box.width / 2;
  const cy = welcome ? actor.offsetTop + actor.offsetHeight / 2 : box.height / 2;
  const height = Math.min(box.height, actor.offsetHeight);
  const clamp = (n) => Math.max(-1, Math.min(1, n));
  const pull = Math.min(10, height * 0.08);
  // Leave room for both the sideways movement and the tilt near the right edge.
  const rightLimit = Math.max(0, innerWidth - box.right - 2) / (2 * pull);
  const dx = (event.clientX - box.left - cx) / Math.min(cx, actor.offsetWidth / 2);
  const x = Math.min(clamp(dx), rightLimit);
  const y = clamp((event.clientY - box.top - cy) / (height / 2));
  button.style.setProperty(
    '--guide-pull',
    `translate(${x * pull}px, ${(y * 0.7 - 0.2) * pull}px) rotate(${x * 4}deg) scale(1.035)`,
  );
}

function releaseGuide(event) {
  event.currentTarget.style.removeProperty('--guide-pull');
}

function bindGuideMotion(button) {
  button.style.removeProperty('--guide-pull');
  button.onpointerenter = followGuidePointer;
  button.onpointermove = followGuidePointer;
  button.onpointerleave = releaseGuide;
  button.onpointercancel = releaseGuide;
  button.onpointerdown = releaseGuide;
}

// Let a short greeting finish even when the pointer moves away.
function greetVisitor(event) {
  const button = event.target.closest('[data-action="guide"]');
  if (
    !button ||
    !allowEntry.matches ||
    event.pointerType === 'touch' ||
    button.contains(event.relatedTarget)
  )
    return;
  const actor = button.querySelector('.guide-actor');
  if (actor && !actor.classList.contains('responding'))
    actor.classList.add('responding', 'greeted');
}
document.addEventListener('pointerover', greetVisitor);
document.addEventListener('focusin', greetVisitor);
document.addEventListener('animationcancel', endGreeting);
document.addEventListener('animationend', endGreeting);
function endGreeting(event) {
  if (event.animationName === 'makorn-nod')
    event.target.closest('.guide-actor')?.classList.remove('responding');
}

// ตัวช่วยสำหรับค้นหาข้อมูล เลือกรูป และสร้างปุ่ม
const published = (kind) => records.filter((item) => !item.draft && (!kind || item.kind === kind));
const find = (id) => records.find((r) => r.id === id);
const icon = (name, size = 22) =>
  `<svg aria-hidden="true" class="icon i-${name}" viewBox="0 0 24 24" width="${size}" height="${size}" stroke-linecap="round" stroke-linejoin="round">${paths[name] || ''}</svg>`;
const thumb = (r) =>
  r.cover && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(r.cover)
    ? r.cover
    : Object.hasOwn(assets, r.cover)
      ? assets[r.cover]
      : '';
const image = (r, cls = '') => (!thumb(r) ? '' : `<img class="${cls}" alt="" src="${thumb(r)}">`);
const publicPath = 'projects/public-sector';
const publicLabel = 'โครงการภาครัฐ';
const publicWorks = () => published('projects').filter((r) => r.agency);
const publicLink = () =>
  publicWorks().length
    ? `<a href="#${publicPath}" class="public-link">${publicLabel}</a>`
    : '';
const projectLabel = (r) =>
  r.id === 'p3' ? 'งานทวนสอบ CFO' : r.agency ? 'ภาครัฐ | ' + e(r.tag) : e(r.tag);
// Preview photographs use stable poster IDs. Evidence stays in the detail gallery.
function projectArt(r) {
  const poster = /^(poster-|data:image\/jpeg;)/.test(r.poster) ? thumb({ cover: r.poster }) : '';
  return poster || assets['poster-cases'] || '';
}
const posterImage = (r, cls = '') =>
  `<img loading="lazy" decoding="async" class="${cls}" data-photo="${r.poster?.startsWith('poster-') ? e(r.poster.slice(7)) : 'custom'}" alt="" src="${projectArt(r)}">`;
const iconBtn = (act, name, label, extra = '') =>
  `<button type="button" class="icon-btn ${extra}" data-action="${act}" aria-label="${e(label)}" title="${e(label)}">${icon(name, 23)}</button>`;
function notify(message) {
  const bar = $('#toast');
  bar.textContent = message;
  bar.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => bar.classList.remove('show'), 3200);
}
function setTheme(mode) {
  document.documentElement.dataset.theme = mode;
  const dark = mode === 'dark';
  const theme = $('[data-action=theme]');
  theme.innerHTML = icon(dark ? 'sunny' : 'moon', 25);
  theme.title = dark ? 'ใช้โหมดสว่าง' : 'ใช้โหมดมืด';
  theme.setAttribute('aria-label', theme.title);
}
function chrome() {
  const nav = ['home', 'projects', 'work', 'education', 'certificates', 'blog', 'about'];
  const railLink = (k) => {
    const link = `<a href="#${k}" class="nav-${k}">${categories[k][0]}</a>`;
    return k === 'projects'
      ? `<div class="project-nav">${link}<button id="project-switch" aria-label="เลือกหมวดผลงาน" aria-expanded="false" aria-controls="project-menu">${icon('chevron', 16)}</button><div id="project-menu" hidden></div></div>`
      : link;
  };
  $('#bar').innerHTML = `<div class="head-content">
    <a class="brand" href="#home" aria-label="มกรธวัช นิธิวริศวรกุล หน้าแรก"><img src="${assets.logo}" alt=""><span lang="en">Makorntawat <b>N.</b></span></a>
    <nav id="rail" aria-label="เมนูหลัก">${nav.map(railLink).join('')}<a href="#contact" class="nav-contact">ติดต่อ</a></nav>
    <div class="actions">
      <button id="companion" data-action="guide" aria-haspopup="dialog" aria-label="มกร พาชมเว็บไซต์" hidden></button>
      ${iconBtn('search', 'search', 'ค้นหา (⌘ K)', 'search')}
      <a href="#saved" class="icon-btn nav-saved" aria-label="ที่บันทึก" title="ที่บันทึก">${icon('page-bookmark', 21)}</a>
      ${iconBtn('theme', 'moon', 'ใช้โหมดมืด')}

      ${iconBtn('menu', 'menu', 'เมนูทั้งหมด', 'mobile-menu')}
    </div></div>`;
  mountProjectMenu();
  setTheme(read('theme', 'light') === 'dark' ? 'dark' : 'light');
}
const sectionHead = (title, kind) =>
  `<div class="section-head"><h2>${title}</h2><div class="section-links">${kind === 'projects' ? sectorLink() + publicLink() : ''}<a href="#${kind}">ดูทั้งหมด ${icon('arrow-right', 19)}</a></div></div>`;
function home() {
  return waveHome() + homeArchive(waveHeading);
}
// แต่ละรายการระบุชื่อ ไอคอน รหัสตัวอย่างงานหรือหัวข้อในประวัติ และคำอธิบาย
const skillRows = [
  {
    title: 'AI ข้อมูล และสื่อ',
    items: [
      ['Codex', 'codex', 'frontend', 'ใช้ Codex ช่วยแก้โค้ดและทดสอบเว็บแฟ้มผลงาน'],
      ['Gemini', 'gemini', 'automation', 'ดูเครื่องมือ AI ที่ใช้ร่วมกับงานอัตโนมัติ'],
      ['Claude', 'claude', 'automation', 'ดูเครื่องมือ AI และระบบอัตโนมัติที่ใช้'],
      ['ChatGPT', 'chat', 'cert-ai-research', 'อบรมการประยุกต์ใช้ ChatGPT ในงานวิจัย'],
      ['PowerPoint', 'powerpoint', 'presentation', 'ทำสไลด์สำหรับการอบรมด้วย Microsoft PowerPoint (PPTX)'],
      ['NotebookLM', 'notebooklm', 'green-skills', 'แนะนำการใช้ NotebookLM เตรียมสไลด์จากไฟล์คำนวณในงาน Green Skills'],
      ['Excel', 'excel', 'p1', 'ส่งออกข้อมูลทะเบียนคาร์บอนเป็นรายงาน Excel'],
      ['Power BI', 'bi', 'tourism', 'สร้างแดชบอร์ดคาร์บอนด้วย Power BI'],
      ['Looker Studio', 'looker', 'cert-datarockie', 'ฝึกสร้างแดชบอร์ดด้วย Looker Studio'],
      ['Tableau', 'tableau', 'cert-datarockie', 'ฝึกนำเสนอข้อมูลด้วย Tableau Public'],
      ['SQL', 'sql', 'cert-datarockie', 'ดึงข้อมูลจากฐานข้อมูลด้วย SQL ในหลักสูตร DataRockie'],
      ['R', 'r', 'cert-datarockie', 'วิเคราะห์ข้อมูลด้วย R ในหลักสูตร DataRockie'],
      ['Blender', 'blender', 'p7', 'เรนเดอร์ฉากฝึกความปลอดภัยในที่อับอากาศด้วย Blender'],
    ],
  },
  {
    title: 'โค้ดและระบบอัตโนมัติ',
    items: [
      ['HTML', 'html5', 'frontend', 'ใช้ HTML วางโครงสร้างหน้าเว็บแฟ้มผลงาน'],
      ['GitHub', 'github', 'frontend', 'เก็บประวัติโค้ดบน GitHub และเผยแพร่เว็บผ่าน GitHub Pages'],
      ['CSS', 'css3', 'frontend', 'ใช้ CSS จัดหน้าเว็บให้เหมาะกับคอมพิวเตอร์และมือถือ'],
      ['JavaScript', 'javascript', 'frontend', 'ใช้ JavaScript ทำระบบค้นหาและกรองผลงาน'],
      ['Python', 'python', 'r7', 'เขียนโปรแกรมวิเคราะห์ข้อมูลด้วย Python'],
      ['React', 'react', 'sustainchem', 'พัฒนาหน้าสถิติด้วย React'],
      ['Next.js', 'next', 'sustainchem', 'พัฒนาเว็บไซต์ Sustainable Chemistry ด้วย Next.js'],
      ['Node.js', 'node', 'frontend', 'สร้างและตรวจไฟล์ของเว็บแฟ้มผลงานด้วย Node.js'],
      ['Recharts', 'charts', 'sustainchem', 'วางกราฟ Recharts คู่กับตารางสถิติรายปี'],
      ['n8n', 'n8n', 'automation', 'ใช้ n8n ช่วยรวบรวมข้อมูลและจัดการเอกสาร'],
      ['Make', 'make', 'automation', 'เชื่อมขั้นตอนงานอัตโนมัติด้วย Make'],
      ['AppSheet', 'appsheet', 'automation', 'ใช้ AppSheet ช่วยจัดการข้อมูลและเอกสาร'],
      ['Discord', 'discord', 'p1', 'แจ้งเตือนเมื่อมีรายการรับรองใหม่ผ่าน Discord'],
    ],
  },
];

function linkedTopics() {
  const ids = new Set(published().map(r => r.id));
  return expertiseTopics.filter(topic => topic.key && topic.projects.some(id => ids.has(id)));
}

function skillRibbon() {
  const targets = new Map(published().map((r) => [r.id, '#' + r.kind + '/' + r.id]));
  for (const topic of linkedTopics()) targets.set(topic.key, '#about/expertise/' + topic.key);
  const rows = skillRows.map(({ title, items }) => ({
    title, items: items.filter(([, , id]) => targets.has(id)),
  })).filter(row => row.items.length);
  if (!rows.length) return '';
  const scroll = rows.every(row => row.items.length >= 7);

  function logo(key) {
    if (skillWordmarks[key]) return skillWordmarks[key];
    const src = assets['skill-' + key] || skillBrands[key];
    return src
      ? `<img class="skill-mark" src="${e(src)}" alt="">`
      : `<svg class="skill-mark" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke-linecap="round" stroke-linejoin="round">${skillMarks[key]}</svg>`;
  }

  function link([label, key, id, detail], repeat) {
    const mark = logo(key);
    return `<a class="mark-${key}" href="${e(targets.get(id))}" title="${e(detail)}" aria-label="${e(label)} — ${e(detail)}"${repeat ? ' tabindex="-1"' : ''}>
      ${mark}<span lang="en">${e(label)}</span>
    </a>`;
  }

  // สำเนาชุดที่สองใช้วนภาพเท่านั้น
  const tracks = rows.map(({ title, items }) => `
    <div class="skill-band" role="group" aria-label="${e(title)}">
      <h3>${e(title)}</h3>
      <div class="skill-lane">
        <div class="skill-track" style="--cycle:${4 * items.length}s">
          <div class="skill-set">${items.map(item => link(item, false)).join('')}</div>
          ${scroll ? `<div class="skill-set" aria-hidden="true">${items.map(item => link(item, true)).join('')}</div>` : ''}
        </div>
      </div>
    </div>`).join('');
  return `<section class="skill-ribbon${scroll ? ' can-scroll' : ''}" aria-label="โปรแกรมและเครื่องมือที่ใช้">
    ${scroll ? `<button class="skill-toggle" type="button" data-action="skill-motion" aria-controls="skill-links"
      aria-expanded="false">ดูเครื่องมือทั้งหมด</button>` : ''}
    <div class="skill-window" id="skill-links">${tracks}</div>
  </section>`;
}

// เลื่อนจากตำแหน่งเดิมในรอบวิ่ง เพื่อให้ปล่อยมือแล้วแถบเดินต่อโดยไม่กระโดด
function mountSkillRibbon() {
  const ribbon = document.querySelector('.skill-ribbon.can-scroll');
  if (!ribbon) return;
  let skipClick = false;

  ribbon.addEventListener('dragstart', event => {
    if (ribbon.classList.contains('is-held')) event.preventDefault();
  });
  ribbon.addEventListener('click', event => {
    if (!skipClick || event.detail === 0) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);

  ribbon.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || ribbon.classList.contains('is-held')) return;
    skipClick = false;
    const track = event.target.closest('.skill-track');
    const motion = track?.getAnimations().find(a => a.animationName === 'skills-scroll');
    if (!motion) return; // รายการนิ่งเมื่อเปิดดูทั้งหมดหรือตั้งค่าลดการเคลื่อนไหว

    const { pointerId, clientX, timeStamp } = event;
    const { duration, direction } = motion.effect.getTiming();
    const start = motion.currentTime;
    const loopWidth = track.getBoundingClientRect().width / 2;
    const sign = direction === 'reverse' ? 1 : -1;
    const target = event.target.closest('a') || track;
    target.setPointerCapture(pointerId);
    ribbon.classList.add('is-held');

    function move(e) {
      if (e.pointerId !== pointerId) return;
      const dx = e.clientX - clientX;
      if (!skipClick && Math.abs(dx) < 6) return;
      skipClick = true;
      const time = start + sign * dx * duration / loopWidth;
      motion.currentTime = ((time % duration) + duration) % duration;
    }
    function release(e) {
      if (e.pointerId !== pointerId) return;
      // การกดค้างเพื่ออ่านและการลากต้องไม่เปิดลิงก์เมื่อปล่อย
      if (e.timeStamp - timeStamp > 450) skipClick = true;
      ribbon.classList.remove('is-held');
      target.removeEventListener('pointermove', move);
      target.removeEventListener('lostpointercapture', release);
    }
    target.addEventListener('pointermove', move);
    target.addEventListener('lostpointercapture', release);
  });
}


function homeArchive(heading = (title) => title) {
  const publishedPosts = published('blog');
  const posts = publishedPosts.slice(0, 3);
  const certs = published('certificates').filter((c) => thumb(c));
  return `<section class="selected home-credentials">${sectionHead(heading('ใบรับรองและการอบรม', certs.length), 'certificates')}
    ${
      certs.length
        ? `<div class="certificates">${certs
            .slice(0, 3)
            .map((c) => certificateCard(c, true))
            .join('')}</div>`
        : empty('หลักสูตรและประวัติอบรม', 'certificates')
    }</section>
  <section class="selected home-blog">${sectionHead(heading('บทความ', publishedPosts.length), 'blog')}
    ${posts.length ? `<div class="post-list">${posts.map(postRow).join('')}</div>` : empty('ยังไม่มีบทความ', 'blog')}</section>
  ${skillRibbon()}
  <nav class="indexes" aria-label="ประวัติและผลงาน">${['work', 'education', 'about'].map((k) => `<a href="#${k}">${icon(categories[k][1], 23)}${titles[k]}</a>`).join('')}</nav>`;
}
function profileLocation() {
  return profile.location
    ? `<span class="profile-location">${icon('location-pin', 18)}<bdi>${e(profile.location)}</bdi></span>`
    : '';
}
// ใช้ระดับและสาขาเดียวกับหน้าการศึกษา เก็บชื่อหลักสูตรเต็มไว้ในข้อมูลเดิม
function cvEducation() {
  const courses = published('education').map(courseInfo);
  if (!courses.length) return '';
  const rows = courses.map(({ r, level, field, date }) =>
    `<li>
      ${level ? `<span class="cv-degree">${e(level)}</span>` : ''}
      <b class="cv-field">${e(field)}</b>
      <small class="cv-campus">${e(r.tag)}</small>
      <span class="cv-period">${e(date)}</span>
    </li>`,
  );
  return `<section><h3>การศึกษา</h3><ul class="cv-education" role="list">${rows.join('')}</ul></section>`;
}

function cv() {
  const section = (label, items) =>
    `<section><h3>${label}</h3>${items.map((r) => `<p><span><b>${e(r.title)}</b><small>${e(r.tag)}</small></span><span>${e(r.date)}</span></p>`).join('')}</section>`;
  modal(
    'ประวัติย่อ',
    `<div class="cv">
    <div class="cv-lead"><img src="${profile.photo || assets.portrait}" alt=""><div>
    <h2>มกรธวัช นิธิวริศวรกุล</h2><div>Makorntawat Nithiwaritworakun</div>
    <p>หัวหน้าผู้ทวนสอบคาร์บอนฟุตพริ้นท์ขององค์กร<br><span>สาธารณสุข</span>&emsp;<span>ความปลอดภัย</span>&emsp;<span>เทคโนโลยีและธุรกิจ</span>&emsp;<span>คาร์บอน</span></p>
    ${profileLocation()}
    ${profile.email ? e(profile.email) : ''}</div></div>
    ${affiliationCV()}
    ${section('ประสบการณ์ทำงาน', published('work'))}
    ${cvEducation()}
    ${section(
      'ใบรับรองและการอบรมที่เกี่ยวข้อง',
      published('certificates')
        .filter((r) => r.badge)
        .slice(0, 3),
    )}
    <div class="buttons"><button class="secondary" data-action="print">พิมพ์หรือบันทึกเป็น PDF</button></div>
    </div>`,
    'cv-dialog',
  );
}

function saveBtn(r) {
  const on = saved.includes(r.id),
    label = on ? 'นำออกจากที่บันทึก' : 'บันทึกไว้อ่าน';
  return `<button class="save" data-save="${r.id}" aria-pressed="${on}" aria-label="${label}" title="${label}">${icon('page-bookmark', 20)}</button>`;
}
function projectCard(r) {
  return linkedProjectCard(r, '#projects/' + r.id);
}
function linkedProjectCard(r, href) {
  const talk = projectFamily(r).slug === 'speaking';
  const onsite = talk && r.poster === 'poster-' + r.id &&
    ['green-skills', 'nakhon-nayok', 'sa-kaeo', 'carbonform'].includes(r.id);
  const visual = r.poster === 'poster-ghg-lessons' ? 'ภาพจากบทเรียน' : onsite ? 'ภาพหน้างาน' : 'ภาพประกอบ';
  const scopes = href.startsWith('#projects/group/consulting/') ? consultingScopes(r) : [];
  const label = scopes.length
    ? (r.agency ? 'ภาครัฐ | ' : 'ที่ปรึกษา ') + scopes.join(' | ')
    : filter === publicLabel && r.agency
      ? e(r.agency)
      : talk
        ? e(r.agency || r.source || r.tag)
        : projectLabel(r);
  return `<article class="project"><a href="${e(href)}">
      <div class="plate poster">${posterImage(r, 'cover')}${talk ? `<span class="talk-photo">${visual}</span>` : ''}</div>
      <div class="description"><div class="kind">${label}</div>
      <h3><span>${projectTitle(r)}</span></h3>
      ${talk ? `<div class="talk-meta">${icon('microphone', 16)} ${e([r.role, r.date || r.length].filter(Boolean).join(' | '))}</div>` : ''}<p>${e(projectPreview(r))}</p></div></a>${saveBtn(r)}</article>`;
}
function certificateCard(r, eager = false) {
  const hasPhoto = !!thumb(r);
  return `<article class="certificate-card${parchmentUrl(r) ? ' digital-badge' : ''}">
    ${hasPhoto ? `<button class="certificate-photo" data-file="certificate" data-item="${r.id}" aria-label="ขยายใบรับรอง ${e(r.title)}"><img loading="${eager === true ? 'eager' : 'lazy'}" decoding="async" src="${thumb(r)}" alt="${e(r.title)}"></button>` : ''}
    <a class="certificate-caption" href="#certificates/${r.id}">
      <div class="meta"><span>${e(r.tag)}</span>${r.date ? `<span>${e(r.date)}</span>` : ''}</div>
      <h3>${e(r.title)}</h3>
      ${r.issuer ? `<p>${e(r.issuer)}</p>` : ''}
    </a></article>`;
}
// Photos, teaching materials and agenda pages have separate next/previous controls.
function agendaMedia(r) {
  const unchanged = { content: r, pages: [], photos: [] };
  if (r.kind !== 'projects' || !r.gallery) return unchanged;
  const files = r.id === 'nakhon-nayok' ? ['speak-ny-one', 'speak-ny-two']
    : r.id === 'sa-kaeo' ? ['speak-sk-one', 'speak-sk-two']
    : ['green-skills', 'carbonform'].includes(r.id) ? [] : null;
  if (!files) return unchanged;

  const pages = files.map(file => r.gallery.find(([key]) => key === file && assets[key])).filter(Boolean);
  // The Carbonform portrait was taken separately from the October workshop.
  const photos = r.gallery.filter(([key]) =>
    key.startsWith('event-') && key !== 'event-carbonform-speaker' && assets[key]);
  const gallery = r.gallery.filter(item => !photos.includes(item) && !pages.includes(item));
  const cover = photos.some(([key]) => key === r.cover) ? ''
    : files.includes(r.cover) ? gallery[0]?.[0] || '' : r.cover;
  return { content: { ...r, cover, gallery }, pages, photos };
}

function eventPhotos(r, photos) {
  if (!photos.length) return '';
  const source = coverSources.find(([key]) => key === 'poster-' + r.id);
  const context = r.id === 'green-skills' ? 'สำรวจพื้นที่ช่วงเช้าที่สวนต้องก้าว จ.สระบุรี'
    : r.id === 'carbonform' ? 'เวิร์กช็อป PEA วันที่ 17 ต.ค. 2568' : '';
  const fromOffice = photos.filter(([key]) => key.startsWith('event-sk-') ||
    key === 'event-ny-lecture' || key === 'event-ny-group').length;
  const credit = fromOffice === photos.length ? 'ภาพจาก' : fromOffice > 1 ? 'ภาพ 1–2 จาก' : 'ภาพแรกจาก';
  const thumbnails = photos.map(([key, caption], i) =>
    `<button type="button" class="${i === 0 ? 'talk-evidence' : ''}" data-item="${e(r.id)}" data-file="${e(key)}" aria-label="ขยายภาพ ${e(caption)}">
      <img src="${assets[key]}" alt="${e(caption)}">
    </button>`).join('');
  return `<figure class="event-album">
    <div class="event-photos${photos.length > 3 ? ' event-grid' : ''}">${thumbnails}</div>
    <figcaption class="event-credit">
      <span>${photos.length > 1 ? 'กดดูภาพเต็มทั้ง ' + photos.length + ' ภาพ' : 'กดดูภาพเต็ม'}</span>
      ${context ? '<span>' + context + '</span>' : ''}
      ${fromOffice && source?.[3] ? `<span>${credit} <a href="${e(source[3])}" target="_blank" rel="noopener noreferrer">${e(source[2])}</a></span>` : ''}
    </figcaption>
  </figure>`;
}
function agendaLabel(label) {
  return label.replace(/^กำหนดการวันที่\s*/, '').split(/\s+[|\u00b7]\s+/);
}
function trainingAgenda(r, pages) {
  if (!pages.length) return '';
  return `<section class="originals agenda" aria-labelledby="agenda-heading">
    <div class="section-head"><h2 id="agenda-heading">กำหนดการอบรม</h2><span>${pages.length} หน้า</span></div>
    <div class="agenda-pages">${pages
      .map(([key, label], i) => {
        const [date, topic] = agendaLabel(label);
        return `<button class="plate-link agenda-page" data-item="${e(r.id)}" data-file="${e(key)}" aria-label="เปิดกำหนดการ หน้า ${i + 1} วันที่ ${e(date)} ${e(topic || '')}">
        <img src="${assets[key]}" alt="">
        <span><small>หน้า ${i + 1}</small><strong>${e(date)}</strong>${e(topic || '')}</span>
      </button>`;
      })
      .join('')}</div>
  </section>`;
}
// Timestamps refer to the 63-second Blender cut, independent of the 12 training scenarios.
const vrChapters = [
  [0, 'พื้นที่จำลองในโรงงาน'],
  [10, 'แผงควบคุมและฝาบ่อ'],
  [25, 'พัดลมระบายอากาศ'],
  [37, 'เครื่องวัดก๊าซ'],
  [47, 'มุมมองภายในบ่อ'],
];
const hasVrFilm = (r) =>
  r.kind === 'projects' &&
  r.id === 'p7' &&
  r.cover === 'vr-scene' &&
  r.gallery?.some(([id]) => id === r.cover) &&
  !!assets['vr-film'];
function vrFilm(r) {
  return `<section class="vr-film" aria-label="วิดีโอฉากจำลอง">
    <div class="vr-screen">
      <button class="full-image vr-poster" aria-label="เล่นวิดีโอฉากจำลอง ความยาว 1 นาที 3 วินาที">
        ${image(r)}
        <span><b aria-hidden="true"></b>เล่นวิดีโอ</span>
      </button>
      <video hidden controls playsinline preload="none" aria-label="ฉากจำลองการทำงานในที่อับอากาศ"></video>
    </div>
    <div class="vr-chapters">
      <h2>เลือกฉาก <span>01:03</span></h2>
      <div class="vr-index">${vrChapters
        .map(([time, label]) => {
          const stamp = '00:' + String(time).padStart(2, '0');
          return `<button data-seconds="${time}" aria-label="เล่นจากวินาทีที่ ${time} ${label}">
          <img src="${assets['vr-shot-' + time]}" alt="">
          <span><small>${stamp}</small>${label}</span>
        </button>`;
        })
        .join('')}</div>
    </div>
  </section>`;
}
function mountVrFilm() {
  const film = $('.vr-film', main);
  if (!film) return;
  const player = $('video', film),
    poster = $('.vr-poster', film);
  const chapters = [...film.querySelectorAll('[data-seconds]')];
  const highlight = () => {
    const selected = chapters.findLast((btn) => Number(btn.dataset.seconds) <= player.currentTime);
    for (const btn of chapters) {
      if (btn === selected) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    }
  };
  player.addEventListener('timeupdate', highlight);
  film.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (!player.hasAttribute('src')) {
      player.src = assets['vr-film'];
      player.poster = $('img', poster).src;
      player.hidden = false;
      poster.hidden = true;
    }
    const seconds = Number(button.dataset.seconds || 0);
    if (player.readyState) player.currentTime = seconds;
    else
      player.onloadedmetadata = () => {
        player.onloadedmetadata = null;
        player.currentTime = seconds;
      };
    if (button === poster) player.focus({ preventScroll: true });
    player.play().catch((error) => {
      if (error.name !== 'AbortError' && player.isConnected)
        notify('เล่นวิดีโอไม่ได้ กรุณาลองเปิดด้วยเบราว์เซอร์ที่รองรับ MP4');
    });
  });
}
function evidence(r) {
  const more = r.gallery?.filter((photo) => photo[0] !== r.cover);
  if (more?.length) {
    const talkHeading = more.some(([key]) => key.startsWith('event-') || key.startsWith('speaker-'))
      ? 'ภาพกิจกรรมและเอกสาร'
      : 'เอกสารประกอบการบรรยาย';
    const heading =
      r.id === 'p7'
        ? 'ภาพออกแบบหน้าจอฝึก VR'
        : r.id === 'set-carbon'
          ? 'ตัวอย่างจากคู่มือผู้ใช้ SET Carbon'
            : r.id === 'sme-cluster'
              ? 'เอกสารประกอบโครงการ'
              : r.id === 'sustainchem'
                ? 'แบบร่างและหน้าจอจริง'
                : projectFamily(r).slug === 'speaking'
                  ? talkHeading
                  : r.photo || r.id === 'p3'
                    ? 'ภาพจากการปฏิบัติงาน'
                    : ['p0', 'p5', 'cases'].includes(r.id)
                      ? 'ภาพจากต้นแบบ'
                      : r.id === 'tourism' || r.added === 5
                        ? 'เอกสารโครงการ'
                        : 'ตัวอย่างสื่อการสอน';
    return `<div class="originals"><div class="section-head"><h2>${heading}</h2></div>
      <div class="plates">${more
        .map(
          ([
            file,
            label,
          ]) => `<button class="plate-link" data-file="${e(file)}" data-item="${r.id}" aria-label="ขยายภาพ ${e(label)}">
      <img src="${assets[file]}" alt=""><span>${e(label)}</span></button>`,
        )
        .join('')}</div></div>`;
  }
  if (r.related && published('projects').some((p) => p.id === r.related)) {
    return `<a href="#projects/${r.related}" class="source-link">เรียบเรียงจากสื่อการสอนเรื่อง ${e(find(r.related).title)} ${icon('arrow-right', 20)}</a>`;
  }
  return '';
}
// Keep only the public assertion ID. Shared URLs can include a recipient email.
function parchmentUrl(r) {
  if (r.kind !== 'certificates' || !r.badge) return '';
  const match = /^parchment\/([A-Za-z0-9_-]+)$/.exec(r.code || '');
  return match ? 'https://badges.parchment.com/public/assertions/' + match[1] : '';
}

function badgeProof(r) {
  const url = parchmentUrl(r);
  if (!url) return '';
  return `<div class="badge-proof">
    <button type="button" data-file="certificate" data-item="${e(r.id)}" aria-label="ขยายตรารับรอง ${e(r.title)}">
      <img src="${thumb(r)}" alt="${e(r.title)}">
    </button>
    <div>
      <strong>${e(r.course)}</strong>
      <span>${e(r.issuer)}</span>
      <span>${e(r.criteria)}</span>
      <a href="${url}" target="_blank" rel="noopener noreferrer">ตรวจสอบใบรับรองกับ Parchment</a>
    </div>
  </div>`;
}

function certificateLearning(r) {
  if (r.kind !== 'certificates') return '';
  const skills = (r.skills || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const application = r.application?.trim();
  const links = certificateWorkIds(r)
    .map(find)
    .filter((work) => work && !work.draft && ['projects', 'work'].includes(work.kind))
    .map(
      (work) =>
        `<a class="cert-work" href="#${work.kind}/${e(work.id)}"><span>${work.kind === 'projects' ? 'ดูผลงาน' : 'ดูประสบการณ์'} | ${e(work.title)}</span> ${icon('arrow-right', 18)}</a>`,
    )
    .join('');
  if (!skills.length && !application && !links) return '';
  const heading = r.applicationType === 'actual' ? 'การนำไปใช้ในงานจริง' : 'แนวทางนำไปใช้ในงาน';
  return `<section class="cert-learning" aria-label="ทักษะและการนำไปใช้">
    ${badgeProof(r)}
    ${skills.length ? `<div><h2>ทักษะที่ได้รับ</h2><ul>${skills.map((skill) => `<li>${e(skill)}</li>`).join('')}</ul></div>` : ''}
    ${application || links ? `<div>${application ? `<h2>${heading}</h2><p>${e(application)}</p>` : ''}${links}</div>` : ''}
  </section>`;
}
function viewPlate(record, file) {
  const itemRecord = find(record);
  if (!itemRecord || itemRecord.draft) return;
  const { content: r, pages, photos } = agendaMedia(itemRecord);
  const isPhoto = photos.some(([key]) => key === file);
  const isPage = pages.some(([key]) => key === file);
  const cert = file === 'certificate';
  const pictures = isPhoto ? photos : cert
    ? courseAlbum().map((c) => [c.id, c.title])
    : r.kind === 'work'
      ? careerAlbum(r)
      : file === 'original'
        ? [[file, r.title]]
        : isPage
          ? pages
          : hasVrFilm(r)
            ? r.gallery.filter(([id]) => id !== r.cover)
            : r.gallery || [];
  const index = pictures.findIndex(([id]) => id === (cert ? record : file));
  if (index === -1) return;
  const item = pictures[index];
  const go = (offset, dir, label) => {
    const id = pictures[(index + offset + pictures.length) % pictures.length][0];
    return `<button class="secondary" data-item="${cert ? id : r.id}" data-file="${cert ? 'certificate' : id}" aria-label="${label}">${icon('arrow-' + dir)}</button>`;
  };
  const source = cert || file === 'original' ? thumb(r) : assets[item[0]];
  const switching = panel.open && panel.classList.contains('viewer');
  const caption = cert
    ? `<a href="#certificates/${r.id}">รายละเอียด</a>`
    : e(item[1]);
  const notes = cert ? certificateLearning(r) : '';
  const title = isPage
    ? `กำหนดการอบรม<span class="agenda-date">${e(agendaLabel(item[1])[0])}</span>`
    : e(r.title);
  const pageNumber = `${index + 1} / ${pictures.length}`;
  const description = isPage
    ? 'หน้า ' + pageNumber
    : (pictures.length > 1 ? pageNumber + '　' : '') + caption;
  const figure = `<figure class="expanded"><div class="picture-frame"><button data-action="zoom" aria-pressed="false" aria-label="ขยายหรือย่อภาพ"><img src="${source}" alt="${e(item[1])}"></button></div>
    <figcaption>${pictures.length > 1 ? go(-1, 'left', isPage ? 'หน้าก่อนหน้า' : 'ภาพก่อนหน้า') : ''}<span>${description}</span>
      ${pictures.length > 1 ? go(1, 'right', isPage ? 'หน้าถัดไป' : 'ภาพถัดไป') : ''}</figcaption></figure>`;
  modal(
    title,
    notes ? `<div class="cert-spread">${figure}${notes}</div>` : figure,
    isPage ? 'viewer agenda-viewer' : 'viewer',
  );
  if (switching) revealContent($('.picture-frame', panel));
  $('[data-action=close]', panel).focus({ preventScroll: true });
}
function projectWebsite(value) {
  if (typeof value !== 'string' || !/^https:\/\//i.test(value)) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}
function relatedSystem(id) {
  const target = {
    'gcc-operations': 'cases',
    cases: 'gcc-operations',
    'set-carbon': 'report-uat',
    'report-uat': 'set-carbon',
  }[id];
  const item = target && published('projects').find((p) => p.id === target);
  if (!item) return '';
  return `<a class="source-link system-link" href="#projects/${e(target)}">งานที่เกี่ยวข้อง | ${e(item.title)} ${icon('arrow-right', 18)}</a>`;
}
function projectWorkflow(text, illustrated) {
  if (!text) return '';
  const [heading, ...rows] = text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  if (!rows.length) return '';
  if (illustrated && rows.length === labelArt.length && labelArt.every((id) => assets[id]))
    return labelDiagram(heading, rows);
  return `<section class="work-flow"><h2>${e(heading)}</h2>${rows
    .map((line, i) => {
      const [label, ...parts] = line.split('|');
      return `<details${i === 0 ? ' open' : ''}><summary><span aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>${e(label.trim())}${icon('chevron', 19)}</summary>
      <div class="fold-body"><p>${e(parts.join('|').trim())}</p></div></details>`;
    })
    .join('')}</section>`;
}

// หน้ารายละเอียดแต่ละรายการ
function details(record) {
  const { content: r, pages, photos } = agendaMedia(record);
  if (r.kind === 'work') return careerDetail(r);
  if (r.id === 'p3' && r.kind === 'projects') return sectorPage(r);
  const cert = r.kind === 'certificates',
    article = r.kind === 'blog';
  const gov = r.kind === 'projects' && r.agency;
  const back = gov && filter === publicLabel;
  const website = r.kind === 'projects' && projectWebsite(r.website);

  const primary = r.gallery?.find(([id]) => id === r.cover);
  const talk = r.kind === 'projects' && projectFamily(r).slug === 'speaking';
  const speaker = talk && r.cover === 'event-carbonform-speaker' && primary;
  const showcase = website && thumb(r) && !talk;
  const lessons = talk && setCarbonLessons(r);
  const film = hasVrFilm(r);
  const leadMedia = film
    ? vrFilm(r)
    : `${thumb(r) ? `<button class="full-image${talk ? ' talk-evidence' : ''}" data-file="${primary ? e(r.cover) : 'original'}" data-item="${r.id}" aria-label="ขยายภาพ ${e(primary?.[1] || r.title)}">${image(r, 'full-cover')}</button>` : ''}
      ${primary ? `<p class="evidence-caption">${e(primary[1])}</p>` : ''}`;
  const cluster = r.kind === 'projects' && r.id === 'sme-cluster';
  const advisory = r.kind === 'projects' && r.id === 'net-zero' && !talk && !showcase;
  const label = r.kind === 'projects' && r.id === 'p1' && !talk && !showcase;
  const flow = r.kind === 'projects' && !cluster ? projectWorkflow(r.workflow, label) : '';
  const splitFlow = flow && !label && !talk && !showcase;
  const spread = cluster || advisory || splitFlow;
  const facts = [
    ['บทบาท', r.role],
    [
      talk ? (['sa-kaeo', 'nakhon-nayok'].includes(r.id) ? 'สถานที่' : (speaker || lessons) ? 'หน่วยงาน' : 'เวทีและหน่วยงาน') : 'ผลงาน',
      r.source,
    ],
    ['ขอบเขต', r.length],
  ].filter(([, value]) => value);
  const link = r.code && /^((professional-cert|specialization)\/)?[A-Z0-9]+$/.test(r.code);
  return `<div class="reading${film ? ' vr-story' : label ? ' label-story' : cluster ? ' cluster-story' : splitFlow ? ' workflow-story' : advisory ? ' advisory-story' : showcase ? ' web-story' : ''}"><div class="read-tools"><a class="back" href="#${back ? publicPath : r.kind}">${icon('arrow-left', 20)} ${back ? publicLabel : titles[r.kind]}</a>
    ${saveBtn(r)}</div>
    <article class="reader surface">
      <div class="meta">${gov ? `<a class="public-link" href="#${publicPath}">${publicLabel}</a>` : ''}<span>${e(r.tag)}</span>${r.date ? `<span>${e(r.date)}</span>` : ''}</div>
      ${website ? '<div class="website-head"><div>' : ''}
      <h1>${e(r.title)}</h1>
      ${gov ? `<p class="agency">${e(r.agency)}</p>` : ''}
      ${website ? `</div><a href="${e(website)}" class="primary visit-website" rel="noopener noreferrer" target="_blank">เปิดเว็บไซต์โครงการ</a></div>` : ''}
      ${r.summary && !r.role ? `<p class="lead">${e(r.summary)}</p>` : ''}
      ${cert && !parchmentUrl(r) ? `<p class="lead">${e(r.issuer || (r.badge ? 'ใบรับรองการเรียนจบหลักสูตร' : 'ประวัติการอบรม'))}</p>` : ''}
      ${link ? `<a class="source-link" target="_blank" rel="noopener noreferrer" href="https://coursera.org/verify/${r.code}">ตรวจสอบใบรับรองกับ Coursera</a>` : ''}
      ${eventPhotos(r, photos)}
      ${certificateLearning(r)}
      ${facts.length ? `<dl class="facts">${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>` : ''}
      ${projectOutcomes(r)}
      ${registryResult(r)}
      ${label ? flow + labelExample(r, primary) : ''}
      ${speaker ? '<div class="speaker-feature"><div>' + leadMedia + '</div>' : ''}
      ${talk ? `<div class="prose">${paragraphs(r.body)}</div>` : ''}
      ${speaker ? '</div>' : ''}
      ${spread ? '<div class="cluster-spread">' + (cluster ? clusterHistory(r) : `<div><div class="prose">${paragraphs(r.body)}</div>${flow}</div>`) + '<div class="cluster-evidence">' : ''}
      ${showcase ? '<div class="web-showcase"><div>' : ''}
      ${speaker || parchmentUrl(r) ? '' : lessons || leadMedia}
      ${showcase ? '</div>' : ''}
      ${talk || spread || label ? '' : `<div class="prose">${article && typeof articleBody === 'function' ? articleBody(r.body) : paragraphs(r.body)}</div>`}
      ${showcase ? '</div>' : ''}
      ${!label && !spread ? flow : ''}
      ${trainingAgenda(r, pages)}
      ${lessons ? '' : evidence(r)}
      ${spread ? '</div></div>' : ''}
      ${r.kind === 'projects' ? relatedSystem(r.id) : ''}
    </article></div>`;
}
function postRow(r) {
  return `<a class="post-row" href="#blog/${r.id}">${image(r)}
    <div><h3>${e(r.title)}</h3><div class="meta"><span class="category">${e(r.tag)}</span><span>${e(r.date)}</span></div></div></a>`;
}
function empty(message, kind) {
  return `<div class="surface empty"><p>${message}</p><a class="back" href="#${kind}">${categories[kind][0]} ${icon('arrow-right', 18)}</a></div>`;
}
function subHead(kind, count = '') {
  return `<div class="page-head"><div><a class="back" href="#home">${icon('arrow-left', 18)} หน้าแรก</a><h1>${titles[kind]}${count}</h1></div>
    ${kind === 'blog' ? `<a class="writer-link" href="https://github.com/login?return_to=%2FMktwNi%2Fmakorntawat-portfolio%2Fissues%2Fnew%3Ftemplate%3Darticle.yml" rel="noopener noreferrer" target="_blank" aria-label="เขียนบทความ ลงชื่อเข้าใช้ด้วย GitHub ในแท็บใหม่">${icon('edit', 18)} เขียนบทความ</a>` : ''}

    </div>`;
}
function listRow(r, tools = false) {
  const cert = r.kind === 'certificates';
  return `<article class="line-item surface"><a href="#${r.kind}/${r.id}">
      ${r.kind === 'projects' ? posterImage(r) : r.cover ? image(r) : `<span class="list-icon">${icon(categories[r.kind][1], 26)}</span>`}
      <div><small>${e(r.date || categories[r.kind][0])}</small>
      <h3>${e(r.title)}</h3><p>${e(r.tag)}${cert ? ' | ' + (e(r.issuer) || (r.badge ? 'ใบรับรอง' : 'หลักสูตรอบรม')) : ''}</p></div>
    </a>${tools ? saveBtn(r) : icon('chevron', 21)}</article>`;
}

// หน้ารวมรายการของแต่ละหมวด
function listing(kind) {
  if (kind === 'work') return careerIndex();
  if (kind === 'certificates') return courseIndex();
  if (kind === 'projects') return projectCatalogue();
  const all =
    kind === 'saved'
      ? saved.map((id) => published().find((r) => r.id === id)).filter(Boolean)
      : published(kind);
  const tags = kind === 'blog' ? [...new Set(all.map((r) => r.tag))] : [];
  if (!tags.includes(filter)) filter = '';
  const visible = all.filter((r) => !filter || r.tag === filter);
  const filters =
    tags.length > 1
      ? `<div class="filters">${['', ...tags].map((tag) => `<button aria-pressed="${tag === filter}" data-filter="${e(tag)}">${e(tag || 'ทั้งหมด')}</button>`).join('')}</div>`
      : '';
  let body = '';
  if (!visible.length)
    body = empty(
      kind === 'saved'
        ? 'ยังไม่มีรายการที่บันทึก ลองกดปุ่มบุ๊กมาร์กบนผลงานหรือบทความที่สนใจ'
        : 'ยังไม่มีรายการในหมวดนี้',
      kind === 'saved' ? 'projects' : 'home',
    );
  else if (kind === 'blog')
    body = `<div class="blog-list">${visible.map((r) => `<article class="surface">${postRow(r)}${saveBtn(r)}</article>`).join('')}</div>`;
  else
    body = `<div class="lines ${kind}">${visible.map((r) => listRow(r, kind === 'saved')).join('')}</div>`;
  return subHead(kind) + filters + body;
}
function paragraphs(s) {
  return (s || '')
    .split(/\n\s*\n/)
    .map((para) => {
      const [head, ...lines] = para.split('\n');
      return head.startsWith('## ')
        ? `<h2>${e(head.slice(3))}</h2><p>${e(lines.join('\n'))}</p>`
        : `<p>${e(para)}</p>`;
    })
    .join('');
}
function about() {
  return (
    subHead('about') +
    `<article class="surface about"><img class="${profile.photo ? 'portrait' : 'resume-photo'}" src="${profile.photo || assets.portrait}" alt="">
    <div><h2>มกรธวัช นิธิวริศวรกุล</h2>${profileLocation()}${paragraphs(profile.bio)}
    ${profile.email ? `<p>ติดต่องาน <a class="address" href="mailto:${e(profile.email)}">${e(profile.email)}</a></p>` : ''}
    <a href="#projects" class="back">สำรวจผลงาน ${icon('arrow-right', 19)}</a></div></article>
    ${affiliationSection()}
    ${expertiseSection()}`
  );
}

const guideObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.target.isConnected && !compactGuide) {
        entry.target.classList.toggle('offscreen', !entry.isIntersecting);
        $('#companion').hidden = entry.isIntersecting;
      }
    }
  },
  { rootMargin: '-72px 0px 0px 0px', threshold: 0 },
);
function syncGuide() {
  const launcher = $('#companion'),
    welcome = $('.welcome');
  guideObserver.disconnect();
  bindGuideMotion(launcher);
  if (welcome) bindGuideMotion(welcome);
  launcher.classList.toggle('compact', compactGuide || page === 'education');
  const pose = guidePoses[page];
  if (launcher.dataset.pose !== pose) {
    launcher.dataset.pose = pose;
    launcher.innerHTML = `<span>${guideArt(pose)}</span>`;
  }
  if (welcome) {
    welcome.hidden = compactGuide;
    if (!compactGuide) guideObserver.observe(welcome);
  }
  launcher.hidden = !!welcome && !compactGuide && welcome.getBoundingClientRect().bottom > 72;
}
function guideMenu() {
  const descriptions = {
    home: 'สวัสดีครับ มกรพร้อมพาชมแล้ว อยากเริ่มที่ไหนครับ',
    projects: 'เลือกชมตัวอย่างผลงานหรือดูใบรับรองต่อได้เลยครับ',
    certificates:
      'กดรูปเพื่อดูทักษะและตัวอย่างการนำไปใช้ แล้วกดลูกศรเพื่อดูใบอื่นในหมวดเดียวกันได้ครับ',
    blog: 'ลองเปิดอ่านบทความ หรือกดที่คั่นไว้กลับมาอ่านทีหลังก็ได้ครับ',
    work: 'ลองดูตัวอย่างโครงการที่ต่อยอดจากประสบการณ์หน้างานกันครับ',
    education: 'สนใจดูหลักสูตรอบรมเพิ่มเติมไหมครับ',
    saved: 'อยากเก็บเรื่องไหนไว้ กดรูปที่คั่นในหน้าของเรื่องนั้นได้เลยครับ',
    about: 'รู้จักมกรธวัชเพิ่มเติมผ่านประสบการณ์ทำงานและผลงานได้ที่นี่ครับ',
  };
  const link = (href, symbol, label, sub) =>
    `<a href="#${href}" class="tour-link">${icon(symbol, 22)}<span><b>${e(label)}</b><small>${e(sub)}</small></span>${icon('chevron', 18)}</a>`;
  const choice = (kind, label, sub) => {
    const list = published(kind);
    if (!list.length) return '';
    const choices =
      kind === 'certificates' && page === kind
        ? courseMatches(list).filter(courseSelected)
        : list.filter((r) => !filter || r.tag === filter || (filter === publicLabel && r.agency));
    const pick = choices.find((r) => location.hash !== '#' + kind + '/' + r.id);
    if (page === kind && pick)
      return link(
        kind + '/' + pick.id,
        categories[kind][1],
        pick.title,
        'แนะนำจากหมวด' + categories[kind][0],
      );
    return link(kind, categories[kind][1], label, sub);
  };
  const count = published('certificates').filter((r) => thumb(r)).length;
  modal(
    'มกร',
    `
    <div class="tour-hello"><div><b>${page === 'home' ? 'ยินดีต้อนรับครับ' : 'ไปไหนต่อดีครับ'}</b><p>${descriptions[page]}</p></div>
      ${guideArt(page === 'home' ? 'guide' : guidePoses[page])}</div>
    <nav class="tour-links" aria-label="มกรแนะนำ">
      ${choice('projects', 'สำรวจผลงาน', 'โครงการและผลงาน ' + published('projects').length + ' รายการ')}
      ${hasSectors() ? link('projects/p3', 'checkmark', 'ตารางงานทวนสอบ', 'บทบาทรายสาขาใน 13 Sector ของ CFO') : ''}
      ${publicWorks().length ? link(publicPath, 'briefcase', publicLabel, publicWorks().length + ' โครงการ') : ''}
      ${choice('certificates', 'ดูใบรับรอง', count ? 'ภาพใบรับรอง ' + count + ' ฉบับ' : 'หลักสูตรและการอบรม')}
      ${choice('blog', 'อ่านบทความ', 'รวมบทความ ' + published('blog').length + ' เรื่อง')}
      ${page === 'about' ? link('work', 'briefcase', 'ประสบการณ์ทำงาน', 'ตำแหน่งและหน้าที่ที่ผ่านมา') : link('about', 'person', 'รู้จักมกรธวัช', 'ประวัติและความเชี่ยวชาญ')}
    </nav>
    <div class="tour-bottom"><button data-action="search">${icon('search', 18)} ค้นหาในเว็บ</button>
      ${page !== 'education' ? `<button data-action="size-guide">${compactGuide ? 'แสดงมาสคอตเต็มตัว' : 'ย่อมาสคอต'}</button>` : ''}</div>
  `,
    'tour',
  );
}

// เลือกหน้าตามลิงก์หลังเครื่องหมาย # และอัปเดตเมนู
const homeTitle = document.title;
function render(reset = false) {
  const [request, id, slug, part, detail] = location.hash.slice(1).split('/');
  const consultScope =
    request === 'projects' &&
    id === 'group' &&
    slug === 'consulting' &&
    consultingTypes.some((type) => type.code === part);
  const projectId = consultScope ? detail : part;
  const next = Object.hasOwn(categories, request) ? request : 'home';
  const area =
    next === 'projects' && id === 'area' && slug
      ? waveAreas(published('projects')).find((group) => group.slug === slug)
      : null;
  const scoped = next === 'projects' && (id === 'group' || id === 'type');
  if (next !== page) courseView.group = courseView.query = courseView.year = '';
  if (next !== page || area || scoped) filter = '';
  if (next === 'projects' && id === 'public-sector') filter = publicLabel;
  else if (next === 'projects' && !id && filter === publicLabel) filter = '';
  page = next;
  $('#project-switch').hidden = !published('projects').length;
  const r = area
    ? area.rows.find((row) => row.id === projectId)
    : published(page).find((r) => r.id === (scoped ? projectId : id));
  const goals = page === 'projects' && id === 'goals' && hasGoalRecords();
  main.className = page === 'home' ? '' : page === 'education' ? 'academic' : 'inside';
  $('.vr-film video', main)?.pause();
  main.innerHTML = goals
    ? goalsPage()
    : page === 'home'
      ? home()
      : page === 'education'
        ? educationPage(r)
        : page === 'about'
          ? about()
          : r
            ? details(r)
            : area
              ? waveAreaPage(area)
              : listing(page);
  if (scoped && r) {
    const group = projectFamily(r);
    const matches = id === 'group' ? group.slug === slug : encodeURIComponent(r.tag) === slug;
    if (matches) {
      const back = $('.read-tools .back', main);
      back.href = '#projects/' + id + '/' + slug + (consultScope ? '/' + part : '');
      back.innerHTML = icon('arrow-left', 19) + ' ' + e(id === 'group' ? group.label : r.tag);
    }
  }
  if (area && r) {
    const back = $('.read-tools .back', main);
    back.href = area.href;
    back.innerHTML = icon('arrow-left', 19) + ' ' + e(area.label);
  }
  if (page === 'certificates' && !r) mountCourses();
  if (page === 'work' && !r) mountCareerComparison();
  if (r?.id === 'p3') mountSectors();
  if (r?.id === 'p7') mountVrFilm();
  document.title = page === 'home' ? homeTitle : (goals
      ? 'ผลงานและเป้าหมายด้านคาร์บอน'
      : r?.title || area?.title || titles[page] || 'มกรธวัช นิธิวริศวรกุล') + ' | Makorntawat N.';
  for (const a of document.querySelectorAll('#rail a,.nav-saved')) {
    if (a.hash === '#' + page) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  contactStrip();
  if (reset) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  if (page === 'home') mountSkillRibbon();
  mountGoals();
  mountWave();
  syncGuide();
  if (page === 'education') mountEducation(r);
  if (page === 'about') {
    mountExpertise(id === 'expertise' ? slug : '');
    if (id === 'expertise') {
      const topic = inlineTopics.matches && slug && $('#expertise [aria-expanded="true"]');
      (topic || $('#expertise')).scrollIntoView({ block: 'start' });
    }
  }
  if (page === 'work' && id === 'affiliations') {
    const section = $('.affiliations', main);
    if (section) {
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: 'start' });
    }
  }
}

// หน้าต่างค้นหา เมนู และรายการที่บันทึกไว้
function modal(title, body, type = '') {
  $('.vr-film video', main)?.pause();
  panel.className = type;
  panel.innerHTML = `<div class="dialog-top"><h2 id="dialog-title">${title}</h2>${iconBtn('close', 'cross-mark', 'ปิด')}</div>${body}`;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
function search() {
  modal(
    'ค้นหา',
    `<label class="query">${icon('search')}<input type="search" placeholder="ชื่อผลงาน หัวข้อ หรือทักษะ" aria-label="คำค้นหา" autocomplete="off" autofocus></label><div id="results"></div>`,
    'search-dialog',
  );
  const field = $('.query input');
  function update() {
    const q = field.value.trim().toLocaleLowerCase('th').split(/\s+/);
    const areas = typeof waveAreas === 'function' ? waveAreas(published('projects')) : [];
    const rows = published().filter((r) => {
      const haystack = [
        r.title,
        r.tag,
        r.id === 'r5' ? 'สาสุข สาธารณสุขชุมชน บางกะพี้' : '',
        r.issuer,
        r.course,
        r.summary,
        r.challenge,
        r.method,
        r.outcome,
        r.benefit,
        r.date,
        r.body,
        r.workflow,
        r.workOutputs,
        r.role,
        r.source,
        r.agency,
        r.registration?.number,
        r.registration?.developer,
        r.registration?.capacity,
        r.skillFocus,
        r.skills,
        r.application,
        r.agency ? publicLabel : '',
        r.kind === 'projects' ? projectFamily(r).title : '',
        r.id === 'p3' ? sectorKeywords(r) : '',
        titles[r.kind],
      ]
        .join(' ')
        .toLocaleLowerCase('th');
      return q.every((term) => haystack.includes(term));
    });
    if (q[0]) {
      for (const topic of linkedTopics()) {
        const text = (topic.label + ' ' + topic.detail).toLocaleLowerCase('th');
        if (q.every(term => text.includes(term))) {
          rows.push({ kind: 'about', id: 'expertise/' + topic.key, title: topic.label, tag: topic.heading });
        }
      }
      const matches = areas.filter((area) => q.every((term) =>
        (area.label + (area.slug === 'health' ? ' สาสุข' : '')).includes(term)
      ));
      rows.unshift(...matches.map((area) => ({
        kind: 'projects', id: 'area/' + area.slug, title: area.label, tag: 'สายงาน',
      })));
    }
    if (
      q[0] &&
      hasGoalRecords() &&
      q.every((term) =>
        'ผลงานและเป้าหมายด้านคาร์บอน เป้าหมายงานทวนสอบ cfp sku รุ่น ทวนสอบผลิตภัณฑ์ คาร์บอนฟุตพริ้นท์ของผลิตภัณฑ์ ที่ปรึกษา consult ปริมาณการปล่อย รายปี ผลขึ้นทะเบียน อบก. t-ver cfo scope 1 2 3 100 บริษัท 10,000 10000 tco₂e'.includes(
          term,
        ),
      )
    ) {
      rows.push({
        kind: 'projects',
        id: 'goals',
        title: 'ผลงานและเป้าหมายด้านคาร์บอน',
        tag: 'CFO | CFP | T-VER',
      });
    }
    if (q[0] && profile.affiliations.length) {
      const names = profile.affiliations.filter((row) => {
        const text = [
          'หน่วยทวนสอบที่สังกัด',
          'บุคลากร' + row.type,
          row.name,
          row.since,
          row.role,
          row.detail,
        ]
          .join(' ')
          .toLocaleLowerCase('th');
        return q.every((term) => text.includes(term));
      });
      if (names.length)
        rows.unshift({
          kind: 'work',
          id: 'affiliations',
          title: 'หน่วยทวนสอบที่สังกัด',
          tag: names.map((row) => row.name).join(' | '),
        });
    }
    const list = q[0]
      ? rows
      : [...published('projects').slice(0, 2), ...published('blog').slice(0, 3)];
    $('#results').innerHTML =
      `<p aria-live="polite">${q[0] ? 'พบ ' + rows.length + ' รายการ' : 'แนะนำ'}</p>` +
      list
        .map(
          (r) =>
            `<a class="result" href="#${r.kind}/${r.id}">${icon(categories[r.kind][1])}<span><b>${e(r.title)}</b><small>${categories[r.kind][0]} | ${e(r.tag)}</small></span>${icon('chevron', 17)}</a>`,
        )
        .join('') +
      (list.length ? '' : '<p>ลองใช้คำสั้นลง เช่น คาร์บอน หรือ AI</p>');
  }
  field.oninput = update;
  field.onkeydown = (event) => {
    if (event.key === 'Enter' && !event.isComposing) $('#results a')?.click();
  };
  update();
  field.focus();
}
function menu() {
  modal(
    'เมนูทั้งหมด',
    Object.entries(categories)
      .map(
        ([k, [label, glyph]]) =>
          `<a href="#${k}" class="result">${icon(glyph)}${label}${icon('chevron', 18)}</a>${k === 'projects' ? projectShortcuts() : ''}`,
      )
      .join('') +
      (hasContact()
        ? `<a href="#contact" class="result">${icon('envelope')}ติดต่องาน${icon('chevron', 18)}</a>`
        : ''),
    'menu-dialog',
  );
}
function bookmark(btn) {
  const id = btn.dataset.save,
    r = find(id);
  if (!r || r.draft) return;
  const has = saved.includes(id),
    updated = has ? saved.filter((k) => k !== id) : [id, ...saved];
  if (!write('saved', updated)) return;
  saved = updated;
  if (page === 'saved') render();
  else {
    const parent = btn.parentElement,
      focused = document.activeElement === btn;
    btn.outerHTML = saveBtn(r);
    if (focused) $('[data-save]', parent)?.focus({ preventScroll: true });
  }
  notify(has ? 'นำออกจากที่บันทึกแล้ว' : 'เพิ่มในรายการที่บันทึกแล้ว');
}
main.addEventListener('change', (event) => {
  if (!event.target.matches('.type-picker')) return;
  const value = event.target.value;
  if (event.target.hasAttribute('data-consult-picker')) {
    setProjectView('projects/group/consulting' + (value ? '/' + value : ''), true);
  } else setProjectView(value ? 'projects/type/' + encodeURIComponent(value) : 'projects', true);
});
document.addEventListener('click', (event) => {
  const el = event.target.closest('a,button');
  if (!el) return;
  if (el.matches('a[href^="#"]')) {
    if (panel.open) panel.close();
    if (el.hash === '#contact') {
      event.preventDefault();
      showContact(true);
      return;
    }
    if (el.hash === location.hash && el.hash !== '#content') {
      event.preventDefault();
      render(true);
    }
    return;
  }
  const d = el.dataset;
  if ('labelStep' in d) return selectLabelStep(el);
  if ('file' in d) return viewPlate(d.item, d.file);
  if ('save' in d) return bookmark(el);
  if ('catalogue' in d) return setProjectView(d.catalogue);
  if ('filter' in d) {
    if (filter === d.filter) return;
    filter = d.filter;
    render();
    revealContent(main.lastElementChild);
    [...main.querySelectorAll('[data-filter]')]
      .find((b) => b.dataset.filter === filter)
      ?.focus({ preventScroll: true });
    return;
  }
  switch (d.action) {
    case 'copy-email':
      copyContactDetail('.contact-mail a', 'อีเมล');
      break;
    case 'copy-line':
      copyContactDetail('.contact-line span', ' LINE ID ');
      break;
    case 'photo-sources':
      showCoverSources();
      break;
    case 'guide':
      guideMenu();
      break;
    case 'size-guide': {
      panel.close();
      compactGuide = !compactGuide;
      write('guideSmall', compactGuide);
      syncGuide();
      ($('#companion').hidden ? $('.welcome') : $('#companion')).focus({ preventScroll: true });
      break;
    }
    case 'zoom': {
      const frame = el.parentElement;
      const zoom = frame.classList.toggle('zoomed');
      el.setAttribute('aria-pressed', String(zoom));
      frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2;
      frame.scrollTop = (frame.scrollHeight - frame.clientHeight) / 2;
      break;
    }
    case 'close':
      panel.requestClose ? panel.requestClose() : panel.close();
      break;
    case 'skill-motion': {
      const expanded = el.closest('.skill-ribbon').classList.toggle('is-open');
      el.setAttribute('aria-expanded', String(expanded));
      el.textContent = expanded ? 'เลื่อนอัตโนมัติ' : 'ดูเครื่องมือทั้งหมด';
      break;
    }
    case 'cv':
      cv();
      break;
    case 'print':
      window.print();
      break;
    case 'menu':
      menu();
      break;
    case 'search':
      search();
      break;
    case 'theme': {
      const value = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      setTheme(value);
      write('theme', value);
      break;
    }
  }
});
panel.addEventListener('click', (event) => {
  if (event.target !== panel) return;
  const b = panel.getBoundingClientRect();
  if (
    event.clientX < b.left ||
    event.clientX > b.right ||
    event.clientY < b.top ||
    event.clientY > b.bottom
  )
    panel.requestClose ? panel.requestClose() : panel.close();
});
document.addEventListener('keydown', (event) => {
  if (
    panel.open &&
    panel.classList.contains('viewer') &&
    ['ArrowLeft', 'ArrowRight'].includes(event.key)
  ) {
    const arrows = panel.querySelectorAll('figcaption button');
    arrows[event.key === 'ArrowLeft' ? 0 : 1]?.click();
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (!panel.open) search();
  }
});
window.addEventListener('hashchange', () => {
  if (panel.open) panel.close();
  render(true);
  if (location.hash === '#contact') {
    showContact();
    return;
  }
  if (location.hash !== '#content') revealContent(main);
});
chrome();
render();
if (location.hash === '#contact')
  window.addEventListener(
    'load',
    () => {
      if (location.hash === '#contact') showContact();
    },
    { once: true },
  );
