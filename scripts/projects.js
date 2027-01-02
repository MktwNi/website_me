// หมวดผลงานและตัวกรองที่ปรึกษา CFO, CFP และ T-VER
// A project has one place in the catalogue. Government work is an additional
// view based on the owner's agency field, independent of the discipline.
const projectFamilies = [
  {
    slug: 'verification',
    label: 'งานทวนสอบ',
    title: 'งานทวนสอบ',
    tags: ['งานทวนสอบ', 'การทวนสอบ', 'ทวนสอบ', 'ทวนสอบ CFO', 'ทวนสอบ T-VER'],
  },
  {
    slug: 'speaking',
    label: 'วิทยากร',
    title: 'งานบรรยายและอบรม',
    tags: ['วิทยากร', 'ผู้ช่วยวิทยากร', 'งานบรรยาย', 'บทเรียนออนไลน์'],
  },
  {
    slug: 'consulting',
    label: 'ที่ปรึกษาคาร์บอน',
    title: 'งานที่ปรึกษาคาร์บอนและสิ่งแวดล้อม',
    tags: [
      'งานที่ปรึกษา',
      'คาร์บอน',
      'ที่ปรึกษาคาร์บอน',
      'สิ่งแวดล้อม',
      'ESG',
      'ที่ปรึกษา CFO',
      'ที่ปรึกษา CFP',
      'ที่ปรึกษา T-VER',
    ],
  },
  {
    slug: 'digital',
    label: 'เทคโนโลยีและธุรกิจ',
    title: 'เทคโนโลยีและธุรกิจ',
    tags: ['พัฒนาระบบ', 'วิเคราะห์ข้อมูล', 'ระบบอัตโนมัติ', 'ระบบและข้อมูล'],
  },
  {
    slug: 'training',
    label: 'สื่อการสอน',
    title: 'หลักสูตรและสื่อการเรียนรู้',
    tags: ['หลักสูตรอบรม', 'สื่อเชิงโต้ตอบ', 'สื่อการสอน', 'งานอบรม', 'อบรมและสื่อ'],
  },
  {
    slug: 'safety',
    label: 'ความปลอดภัย',
    title: 'ความปลอดภัยและงานวิจัย',
    tags: ['ความปลอดภัย', 'อาชีวอนามัยและความปลอดภัย', 'งานวิจัย'],
  },
  { slug: 'other', label: 'งานอื่น ๆ', title: 'ผลงานอื่น ๆ', tags: [] },
];
function projectFamily(r) {
  if (r.id === 'p3') return projectFamilies[0];
  return (
    projectFamilies.find((g) => g.slug === r.projectGroup) ||
    projectFamilies.find((g) => g.tags.includes(r.tag)) ||
    projectFamilies.at(-1)
  );
}
function projectGroups(items) {
  const groups = projectFamilies.map((g) => ({
    ...g,
    rows: [],
    href: '#projects/group/' + g.slug,
  }));
  for (const item of items) {
    const group = groups.find((g) => g.slug === projectFamily(item).slug);
    if (item.id === 'p3') group.rows.unshift(item);
    else group.rows.push(item);
  }
  return groups.filter((g) => g.rows.length);
}
function featuredProjects(items) {
  const primary = items.find((r) => r.id === 'p3');
  return (primary ? [primary, ...items.filter((r) => r !== primary)] : items).slice(0, 3);
}
function projectShortcuts() {
  const groups = projectGroups(published('projects'));
  if (!groups.length) return '';
  const link = (href, title) => `<a href="${href}">${e(title)} ${icon('chevron', 16)}</a>`;
  return `<div class="work-shortcuts">${groups.map((g) => link(g.href, g.label)).join('')}
    ${publicWorks().length ? link('#' + publicPath, publicLabel) : ''}</div>`;
}
function mountProjectMenu() {
  const menu = $('#project-menu'),
    trigger = $('#project-switch');
  function close() {
    trigger.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
    menu.replaceChildren();
  }
  trigger.onclick = () => {
    if (!menu.hidden) return close();
    menu.innerHTML = projectShortcuts();
    menu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
  };
  document.addEventListener('click', (event) => {
    if (!menu.hidden && !trigger.contains(event.target)) close();
  });
  document.addEventListener('focusin', (event) => {
    if (!menu.hidden && !trigger.contains(event.target) && !menu.contains(event.target)) close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) {
      close();
      trigger.focus();
    }
  });
  window.addEventListener('hashchange', close);
}
const projectTitle = (r) =>
  e(r.title).replaceAll('คาร์บอนฟุตพริ้นท์', '<span class="carbon-term">คาร์บอนฟุตพริ้นท์</span>');
