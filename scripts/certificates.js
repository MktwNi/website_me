// หมวดหลักสูตร การค้นหา และการกรองใบรับรอง
// Keep the original tags on certificates. The index only groups them for navigation.
const courseView = { query: '', year: '', mode: 'grid', group: '' };
const employmentTag = 'ใบรับรองการทำงาน';
const courseFamilies = [
  {
    id: 'climate',
    label: 'คาร์บอนและความยั่งยืน',
    mark: 'leaf',
    tags: ['คาร์บอน', 'T-VER', 'Climate Finance', 'ความยั่งยืน'],
  },
  {
    id: 'safety',
    label: 'มาตรฐานและความปลอดภัย',
    mark: 'shield-check',
    tags: ['ระบบมาตรฐาน', 'ความปลอดภัย'],
  },
  {
    id: 'business',
    label: 'ธุรกิจและดิจิทัล',
    mark: 'line-chart',
    tags: ['วิเคราะห์ธุรกิจ', 'ข้อมูลและ AI', 'การบริหารและการสื่อสาร'],
  },
  {
    id: 'employment',
    label: employmentTag,
    mark: 'briefcase',
    tags: [employmentTag],
    direct: true,
  },
];
const extraCourses = { id: 'other', label: 'หัวข้ออื่น ๆ', mark: 'open-book' };
const courseTag = (row) => row.tag || 'ไม่ระบุหมวด';
const courseFamily = (tag) => courseFamilies.find((g) => g.tags.includes(tag)) || extraCourses;
const courseTopicLabel = (tag) => (tag === 'คาร์บอน' ? 'คาร์บอนฟุตพริ้นท์และ LCA' : tag);
function courseSections(tags) {
  const groups = courseFamilies.map((g) => ({
    ...g,
    // Single-topic categories open directly, even before their first document.
    tags: g.direct ? g.tags : g.tags.filter((t) => tags.includes(t)),
  }));
  groups.push({ ...extraCourses, tags: tags.filter((t) => courseFamily(t) === extraCourses) });
  return groups.filter((g) => g.tags.length);
}
function courseSelected(row) {
  return courseView.group
    ? courseFamily(courseTag(row)).id === courseView.group
    : !filter || courseTag(row) === filter;
}
function courseMenu(groups) {
  return `<div class="course-tags">
    <button data-filter="">${icon('medal', 20)}<span>ทั้งหมด</span><small></small></button>
    ${groups
      .map(
        (g) =>
          g.direct
            ? `<button class="course-toggle" data-filter="${e(g.tags[0])}">${icon(g.mark, 20)}<span>${e(g.label)}</span><small></small></button>`
            : `<div class="course-family">
      <button class="course-toggle" data-family="${g.id}" aria-expanded="false" aria-controls="topics-${g.id}">
        ${icon(g.mark, 20)}<span>${g.label}</span><small></small>${icon('chevron', 16)}
      </button>
      <div id="topics-${g.id}" class="course-children" hidden>
        <button data-course-group="${g.id}">ทุกหัวข้อในหมวดนี้</button>
        ${g.tags.map((tag) => `<button data-filter="${e(tag)}"><span>${e(courseTopicLabel(tag))}</span><small></small></button>`).join('')}
      </div>
    </div>`,
      )
      .join('')}
  </div>`;
}
// Use the same menu and focusable controls in the sidebar and the mobile dropdown.
const compactCourses = matchMedia('(max-width:880px)');
function placeCourseMenu() {
  const root = $('.course-index', main);
  if (!root) return;
  const mobile = $('.course-topic', root);
  mobile.open = false;
  (compactCourses.matches ? mobile : $('.course-side', root)).append($('.course-tags', root));
}
compactCourses.addEventListener('change', placeCourseMenu);
document.addEventListener('click', (event) => {
  const picker = document.querySelector('.course-topic[open]');
  if (picker && !picker.contains(event.target)) picker.open = false;
});
function courseYear(row) {
  return (row.date || '').match(/\b(?:19|20|24|25|26)\d{2}\b/g)?.at(-1) || '';
}
function courseMatches(rows) {
  const terms = courseView.query.trim().toLocaleLowerCase('th').split(/\s+/).filter(Boolean);
  return rows.filter((row) => {
    if (courseView.year && courseYear(row) !== courseView.year) return false;
    if (!terms.length) return true;
    const text = [row.title, row.issuer, row.course, row.tag, row.date, row.skills, row.application, row.body]
      .join(' ')
      .toLocaleLowerCase('th');
    return terms.every((word) => text.includes(word));
  });
}
function courseAlbum() {
  const photos = published('certificates').filter((r) => thumb(r));
  return page === 'certificates' ? courseMatches(photos).filter(courseSelected) : photos;
}

