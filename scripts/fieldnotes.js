// Use the same areas and links as the slideshow.
function fieldNotes(notes) {
  if (!notes.length) return '';
  return `<section class="fieldnotes" aria-labelledby="field-title">
    <div class="field-heading">
      <h2 id="field-title">${notes.length} <span>สายอาชีพ</span></h2>
    </div>
    <div class="field-grid">${notes
      .map(
        ({ href, scene, label, line, action, art }, i) => `
      <article class="field-note field-${scene}">
        <span class="field-numeral" aria-hidden="true">${twoDigits(i + 1)}</span>
        <a class="field-link" href="${href}">
          <h3>${e(label)}</h3>
          <p>${e(line)}</p>
        </a>
        <button type="button" class="field-art" aria-label="แตะเพื่อ${action}">
          <svg viewBox="0 0 340 200" aria-hidden="true" focusable="false">${art()}</svg>
        </button>
      </article>`,
      )
      .join('')}
    </div>
  </section>`;
}

function mountFieldNotes(motion, signal) {
  const section = $('.fieldnotes');
  if (!section) return;
  for (const button of section.querySelectorAll('.field-art')) {
    let timer;
    const stop = () => {
      clearTimeout(timer);
      button.classList.remove('playing');
    };
    const play = () => {
      if (motion.matches) return;
      button.classList.remove('wave-pop');
      if (button.classList.contains('playing')) {
        stop();
        // A second tap starts a fresh gesture even during the settling phase.
        void button.offsetWidth;
      }
      button.classList.add('playing');
      timer = setTimeout(stop, 1650);
    };
    button.addEventListener(
      'pointerenter',
      (ev) => {
        if (ev.pointerType === 'mouse' || (ev.pointerType === 'pen' && !ev.buttons)) play();
      },
      { signal },
    );
    button.addEventListener('click', play, { signal });
    motion.addEventListener('change', stop, { signal });
    signal.addEventListener('abort', stop, { once: true });
  }
  // Return to the illustration the visitor followed instead of the hero.
  const links = [...section.querySelectorAll('.field-link')];
  for (const link of links)
    link.addEventListener(
      'click',
      (event) => {
        if (!event.button && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey)
          history.replaceState({ ...history.state, waveChapter: null, waveNote: link.hash }, '');
      },
      { signal },
    );
  const origin = links.find((link) => link.hash === history.state?.waveNote);
  if (origin || location.hash === '#fieldnotes')
    requestAnimationFrame(() => {
      if (signal.aborted) return;
      (origin?.parentNode || section).scrollIntoView({ block: 'center', behavior: 'instant' });
      origin?.focus({ preventScroll: true });
    });
}

// Shared registration marks and broken rings give the illustrations a common scale.
// IconSaga line paths (wind-turbine v2, solar-panel, shield-check, traffic-cone,
// cloud and database v1), adapted for local animation. Credit in the site footer.
function fieldMarks(x, y, arc = true) {
  return `<g class="fn-marks" transform="translate(${x} ${y})">
    <path class="fn-orbit" d="M-68 21a72 72 0 0 1 26-79M65 29q-5 13-16 23"/>
    <path class="fn-trace" d="M-75 7q2 27 21 46M36-66q11 6 19 14"/>
    <path d="M-91-21h-14m-11 0h-3m23 6h-10m168 1h10m-5-5v10M-94 32h9m-4.5-4.5v9${arc ? 'M-36-60l-3-6M-16-68l-2-9M1-68l2-13' : ''}"/>
    <circle cx="-70" cy="-46" r="3.6"/><circle cx="83" cy="5" r="3.6"/>
    <path class="fn-glint" d="M-50-48q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Z"/>
    <path class="fn-glint" d="M75 15q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8Z"/>
  </g>`;
}

