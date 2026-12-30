// ประวัติการศึกษา
// Keep the existing editor fields, bookmarks and #education/<id> links.
function courseInfo(r) {
  const title = r.title.trim();
  const level = /ดุษฎีบัณฑิต|ปริญญาเอก/.test(title)
    ? 'ปริญญาเอก'
    : /มหาบัณฑิต|ปริญญาโท/.test(title)
      ? 'ปริญญาโท'
      : /ปริญญาตรี|^(?!ประกาศนียบัตร)\S+บัณฑิต(?:\s|$)/.test(title)
        ? 'ปริญญาตรี'
        : '';
  const field =
    title
      .replace(/^(?!ประกาศนียบัตร)\S*บัณฑิต\s+(?:สาขา(?:วิชา)?)?/, '')
      .replace(/\s+ระดับปริญญา(ตรี|โท|เอก)$/, '')
      .trim() || title;
  const date = (r.date || '').trim();
  const year = date.match(/^(?:เริ่ม(?:ปี)?\s*)?(\d{4})(?:\s*[–-]\s*(\d{4}|ปัจจุบัน))?$/);
  const status =
    ['สำเร็จการศึกษา', 'กำลังศึกษา'].find((t) => t === r.body || t === date) ||
    (year?.[2] === 'ปัจจุบัน' ? 'กำลังศึกษา' : '');
  return { r, field, level, status, year: year?.[1] || '', end: year?.[2] || '', date };
}

function educationPage(active) {
  const courses = published('education')
    .map(courseInfo)
    .sort((a, b) => (Number(a.year) || 10000) - (Number(b.year) || 10000));
  const levels = ['ปริญญาตรี', 'ปริญญาโท', 'ปริญญาเอก'].filter((name) =>
    courses.some((c) => c.level === name),
  );
  const research = published('projects').find((r) => r.id === 'p7' && r.tag === 'งานวิจัย');
  const thesis =
    research && courses.some((c) => c.r.id === 'r6' && c.field.includes('อาชีวอนามัย'))
      ? research
      : null;
  const registry = published('projects').find((r) => r.id === 'p1' && r.title.includes('ทะเบียน'));
  const more = published('certificates').length
    ? '<a class="study-more" href="#certificates">ใบรับรองและการอบรม ' +
      icon('arrow-right', 19) +
      '</a>'
    : '';
  function entry({ r, field, level, year, end, date, status }) {
    const selected = active === r;
    const completed = status === 'สำเร็จการศึกษา';
    const when = year
      ? `<b>${year}${end && end !== 'ปัจจุบัน' ? ' – ' + end : ''}</b>`
      : date === 'กำลังศึกษา'
        ? 'ปัจจุบัน'
        : date !== status
          ? e(date)
          : '';
    const detail = status || (r.id === 'r6' && thesis ? 'งานวิจัย VR' : '');
    const note = r.body && r.body !== status ? paragraphs(r.body) : '';
    const skills = (r.skills || '')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const fullTitle = field !== r.title && !/\s+ระดับปริญญา(ตรี|โท|เอก)$/.test(r.title);
    return `<li class="course" data-level="${level}" data-course="${r.id}">
      <h2><button class="course-button" aria-expanded="${selected}" aria-controls="course-${r.id}" type="button">
        <span class="course-date">${when}</span><span class="course-node" aria-hidden="true"></span>
        <span class="course-copy${r.skillFocus ? ' has-focus' : ''}">
          <strong>${e(field)}</strong>
          ${r.skillFocus ? `<span class="course-focus">${e(r.skillFocus)}</span>` : ''}
          ${level ? `<span class="course-level">${level}</span>` : ''}
          <span class="course-campus">${e(r.tag)}</span>
          <span class="course-status ${completed ? 'completed' : ''}">${completed ? icon('checkmark', 16) : ''}${detail}</span>
        </span>
        <span class="course-arrow">${icon('chevron', 19)}</span>
      </button></h2>
      <div class="course-info" id="course-${r.id}" ${selected ? '' : 'hidden'}>
        ${fullTitle ? `<p class="course-full">${e(r.title)}</p>` : ''}
        ${year && !completed ? `<p>${end ? e(date) : 'เริ่มศึกษาในปี ' + year}</p>` : ''}
        ${note}
        ${
          skills.length || r.application
            ? `<dl class="study-skills">
          ${skills.length ? `<dt>ทักษะที่ได้รับ</dt><dd><ul>${skills.map((skill) => `<li>${e(skill)}</li>`).join('')}</ul></dd>` : ''}
          ${r.application ? `<dt>ตัวอย่างการนำไปใช้</dt><dd>${e(r.application)}</dd>` : ''}
        </dl>`
            : ''
        }
        ${thumb(r) ? `<button class="full-image" data-file="original" data-item="${r.id}" aria-label="ขยายภาพประกอบ ${e(r.title)}">${image(r, 'full-cover')}</button>` : ''}
        <div class="course-actions">
          ${r.id === 'r6' && thesis ? `<a href="#projects/p7">ดูงานวิจัย VR</a>` : ''}
          ${r.id === 'r7' && registry && r.application?.includes('ทะเบียนคาร์บอน') ? `<a href="#projects/p1">ดูระบบติดตามทะเบียน</a>` : ''}

          ${saveBtn(r)}
        </div>
      </div>
    </li>`;
  }
  return `<div class="education-spread">
    <header class="study-intro">
      ${courses.length && assets.fieldwork ? `<img class="study-watermark" src="${assets.fieldwork}" width="1568" height="1044" alt="" aria-hidden="true">` : ''}
      <div class="study-cover">
        <a class="back" href="#home">${icon('arrow-left', 17)} หน้าแรก</a>
        <h1>ประวัติการศึกษา</h1>
        <p>มกรธวัช นิธิวริศวรกุล</p>
      </div>
    </header>
    <section class="study-timeline" aria-label="ประวัติการศึกษา">
      <div class="study-controls">
        ${
          courses.length
            ? `<div class="study-filters" role="group" aria-label="กรองตามระดับการศึกษา">
          ${['', ...levels].map((name) => `<button type="button" data-degree="${name}" aria-pressed="${!name}" aria-controls="study-records">${name || 'ทั้งหมด'} <span>${courses.filter((c) => !name || c.level === name).length}</span></button>`).join('')}
        </div>`
            : ''
        }

      </div>
      ${courses.length ? `<ol class="study-records" id="study-records">${courses.map(entry).join('')}</ol>` : '<p class="study-empty">ยังไม่มีประวัติการศึกษา</p>'}
      <nav class="study-links" aria-label="ผลงานและหลักสูตรที่เกี่ยวข้อง">
        ${thesis ? `<a class="study-research" href="#projects/p7"><span>หัวข้อวิทยานิพนธ์</span><b>${e(thesis.title)}</b></a>` : ''}
        ${more}
      </nav>
    </section>
  </div>`;
}

