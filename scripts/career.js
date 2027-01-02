// ประวัติการทำงาน
// Work photos belong to the position itself. Project covers stay on the
// related links and must never substitute for missing workplace evidence.
const careerLinks = new Map([
  [
    'current',
    ['p3', 'quality', 'cases', 'gcc-operations', 'green-skills', 'gcc-four', 'gcc-verification'],
  ],
  ['r0', ['ghg-platform', 'report-uat', 'erp', 'nakhon-nayok', 'sa-kaeo']],
  ['r1', ['cfo-build', 'solar-roof', 'solar-pond', 'biomass']],
  ['r2', ['p2', 'gulf-safety']],
  ['r4', ['sme-cluster']],
]);

// The first link is the course's original project. An editor can replace or clear it.
const certificateWorkLinks = new Map([['cert-safety-height', ['p2', 'r3', 'r2']]]);
function certificateWorkIds(course) {
  if (!course.skillWork) return [];
  const links = certificateWorkLinks.get(course.id);
  return links?.[0] === course.skillWork ? links : [course.skillWork];
}

function careerProjects(job) {
  const portfolio = published('projects');
  const ids = careerLinks.get(job.id) || [];
  return ids.map((id) => portfolio.find((row) => row.id === id)).filter(Boolean);
}

// Keep the two responsibilities together when the combined title wraps.
const careerTitle = (job) =>
  e(job.title).replace(/(และหัวหน้า.+)$/, '<span class="job-part">$1</span>');

function careerAlbum(job) {
  const rest = (job.gallery || []).filter(([id]) => id !== job.cover && assets[id]);
  return [['original', job.photoCaption || job.title], ...rest];
}

function careerPhoto(job, detail = false) {
  const src = thumb(job);
  if (!src) return '';
  const label = e(job.photoCaption || '');
  const img = `<img class="job-photo${job.cover === 'job-guidance' ? ' job-training-photo' : ''}" src="${src}" alt="${detail ? '' : label}">`;
  if (!detail) return img;
  const count = careerAlbum(job).length;
  return `<figure><button data-file="original" data-item="${e(job.id)}" aria-label="ขยายภาพ ${label || e(job.title)}${count > 1 ? ' ทั้งหมด ' + count + ' ภาพ' : ''}">
      ${img}${count > 1 ? `<span class="job-count">ดูทั้ง ${count} ภาพ ${icon('arrow-right', 16)}</span>` : ''}
    </button>
    ${label ? `<figcaption>${label}</figcaption>` : ''}</figure>`;
}

// Keep the previous/next links in the same order as the timeline, even
// after the editor inserts a past assignment at the front of the list.
function careerJobs() {
  const jobs = published('work');
  const current = jobs.findIndex((row) => row.date?.includes('ปัจจุบัน'));
  if (current > 0) jobs.unshift(...jobs.splice(current, 1));
  return jobs;
}

function affiliationSection() {
  const rows = profile.affiliations;
  if (!rows.length) return '';
  return `<section class="affiliations" tabindex="-1" aria-labelledby="affiliations-title">
    <div class="affiliation-title">
      <h2 id="affiliations-title">หน่วยทวนสอบที่สังกัด <span>${rows.length} แห่ง</span></h2>
      ${page !== 'projects' && hasSectors() ? `<a href="#projects/p3">ดูบทบาทใน 13 สาขา ${icon('arrow-right', 17)}</a>` : ''}
    </div>
    <ul>${rows
      .map(
        (row) => `<li>
      <div class="affiliation-meta"><span>บุคลากร${e(row.type)}</span><span>เริ่มสังกัดปี ${e(row.since)}</span></div>
      <h3>${e(row.name)}</h3>
      <p class="affiliation-role">${e(row.role)}</p>
      ${row.detail ? `<p>${e(row.detail)}</p>` : ''}
    </li>`,
      )
      .join('')}</ul>
  </section>`;
}

function affiliationCV() {
  if (!profile.affiliations.length) return '';
  return `<section class="cv-affiliations"><h3>หน่วยทวนสอบที่สังกัดในปัจจุบัน</h3>
    ${profile.affiliations
      .map(
        (row) => `<p>
      <b>${e(row.name)}</b>
      <span>บุคลากร${e(row.type)} | ${e(row.role)}</span>
      <span>เริ่มสังกัดปี ${e(row.since)}</span>
    </p>`,
      )
      .join('')}
  </section>`;
}