// ภาพชุมชนใช้สัญลักษณ์ People ของ IconSaga รุ่น 1 ร่วมกับภาพบ้านและหัวใจ
function communityHealth() {
  return `${fieldMarks(159, 100, false)}
  <g class="fn-lines">
    <path d="M21 164h224m9 0h15M61 174h81m9 0h30M26 99h29M38 106h12"/>
    <path class="fn-ink" d="M46 164v-41l31-25 32 25v41Z"/>
    <path class="fn-cyan" d="m37 121 40-33 40 33-6 7-34-28-34 28z"/>
    <path d="M59 164v-26h14v26M82 139h12v11H82z"/>
    <path class="fn-ink" d="M99 164V87l53-43 53 43v77Z"/>
    <path class="fn-lime" d="m85 87 67-55 67 55-7 9-60-49-60 49z"/>
    <g transform="translate(109 81) scale(3.6)" stroke-width=".78">
      <path d="M2.5 15v-1.5Q2.5 11 5 11h1.5m11 0H19q2.5 0 2.5 2.5V15"/>
      <circle cx="6" cy="5.5" r="2.5"/><circle cx="18" cy="5.5" r="2.5"/>
      <circle class="fn-yellow" cx="12" cy="10" r="2.75"/>
      <path class="fn-cyan" d="M6.5 21a5.5 5.5 0 0 1 11 0Z"/>
    </g>
    <path class="fn-lime" d="M215 164c-6-19-17-26-31-26q3 26 31 26Zm0 0q0-42 35-44-4 40-35 44Z"/>
    <path class="fn-inline" d="m195 148 19 16 24-31"/>
    <g class="fn-heart">
      <path class="fn-cyan" d="M231 61c-19-23-54-1-36 25 7 10 19 17 36 30 17-13 29-20 36-30 18-26-17-48-36-25Z"/>
      <path class="fn-inline fn-pulse" pathLength="1" d="M199 82h18l7-13 10 26 7-16 4 3h17" stroke-width="3.4"/>
    </g>
    <path d="m226 38-1-9m20 10 5-11m13 19 9-7"/>
  </g>`;
}


function cleanEnergy() {
  return `${fieldMarks(171, 100)}
  <g class="fn-lines">
    <path d="M24 164h73m6 0h10M40 100h10m-16 0h-6M37 107h10"/>
    <g transform="translate(13 30) scale(3.72)" stroke-width=".69">
      <path d="M12 10v12"/>
      <path class="fn-rotor fn-cyan" d="M11.5 9L10.5 3Q10.5 2 11.5 2H12.5Q13.5 2 13.5 3L12.5 9zM11.5 10L6 13Q4.5 14 4 12.5Q3.5 11.5 4.5 11L11 9zM12.5 10L17 14Q18.5 15 19 13.5Q19.5 12.5 18 11.5L13 9z"/>
      <circle cx="12" cy="9.5" r="1.4" class="fn-ink"/>
    </g>
    <g transform="translate(39 109) scale(2.45)" stroke-width=".92">
      <path d="M11.5 18.5V22M8 22h7"/>
      <path class="fn-ink" d="M5.8 9.15l14.4 2.7q.8.15.65.95l-1.2 6.4q-.15.8-.95.65l-14.4-2.7q-.8-.15-.65-.95l1.2-6.4q.15-.8.95-.65z"/>
      <path d="M13 10.5l-1.5 8M4.25 13l16 3"/>
      <circle cx="17" cy="4.5" r="1.5" class="fn-yellow"/>
      <path d="M12.5 4.5h.5M21 4.5h.5M14 7.5l.5-.5M20 7.5l-.5-.5"/>
    </g>
    <g transform="translate(205 84)">
      <circle r="30" class="fn-ink"/>
      <path d="M0-36v-8M9-35l2-6M18-31l4-7M26-25l5-5M34-11l7-2M36 0h9M34 11l7 2M29 22l6 5M21 29l4 6M10 35l2 5"/>
    </g>
    <path d="M165 67q-10-11-17-4t-11-1"/>
    <g transform="translate(103 42) rotate(-44 18 18)">
      <path d="M11 16V3m14 13V3"/>
      <path class="fn-ink" d="M3 19h30v8a15 15 0 0 1-30 0z"/>
      <rect x="-1" y="15" width="38" height="6.5" rx="2" class="fn-ink"/>
    </g>
    <g transform="translate(159 47)">
      <rect x="10" y="-6" width="21" height="10" rx="4" class="fn-ink"/>
      <rect width="41" height="66" rx="7" class="fn-ink"/>
      ${[46, 29, 12].map((y, i) => `<rect class="fn-cell fn-cell-${i}" x="6" y="${y}" width="29" height="12" rx="2.6"/>`).join('')}
    </g>
    <g transform="translate(270 43)">
      <path d="M-7 17C-7 8-18 5-18-6a18 18 0 1 1 36 0C18 5 7 8 7 17Z" class="fn-lime"/>
      <path d="M-7 22H7m-12 5h10m-7 5h4"/>
      <g class="fn-sprout"><path d="M0 16V3C-10-2-6-8 0-15 6-8 10-2 0 3ZM0 3v-11M-4-5l4 4 4-4"/></g>
      <path d="M-24-7h-5m8-13-4-3m49 16h5m-8-13 4-3"/>
    </g>
    <g class="fn-cable">
      <path d="M138 158q-29 2-29-17 0-13 7-16"/>
      <g transform="translate(119 106) rotate(25)">
        <path d="M0 4v-8m11 8v-8"/>
        <path class="fn-lime" d="M-5 4h21v6a10.5 10.5 0 0 1-21 0Z"/>
        <path d="M-8 4h27"/>
      </g>
    </g>
    <path d="M133 170h111m6 0h8"/>
    <g class="fn-car">
      <path class="fn-lime" d="M133 158v-12c0-20 13-31 34-31q25 0 46 24 15 2 21 15v5z"/>
      <path class="fn-cyan" d="M142 139q3-14 19-16v16Zm26-16q20 1 32 16h-32z"/>
      <path d="M132 158h104m-17-12h6" class="fn-inline"/>
      ${[153, 212].map((x) => `<g transform="translate(${x} 159)"><circle r="11" class="fn-ink"/><circle r="4" class="fn-lime"/></g>`).join('')}
    </g>
  </g>`;
}

