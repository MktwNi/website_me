// The four illustrations follow the editable workflow in system-projects.mjs.
const labelArt = ['label-source', 'label-audit', 'label-diff', 'label-notify'];
function labelDiagram(heading, rows) {
  return `<section class="label-diagram" aria-labelledby="label-heading">
    <h2 id="label-heading">${e(heading)}</h2>
    <ol class="label-path">${rows
      .map((line, i) => {
        const [label, ...parts] = line.split('|');
        return `<li>
        <button type="button" data-label-step aria-expanded="${i === 0}" aria-controls="label-note-${i}">
          <span class="label-scene"><img alt="" width="210" height="164" src="${assets[labelArt[i]]}"></span>
          <span class="label-step-title"><span class="label-index">0${i + 1}</span>${e(label.trim())}${icon('chevron', 16)}</span>
        </button>
        <div class="label-note fold-body" id="label-note-${i}"${i ? ' hidden' : ''}><p>${e(parts.join('|').trim())}</p></div>
      </li>`;
      })
      .join('')}</ol>
  </section>`;
}
function selectLabelStep(button) {
  const path = button.closest('.label-path');
  const open = button.getAttribute('aria-expanded') !== 'true';
  const note = document.getElementById(button.getAttribute('aria-controls'));
  // Wide screens share one row below the illustrations. Keep its height
  // while switching text, and open notes inline on narrower screens.
  const shared = getComputedStyle(button.parentElement).display === 'contents';
  let start;
  for (const old of path.querySelectorAll('.label-note:not([hidden])')) {
    if (old === note) continue;
    const other = old.previousElementSibling;
    if (shared) {
      start = old.getBoundingClientRect().height;
      old.hidden = true;
    } else if (other.getAttribute('aria-expanded') === 'true') {
      unfold(old, false, (visible) => (old.hidden = !visible));
    }
    other.setAttribute('aria-expanded', 'false');
  }
  button.setAttribute('aria-expanded', String(open));
  unfold(note, open, (visible) => (note.hidden = !visible), start);
}
function labelExample(r, primary) {
  const description = `<div class="prose">${paragraphs(r.body)}</div>`;
  // These totals belong only to the archived screenshot, never to a replacement cover.
  if (primary?.[0] !== 'register') return description;
  const sample = [
    ['องค์กร', 'CFO', 4607, 4624],
    ['ผลิตภัณฑ์', 'CFP', 18713, 18713],
  ];
  const number = (n) => n.toLocaleString('en-US');
  return `<section class="label-example" aria-label="ตัวอย่างการตรวจยอดจากตารางต้นฉบับ">
    <div class="label-totals">
      <h2>ยอดที่ดึงได้เทียบกับทะเบียน</h2>
      <time datetime="2026-12-03T20:27:00+07:00">3 ธันวาคม 2569 | 20:27 น.</time>
      <dl>${sample
        .map(
          ([name, code, count, total]) => `<div>
        <dt>${name} (${code})</dt>
        <dd><strong>${number(count)}</strong> จาก ${number(total)}</dd>
        <dd class="label-outcome${total === count ? ' match' : ''}">${total === count ? 'ยอดตรงกัน' : 'ต่าง ' + number(total - count) + ' รายการ'}</dd>
      </div>`,
        )
        .join('')}</dl>
    </div>
    ${description}
  </section>`;
}
