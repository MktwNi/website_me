// Three planes share a drawing space so the real portrait sits between
// the distant ridgeline and the farm. The blades pivot about the nacelles.
function windFarm() {
  const layer = (name, scene) =>
    `<svg class="wind-land wind-${name}" viewBox="0 0 1440 380" preserveAspectRatio="none" aria-hidden="true" focusable="false">${scene}</svg>`;
  function turbine(x, y, size, angle, speed) {
    return `<g transform="translate(${x} ${y}) scale(${size})">
      <path d="M-6.3 179 -2.8 0H3L6.8 179Z" fill="#6092a0"/>
      <path d="M-6.3 179 -2.8 0H1L.7 179Z" fill="#f8f7df"/>
      <path d="M-5.7 151H6L7 179H-6.3Z" fill="#467783" opacity=".55"/>
      <path d="M-4 0H14" stroke="#7295a0" stroke-width="11" stroke-linecap="round"/>
      <path d="M0-3H14" stroke="#fffde9" stroke-width="5" stroke-linecap="round"/>
      <g transform="rotate(${angle})">
        <g class="wind-boost"><g class="wind-rotor" style="--revolution:${speed}s">
          ${[0, 120, 240]
            .map(
              (deg) => `<g transform="rotate(${deg})">
            <path fill="#6894a3" d="M-1-4L-3-23Q-3-51 1-91Q5-70 8-32Q9-27 5-19L2-4Z"/>
            <path fill="#fffef1" d="M-2-3L-4-25Q-4-47 1-91L6-30Q7-26 2-19L1-3Z"/>
            <path fill="#cfdee1" d="M1-91Q-1-55 5-29L1-7 6-26Z"/>
            <path d="M-1-74H2L1-91Z" fill="#f2b257"/>
          </g>`,
            )
            .join('')}
        </g></g>
      </g>
      <circle cy="1" r="7" fill="#638b98"/><circle cx="-1" cy="-.6" r="6.1" fill="#f9fcf6"/>
      <circle cx="-2" cy="-1.3" r="2.4" fill="#c3d6de"/>
    </g>`;
  }
  const birds = [
    [476, 103, 0.73],
    [505, 86, 1],
    [538, 98, 0.58],
    [924, 47, 0.6],
    [953, 58, 0.75],
  ];
  const horizon = layer(
    'horizon',
    `
    <circle cx="826" cy="68" r="60" fill="#ffedb2" opacity=".33"/>
    <circle cx="826" cy="68" r="42" fill="#ffe4a0"/>
    <g stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".62">
      <path d="M724 119h58m75-76h54m-71 10h37M575 117h59m-91 11h26"/>
    </g>
    <g class="wind-birds" fill="none" stroke="#275769" stroke-linecap="round" stroke-width="2.4">
      ${birds.map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-9-3Q-3-4 0 1Q4-5 11-5"/>`).join('')}
    </g>
    <path fill="#98c9c9" d="M0 166Q77 151 180 192T397 195C520 141 544 172 653 128S840 64 912 80Q980 102 1041 96T1289 128L1440 103V380H0Z"/>
    <path fill="#75afb5" d="M0 176Q136 231 318 208T606 159C737 135 765 105 851 79L891 75Q856 88 805 119L875 104 1042 145 1199 151 1440 108V380H0Z"/>
    <path fill="#5897a3" d="M0 160Q56 155 132 185L242 215Q406 235 549 212C737 169 797 88 903 117L989 140 1085 176 1440 127V380H0Z"/>
    <path fill="#3c818c" d="M0 181Q114 181 235 245Q398 273 555 228T865 120Q791 152 770 173L1012 159 1105 198 1440 161V380H0Z"/>
    <path fill="#1e636d" d="M0 190Q110 206 203 236T456 249Q670 226 772 181T944 129L1104 204Q1251 171 1440 141V380H0Z"/>
    <path fill="#358186" d="M0 227Q155 222 278 250Q494 265 746 201L845 175 814 192 944 165 1174 234 1440 188V380H0Z"/>
    <g class="wind-towers">
      ${turbine(551, 159, 0.57, 25, 13)}
      ${turbine(844, 146, 0.57, 13, 14.3)}
      ${turbine(697, 88, 1, -22, 17)}
    </g>
  `,
  );
  function cottage(x, y, s, reverse = false) {
    return `<g transform="translate(${x} ${y}) scale(${reverse ? -s : s} ${s})">
      <path d="M4 0L29-10 101-1 72 6Z" fill="#385c46" opacity=".48"/>
      <path d="M0-2V-28L20-47 40-27V0Z" fill="#fff6cf"/>
      <path d="M40 0V-27L89-34V-5Z" fill="#c8d8ca"/>
      <path d="M57-37v-13h6v11" fill="#486278"/>
      <path d="M-4-26L19-51 77-54 94-31 39-25 19-44 0-25Z" fill="#1d4358"/>
      <path d="M26-48L75-51 89-34 41-29Z" fill="#417995"/>
      <path d="M29-44L79-47M34-38L84-41M40-49l14 18m-1-18 13 17m0-18 13 17" stroke="#9cc9cf" stroke-width="1.25"/>
      <path d="M13-1v-17h11V0M17-30h6v6h-6zM48-21h7v9h-7zm14-2h7v10h-7zm14-1h7v10h-7z" fill="#326277"/>
      <path d="M18-29h4v4h-4zm31 9h4v6h-4zm28-3h4v6h-4z" fill="#ffda87"/>
    </g>`;
  }
  function cypress(x, y, size) {
    return `<g transform="translate(${x} ${y}) scale(${size})">
      <path d="M-8-8Q-8-31 0-48 8-32 9-9Q8-2 0-2T-8-8" fill="#164d50"/>
      <path d="M0-48Q-8-26-8-10L-2-18Z" fill="#57916a"/>
      <path d="M0-20V0" stroke="#193f44" stroke-width="2.4"/>
    </g>`;
  }
  const grove = (trees) => trees.map((tree) => cypress(...tree)).join('');
  const meadow = layer(
    'meadow',
    `
    <path fill="#2a6863" d="M760 233Q847 232 914 206C1067 148 1125 247 1330 204L1440 180V307H760Z"/>
    <path fill="#467f63" d="M807 246Q901 224 986 224C1126 226 1233 155 1440 210V302H807Z"/>
    ${grove([
      [880, 223, 0.54],
      [939, 212, 0.65],
      [955, 214, 0.82],
      [978, 203, 0.45],
      [1052, 219, 0.52],
      [1064, 216, 0.41],
      [1149, 213, 0.8],
      [1162, 210, 0.45],
      [1193, 202, 0.71],
    ])}
    <path fill="#578b64" d="M0 245Q84 209 243 247Q400 265 520 248Q655 220 738 226T932 240Q1012 222 1179 226L1440 173V382H0Z"/>
    <path fill="#adbd72" d="M0 235Q149 224 293 268C517 294 619 212 752 239Q911 265 1046 243Q1295 203 1440 199V382H0Z"/>
    <path fill="#dad485" d="M0 248Q111 235 242 267L525 280Q619 262 742 246L882 259 762 259 643 281 918 282 1225 241 1440 214V382H0Z"/>
    <path fill="#8ea95f" d="M0 254Q134 267 263 289Q550 288 721 263L894 260 690 289 1002 282Q1177 232 1440 220V382H0Z"/>
    <path fill="#bdc671" d="M0 277Q108 258 264 283L442 299 636 282 871 298 992 278 1143 250 1440 233V382H0Z"/>
    <path fill="#548863" d="M0 268Q186 277 314 307Q405 312 540 294L730 312 926 281 1100 259Q1253 238 1440 268V382H0Z"/>
    <path fill="#285f58" d="M0 257Q156 265 326 312L531 321Q678 323 791 306L1076 271 1265 253 1440 241V382H0Z"/>
    <path fill="#3b7970" d="M341 335Q494 305 707 300L961 280 795 308 575 342Z"/>
    <path fill="#c9cd82" d="M933 254Q789 264 674 287C859 262 1068 256 1174 231L1129 230 962 252Z"/>
    <path fill="#f3dc9a" d="M625 259Q504 280 647 287Q766 293 643 313L591 317Q765 291 607 289T625 259Z"/>
    <path fill="#265f50" d="M283 283C361 249 387 265 440 245S539 246 614 254L520 257 389 279ZM849 244Q910 214 961 228T1067 231L928 249Z"/>
    ${grove([
      [346, 276, 0.9],
      [370, 271, 0.66],
      [429, 258, 0.7],
      [456, 255, 1.1],
      [470, 255, 0.7],
      [511, 252, 0.68],
      [609, 251, 0.57],
      [631, 252, 0.71],
      [751, 262, 1.1],
      [778, 266, 0.78],
      [794, 265, 0.61],
      [914, 252, 0.78],
      [936, 252, 1.2],
      [953, 251, 0.89],
      [1172, 247, 0.61],
      [1218, 252, 0.93],
      [1233, 254, 1.2],
      [1270, 255, 0.78],
    ])}
    ${cottage(595, 265, 0.52, true)}
    ${cottage(663, 268, 0.86)}
    ${cottage(623, 278, 0.63)}
    ${cottage(886, 252, 0.66, true)}
    ${grove([
      [382, 286, 1.04],
      [401, 283, 0.9],
      [538, 272, 0.86],
      [551, 272, 0.53],
      [602, 275, 0.56],
      [707, 278, 0.66],
      [768, 280, 0.8],
      [806, 273, 0.63],
      [884, 266, 0.91],
      [898, 263, 0.61],
    ])}
    <g fill="none" stroke="#32665f" stroke-width="1.4">
      <path d="M276 252q53 23 104 1 37 13 62-3 35 15 69 0"/>
      <path d="M276 246v29m104-28v25m62-27v19m69-20v15" stroke-width="2.4"/>
    </g>
  `,
  );
  const foreground =
    meadow +
    windGrass(layer) +
    windLeaves() +
    '<button type="button" class="wind-touch" aria-label="เร่งกังหันลมให้หมุนเร็วขึ้นชั่วครู่"></button>' +
    `<button type="button" class="wind-pause" aria-label="หยุดภาพเคลื่อนไหวของทิวทัศน์" title="หยุดภาพเคลื่อนไหวของทิวทัศน์">
      <svg viewBox="0 0 26 22" width="23" height="20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.75" aria-hidden="true">
        <path d="M2 7h10a3 3 0 1 0-3-3M5 11h16a3.5 3.5 0 1 0-3.5-3.5M2 15h12a3 3 0 1 1-3 3"/>
      </svg><i aria-hidden="true"></i>
    </button>`;
  return { horizon, foreground };
}

function windGrass(layer) {
  const sprig = (x, y, s, flip = 1) => `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">
    <path fill="#134a46" d="M0 4Q-19-7-39-49Q-16-42-6-13Q-21-72 0-78Q12-63 2-28Q18-58 38-55Q32-30 10-17Q39-31 53-17Q24 2 0 4Z"/>
    <path d="M-6-2Q-14-27-31-37M-1-4L-3-62M4-3Q8-30 27-45M9-5L35-18" fill="none" stroke="#2f6860" stroke-width="1.4"/>
    <path fill="#082d31" d="M-18 0Q-43-6-56-28Q-22-22-12-8Q-7-32 9-40L1-9Q31-26 42-20L25 0Z"/>
  </g>`;
  const bloom = (x, y, k, lean) => `<g transform="translate(${x} ${y}) rotate(${lean}) scale(${k})">
    <path d="M0 42Q6 19 0 0" stroke="#7eae8c" fill="none" stroke-width="1.7"/>
    <path d="M2 35Q-11 30-12 17Q-1 21 2 35M3 23Q7 9 17 12Q11 20 3 23" fill="#43866c"/>
    <g fill="#ffefd0">${[0, 72, 144, 216, 288].map((deg) => `<ellipse transform="rotate(${deg})" cy="-7" rx="4.4" ry="7"/>`).join('')}</g>
    <circle r="5.6" fill="#f6ac31"/>
  </g>`;
  const tufts = [
    [0, 287, 1.32],
    [90, 296, 1.04, -1],
    [181, 315, 0.9],
    [303, 341, 0.63],
    [415, 351, 0.8, -1],
    [550, 372, 0.55],
    [689, 370, 0.64, -1],
    [795, 355, 0.52],
    [934, 314, 0.7],
    [1008, 296, 1.05, -1],
    [1098, 283, 0.49],
    [1203, 298, 0.68],
    [1365, 320, 1.08],
    [1442, 312, 1.22, -1],
  ];
  const daisies = [
    [21, 237, 0.66, 8],
    [57, 254, 0.95, -12],
    [129, 287, 0.71, 11],
    [241, 299, 0.42, 2],
    [285, 306, 0.67, 11],
    [455, 324, 0.49, 5],
    [591, 341, 0.66, -9],
    [620, 351, 0.36, 22],
    [765, 334, 0.46, 4],
    [878, 310, 0.6, 12],
    [904, 305, 0.39, -6],
    [1035, 265, 0.81, -18],
    [1074, 275, 0.45, 20],
    [1192, 285, 0.44, 8],
    [1380, 274, 0.9, 12],
    [1418, 267, 0.46, 9],
  ];
  return layer(
    'bank',
    `
    <path fill="#144948" d="M0 256Q148 268 290 306C441 354 624 314 784 321Q928 299 1022 265T1247 281Q1321 309 1440 281V425H0Z"/>
    <g class="wind-thicket">
      ${tufts.map((t) => sprig(...t)).join('')}
    </g>
    <path fill="var(--grove)" d="M0 260C224 283 334 377 596 358S880 312 1030 286 1278 331 1440 293V440H0Z"/>
    ${daisies.map((d) => bloom(...d)).join('')}
  `,
  );
}

function windLeaves() {
  const leaves = [
    [0, 0, 1, 0],
    [14, 58, 0.7, 0.25],
    [4, 83, 0.55, 0.55],
    [32, -13, 0.86, 0.82],
    [20, -35, 0.5, 1.18],
    [48, 34, 0.71, 1.7],
  ];
  return `<div class="wind-leaves" aria-hidden="true">${leaves
    .map(
      ([x, y, size, time]) => `
    <span style="--x:${x}%;--y:${y}px;--size:${size};--lag:${time}s">
      <svg viewBox="0 0 28 15" fill="currentColor"><path d="M0 7Q13-6 28 5Q19 18 3 9L20 6Z"/></svg>
    </span>`,
    )
    .join('')}</div>`;
}

function mountWindFarm(hero, motion, signal) {
  const button = $('.wind-pause', hero);
  const rotor = $('.wind-touch', hero);
  const leaves = $('.wind-leaves', hero);
  let stopped = false,
    visible = true,
    raf = 0,
    blown = false;
  const moving = () => !motion.matches && !stopped && visible && !document.hidden;
  function gust() {
    if (!moving()) return;
    leaves.classList.remove('gust');
    void leaves.offsetWidth;
    leaves.classList.add('gust');
  }
  function boost() {
    if (!moving() || hero.classList.contains('wind-push')) return;
    hero.classList.add('wind-push');
    gust();
  }
  rotor.addEventListener(
    'pointerenter',
    (event) => {
      if (event.pointerType === 'mouse') boost();
    },
    { signal },
  );
  rotor.onclick = boost;
  $('.wind-boost', hero).addEventListener(
    'animationend',
    (event) => {
      if (event.animationName === 'wind-accelerate') hero.classList.remove('wind-push');
    },
    { signal },
  );
  function scrollScene() {
    raf = 0;
    if (!moving()) return;
    const bounds = hero.getBoundingClientRect();
    const distance = Math.min(1, Math.max(0, (window.scrollY || 0) / bounds.height));
    const range = Math.min(32, window.innerWidth * 0.032);
    hero.style.setProperty('--ridge-shift', (range * distance).toFixed(1) + 'px');
    hero.style.setProperty('--bank-shift', (-range * 0.88 * distance).toFixed(1) + 'px');
    if (!blown && distance > 0.14) {
      blown = true;
      gust();
    }
    if (distance < 0.025) blown = false;
  }
  const queue = () => {
    if (!raf && moving()) raf = requestAnimationFrame(scrollScene);
  };
  function sync() {
    button.hidden = motion.matches;
    rotor.disabled = stopped || motion.matches;
    const label = stopped ? 'เล่นภาพเคลื่อนไหวของทิวทัศน์' : 'หยุดภาพเคลื่อนไหวของทิวทัศน์';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.classList.toggle('paused', stopped);
    hero.classList.toggle('wind-still', !moving());
    if (motion.matches) {
      leaves.classList.remove('gust');
      hero.classList.remove('wind-push');
    }
    queue();
  }
  button.onclick = () => {
    stopped = !stopped;
    sync();
    if (!stopped) gust();
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(hero);
  signal.addEventListener(
    'abort',
    () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    },
    { once: true },
  );
  window.addEventListener('scroll', queue, { passive: true, signal });
  window.addEventListener('resize', queue, { signal });
  document.addEventListener('visibilitychange', sync, { signal });
  motion.addEventListener('change', sync, { signal });
  sync();
  gust();

  // A pointer, keyboard focus or tap can all highlight the same topic.
  const notes = [...document.querySelectorAll('.field-note')];
  function light(active) {
    for (const note of notes) note.classList.toggle('in-light', note === active);
  }
  light(notes[0]);
  for (const note of notes) {
    note.addEventListener(
      'pointerenter',
      (ev) => {
        if (ev.pointerType !== 'touch') light(note);
      },
      { signal },
    );
    note.addEventListener('focusin', () => light(note), { signal });
    note.addEventListener('click', () => light(note), { signal });
  }
}