function safetyKit() {
  const checks = [0, 1, 2]
    .map(
      (i) => `<g transform="translate(11 ${23 + 22 * i})">
      <rect width="12" height="12" rx="2"/>
      <path d="M22 3h30m-30 6h22" opacity=".76"/>
      <path class="fn-check fn-check-${i}" d="M2 5l4 4L16-3" pathLength="1"/>
    </g>`,
    )
    .join('');
  return `${fieldMarks(165, 101)}
  <g class="fn-lines">
    <path d="M27 165h198m8 0h16M33 144h13m-6 6h6"/>
    <g transform="translate(39 30) scale(2.16)" stroke-width="1.1">
      <path d="M4 5.5l7.3-2.74q.7-.26 1.4 0L20 5.5V12c0 4.25-3.1 7.15-7.5 9.25q-.5.25-1 0C7.1 19.15 4 16.25 4 12z"/>
      <path d="M8 12.4l2.8 2.8 5.4-5.6" class="fn-check fn-check-2" pathLength="1"/>
    </g>
    <g transform="translate(264 52)">
      <g class="fn-gear">
        <path class="fn-ink" d="M-5-15l1-6h8l1 6 5 2 5-3 6 6-4 5 2 6 5 1v7l-7 1-2 5 3 5-6 5-5-4-6 2-1 6h-8l-1-7-5-2-5 3-5-6 4-5-2-5-6-1v-7l7-1 2-5-3-5 5-5 6 3z" transform="scale(.78) translate(2 -4)"/>
        <circle r="7" class="fn-cyan"/>
      </g>
    </g>
    <g transform="translate(151 37) rotate(9 42 57)">
      <g class="fn-board">
        <rect width="83" height="109" rx="7" class="fn-ink"/>
        <rect x="6" y="6" width="71" height="96" rx="3" stroke-width="1.6"/>
        <path class="fn-cyan" d="M23-3h11a8 8 0 1 1 16 0h11v14H23Z"/>
        <circle cx="42" cy="-3" r="2" class="fn-inline"/>
        ${checks}
      </g>
    </g>
    <g class="fn-helmet">
      <path class="fn-yellow" d="M58 139v-8a56 56 0 0 1 112 0v8Z"/>
      <path class="fn-ink" d="M106 106l-4-31q0-4 4-4h16q4 0 4 4l-4 31Z"/>
      <path class="fn-inline" d="M71 125q2-17 16-29m50-10q13 8 18 25M60 133h24l7 7h54"/>
      <path d="M49 145q0-6 7-6h29l7 6h55l10-6h15q7 0 7 6v8H49Z" class="fn-ink"/>
      <path d="M55 159h116"/>
      <path class="fn-ink" d="M109 112h10v7h7v10h-7v7h-10v-7h-7v-10h7Z"/>
    </g>
    <g transform="translate(176 85) scale(3.48)" stroke-width=".75">
      <g class="fn-cone">
        <rect x="3" y="19" width="18" height="3" rx=".6" class="fn-ink"/>
        <path d="M11 3h2l5 16H6z" class="fn-orange"/>
        <path class="fn-ink" d="M9.1 9h5.8l1.5 5H7.6Z"/>
      </g>
    </g>
  </g>`;
}