function affiliationNote(job) {
  // Current appointments are independent of the end date of a staff position.
  if (!job.tag || job.date?.includes('ปัจจุบัน')) return '';
  const match = profile.affiliations.find(
    (row) => row.type === 'ภายนอก' && (row.name === job.tag || row.name.startsWith(job.tag + ' (')),
  );
  if (!match) return '';
  return `<p class="affiliation-note">ปัจจุบันยังร่วมงานกับ ${e(match.name)} ในฐานะบุคลากรภายนอก ทำหน้าที่${e(match.role)}
    <a href="#work/affiliations">ดูหน่วยทวนสอบที่สังกัด ${icon('arrow-right', 16)}</a></p>`;
}

// Only show the comparison while both source stories are public.
function careerComparison() {
  const community = published('education').some((r) => r.id === 'r5');
  const verification = published('projects').some((r) => r.id === 'p3');
  if (!community || !verification || !assets['career-public-health'] || !assets['career-verifier']) return '';
  return `<div class="career-compare">
      <img src="${assets['career-verifier']}" alt="ภาพจำลองมกรในชุดผู้ทวนสอบคาร์บอน สวมหมวกนิรภัยและเสื้อสะท้อนแสง ยืนถือแฟ้มเอกสารในโรงงาน">
      <img class="career-community" src="${assets['career-public-health']}" alt="ภาพจำลองมกรในชุดเจ้าหน้าที่สาธารณสุขลงพื้นที่ชุมชน">
      <span class="career-then">สาธารณสุขชุมชน</span>
      <span class="career-now">ผู้ทวนสอบคาร์บอน</span>
      <input type="range" min="0" max="100" value="50" title="เลื่อนเพื่อเปรียบเทียบภาพ"
        aria-label="เลื่อนซ้ายเพื่อดูงานทวนสอบ เลื่อนขวาเพื่อดูงานสาธารณสุข">
      <span class="career-divider" aria-hidden="true">
        <span>${icon('chevron', 24)}${icon('chevron', 24)}</span>
      </span>
      <span class="career-disclosure">ภาพจำลองด้วย AI</span>
    </div>
    <div class="career-lead">
      <h2>จากสาธารณสุขชุมชน<span>สู่การทวนสอบคาร์บอน</span></h2>
      <p>ตอนเรียนสาธารณสุข ผมทำสื่อให้ผู้สูงอายุที่บางกะพี้ ต่อมาผมดูแลความปลอดภัยในงานสายส่งไฟฟ้า และพัฒนาระบบติดตามงานขายให้ทีมธุรกิจ วันนี้ผมนำทีมทวนสอบข้อมูลคาร์บอนในโรงงาน</p>
    </div>`;
}

function mountCareerComparison() {
  const slider = $('.career-compare input', main);
  if (!slider) return;
  // Mouse, touch and keyboard all update the same native range control.
  function update() {
    const share = slider.valueAsNumber;
    slider.parentElement.style.setProperty('--split', share + '%');
    slider.setAttribute('aria-valuetext', `งานสาธารณสุข ${share}% งานทวนสอบ ${100 - share}%`);
  }
  slider.oninput = update;
  update();
}

