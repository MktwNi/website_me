// The two views use the very same controls, details and links. Changing the
// layout leaves the current course, active degree and keyboard focus intact.
function mountStudyRoute(list, rows) {
  const spread = $('.education-spread');
  const filters = $('.study-filters');
  filters.insertAdjacentHTML(
    'afterend',
    `
    <div class="study-view" role="group" aria-label="รูปแบบประวัติการศึกษา">
      <button type="button" data-view="cards" aria-controls="study-records">การ์ด</button>
      <button type="button" data-view="list" aria-controls="study-records">รายการ</button>
    </div>`,
  );
  const choices = [...spread.querySelectorAll('[data-view]')];
  function setView(mode) {
    spread.classList.toggle('study-cards', mode === 'cards');
    for (const choice of choices)
      choice.setAttribute('aria-pressed', String(choice.dataset.view === mode));
  }
  setView(read('studyView', 'cards') === 'list' ? 'list' : 'cards');
  for (const b of choices)
    b.onclick = () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      setView(b.dataset.view);
      write('studyView', b.dataset.view);
      revealContent(list);
    };
  const stage = document.createElement('div');
  stage.className = 'study-stage';
  list.before(stage);
  stage.append(list);
  stage.insertAdjacentHTML('beforeend', studyFlight());
  wireStudyFlight($('.study-flight', stage));

  for (const [i, row] of rows.entries()) {
    const r = find(row.dataset.course);
    const { year, date, status } = courseInfo(r);
    const dateNode = $('.course-date', row);
    if (year && !date.includes('–') && !date.includes('-') && date.startsWith('เริ่ม'))
      dateNode.insertAdjacentHTML('afterbegin', '<span class="card-only">เริ่มปี </span>');
    if (!year && date === status) dateNode.classList.add('repeat-date');
    row.dataset.ink = String((i % 5) + 1);
    $('.course-node', row).innerHTML = `<span class="card-only">${twoDigits(i + 1)}</span>`;
    const caption = r.skills || r.application ? 'ดูทักษะและการนำไปใช้' : 'ดูรายละเอียด';
    $('.course-arrow', row).insertAdjacentHTML(
      'afterbegin',
      `<span class="card-only card-expand">${caption}</span><span class="card-only card-collapse">ปิดรายละเอียด</span>`,
    );
  }

  // Count only visible items for positioning. A course keeps its original
  // colour and number in filtered views. The panel spans the entire grid.
  return (visible) => {
    const five = visible.length === 5;
    stage.classList.toggle('has-flight', five);
    const count = visible.length;
    stage.dataset.size = count < 4 ? String(count) : 'many';
    visible.forEach((row, i) => {
      row.dataset.order = String(i + 1);
      const wide = count === 3 ? 3 : Math.min(4, count);
      row.style.setProperty('--wide-column', five ? [0, 1, 1, 2, 3][i] : i % wide);
      row.style.setProperty('--mid-column', five ? [0, 1, 0, 1, 2][i] : i % 3);
      row.style.setProperty('--small-column', five ? [0, 0, 1, 0, 1][i] : i % 2);
    });
  };
}

function studyFlight() {
  return `<button type="button" class="study-flight" aria-label="ให้เครื่องบินบินตามเส้นทางการศึกษา">
    <svg viewBox="0 0 540 238" fill="none" aria-hidden="true" focusable="false">
      <g class="study-clouds" stroke="currentColor" opacity=".34" stroke-width="1.6" stroke-linecap="round">
        <path d="M74 60h69c9-17-18-22-24-13-5-29-41-22-39 1-11-2-17 12-6 12Z M93 68h34M369 181h69c4-13-7-20-18-14-6-28-42-21-40 2-9-4-20 8-11 12Z M391 190h28"/>
        <path d="M201 46q6-4 12 5 6-9 13-7m104 113q7-5 14 4 4-9 12-7"/>
      </g>
      <path class="study-trail" d="M-15 181 C130 188 190 101 281 58 S505 14 523 122 Q532 179 484 229"/>
      <g class="study-jet" transform="translate(281 58) rotate(-25)">
        <g stroke-linecap="round" stroke-linejoin="round">
          <path d="M-20-3 -27-16 -21-16 -8-5 2-6 -12-31 -4-31 17-6 Q37-5 37 0T17 6L-4 31H-12L2 6 -8 5 -21 16H-27L-20 3Z" fill="#1179b5" stroke="#fff" stroke-width="3.4"/>
          <path d="M3-6-11-30h7L17-6ZM3 6l-14 24h7L17 6Z" fill="#0c588b"/>
          <path d="M-1-23h-6l-4-7h7Zm0 46h-6l-4 7h7Z" fill="#ffac42"/>
          <path d="M-23 0Q-15-5 18-5 31-5 36 0 21 4-23 0" fill="#38afdc"/>
          <path d="M-19 0h9M23-2l4 2-4 2" stroke="#fff" stroke-width="2.5"/>
          <path d="M-1-1h20" stroke="#fff" stroke-width="2.2" stroke-dasharray="1 5"/>
        </g>
      </g>
    </svg>
  </button>
  <svg class="study-globe" viewBox="0 0 276 190" fill="none" aria-hidden="true" focusable="false">
    <path class="study-trail" d="M-14 67C115 62 100 187 288 162"/>
    <g transform="translate(85 99)">
      <circle r="41" fill="currentColor" opacity=".08"/>
      <g transform="rotate(-18)" stroke="currentColor" stroke-width="2">
        <circle r="29" fill="var(--page)"/>
        <ellipse rx="13" ry="29"/>
        <path d="M-29 0H29M-24-16Q0-10 24-16M-24 16Q0 10 24 16"/>
      </g>
      <g transform="translate(21 -16)">
        <path d="M0 6C-4 1-16-11-16-21a16 16 0 1 1 32 0C16-11 4 1 0 6Z" fill="#f58938" stroke="var(--page)" stroke-width="3"/>
        <circle cy="-21" r="6.2" fill="#fff"/>
      </g>
    </g>
  </svg>`;
}

// Travel along the actual dashed curve. The plane turns with its tangent
// and parks on the same point after one short flight.
function wireStudyFlight(button) {
  const line = $('.study-trail', button),
    jet = $('.study-jet', button);
  const length = line.getTotalLength();
  const park = 0.46;
  let request = 0;
  function position(t) {
    const p = line.getPointAtLength(t * length);
    const next = line.getPointAtLength(Math.min(length, t * length + 1));
    const angle = (Math.atan2(next.y - p.y, next.x - p.x) * 180) / Math.PI;
    jet.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${angle})`);
  }
  position(park);
  function fly() {
    if (!allowEntry.matches) return;
    if (request) cancelAnimationFrame(request);
    const begin = performance.now();
    function frame(now) {
      if (!button.isConnected) return;
      const t = Math.max(0, (now - begin) / 1820);
      if (t >= 1 || !allowEntry.matches || !button.getClientRects().length) {
        position(park);
        jet.style.opacity = '';
        request = 0;
        return;
      }
      const place = (park + t * t * (3 - 2 * t)) % 1;
      position(place);
      jet.style.opacity = Math.min(1, place / 0.095, (1 - place) / 0.11);
      request = requestAnimationFrame(frame);
    }
    request = requestAnimationFrame(frame);
  }
  button.onpointerenter = (ev) => {
    if (ev.pointerType === 'mouse' && !request) fly();
  };
  button.onclick = fly;
}