function tourismChart() {
  const bars = [19, 32, 26, 42, 36, 55]
    .map(
      (h, i) =>
        `<rect class="fn-bar" x="${96 + i * 16}" y="${136 - h}" width="10" height="${h}" rx="1.8"/>`,
    )
    .join('');
  return `${fieldMarks(159, 102, false)}
  <g class="fn-lines">
    <path d="M30 166h114m8 0h34M66 145h5M274 79h20m-6 7h6"/>
    <g transform="translate(24 26) scale(2.03)" stroke-width="1.22">
      <path d="M7 18.5C4.5 18.5 2.5 16.5 2.5 14C2.5 11.5 4.5 10 7 10C7 7 9 5.5 12 5.5C14.5 5.5 16.5 7 17 9C19.5 9 21.5 11 21.5 13.5C21.5 16.5 19.5 18.5 17 18.5Z"/>
    </g>
    <path class="fn-trail" d="M66 56C93 11 180 8 175 34c-3 13-24 9-16-3 14-21 65-10 89 15"/>
    <g transform="translate(259 44) rotate(-19)">
      <g class="fn-plane">
        <path class="fn-ink" d="M-27-3l-8-12h7l11 10h15L-15-29h8L13-5h15q13 1 14 5-1 4-14 5H13L-7 29h-8L-2 5h-15l-11 10h-7l8-15Z"/>
        <path class="fn-cyan" d="M-15-29h8l6 7h-10Zm0 58h8l6-7h-10Z"/>
        <path d="M-21 0H22"/>
      </g>
    </g>
    <rect x="74" y="55" width="144" height="96" rx="7" class="fn-ink"/>
    <path d="M83 145V65H209v80ZM83 136h121" stroke-width="1.9"/>
    <g stroke-width="1.75">${bars}</g>
    <g class="fn-trend">
      <path pathLength="1" d="M95 107l23-17 16 6 20-20 14 7 23-12"/>
      <path d="M183 70l9 1-1 9"/>
    </g>
    <path class="fn-ink" d="M60 151h173q0 9-11 9H71q-11 0-11-9Z"/>
    <path d="M132 155h27" stroke-width="2"/>
    <g transform="translate(19 104) scale(2.53)" stroke-width=".99">
      <path class="fn-ink" d="M4 5.5v13c0 3.3 16 3.3 16 0v-13"/>
      <path d="M4 10c0 3.3 16 3.3 16 0M4 14.5c0 3.3 16 3.3 16 0"/>
      <ellipse rx="8" ry="2.5" cx="12" cy="5.5" class="fn-cyan"/>
    </g>
    <g transform="translate(216 136)">
      <g class="fn-disc">
        <path class="fn-ink" d="M0 0V-33a33 33 0 1 0 33 33Z"/>
        <path class="fn-lime" d="M5-5v-33a33 33 0 0 1 33 33Z"/>
        <path class="fn-cyan" d="M0 0h33a33 33 0 0 1-49 29Z"/>
      </g>
    </g>
  </g>`;
}