function verificationFacts(r) {
  const sectors = sectorRows(r);
  const lead = sectors.filter((s) => s.lv),
    review = sectors.filter((s) => s.ir);
  const fact = (label, rows) =>
    rows.length ? `<div><dt>${label}</dt><dd><b>${rows.length}</b> สาขา</dd></div>` : '';
  return lead.length || review.length
    ? `<dl class="verification-facts">
    ${fact('หัวหน้าผู้ทวนสอบ', lead)}
    ${fact('ผ่านการประเมินเป็นผู้ทบทวนอิสระ', review)}
  </dl>`
    : '';
}
// ขั้นตอนที่เจ้าของผลงานลงมือทำ แยกจาก workflow ที่อธิบายการใช้งานระบบ
function projectMethod(project) {
  const question = project.challenge?.trim();
  const steps = (project.method || '').split('\n').map(line => line.trim()).filter(Boolean);
  if (!question && !steps.length) return '';
  const items = steps.map((line, index) => {
    const split = line.indexOf('|');
    const title = split < 0 ? line : line.slice(0, split).trim();
    const detail = split < 0 ? '' : line.slice(split + 1).trim();
    return `<li><span aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
      <div><strong>${e(title)}</strong>${detail ? `<p>${e(detail)}</p>` : ''}</div></li>`;
  });
  return `<section class="project-method" aria-label="โจทย์และวิธีทำงาน">
    ${question ? `<h2>โจทย์ของงาน</h2><p>${e(question)}</p>` : ''}
    ${steps.length ? `<h2>สิ่งที่ผมลงมือทำ</h2><ol role="list">${items.join('')}</ol>` : ''}
  </section>`;
}


// แสดงเฉพาะข้อมูลที่กรอกไว้ ผลที่เกิดขึ้นจริงแยกจากวิธีที่ผู้อ่านนำไปใช้ได้
function projectOutcomes(project) {
  if (project.kind !== 'projects') return '';
  const rows = [
    ['ผลลัพธ์', 'clipboard-check', project.outcome],
    ['ประโยชน์', 'leaf', project.benefit],
  ].filter(([, , text]) => text?.trim());
  const method = projectMethod(project);
  if (!rows.length) return method;
  return `${method}<dl class="project-outcomes" aria-label="ผลลัพธ์และประโยชน์">
    ${rows
      .map(
        ([title, glyph, text]) => `<div>
      <dt>${icon(glyph, 20)}${title}</dt>
      <dd>${e(text)}</dd>
    </div>`,
      )
      .join('')}
  </dl>`;
}

// คำโปรยยังใช้ในหน้าแรกและเป็นข้อความสำรองสำหรับงานที่ยังไม่มีผลลัพธ์
function projectPreview(project) {
  return page === 'projects' && project.outcome?.trim() ? project.outcome : project.summary;
}

// Only the explicitly labelled photo button opens the field originals.
// The cover photo and title open the same project detail, including at mobile widths.
function projectSpotlight(r, href, group) {
  const verify = r.id === 'p3';
  const photo = verify && thumb(r);
  const file = photo && (r.gallery?.find(([key]) => key === r.cover)?.[0] || 'original');
  const sampleCount = verify ? verificationExamples(r).total : 0;
  const groupLink = page === 'home' && group && group.rows.length > 1
    ? `<a href="${e(group.href)}">ดูทั้งหมวด (${group.rows.length})</a>`
    : '';
  const headline = projectLabel(r);
  const preview = projectPreview(r);
  return `<article class="project project-spotlight" data-group="${projectFamily(r).slug}">
    <div class="feature-media">
      <a class="feature-art" href="${e(href)}" tabindex="-1" aria-hidden="true">
        <div class="plate poster">${posterImage(r, 'cover')}</div>
      </a>
      ${photo ? `<button type="button" class="feature-more" data-file="${e(file)}" data-item="p3">${icon('grid-view', 17)} ดูภาพหน้างาน${r.gallery?.length > 1 ? ' (' + r.gallery.length + ')' : ''}</button>` : ''}
      ${saveBtn(r)}
    </div>
    <div class="feature-copy">
      <div class="feature-category">
        <span>${verify ? icon('clipboard-check', 19) : ''}${headline}</span>
        ${groupLink}
      </div>
      <h2><a href="${e(href)}">${projectTitle(r)}</a></h2>
      ${preview ? `<p>${e(preview)}</p>` : ''}
      ${verify ? verificationFacts(r) : ''}
      <div class="feature-actions">
        <a class="feature-open${verify ? ' sector-link' : ''}" href="${e(href)}">${verify ? 'ดูตารางทวนสอบ ' + sectorNames.length + ' สาขา' : 'ดูรายละเอียดผลงาน'} ${icon('arrow-right', 18)}</a>
        ${sampleCount ? `<a class="feature-examples" href="${e(href)}/examples">ดูตัวอย่างจาก ${sampleCount} องค์กร${icon('chevron', 16)}</a>` : ''}
      </div>
    </div>
  </article>`;
}

