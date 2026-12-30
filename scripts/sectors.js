// ตารางประสบการณ์งานทวนสอบรายสาขา
// Organization-level sectors only. Project-level T-VER scopes use a separate list.
const sectorNames = [
  'การผลิตพลังงานและการจัดการพลังงานไฟฟ้า',
  'อุตสาหกรรมการผลิตทั่วไป',
  'การสำรวจ ผลิต กลั่น และขนส่งน้ำมันและก๊าซทางท่อ รวมถึงปิโตรเคมี',
  'อุตสาหกรรมการผลิตโลหะ',
  'อุตสาหกรรมการผลิตอะลูมิเนียม',
  'การทำเหมืองและการผลิตแร่',
  'อุตสาหกรรมเยื่อกระดาษ กระดาษ และการพิมพ์',
  'อุตสาหกรรมการผลิตสารเคมี',
  'การดักจับและกักเก็บก๊าซเรือนกระจก',
  'การขนส่ง',
  'การจัดการและกำจัดของเสีย',
  'การเกษตร ป่าไม้ และการใช้ที่ดินอื่น ๆ (AFOLU)',
  'กิจกรรมการบริการทั่วไป',
];
const sectorNumber = (i) => String(i + 1).padStart(2, '0');
const hasSectors = () => published('projects').some((r) => r.id === 'p3');
const sectorLink = () =>
  hasSectors()
    ? `<a class="sector-link" href="#projects/p3">ตารางงานทวนสอบ</a>`
    : '';