// Fine linework inspired by the engraved borders of paper credentials.
function courseBanner(total, count) {
  const threads = Array.from(
    { length: 30 },
    (_, i) =>
      `<path d="M0 ${116 + i * 4} C230 ${271 - i * 5} 289 ${-110 + i * 8} 490 ${58 + i * 4} S755 ${199 - i * 7} 950 ${-55 + i * 5}"/>`,
  ).join('');
  const die = Array.from(
    { length: 36 },
    (_, i) => `<ellipse rx="7.5" ry="21" cy="-39" transform="rotate(${i * 10})"/>`,
  ).join('');
  return `<header class="course-banner">
    <svg class="course-waves" aria-hidden="true" viewBox="0 0 900 180" preserveAspectRatio="none" fill="none">
      <defs><linearGradient id="thread"><stop stop-color="#84ede4" stop-opacity="0"/><stop offset=".42" stop-color="#72dfcf" stop-opacity=".53"/><stop offset="1" stop-color="#cffcf1" stop-opacity=".72"/></linearGradient></defs>
      <g stroke="url(#thread)" stroke-width=".68">${threads}</g>
      <path d="M40 196C365 159 272 -106 568 90S798 75 951 31" stroke="#eacc89" opacity=".8"/>
    </svg>
    <div class="course-heading">
      <div><a class="back" href="#home">${icon('arrow-left', 17)} หน้าแรก</a>
        </div>
      <h1>${titles.certificates}</h1>
      <p><span>${total} รายการ</span><span>${count} หมวดหลัก</span></p>
    </div>
    <svg class="course-seal" aria-hidden="true" viewBox="-72 -66 144 177" fill="none">
      <defs>
        <linearGradient id="foil" x1="0" y1="0" x2=".8" y2="1">
          <stop stop-color="#ffe7a4"/><stop offset=".22" stop-color="#edc370"/><stop offset=".45" stop-color="#fff2c8"/><stop offset=".72" stop-color="#d6a451"/><stop offset="1" stop-color="#ffe6a2"/>
        </linearGradient>
        <linearGradient id="silk" x2=".7" y2="1">
          <stop stop-color="#033041"/><stop offset=".56" stop-color="#037973"/><stop offset="1" stop-color="#30b6a1"/>
        </linearGradient>
      </defs>
      ${[1, -1]
        .map(
          (d) => `<g transform="scale(${d} 1) rotate(21)">
        <path fill="url(#silk)" d="M-22 30H21V110L0 96L-22 110Z"/>
        <path stroke="#f8d588" stroke-width="1.4" d="M-18 50V107M17 50V107"/>
      </g>`,
        )
        .join('')}
      <circle r="55" fill="#0b3948"/>
      <g stroke="url(#foil)" stroke-width="1.35">${die}</g>
      <circle r="46" stroke="#ffdd91" stroke-width="1"/>
      <circle r="42" fill="url(#foil)"/>
      <circle r="39" stroke="#a77531" stroke-width=".75"/>
      <circle r="36" fill="#fff9e9"/>
      <circle r="32" stroke="#c19a52" stroke-width="1.7" stroke-dasharray="1 3.19"/>
      <image x="-24" y="-18" width="48" height="36" href="${assets.logo}"/>
    </svg>
  </header>`;
}
function courseIndex() {
  const rows = published('certificates');
  const tags = [...new Set(rows.map(courseTag))];
  const groups = courseSections(tags);
  if (!groups.some((g) => g.id === courseView.group)) courseView.group = '';
  const years = [...new Set(rows.map(courseYear).filter(Boolean))].sort().reverse();
  if (!groups.some((g) => g.tags.includes(filter))) filter = '';
  if (!years.includes(courseView.year)) courseView.year = '';
  const option = (val, label) => `<option value="${e(val)}">${e(label || val)}</option>`;
  const switcher = (mode, label) =>
    `<button type="button" data-course-view="${mode}" aria-label="${label}" title="${label}">${icon(mode + '-view', 21)}</button>`;
  const banner = courseBanner(rows.length, groups.length);
  if (!rows.length) return banner + empty('ยังไม่มีรายการในหมวดนี้', 'home');
  return `${banner}<div class="course-index">
    <aside class="course-side" aria-label="หมวดหมู่หลักสูตรและใบรับรอง">
      <h2>หมวดหมู่</h2>
      ${courseMenu(groups)}
    </aside>
    <section class="course-results" aria-label="รายการหลักสูตรและใบรับรอง">
      <div class="course-tools">
        <label class="course-query">${icon('search', 20)}
          <input type="search" autocomplete="off" aria-label="ค้นหาชื่อ หน่วยงาน หรือทักษะ" placeholder="ค้นหาชื่อ หน่วยงาน หรือทักษะ" value="${e(courseView.query)}">
        </label>
        <details class="course-topic">
          <summary aria-label="หมวดหมู่หลักสูตรและใบรับรอง"><span></span>${icon('chevron', 17)}</summary>
        </details>
        <label class="course-select course-year">${icon('calendar', 18)}
          <select aria-label="ปีที่ได้รับ">${option('', 'ทุกปี') + years.map((y) => option(y)).join('')}</select>${icon('chevron', 17)}
        </label>
        <div class="course-switch" role="group" aria-label="รูปแบบการแสดงผล">
          ${switcher('grid', 'แสดงแบบตาราง')}${switcher('list', 'แสดงแบบรายการ')}
        </div>
      </div>
      <div class="course-summary"><span role="status" class="course-counter"></span><button type="button">${icon('cross-mark', 16)} ล้างตัวกรอง</button></div>
      <div class="certificates">${rows.map(certificateCard).join('')}</div>
      <div class="course-empty" hidden></div>
    </section>
  </div>`;
}
function mountCourses() {
  const root = $('.course-index', main);
  if (!root) return;
  placeCourseMenu();
  const grid = $('.certificates', root),
    query = $('.course-query input', root);
  const topic = $('.course-topic', root),
    year = $('.course-year select', root);
  const summary = $('.course-summary', root);
  const tags = [...root.querySelectorAll('[data-filter]')];
  const groups = [...root.querySelectorAll('[data-family]')];
  const views = [...root.querySelectorAll('[data-course-view]')];
  // Keep the decoded originals while narrowing the collection on each keystroke.
  const rows = published('certificates');
  const cards = new Map(rows.map((r, i) => [r, grid.children[i]]));
  const currentFamily = () => courseView.group || (filter && courseFamily(filter).id);
  function disclose(id) {
    for (const button of groups) {
      const expanded = button.dataset.family === id;
      button.setAttribute('aria-expanded', expanded);
      button.nextElementSibling.hidden = !expanded;
    }
  }
  function layout() {
    grid.classList.toggle('course-list', courseView.mode === 'list');
    for (const b of views) b.setAttribute('aria-pressed', b.dataset.courseView === courseView.mode);
  }
  // Switch the results immediately. Only the leading cards move, even in the full album.
  const swapping = new Set();
  function switchResults(from) {
    for (const motion of swapping) motion.cancel();
    swapping.clear();
    if (!from || !allowEntry.matches || !grid.animate) return;
    const targets = grid.hidden
      ? [$('.course-empty', root)]
      : Array.from(grid.children).slice(0, 9);
    targets.forEach((card, i) => {
      const motion = card.animate(
        [
          { opacity: 0.36, translate: from },
          { opacity: 1, translate: 'none' },
        ],
        {
          id: 'course-swap',
          duration: 185,
          delay: Math.min(i, 4) * 14,
          fill: 'backwards',
          easing: 'cubic-bezier(.22,.7,.3,1)',
        },
      );
      swapping.add(motion);
      motion.onfinish = motion.oncancel = () => swapping.delete(motion);
    });
  }
  function update(from) {
    year.value = courseView.year;
    const matches = courseMatches(rows);
    const visible = matches.filter(courseSelected);
    const active = currentFamily();
    const family = groups.find((b) => b.dataset.family === courseView.group);
    const label = family ? $('span', family).textContent : courseTopicLabel(filter);
    $('summary span', topic).textContent = label || 'ทุกหมวด';
    $('summary', topic).setAttribute('aria-label', 'หมวดหมู่หลักสูตรและใบรับรอง | ' + (label || 'ทุกหมวด'));
    for (const b of groups) {
      const id = b.dataset.family;
      b.classList.toggle('selected-family', active === id);
      $('small', b).textContent = matches.filter(
        (r) => courseFamily(courseTag(r)).id === id,
      ).length;
      $('[data-course-group]', b.parentElement).setAttribute(
        'aria-pressed',
        id === courseView.group,
      );
    }
    for (const b of tags) {
      const tag = b.dataset.filter;
      b.setAttribute('aria-pressed', !courseView.group && tag === filter);
      $('small', b).textContent = tag
        ? matches.filter((r) => courseTag(r) === tag).length
        : matches.length;
    }
    summary.hidden = !(label || courseView.year || courseView.query.trim());
    $('.course-counter', root).textContent =
      (label ? label + ' | ' : '') + visible.length + ' รายการ';
    const emptyState = $('.course-empty', root);
    emptyState.hidden = visible.length > 0;
    if (!visible.length) {
      const noLetters = filter === employmentTag && !rows.some((r) => courseTag(r) === employmentTag);
      emptyState.innerHTML = noLetters
        ? `${icon('briefcase', 32)}<h2>ยังไม่มีใบรับรองการทำงานที่เผยแพร่</h2><a class="back" href="#work">ดูประสบการณ์ทำงาน</a>`
        : `${icon('search', 32)}<h2>ไม่พบรายการที่ตรงกัน</h2><p>ลองค้นหาด้วยคำอื่น หรือเลือกหมวดหมู่และปีใหม่</p>`;
    }
    grid.hidden = !visible.length;
    if (
      visible.length !== grid.children.length ||
      visible.some((row, i) => grid.children[i] !== cards.get(row))
    ) {
      grid.replaceChildren(...visible.map((row) => cards.get(row)));
    }
    switchResults(from);
  }
  function toResults() {
    if (root.getBoundingClientRect().top < $('#bar').offsetHeight)
      root.scrollIntoView({ block: 'start' });
  }
  function closePicker() {
    topic.open = false;
    $('summary', topic).focus({ preventScroll: true });
  }
  root.addEventListener('animationend', (event) => {
    if (event.animationName === 'course-choice')
      event.target.style.removeProperty('--choice-shift');
  });
  for (const b of groups)
    b.onclick = () => {
      disclose(b.getAttribute('aria-expanded') === 'true' ? '' : b.dataset.family);
    };
  for (const b of root.querySelectorAll('[data-filter],[data-course-group]'))
    b.onclick = (event) => {
      event.stopPropagation();
      const previous = $('.course-tags [aria-pressed=true]', root);
      const shift =
        previous?.parentElement === b.parentElement ? previous.offsetTop - b.offsetTop : 0;
      if (previous !== b) b.style.setProperty('--choice-shift', shift + 'px');
      filter = b.dataset.filter || '';
      courseView.group = b.dataset.courseGroup || '';
      disclose(currentFamily());
      if (topic.open) closePicker();
      if (previous !== b) update(shift > 0 ? '0 -8px' : '0 8px');
      toResults();
    };
  topic.ontoggle = () => {
    if (!topic.open) return;
    disclose(currentFamily());
    const menu = $('.course-tags', topic);
    if (
      menu &&
      menu.getBoundingClientRect().top + 460 > innerHeight &&
      root.getBoundingClientRect().top > $('#bar').offsetHeight
    ) {
      root.scrollIntoView({ block: 'start' });
    }
  };
  topic.onkeydown = (event) => {
    if (event.key === 'Escape' && topic.open) {
      event.preventDefault();
      closePicker();
    }
  };
  topic.onfocusout = (event) => {
    if (event.relatedTarget && !topic.contains(event.relatedTarget)) topic.open = false;
  };
  year.onchange = () => {
    courseView.year = year.value;
    update('0 8px');
    toResults();
  };
  query.oninput = () => {
    courseView.query = query.value;
    update();
    toResults();
  };
  $('.course-summary button', root).onclick = () => {
    filter = courseView.group = courseView.year = courseView.query = query.value = '';
    disclose('');
    update('0 8px');
    query.focus({ preventScroll: true });
  };
  for (const button of views)
    button.onclick = () => {
      if (button.dataset.courseView === courseView.mode) return;
      courseView.mode = button.dataset.courseView;
      write('course-view', courseView.mode);
      layout();
      toResults();
      switchResults(courseView.mode === 'list' ? '8px 0' : '-8px 0');
    };
  disclose(currentFamily());
  layout();
  update();
}