function verificationRelated() {
  // These are links to existing roles and tools, never extra verification cases.
  const rows = [
    ['r1', 'work', 'ที่ปรึกษาและผู้ทวนสอบ CFO'],
    ['current', 'work', 'ดูแลระบบคุณภาพหน่วยทวนสอบ'],
    ['cases', 'projects', 'พัฒนาเครื่องมือสนับสนุนงานทวนสอบ'],
  ];
  const links = rows
    .map(([id, kind, caption]) => {
      const row = published(kind).find((item) => item.id === id);
      if (!row) return '';
      return `<a href="#${kind}/${id}"><span>${e(caption)}<small>${e(kind === 'work' ? row.tag : row.title)}</small></span></a>`;
    })
    .join('');
  return links
    ? `<section class="related-verification"><h2>ประสบการณ์และระบบที่เกี่ยวข้อง</h2><div>${links}</div></section>`
    : '';
}
function projectCluster(rows, heading = '', base = '#projects', group = null) {
  const spotlight = rows.find((r) => r.id === 'p3');
  const cards = rows.filter((r) => r !== spotlight);
  if (spotlight && cards.length && !heading) {
    const validation = cards.some((r) => r.tag === 'ตรวจสอบความใช้ได้ T-VER');
    const quality = cards.some((r) => r.tag === 'ระบบคุณภาพ');
    heading =
      validation && quality
        ? 'โครงการ T-VER และระบบคุณภาพ'
        : validation
          ? 'ตรวจสอบความใช้ได้ของโครงการ T-VER'
          : 'งานที่เกี่ยวข้อง';
  }
  const header = heading ? `<h2>${e(heading)}<span>${cards.length} ผลงาน</span></h2>` : '';
  return `${spotlight ? projectSpotlight(spotlight, base + '/p3', group) : ''}
    ${
      cards.length
        ? `<section class="project-cluster">${header}
      <div class="project-shelf" data-size="${cards.length === 5 || cards.length === 6 ? 3 : Math.min(cards.length, 4)}">${cards.map((r) => linkedProjectCard(r, base + '/' + r.id)).join('')}</div>
    </section>`
        : ''
    }`;
}
// A single engagement can cover both organisation and product footprints.
// Classify only published consulting work, never training or validation records.
const consultingTypes = [
  { code: 'CFO', name: 'คาร์บอนฟุตพริ้นท์ขององค์กร', symbol: 'briefcase' },
  { code: 'CFP', name: 'คาร์บอนฟุตพริ้นท์ของผลิตภัณฑ์', symbol: 'grid-view' },
  { code: 'T-VER', name: 'โครงการลดก๊าซเรือนกระจกภาคสมัครใจ', symbol: 'seedling' },
];
// กำหนดขอบเขตใน data/projects.js เมื่อโครงการเดียวครอบคลุมหลายประเภท
function consultingScopes(project) {
  if (Array.isArray(project.consultingScopes)) return project.consultingScopes;
  const type = consultingTypes.find(({ code }) => project.tag === 'ที่ปรึกษา ' + code);
  return type ? [type.code] : [];
}
function consultingProjects(rows, code) {
  return rows.filter((r) => consultingScopes(r).includes(code));
}
// ภาพประกอบหมวด T-VER ระหว่างที่ยังไม่มีตัวเลขงานที่ปรึกษา
function cleanEnergyScene() {
  const turbine = (x, y, size, angle) => `
    <g transform="translate(${x} ${y}) scale(${size})" stroke="var(--energy-line)" stroke-width="1.8">
      <path d="M-1.2 0h2.4L3 41h-6Z" fill="#fcfffc"/>
      <g transform="rotate(${angle})" fill="#fcfffc">
        ${[0, 120, 240].map(turn =>
          `<path transform="rotate(${turn})" d="M0 0-1.8-7Q-2.5-10 .5-24L2.4-9Z"/>`
        ).join('')}
      </g>
      <circle r="3.1" fill="#ffca56"/>
    </g>`;
  return `<svg class="consult-energy" viewBox="0 0 196 76" fill="none"
    aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="65" cy="29" r="17" fill="#ffda78"/>
    <path d="M13 32h7a6 6 0 0 1 6-5 10 10 0 0 1 19 0 6 6 0 0 1 6 5h7m5 0h4" stroke="var(--energy-sky)" stroke-width="2"/>
    <path d="M85 10q4 0 6 3 2-3 6-3m-21 8q3 0 5 2 2-2 5-2" stroke="var(--energy-line)" stroke-width="1.7"/>
    <path d="M17 64Q45 37 83 46C129 59 142 29 178 55L189 68H9Z" fill="var(--energy-hill)"/>
    ${turbine(152, 34, 0.72, 8)}
    <path d="M7 68Q39 52 71 56Q96 59 121 51T190 68" fill="var(--energy-field)"/>
    ${turbine(113, 27, 1, -19)}
    <g stroke="var(--energy-line)" stroke-width="2">
      <path fill="var(--energy-tree)" d="M176 61c-12 0-8-23 0-23s12 23 0 23Z"/>
      <path d="M176 68V50m0 7 4-4m-4 1-3-3"/>
      <path d="M12 68a6 6 0 0 1 6-6 8 8 0 0 1 16 1 5 5 0 0 1 5 5m97 0a5 5 0 0 1 5-5 8 8 0 0 1 16-1 6 6 0 0 1 6 6" fill="var(--energy-tree)"/>
      <path d="M49 68V56h5v12m23 0V56h5v12" fill="#fcfffc"/>
      <path d="M36 59 44 37H87L95 59Z" fill="#168b92"/>
      <path d="M41 48h49M58 38l-2.5 20M73 38l2.5 20" stroke="#e1fcf8" stroke-width="1.65"/>
      <path d="M3 68h190m-158 5h15m6 0h4m59 0h26"/>
    </g>
  </svg>`;
}
function consultingSummary(group, selected) {
  const panels = consultingTypes
    .map(({ code, name, symbol }) => {
      const projects = consultingProjects(group.rows, code);
      const cfp = code === 'CFP' && profile.goals.cfp?.consulting;
      const metric = cfp && cfpMetric('consulting', 'ที่ปรึกษา');
      const base = group.href + (selected === code ? '/' + code : '');
      const rows = cfp
        ? cfpItems(cfp.items, projects, base)
        : projects
            .map(
              (p) =>
                `<li><a href="${base}/${e(p.id)}">${e(p.title)}</a></li>`,
            )
            .join('');
      const id = 'consult-' + code.toLowerCase() + '-list';
      const open = rows
        ? `<button type="button" aria-expanded="false" aria-controls="${id}" aria-label="ดูรายการ ${code}"><span>ดูรายการ</span>${icon('chevron', 16)}</button>`
        : '';
      const total = metric
        ? `${metric.value}${metric.ratio}${metric.progress}`
        : projects.length
          ? `<div class="cfp-value">${typedValue('consulting-' + code, projects.length)} <span>ผลงาน</span></div>`
          : '';
      return `<section class="consult-topic${selected === code ? ' is-selected' : ''}" data-consult="${code}">
      <div class="consult-heading"><h2>${icon(symbol, 21)}${code}</h2>${open}</div>
      <p>${name}</p>
      ${total ? `<div class="consult-total">${total}</div>` : ''}
      ${code === 'T-VER' && !total ? cleanEnergyScene() : ''}
      ${rows ? `<div class="consult-details" id="${id}" hidden><ul>${rows}</ul></div>` : ''}
    </section>`;
    })
    .join('');
  return `<section class="goal-band cumulative consult-band" aria-label="สรุปงานที่ปรึกษาคาร์บอน">
    <div class="consult-grid">${panels}</div>
  </section>`;
}
function mountConsulting() {
  const buttons = main.querySelectorAll('.consult-heading button');
  for (const trigger of buttons)
    trigger.onclick = () => {
      for (const button of buttons) {
        const expanded = button.getAttribute('aria-expanded') === 'true';
        const show = button === trigger && !expanded;
        if (expanded === show) continue;
        const list = document.getElementById(button.getAttribute('aria-controls'));
        const label = show ? 'ซ่อนรายการ' : 'ดูรายการ';
        button.setAttribute('aria-expanded', String(show));
        button.setAttribute(
          'aria-label',
          label + ' ' + button.closest('[data-consult]').dataset.consult,
        );
        $('span', button).textContent = label;
        unfold(list, show, (visible) => {
          list.hidden = !visible;
        });
      }
    };
}