function careerIndex() {
  const [featured, ...rest] = careerJobs();
  const heading = `<header class="job-heading">
    <a class="back" href="#home">${icon('arrow-left', 18)} หน้าแรก</a>
    <h1>${titles.work}</h1>
    <div><button class="job-cv" data-action="cv">${icon('open-book', 19)} ประวัติย่อ</button>
    </div>
  </header>`;
  if (!featured)
    return `<div class="job-index">${heading}${affiliationSection()}${empty('ยังไม่มีประสบการณ์ทำงานในหมวดนี้', 'home')}</div>`;
  const heroPhoto = careerPhoto(featured);
  const row = (job) => {
    const photo = careerPhoto(job);
    const summary = job.summary || job.body?.split('\n')[0]?.replace(/^## /, '');
    return `<li><a class="job-link" href="#work/${e(job.id)}">
      <span class="job-when">${e(job.date)}</span>
      ${photo ? `<div class="job-thumb">${photo}</div>` : ''}
      <div class="job-copy">
        <h2>${e(job.title)}</h2>
        ${job.tag ? `<p class="job-org">${e(job.tag)}</p>` : ''}
        ${summary ? `<p class="job-brief">${e(summary)}</p>` : ''}
      </div>
    </a></li>`;
  };
  const comparison = careerComparison();
  return `<div class="job-index">
    ${heading}
    <div class="${comparison ? 'career-opening' : ''}">
      ${comparison}
      <a class="job-feature${heroPhoto ? '' : ' no-photo'}" href="#work/${e(featured.id)}">
        ${heroPhoto}
        ${heroPhoto && /^ภาพหน้างาน [|\u00b7] /.test(featured.photoCaption) ? '<span class="job-credit">ภาพหน้างาน</span>' : ''}
        <div>
          ${featured.date ? `<p class="job-date">${e(featured.date)}</p>` : ''}
          <h2>${careerTitle(featured)}</h2>
          ${featured.tag ? `<p class="job-org">${e(featured.tag)}</p>` : ''}
          <span class="job-more">ดูรายละเอียด${featured.workOutputs || careerProjects(featured).length ? 'และผลงาน' : ''} ${icon('arrow-right', 20)}</span>
        </div>
      </a>
    </div>
    ${affiliationSection()}
    ${rest.length ? `<ol class="job-timeline" aria-label="ประสบการณ์ทำงานอื่น">${rest.map(row).join('')}</ol>` : ''}
  </div>`;
}

function careerRelated(title, rows) {
  if (!rows.length) return '';
  return `<section><h2>${title}</h2>${rows
    .map(
      (r) => `<a class="job-reference" href="#${r.kind}/${e(r.id)}">
    ${image(r)}
    <span>${e(r.title)}</span>
  </a>`,
    )
    .join('')}</section>`;
}

// One title and its description per paragraph in the editor. Render text only.
function careerOutputs(job) {
  const items = (job.workOutputs || '').trim();
  if (!items) return '';
  return `<section class="job-outputs" aria-labelledby="job-outputs-title">
    <h2 id="job-outputs-title">ผลงานในตำแหน่งนี้</h2>
    <ol>${items
      .split(/\n\s*\n/)
      .map((entry, i) => {
        const [title, ...notes] = entry.trim().split('\n');
        return `<li>
        <span aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
        <h3>${e(title)}</h3>
        ${notes.length ? `<p>${e(notes.join('\n'))}</p>` : ''}
      </li>`;
      })
      .join('')}</ol>
  </section>`;
}

function careerDetail(job) {
  const jobs = careerJobs(),
    index = jobs.indexOf(job);
  const projects = careerProjects(job);
  const certs = published('certificates').filter((row) => certificateWorkIds(row).includes(job.id));
  const related =
    careerRelated('ผลงานที่เกี่ยวข้อง', projects) + careerRelated('ใบรับรองที่เกี่ยวข้อง', certs);
  const adjacent = (row, previous) =>
    row
      ? `<a href="#work/${e(row.id)}" class="${previous ? 'job-prev' : 'job-next'}">
      ${icon(previous ? 'arrow-left' : 'arrow-right', 20)}<span>${e(row.title)}</span></a>`
      : '';
  return `<div class="job-detail">
    <div class="read-tools"><a class="back" href="#work">${icon('arrow-left', 19)} ${titles.work}</a>
      ${saveBtn(job)}
    </div>
    <article class="job-story">
      <div>
        ${job.date ? `<p class="job-date">${e(job.date)}</p>` : ''}
        <h1>${careerTitle(job)}</h1>
        ${job.tag ? `<p class="job-org">${e(job.tag)}</p>` : ''}
        ${job.summary && !job.body ? `<p class="job-summary">${e(job.summary)}</p>` : ''}
        ${job.body ? `<div class="job-body">${paragraphs(job.body)}</div>` : ''}
      </div>
      ${careerPhoto(job, true)}
    </article>
    ${affiliationNote(job)}
    ${careerOutputs(job)}
    ${job.id === 'current' && job.date?.includes('ปัจจุบัน') ? affiliationSection() : ''}
    ${related ? `<div class="job-related">${related}</div>` : ''}
    ${jobs.length > 1 ? `<nav class="job-adjacent" aria-label="ตำแหน่งอื่น">${adjacent(jobs[index - 1], true)}${adjacent(jobs[index + 1], false)}</nav>` : ''}
  </div>`;
}
