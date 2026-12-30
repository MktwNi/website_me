// การคำนวณยอดรายปีและเป้าหมายสะสมจาก data/goals.js
// Specific to the public aggregates. Never put client or file identifiers here.
const cfpRoles = [
  ['verification', 'ทวนสอบ'],
  ['consulting', 'ที่ปรึกษา'],
];
function validCfp(cfp) {
  const count = (n) => Number.isSafeInteger(n) && n > 0 && n <= 999999;
  return (
    cfp &&
    cfpRoles.every(([key]) => {
      const { target, items } = cfp[key] || {};
      return (
        (target === null || count(target)) &&
        Array.isArray(items) &&
        items.every(
          (item) =>
            item &&
            typeof item.name === 'string' &&
            item.name.trim() &&
            count(item.count) &&
            (!item.project || typeof item.project === 'string'),
        )
      );
    })
  );
}
function cfpTotal(items) {
  return items.reduce((sum, item) => sum + item.count, 0);
}
function cfpMetric(key, label) {
  const { items, target } = profile.goals.cfp[key];
  const n = cfpTotal(items);
  const percent = target ? Math.min(100, (n / target) * 100) : 0;
  const ratio =
    percent > 0 && percent < 0.1 ? '&lt;0.1' : goalNumber(Math.floor(percent * 10) / 10);
  return {
    ratio: target ? `<span class="cfp-ratio">${ratio}%</span>` : '',
    value: `<div class="cfp-value">${typedValue('cfp-' + key, n)} <span>${target ? '/ ' + goalNumber(target) + ' ' : ''}SKU</span></div>`,
    progress: target
      ? `<div class="goal-track" role="progressbar" aria-label="CFP | ${label}" aria-valuemin="0" aria-valuemax="${target}" aria-valuenow="${Math.min(n, target)}" aria-valuetext="${goalNumber(n)} จาก ${goalNumber(target)} SKU">
      <span style="width:${percent}%"></span></div>`
      : '',
  };
}
function cfpItems(items, projects, base = '#projects') {
  return items
    .map((item) => {
      const match = projects.find((p) => p.id === item.project);
      const name = match
        ? `<a href="${base}/${e(match.id)}">${e(item.name)}</a>`
        : e(item.name);
      return `<li><span>${name}</span><b>${goalNumber(item.count)} SKU</b></li>`;
    })
    .join('');
}
function cfpSection(detail, role) {
  const cfp = profile.goals.cfp;
  if (!validCfp(cfp)) return '';
  const selected = cfpRoles.filter(([key]) => !role || key === role);
  const roles = selected
    .map(([key, label]) => {
      const metric = cfpMetric(key, label);
      return `<div class="cfp-role">
      <span class="cfp-label">${icon(key === 'verification' ? 'clipboard-check' : 'briefcase', 18)}${label}${metric.ratio}</span>
      ${metric.value}
      ${metric.progress}
    </div>`;
    })
    .join('');
  const projects = published('projects');
  const lists = selected
    .map(([key, label]) => {
      const rows = cfpItems(cfp[key].items, projects);
      return `<div><h4>${label}</h4>${rows ? `<ul>${rows}</ul>` : '<p>ยังไม่มีรายการที่ยืนยันแล้ว</p>'}</div>`;
    })
    .join('');
  return `<section class="cfp-panel${role ? ' single-role' : ''}" aria-labelledby="cfp-title">
    <div class="cfp-summary">
      <div class="cfp-heading">
        <h3 id="cfp-title">CFP <span>คาร์บอนฟุตพริ้นท์ของผลิตภัณฑ์</span></h3>
        <button type="button" aria-expanded="${detail}" aria-controls="cfp-list"><span>${detail ? 'ซ่อนรายการ' : 'ดูรายการ'}</span>${icon('chevron', 17)}</button>
      </div>
      ${roles}
    </div>
    <div id="cfp-list" ${detail ? '' : 'hidden'}>
      <div class="cfp-rule"><h4>วิธีนับ SKU</h4><p>แต่ละรุ่นนับครั้งเดียวต่อบทบาท แม้ทำงานหลายรอบ ไม่นับแบบฝึกหัดและงานอบรม</p></div>
      ${lists}
    </div>
  </section>`;
}
const goalNumber = (value) => value.toLocaleString('en-US', { maximumFractionDigits: 3 });
const goalDate = (date) =>
  new Date(date + 'T00:00:00Z').toLocaleDateString('th-TH-u-ca-buddhist', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
function hasGoalRecords() {
  return published('projects').some((r) => r.id === 'p3' || r.registration);
}
function scopeTotal(row) {
  return row.scopes.reduce((n, v) => n + Math.round(v * 1000), 0) / 1000;
}
function combinedYears(rows) {
  return rows.reduce(
    (sum, r) => ({
      rounds: sum.rounds + r.rounds,
      withThird: sum.withThird + r.withThird,
      traineeRounds: sum.traineeRounds + (r.traineeRounds || 0),
      pendingRounds: sum.pendingRounds + (r.pendingRounds || 0),
      scopes: r.scopes.map(
        (s, i) => (Math.round(sum.scopes[i] * 1000) + Math.round(s * 1000)) / 1000,
      ),
    }),
    { rounds: 0, withThird: 0, traineeRounds: 0, pendingRounds: 0, scopes: [0, 0, 0] },
  );
}
function typedValue(id, n) {
  return `<strong class="retype" data-retype="${id}"><span>${goalNumber(n)}</span><i aria-hidden="true"></i></strong>`;
}
function annualComparison(rows, selected) {
  const high = Math.max(1, ...rows.map(scopeTotal));
  return (
    '<div class="annual-chart" aria-label="เปรียบเทียบปริมาณการปล่อยแต่ละปี หน่วยตันคาร์บอนไดออกไซด์เทียบเท่า">' +
    rows
      .map(
        (r) =>
          `<div class="year-bar${!selected || r.year === selected ? ' is-current' : ''}">
       <span>${r.year} <small>${goalNumber(r.rounds)} เคส</small></span><div><i style="width:${(100 * scopeTotal(r)) / high}%"></i></div>
       <b>${goalNumber(scopeTotal(r))}</b>
     </div>`,
      )
      .join('') +
    '</div>'
  );
}
function annualPanel(selection) {
  const years = profile.goals.annual;
  const row = years.find((r) => r.year === selection) || combinedYears(years);
  const total = scopeTotal(row);
  const names = ['การปล่อยทางตรง', 'การใช้พลังงานที่ซื้อมา', 'การปล่อยทางอ้อมอื่น ๆ'];
  const percent = (v) => (!total ? 0 : (100 * v) / total);
  const legend = row.scopes
    .map((value, i) => {
      const share = percent(value);
      const shareText = share > 0 && share < 0.05 ? '<0.1' : share.toFixed(1);
      return `<tr><th scope="row"><span class="scope-key scope-${i}"></span>Scope ${i + 1}<small>${names[i]}</small></th>
      <td>${i === 2 && !row.withThird ? '—' : goalNumber(value)}</td><td>${total && (i !== 2 || row.withThird) ? e(shareText) + '%' : '—'}</td></tr>`;
    })
    .join('');
  const bars = row.scopes
    .map((value, i) => `<span class="scope-${i}" style="width:${percent(value)}%"></span>`)
    .join('');
  const caption = row.year ? 'ปี ' + row.year : 'ทุกปี';
  return `<div class="annual-lead">
    <h2>ปริมาณการปล่อยที่ทวนสอบ | ${caption}</h2>
    <div class="annual-value">${typedValue('annual', total)} <span>tCO₂e</span></div>
    <div class="annual-count"><strong>${goalNumber(row.rounds)} เคส</strong> | มี Scope 3 ใน ${goalNumber(row.withThird)} เคส</div>
    ${annualComparison(years, selection)}
  </div>
  <div class="scope-detail">
    <div class="scope-composition" aria-hidden="true">${bars}</div>
    <table aria-label="ปริมาณการปล่อยแยกตาม Scope ${caption}">
      <thead><tr><th scope="col">ขอบเขต</th><th scope="col">tCO₂e</th><th scope="col">สัดส่วน</th></tr></thead>
      <tbody>${legend}</tbody>
    </table>
  </div>`;
}
function annualSection() {
  const years = profile.goals.annual;
  const last = years.at(-1);
  const tabs = [...years.map((r) => r.year).reverse(), 0]
    .map(
      (year) =>
        `<button type="button" data-period="${year}" aria-controls="annual-body" aria-pressed="${year === last.year}">${year || 'ทุกปี'}</button>`,
    )
    .join('');
  return `<section class="annual" aria-label="ปริมาณงาน CFO รายปี">
    <div class="annual-head"><h2>งานทวนสอบ CFO รายปี</h2>
      <div role="group" aria-label="ปีที่เข้าทวนสอบ" class="period-switch">${tabs}</div></div>
    <div id="annual-body" aria-live="polite" aria-atomic="true">${annualPanel(last.year)}</div>
  </section>`;
}
// Validation estimates are annual rates, separate from verified reductions.
function validationSummary() {
  const forecasts = new Map();
  for (const { registration: r } of published('projects')) {
    if (r?.number && Number.isFinite(r.forecast) && r.forecast >= 0)
      forecasts.set(r.number, r.forecast);
  }
  if (!forecasts.size) return '';
  const total = [...forecasts.values()].reduce((sum, n) => sum + n, 0);
  return `<div class="goal-metric validation-summary">
    <div class="goal-label">${icon('shield-check', 19)} T-VER | ตรวจสอบความใช้ได้</div>
    <div class="validation-value">${typedValue('validation', total)} <span>tCO₂e/ปี</span></div>
    <div class="goal-caption">ค่าคาดการณ์ก่อนขึ้นทะเบียน | ${forecasts.size}&nbsp;โครงการ<br>ไม่ใช่ผลลดก๊าซที่ผ่านการทวนสอบ</div>
  </div>`;
}
function goalBand(detail = false, role) {
  if (!hasGoalRecords()) return '';
  const { companies, verified, asOf, annual } = profile.goals;
  const latest = annual.at(-1);
  const validation = validationSummary();
  function tally(label, symbol, amount, target, unit, note = '') {
    const value = goalNumber(amount),
      limit = goalNumber(target);
    const percent = Math.min(100, (amount / target) * 100);
    return `<div class="goal-metric">
      <div class="goal-label">${icon(symbol, 19)} ${label}</div>
      <div class="goal-value">${typedValue(symbol, amount)}<span>/ ${limit} ${unit}</span></div>
      <div class="goal-track" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${target}"
        aria-valuenow="${Math.min(amount, target)}" aria-valuetext="${value} จาก ${limit} ${unit}">
        <span style="width:${percent}%"></span>
      </div>
      <div class="goal-caption">${amount >= target ? 'ถึงเป้าหมายแล้ว' : 'อีก ' + goalNumber(target - amount) + ' ' + unit + ' จะถึงเป้าหมาย'}${note ? `<br>${e(note)}` : ''}</div>
    </div>`;
  }
  const link = detail
    ? hasSectors()
      ? `<a href="#projects/p3">ตารางทวนสอบ CFO ${icon('arrow-right', 17)}</a>`
      : ''
    : `<a href="#projects/goals">ดูผลและหลักฐาน ${icon('arrow-right', 17)}</a>`;
  const lead = detail
    ? ''
    : `<div class="goal-metric year-highlight">
    <div class="goal-label">ปริมาณงานทวนสอบ CFO ปี ${latest.year}</div>
    <div class="annual-value">${typedValue('annual', scopeTotal(latest))} <span>tCO₂e</span></div>
    <div class="goal-caption">${goalNumber(latest.rounds)} เคส | ${latest.pendingRounds ? 'รวมยอดจาก ' + goalNumber(latest.rounds - latest.pendingRounds) + ' เคส' : 'Scope 1–3 ตามขอบเขตที่รายงาน'}</div>
  </div>`;
  return `<section class="goal-band${detail ? ' cumulative' : ''}" aria-label="ผลงานและเป้าหมายด้านคาร์บอน">
    <div class="goal-intro">
      <h2>${detail ? 'เป้าหมายสะสม' : 'ผลงานและเป้าหมายด้านคาร์บอน'}</h2>
      <p>ข้อมูล ณ <time datetime="${asOf}">${goalDate(asOf)}</time></p>
      ${link}
    </div>
    <div class="goal-layout${validation && verified > 0 ? ' both-tver' : ''}">
      ${lead}
      ${tally(
        'CFO | จำนวนบริษัทไม่ซ้ำ',
        'clipboard-check',
        companies,
        100,
        'บริษัท',
        detail
          ? 'ทวนสอบบริษัทเดิมปีละครั้ง 2 ปี นับเป็น 2 เคส และ 1 บริษัท'
          : 'บริษัทเดิมนับครั้งเดียว แม้ทวนสอบหลายปี',
      )}
      ${validation}
      ${verified > 0 ? tally('T-VER | ผลลดที่ทวนสอบแล้ว', 'leaf', verified, 10000, 'tCO₂e') : ''}
    </div>
    ${cfpSection(detail, role)}
  </section>`;
}

// Retype only visible totals, leaving the final value readable to assistive
// software and reserving its full dimensions throughout the transition.
let goalObserver;
function typeGoal(el, previous = '') {
  const out = $('i', el),
    value = $('span', el).textContent;
  if (!allowEntry.matches || value === previous) return;
  const steps = [];
  for (let i = previous.length; i >= 0; i--) steps.push(previous.slice(0, i));
  for (let i = 1; i <= value.length; i++) steps.push(value.slice(0, i));
  const interval = Math.min(70, 740 / steps.length);
  let start;
  function frame(now) {
    if (!el.isConnected) return;
    if (start === undefined) start = now;
    const elapsed = now - start;
    if (!allowEntry.matches || elapsed >= steps.length * interval + 390) {
      el.classList.remove('typing');
      out.removeAttribute('data-ink');
      return;
    }
    out.dataset.ink = steps[Math.min(steps.length - 1, Math.floor(elapsed / interval))];
    el.classList.add('typing');
    requestAnimationFrame(frame);
  }
  frame(performance.now());
}
function mountGoals() {
  goalObserver?.disconnect();
  mountConsulting();
  const trigger = $('.cfp-heading button');
  if (trigger)
    trigger.onclick = () => {
      const list = $('#cfp-list');
      list.hidden = !list.hidden;
      trigger.setAttribute('aria-expanded', String(!list.hidden));
      $('span', trigger).textContent = list.hidden ? 'ดูรายการ' : 'ซ่อนรายการ';
    };
  const panel = $('#annual-body');
  if (panel) {
    $('.period-switch').onclick = (event) => {
      const btn = event.target.closest('button[data-period]');
      if (!btn || btn.getAttribute('aria-pressed') === 'true') return;
      for (const tab of btn.parentElement.children)
        tab.setAttribute('aria-pressed', String(tab === btn));
      const old = $('.retype span', panel).textContent;
      panel.innerHTML = annualPanel(Number(btn.dataset.period));
      typeGoal($('.retype', panel), old);
    };
  }
  if (!allowEntry.matches || !('IntersectionObserver' in window)) return;
  const digits = main.querySelectorAll('.retype');
  if (!digits.length) return;
  goalObserver = new IntersectionObserver(
    (entries, observer) => {
      for (const ent of entries)
        if (ent.isIntersecting && ent.target.isConnected) {
          observer.unobserve(ent.target);
          typeGoal(ent.target);
        }
    },
    { threshold: 0.45 },
  );
  digits.forEach((el) => goalObserver.observe(el));
}

// The database record ID differs from the public registration number.
function registryResult(r, list = false) {
  const info = r.registration;
  if (!info || r.kind !== 'projects') return '';
  const {
    record,
    report,
    certificate,
    number,
    registered,
    capacity,
    developer,
    forecast,
    validator,
  } = info;
  if (!Number.isSafeInteger(record) || !/^[a-f0-9-]{36}$/.test(report)) return '';
  const db = 'https://tver.tgo.or.th/database/';
  const source = (href, text) =>
    `<a href="${e(db + href)}" target="_blank" rel="noopener noreferrer">${text}</a>`;
  return `<article class="registry-item">
    ${list ? `<a class="registry-photo" href="#projects/${r.id}" tabindex="-1" aria-hidden="true">${posterImage(r)}<span>ภาพประกอบ</span></a>` : ''}
    <div class="registry-about">
      <div class="registry-stamp">${icon('shield-check', 18)} ขึ้นทะเบียนแล้ว | เลขที่ ${e(number)} <time datetime="${e(registered)}">${goalDate(registered)}</time></div>
      ${list ? `<h3><a href="#projects/${r.id}">${e(r.title)} ${icon('arrow-right', 17)}</a></h3>` : '<h2>ผลการขึ้นทะเบียน T-VER</h2>'}
      <p>${e(developer)} <span class="registry-capacity">| ${e(capacity)}</span></p>
      <p>ผู้ตรวจสอบความใช้ได้ลำดับที่ ${e(validator)} (Validator)</p>
      <div class="registry-sources">
        ${source('public/project/1/1/' + record + '?lang=th', 'ทะเบียน อบก.')}
        ${source('Uploads/Project/Registration/' + report + '.pdf#page=3', 'รายชื่อทีม | PDF หน้า 3')}
        ${certificate ? source('Uploads/Project/Registration/' + certificate + '.pdf', 'ใบขึ้นทะเบียนโครงการ') : ''}
      </div>
    </div>
    <div class="registry-forecast"><span>คาดว่าจะลดได้</span><div><b>${goalNumber(forecast)}</b> tCO₂e/ปี</div></div>
    ${list ? '' : `<p class="registry-note">ค่าคาดการณ์รายปีนี้ไม่นับรวมใน<a href="#projects/goals">เป้าหมายงานทวนสอบ ${icon('arrow-right', 15)}</a></p>`}
  </article>`;
}
function goalsPage() {
  const rows = published('projects')
    .filter((r) => r.registration)
    .sort((a, b) => b.registration.number - a.registration.number);
  return `<div class="goals-page">
    <div class="read-tools">
      <a class="back" href="#projects/group/verification">${icon('arrow-left', 19)} งานทวนสอบ</a>

    </div>
    <h1>ผลงานและเป้าหมายด้านคาร์บอน</h1>
    ${annualSection()}
    ${goalBand(true)}
    <details class="goal-rules"><summary>วิธีนับความคืบหน้า</summary>
      <div><p><b>ปริมาณงาน CFO</b> นับตามปีที่เข้าทวนสอบจริง รวมงานห้างหุ้นส่วนและงานฝึกหัดที่มีหลักฐานการร่วมงาน เช่น การลงตรวจและจัดทำรายงาน นับหนึ่งเคสต่อขอบเขตและรอบข้อมูล เคสที่รอยืนยันยอดนับเฉพาะจำนวนเคส ส่วนยอดตันใช้ Scope 1 และ 2 จากถ้อยแถลงฉบับล่าสุด บวก Scope 3 เฉพาะที่รายงาน</p>
      <p><b>จำนวนบริษัท CFO</b> นับบริษัทที่มีหลักฐานระบุชื่อมกรธวัชในทีมทวนสอบ รวมงานฝึกหัดด้วย บริษัทเดิมนับครั้งเดียวแม้ร่วมงานหลายรอบ หลายปี หรือหลายบทบาท งานของห้างหุ้นส่วนและมหาวิทยาลัยนับเฉพาะในจำนวนเคส ส่วนบริษัทที่รอยืนยันยอดตันนับได้เมื่อมีหลักฐานการร่วมงาน</p>
      <p><b>งาน CFP</b> นับผลิตภัณฑ์แยกรุ่น (SKU) จากงานจริง แต่ละรุ่นนับครั้งเดียวต่อบทบาท แม้ลงพื้นที่หรือแก้รายงานหลายครั้ง แยกงานทวนสอบกับงานที่ปรึกษาออกจากกัน ไม่นับแบบฝึกหัด ใบเสนอราคา หรืองานอบรม</p>
      <p><b>T-VER</b> นับผลลดก๊าซที่ผ่านการทวนสอบแล้วเฉพาะรอบที่รายงานระบุชื่อมกรธวัชเป็นผู้ทวนสอบ แต่ละรอบนับครั้งเดียว แยกจากปริมาณการปล่อยในงาน CFO และค่าคาดการณ์ในข้อเสนอโครงการ</p></div>
    </details>
    ${
      rows.length
        ? `<section class="registry-list">
      <h2>ผลการขึ้นทะเบียน T-VER <span>${rows.length} โครงการ</span></h2>
      <p>งานส่วนนี้เป็นการตรวจสอบความใช้ได้ของข้อเสนอก่อนขึ้นทะเบียน จึงไม่นำค่าคาดการณ์รายปีมารวมในเป้าทวนสอบ 10,000&nbsp;tCO₂e</p>
      ${rows.map((r) => registryResult(r, true)).join('')}
      <p class="registry-asof">ตรวจทะเบียน อบก. เมื่อ 30 ธ.ค. 2569 ณ วันนั้นยังไม่พบยอดรับรองคาร์บอนเครดิตของโครงการข้างต้น</p>
    </section>`
        : ''
    }
  </div>`;
}