function mountEducation(active) {
  const list = $('.study-records');
  if (!list) return;
  const rows = [...list.children];
  const filters = [...main.querySelectorAll('[data-degree]')];
  const updateRoute = typeof mountStudyRoute === 'function' ? mountStudyRoute(list, rows) : null;
  const setOpen = (row, open) => {
    $('.course-button', row).setAttribute('aria-expanded', String(open));
    $('.course-info', row).hidden = !open;
  };
  // Update the deep link in place so reading a programme never resets the scroll position.
  function route(row) {
    const id = row?.dataset.course;
    history.replaceState(null, '', id ? '#education/' + id : '#education');
    document.title = (id ? find(id).title : titles.education) + ' | Makorntawat N.';
  }
  function showLevel(name) {
    for (const btn of filters)
      btn.setAttribute('aria-pressed', String(btn.dataset.degree === name));
    const visible = [];
    for (const row of rows) {
      row.hidden = !!name && row.dataset.level !== name;
      if (!row.hidden) visible.push(row);
      row.classList.remove('end-of-line');
    }
    visible.at(-1)?.classList.add('end-of-line');
    updateRoute?.(visible);
  }
  showLevel('');
  for (const btn of filters)
    btn.onclick = () => {
      if (btn.getAttribute('aria-pressed') === 'true') return;
      showLevel(btn.dataset.degree);
      const current = rows.find((row) => !$('.course-info', row).hidden);
      if (current?.hidden) {
        setOpen(current, false);
        route(null);
      }
      revealContent(list);
    };
  for (const row of rows) {
    const toggle = $('.course-button', row);
    toggle.onclick = () => {
      const opening = $('.course-info', row).hidden;
      for (const other of rows) setOpen(other, opening && other === row);
      route(opening ? row : null);
      if (opening) {
        row.scrollIntoView({ block: 'nearest' });
        revealContent($('.course-info', row));
      }
    };
  }
  if (active) {
    const row = rows.find((el) => el.dataset.course === active.id);
    // File reload can restore the previous scroll position after the initial script.
    const reveal = () =>
      requestAnimationFrame(() => {
        if (row?.isConnected && !$('.course-info', row).hidden)
          row.scrollIntoView({ block: 'nearest' });
      });
    if (document.readyState === 'complete') reveal();
    else window.addEventListener('load', () => document.fonts.ready.then(reveal), { once: true });
  }
}