function sectorRows(r) {
  return sectorNames.map((name, i) => {
    const code = sectorNumber(i),
      row = r.sectors?.[code] || {};
    return {
      code,
      name,
      lv: row.lv === true,
      ir: row.ir === true,
      guided: row.lv === true && row.guided === true,
      example: row.example || '',
    };
  });
}
function sectorKeywords(r) {
  return (
    'ตารางงานทวนสอบ 13 Sector CFO LV IR หัวหน้าผู้ทวนสอบ ผู้ทบทวนอิสระ ' +
    (r.cfoCases || '') +
    ' ' +
    sectorRows(r)
      .map((row) => [row.code, row.name, row.example].join(' '))
      .join(' ')
  );
}
// Keep report examples independent of the LV/IR sector filters.
function verificationExamples(r) {
  const groups = [];
  let current;
  for (const raw of (r.cfoCases || '').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('## ')) {
      current = { title: line.slice(3), rows: [] };
      groups.push(current);
      continue;
    }
    if (!current) {
      current = { title: 'ตัวอย่างงาน', rows: [] };
      groups.push(current);
    }
    const [industry, ...note] = line.split('|');
    current.rows.push({ industry: industry.trim(), note: note.join('|').trim() });
  }
  const filled = groups.filter((g) => g.rows.length);
  return { groups: filled, total: filled.reduce((sum, g) => sum + g.rows.length, 0) };
}
function sectorPage(r) {
  const examples = verificationExamples(r);
  const rows = sectorRows(r);
  const lead = rows.filter((s) => s.lv),
    review = rows.filter((s) => s.ir);
  const roles = [
    ['all', 'ทั้งหมด', rows],
    ['lv', 'หัวหน้าผู้ทวนสอบ', lead],
    ['ir', 'ผู้ทบทวนอิสระ', review],
  ];
  const numbers = (list) => list.map((s) => s.code).join(', ') || 'ยังไม่ระบุ';
  const missing = '<span class="sector-dash" aria-label="ยังไม่มีข้อมูลยืนยัน">—</span>';
  const status = (key, yes, label) =>
    yes
      ? `<span class="role-mark ${key}"><i>${icon('checkmark', 16)}</i><span>${label}</span></span>`
      : missing;
  const primary = r.gallery?.find(([id]) => id === r.cover);
  const photos = (r.gallery || []).filter(([id]) => id !== r.cover);
  const picture = (
    img,
    label,
    key,
    first,
  ) => `<button type="button" class="${first ? 'full-image' : 'plate-link'}" data-file="${e(key)}" data-item="p3" aria-label="ขยายภาพ ${e(label)}">
    <img src="${img}" alt="${e(label)}" loading="lazy"><span>${e(label)}</span></button>`;
  return `<article class="sector-page">
    <div class="read-tools">
      <a class="back" href="#projects">${icon('arrow-left', 19)} ผลงานและโครงการ</a>

      ${saveBtn(r)}
    </div>
    <div class="sector-print-name">มกรธวัช นิธิวริศวรกุล<span>แฟ้มผลงานการทวนสอบระดับองค์กร</span></div>
    <header class="sector-title">
      <div>
        <h1>${e(r.title).replace('คาร์บอนฟุตพริ้นท์', '<span>คาร์บอนฟุตพริ้นท์</span>')}</h1>
        <p>บทบาทในงานทวนสอบคาร์บอนฟุตพริ้นท์ขององค์กร (CFO) ในนามหน่วยทวนสอบ</p>
        ${examples.total ? `<button type="button" class="case-jump">ดูตัวอย่างจาก ${examples.total} องค์กร ${icon('arrow-right', 17)}</button>` : ''}
      </div>
      <button class="secondary" data-action="print">${icon('download', 18)} พิมพ์ตาราง / PDF</button>
    </header>
    ${projectOutcomes(r)}
    <section aria-label="ขอบข่ายงานทวนสอบ 13 สาขา">
      <div class="role-controls">
        <div class="role-tabs" role="group" aria-label="เลือกดูตามบทบาท">
          ${roles
            .map(
              ([
                key,
                label,
                list,
              ]) => `<button type="button" data-scope="${key}" aria-pressed="${key === 'all'}" aria-controls="role-grid">
            <span>${label}</span><b class="role-short" aria-hidden="true">${key === 'all' ? 'ทั้งหมด' : key.toUpperCase()}</b><em>${list.length}</em>
          </button>`,
            )
            .join('')}
        </div>

        <span class="sector-result" role="status">แสดง 13 จาก 13 สาขา</span>
      </div>
      <p class="role-key"><b>LV</b> ทำหน้าที่หัวหน้าผู้ทวนสอบ<br><b>IR</b> ผ่านการประเมินเป็นผู้ทบทวนอิสระ</p>
      <div class="sector-frame">
        <table id="role-grid" aria-label="บทบาทใน 13 สาขาการทวนสอบระดับองค์กร" aria-describedby="scope-note">
          <colgroup><col class="code-col"><col><col class="role-col"><col class="role-col"></colgroup>
          <thead><tr>
            <th scope="col"><span>Sector</span><b class="role-short">รหัส</b></th>
            <th scope="col">สาขาการทวนสอบ</th>
            <th scope="col" aria-label="หัวหน้าผู้ทวนสอบ LV"><span>หัวหน้าผู้ทวนสอบ (</span>LV<span>)</span></th>
            <th scope="col" aria-label="ผู้ทบทวนอิสระ IR"><span>ผู้ทบทวนอิสระ (</span>IR<span>)</span></th>
          </tr></thead>
          <tbody>${rows
            .map(
              (
                s,
              ) => `<tr class="${s.lv || s.ir ? 'qualified' : ''}" data-code="${s.code}" data-lv="${s.lv}" data-ir="${s.ir}">
            <td class="sector-code">${s.code}</td>
            <th scope="row">${e(s.name)}
              ${s.example ? `<small>${e(s.example)}</small>` : ''}
            </th>
            <td>${status('lv', s.lv, 'มีประสบการณ์')}</td>
            <td>${status('ir', s.ir, 'ผ่านการประเมิน')}</td>
          </tr>`,
            )
            .join('')}</tbody>
        </table>
        <p class="sector-empty" hidden>ยังไม่มีข้อมูลสำหรับบทบาทนี้</p>
      </div>
      <div class="sector-notes" id="scope-note">
        <p><b>—</b> ยังไม่มีข้อมูลยืนยันบทบาทในสาขานี้</p>
        <p>แบ่งสาขาตาม <a target="_blank" rel="noopener noreferrer" href="https://www.tisi.go.th/data/pdf/onsc/accredit_manual/acm05.pdf#page=5">ตารางที่ 1 ของ สมอ.</a></p>
      </div>
      <div class="sector-print-summary">ประสบการณ์หัวหน้าผู้ทวนสอบ (LV) ในสาขา ${numbers(lead)}<br>ผลประเมินผู้ทบทวนอิสระ (IR) ในสาขา ${numbers(review)}
        <small>Icons by IconSaga | iconsaga.com</small>
      </div>
    </section>
    ${affiliationSection()}
    ${
      examples.total
        ? `<section class="audit-examples" tabindex="-1" aria-labelledby="example-title">
      <div class="audit-scene" aria-hidden="true">${posterImage(r)}</div>
      <h2 id="example-title">ตัวอย่างงานทวนสอบ CFO <span>${examples.total} องค์กร</span></h2>
      <p>ประเด็นที่ตรวจในฐานะหัวหน้าผู้ทวนสอบ แยกตามประเภทธุรกิจ</p>
      ${examples.groups
        .map(
          (group, i) => `<details ${i === 0 ? 'open' : ''}>
        <summary>${e(group.title)}<small>${group.rows.length} องค์กร</small>${icon('chevron', 18)}</summary>
        <div class="fold-body"><dl>${group.rows.map((row) => `<div><dt>${e(row.industry)}</dt><dd>${e(row.note)}</dd></div>`).join('')}</dl></div>
      </details>`,
        )
        .join('')}
    </section>`
        : ''
    }
    <section class="sector-work">
      <div class="prose"><h2>งานทวนสอบภาคสนาม</h2>
        ${r.role || r.source || r.length ? `<p>${[r.role, r.source, r.length].filter(Boolean).map(e).join(' | ')}</p>` : ''}
        ${paragraphs(r.body)}
      </div>
      <div class="sector-pictures">
        ${thumb(r) ? picture(thumb(r), primary?.[1] || r.title, primary?.[0] || 'original', true) : ''}
        ${photos.map(([id, label]) => picture(assets[id], label, id, false)).join('')}
      </div>
    </section>
  </article>`;
}
function mountSectors() {
  const block = $('.sector-page');
  if (!block) return;
  const jump = $('.case-jump', block);
  function showExamples() {
    const section = $('.audit-examples', block);
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start' });
    revealContent(section);
  }
  if (jump) {
    jump.onclick = showExamples;
    // Wait until the router has reset the page scroll position.
    if (location.hash.endsWith('/p3/examples')) {
      requestAnimationFrame(() => {
        if (block.isConnected) showExamples();
      });
    }
  }
  const buttons = [...block.querySelectorAll('[data-scope]')];
  const rows = [...block.querySelectorAll('#role-grid tbody tr')];
  for (const button of buttons)
    button.onclick = () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      const filter = button.dataset.scope;
      for (const btn of buttons) btn.setAttribute('aria-pressed', btn === button);
      let count = 0;
      for (const row of rows) {
        row.hidden = filter !== 'all' && row.dataset[filter] !== 'true';
        if (!row.hidden) count++;
      }
      $('.sector-result', block).textContent = 'แสดง ' + count + ' จาก ' + rows.length + ' สาขา';
      $('.sector-empty', block).hidden = count !== 0;
      revealContent($('.sector-frame', block));
    };
}