function projectCatalogue() {
  const all = published('projects');
  const groups = projectGroups(all);
  const tags = [...new Set(all.map((r) => r.tag).filter(Boolean))];
  const [, mode, slug, scope] = location.hash.slice(1).split('/');
  const group = mode === 'group' && groups.find((g) => g.slug === slug);
  const tag = mode === 'type' && tags.find((t) => encodeURIComponent(t) === slug);
  const gov = mode === 'public-sector' && publicWorks().length > 0;
  const consulting = group?.slug === 'consulting';
  const selected =
    consulting &&
    consultingTypes.some((type) => type.code === scope) &&
    consultingProjects(group.rows, scope).length
      ? scope
      : '';
  const rows = selected
    ? consultingProjects(group.rows, selected)
    : gov
      ? publicWorks()
      : group
        ? group.rows
        : tag
          ? all.filter((r) => r.tag === tag)
          : all;
  const active = gov ? 'public-sector' : group ? group.slug : tag ? 'type' : '';
  const count = `<span class="cert-count" role="status">${rows.length} รายการ</span>`;
  const option = (key, label, route) =>
    `<button type="button" data-filter="${e(key === 'public-sector' ? publicLabel : key)}" data-catalogue="${route}" aria-controls="project-list" aria-pressed="${active === key}">${e(label)}</button>`;
  const picker = consulting
    ? `<select class="type-picker" data-consult-picker aria-label="ประเภทงานที่ปรึกษา">
    <option value="">ทุกประเภท</option>
    ${consultingTypes.map(({ code }) => `<option value="${code}" ${selected === code ? 'selected' : ''} ${consultingProjects(group.rows, code).length ? '' : 'disabled'}>${code}</option>`).join('')}
  </select>`
    : tags.length
      ? `<select class="type-picker" aria-label="ประเภทงานย่อย">
    <option value="">ประเภทย่อย</option>${tags.map((t) => `<option value="${e(t)}" ${t === tag ? 'selected' : ''}>${e(t)}</option>`).join('')}
  </select>`
      : '';
  const nav = `<div class="filters project-filters" role="group" aria-label="เลือกหมวดผลงาน">
    ${option('', 'ทั้งหมด', 'projects')}
    ${groups.map((g) => option(g.slug, g.label, g.href.slice(1))).join('')}
    ${publicWorks().length ? option('public-sector', publicLabel, publicPath) : ''}
  </div>`;
  const label = selected
    ? 'งานที่ปรึกษา ' + selected
    : gov
      ? publicLabel
      : group
        ? group.title
        : tag;
  const base = group
    ? group.href + (selected ? '/' + selected : '')
    : tag
      ? '#projects/type/' + encodeURIComponent(tag)
      : '#projects';
  const results = active
    ? projectCluster(rows, rows.some((r) => r.id === 'p3') ? '' : label, base, group) +
      (group?.slug === 'verification' && hasSectors() ? verificationRelated() : '')
    : groups.map((g) => projectCluster(g.rows, g.slug === 'verification' ? '' : g.title)).join('');
  return `<div class="catalogue-top"><div class="page-head catalogue-head">
    <div><a class="back" href="#home">${icon('arrow-left', 18)} หน้าแรก</a><h1>${titles.projects}${count}</h1></div>
    <div class="catalogue-tools">${picker}</div>
  </div>
  ${!active && typeof careerNav === 'function' ? careerNav(waveAreas(all)) : ''}
  </div>${all.length ? nav + `<div class="cover-note"><span>ภาพปกใช้ประกอบหัวข้องาน เปิดแต่ละรายการเพื่อดูภาพและเอกสารจริง</span><button type="button" data-action="photo-sources">ที่มาของภาพถ่าย</button></div>` : ''}
  ${consulting ? consultingSummary(group, selected) : !active || active === 'verification' ? goalBand(false, active) : ''}
  <div class="gallery catalogue" id="project-list">${results || empty('ยังไม่มีผลงานในหมวดนี้', 'home')}</div>`;
}
function setProjectView(route, fromPicker = false) {
  if (location.hash !== '#' + route) history.pushState(null, '', '#' + route);
  render();
  revealContent($('#project-list'));
  const focus =
    fromPicker || route.startsWith('projects/type/')
      ? $('.catalogue-tools select')
      : $('.project-filters [aria-pressed=true]');
  focus?.focus({ preventScroll: true });
}

// Dated headings stay editable with the same plain-text format as other projects.
function clusterHistory(r) {
  const parts = (r.body || '').trim().split(/\n\s*\n/);
  let timeline = false;
  const html = parts
    .map((part) => {
      const head = part.match(/^## (\d{4}) [|\u00b7] ([^\n]+)\n([\s\S]+)$/);
      if (!head) return paragraphs(part);
      timeline = true;
      return `<section class="cluster-year">
      <h2><span>${e(head[1])}</span>${e(head[2])}</h2>
      <p>${e(head[3])}</p>
    </section>`;
    })
    .join('');
  const job = published('work').find((job) => job.id === 'r4' && job.tag === 'สถาบันอาหาร');
  return `<div class="cluster-history prose">
    ${html}
    ${timeline ? '<small>จำนวนรายการนับตามทะเบียนของแต่ละกิจกรรม ผู้ประกอบการหนึ่งรายอาจเข้าร่วมได้หลายกิจกรรม</small>' : ''}
    ${job ? `<a class="source-link" href="#work/r4">ประสบการณ์ที่สถาบันอาหาร ${icon('arrow-right', 17)}</a>` : ''}
  </div>`;
}

// จับคู่ภาพกับคลิปตามรหัสไฟล์ เพื่อให้ลิงก์ยังตรงเมื่อแก้คำบรรยายหรือซ่อนภาพ
function setCarbonLessons(project) {
  if (project.id !== 'ghg-lessons' || !project.gallery?.length) return '';
  const videos = {
    'set-module1': ['Module 1', 'S0eAXQvEGzY', 'ดูบทที่ 1 บน YouTube'],
    'set-module2': ['Module 2', 'AlB6WXv_sCo', 'ดูบทที่ 2 บน YouTube'],
    'set-flow': ['ตัวอย่างจากบทที่ 2', 'AlB6WXv_sCo&t=1024s', 'ดูช่วงนี้ที่ 17:04'],
  };
  const photos = project.gallery;
  if (!photos.some(([id]) => id === project.cover) ||
      !photos.every(([id]) => Object.hasOwn(videos, id) && assets[id])) return '';
  const cards = photos.map(([id, caption], index) => {
    const [chapter, video, link] = videos[id];
    const url = 'https://www.youtube.com/watch?v=' + video;
    return `<figure class="lesson-frame${id === 'set-flow' ? ' lesson-example' : ''}">
      <button type="button" class="lesson-zoom${index === 0 ? ' talk-evidence' : ''}" data-item="ghg-lessons" data-file="${id}" aria-label="ขยายภาพ ${e(caption)}">
        <img src="${assets[id]}" alt="${e(caption)}">
      </button>
      <figcaption>
        <span>${chapter}</span>
        <h3>${e(caption)}</h3>
        <a href="${e(url)}" target="_blank" rel="noopener noreferrer">${link}</a>
      </figcaption>
    </figure>`;
  });
  return `<section class="lesson-media" aria-label="บทเรียน SETCarbon">
    <div class="lesson-frames">${cards.join('')}</div>
    <p class="lesson-credit">ภาพจากวิดีโอของตลาดหลักทรัพย์แห่งประเทศไทย | ช่อง SET Thailand</p>
  </section>`;
}
