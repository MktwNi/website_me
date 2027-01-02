// หน้าแรกและแถบเลื่อนผลงาน
// The wave edition uses the same records and detail pages as the original.
let disposeWave;
const twoDigits = (n) => String(n).padStart(2, '0');
const waveHeading = (title, count) =>
  count ? `${title}<span class="wave-count">${twoDigits(count)}</span>` : title;
// สไลด์ การ์ด และแผนที่ใช้ชื่อและลำดับชุดเดียวกัน
function waveAreas(projects) {
  const community = published('education').find((r) => r.id === 'r5');
  const areas = [
    {
      slug: 'health',
      label: 'สาธารณสุข',
      line: 'สำรวจชุมชนและทำสื่อสุขภาพสำหรับผู้สูงอายุ',
      slide: 'สาธารณสุขชุมชนที่บางกะพี้',
      community,
      examples: [],
      scene: 'health',
      action: 'ให้หัวใจเหนือบ้านเต้น',
      art: communityHealth,
      stop: {
        row: community,
        place: 'campus',
        photo: 'fieldwork',
        caption: 'ลงพื้นที่ชุมชนบางกะพี้',
        story: 'ตอนเรียนสาธารณสุขชุมชน ผมลงพื้นที่บางกะพี้ สรุปข้อมูลสุขภาพเป็นสื่อสำหรับผู้สูงอายุ แล้วนำไปใช้จัดกิจกรรมให้ความรู้ในชุมชน',
        link: 'ดูประวัติการศึกษา',
      },
    },
    {
      slug: 'safety',
      label: 'ความปลอดภัย',
      line: 'วิเคราะห์อันตรายและฝึกทีมก่อสร้างสายส่งไฟฟ้า',
      slide: 'ความปลอดภัยในงานสายส่งไฟฟ้า 115 kV',
      tags: ['ความปลอดภัย', 'อาชีวอนามัยและความปลอดภัย'],
      examples: ['p2', 'p7', 'gulf-safety'],
      scene: 'safety',
      action: 'ให้หมวกนิรภัยขยับและทำเครื่องหมายในใบตรวจ',
      art: safetyKit,
      stop: {
        id: 'p2',
        place: 'power',
        photo: 'classroom',
        caption: 'อบรมทีมหน้างาน',
        story: 'ในฐานะเจ้าหน้าที่ความปลอดภัย ผมตั้งแผนกความปลอดภัยในโครงการสายส่งไฟฟ้า 115 kV วิเคราะห์อันตรายทีละขั้นตอน แล้วใช้ผลที่ได้วางแผนอบรมทีมก่อสร้าง',
        link: 'ดูวิธีประเมินความเสี่ยง',
      },
    },
    {
      slug: 'digital',
      label: 'เทคโนโลยีและธุรกิจ',
      line: 'พัฒนาระบบให้ทีมขายติดตามใบเสนอราคา',
      slide: 'ระบบอัตโนมัติและแดชบอร์ดสำหรับธุรกิจ',
      tags: ['พัฒนาระบบ', 'ระบบอัตโนมัติ', 'วิเคราะห์ข้อมูล'],
      examples: [
        'p1', 'cases', 'gcc-operations', 'set-carbon', 'tourism', 'sustainchem',
        'sme-cluster', 'p5', 'ghg-platform', 'report-uat', 'erp',
      ],
      scene: 'data',
      action: 'ให้กราฟเติบโตและเครื่องบินออกเดินทาง',
      art: tourismChart,
      stop: {
        id: 'gcc-operations',
        place: 'office',
        photo: 'gcc-dashboard',
        caption: 'ระบบติดตามงานขายของ GCC ที่ใช้ข้อมูลตัวอย่าง',
        story: 'ผมศึกษาตลาดบริการคาร์บอนให้ GCC แล้วพัฒนาระบบเชื่อมประวัติลูกค้ากับใบเสนอราคา ทีมขายจึงดูได้ว่าเสนออะไรไปแล้วและควรติดตามเมื่อไร',
        link: 'ดูระบบติดตามงานขาย',
      },
    },
    {
      slug: 'carbon',
      label: 'คาร์บอน',
      line: 'อบรม ให้คำปรึกษา และทวนสอบคาร์บอนฟุตพริ้นท์',
      slide: 'วิทยากร ที่ปรึกษา และหัวหน้าผู้ทวนสอบคาร์บอน',
      tags: ['คาร์บอน', 'งานที่ปรึกษา'],
      examples: [
        'p3', 'solar-roof', 'solar-pond', 'biomass', 'quality', 'p4', 'p6',
        'net-zero', 'cfo-build', 'cfo-factory', 'cfp-roof', 'cfo', 'cfp', 'tver',
        'p0', 'green-skills', 'nakhon-nayok', 'sa-kaeo', 'gcc-four', 'gcc-verification',
        'carbonform', 'ghg-lessons',
      ],
      scene: 'energy',
      action: 'ให้กังหันลมหมุนและรถไฟฟ้าขยับ',
      art: cleanEnergy,
      stop: {
        id: 'p3',
        place: 'factory',
        photo: 'site-walkthrough',
        caption: 'ลงพื้นที่ทวนสอบ CFO',
        story: 'ผมนำทีมทวนสอบคาร์บอนฟุตพริ้นท์ขององค์กร (CFO) โดยเทียบรายงานกับอุปกรณ์และบันทึกการเติมสารทำความเย็น หากยอดไม่ตรงกัน ผมติดตามหลักฐานก่อนสรุปผล',
        link: 'ดูตารางทวนสอบ 13 สาขา',
      },
    },
  ];
  return areas.map((area) => {
    const rows = area.examples.map((id) => projects.find((r) => r.id === id)).filter(Boolean);
    rows.push(...projects.filter((r) => !rows.includes(r) && area.tags?.includes(r.tag)));
    const row = area.community || rows.find((r) => r.id === area.stop.id);
    return {
      ...area, rows, title: area.label, href: '#projects/area/' + area.slug,
      stop: { ...area.stop, title: area.label, row },
    };
  }).filter((area) => area.community || area.rows.length);
}

// ให้ผู้ชมเลือกตามสายอาชีพได้โดยไม่เปลี่ยนหมวดงานหรือยอดโครงการ
function careerNav(areas, active = '') {
  if (!areas.length) return '';
  return `<nav class="career-nav" aria-label="ดูตามสายอาชีพ">${areas.map((area, i) =>
    `<a href="${area.href}"${area.slug === active ? ' aria-current="page"' : ''}><span>${twoDigits(i + 1)}</span>${e(area.label)}</a>`
  ).join('')}</nav>`;
}

// งานภาคสนามเป็นส่วนหนึ่งของการศึกษา ไม่นับเป็นโครงการรับจ้างเพิ่ม
function communityStory(course) {
  return `<article class="community-story">
    ${assets.fieldwork ? `<figure><img src="${assets.fieldwork}" alt="ลงพื้นที่สำรวจชุมชนบางกะพี้"><figcaption>ลงพื้นที่ชุมชนบางกะพี้กับ${e(course.tag)}</figcaption></figure>` : ''}
    <div>
      <h2>จากข้อมูลชุมชนสู่สื่อสุขภาพสำหรับผู้สูงอายุ</h2>
      <p>ระหว่างเรียนสาธารณสุขชุมชน ผมลงพื้นที่บางกะพี้เพื่อสำรวจข้อมูลสุขภาพ แล้วเลือกประเด็นที่เกี่ยวข้องกับผู้สูงอายุมาทำสื่อการสอน</p>
      <p>ผมใช้สื่อนี้จัดกิจกรรมให้ความรู้ในชุมชน และนำเสนอผลงานต่อประชาชนกับผู้บริหารโรงพยาบาล การเล่าเรื่องเดียวกันให้คนสองกลุ่มฟังทำให้ผมฝึกเลือกภาษาและรายละเอียดให้เหมาะกับผู้ฟัง</p>
      <a class="back" href="#education/${e(course.id)}">ดูการศึกษาและทักษะที่ได้รับ ${icon('arrow-right', 17)}</a>
    </div>
  </article>`;
}

function waveAreaPage(area) {
  const groups = projectGroups(area.rows).sort(
    (a, b) => Number(a.slug === 'speaking') - Number(b.slug === 'speaking'),
  );
  const count = area.rows.length ? `<span class="cert-count" role="status">${area.rows.length} รายการ</span>` : '';
  const header = `<div class="work-area">
    <div class="page-head catalogue-head"><div>
      <a class="back" href="#projects">${icon('arrow-left', 18)} ผลงานทั้งหมด</a>
      <h1>${e(area.label)}${count}</h1>
    </div></div>
    ${careerNav(waveAreas(published('projects')), area.slug)}
  </div>`;
  if (area.community) return header + communityStory(area.community);
  return `${header}
  ${area.slug === 'carbon' ? goalBand() : ''}
  <div class="gallery catalogue">${groups.map((g) => projectCluster(g.rows, g.slug === 'speaking' || (area.slug === 'carbon' && g.slug !== 'verification') ? g.title : '', area.href)).join('')}</div>`;
}

function waveHome() {
  const projects = published('projects');
  const areas = waveAreas(projects);
  const slides = [{
    src: assets.city, alt: '', href: '#about',
    title: 'สาธารณสุข\u2003ความปลอดภัย\nเทคโนโลยีและธุรกิจ\u2003คาร์บอน',
  }];
  for (const { slide, href, rows, community } of areas) {
    const cover = rows[0];
    const src = community ? assets.fieldwork : projectArt(cover);
    if (!src) continue;
    slides.push({
      src, alt: '', href, title: slide,
      photo: community ? 'fieldwork' : cover.poster?.startsWith('poster-') ? cover.poster.slice(7) : 'custom',
    });
  }
  const stops = areas.map((area) => area.stop).filter((stop) => stop.row);
  const groups = projectGroups(projects);
  const showcase = groups.flatMap((g) => g.rows);
  const landscape = windFarm();
  const notes = fieldNotes(areas);
  const marker = (
    stop,
    i,
  ) => `<button type="button" data-stop="${i}" class="island-pin ${stop.place}"
      aria-label="${twoDigits(i + 1)} ${e(stop.title)}" aria-controls="chapter-${i}" aria-pressed="${i === 0}">
      <span>${twoDigits(i + 1)}</span></button>`;
  const storyPhoto = ({ row, photo, caption }) => {
    const campus = row.kind === 'education';
    if (!assets[photo] || (!campus && !row.gallery?.some(([id]) => id === photo))) return '';
    const action = campus ? 'data-community-photo' : `data-item="${row.id}" data-file="${photo}"`;
    return `<button class="journey-print" type="button" ${action} aria-label="ขยายภาพ${caption}">
      <img src="${assets[photo]}" alt=""></button>`;
  };
  return `<div class="seaside${notes ? ' with-grove' : ''}">
    <section class="hero vista introducing" role="region" aria-label="แนะนำตัวและผลงาน" aria-roledescription="สไลด์">
      <div class="views">${slides.map((s, i) => `<img class="scene" data-photo="${e(s.photo || 'city')}" src="${s.src}" alt="${e(s.alt)}" aria-hidden="${i !== 0}" fetchpriority="${i ? 'low' : 'high'}">`).join('')}</div>
      ${landscape.horizon}
      <div class="vista-portrait${profile.photo ? ' custom' : ''}">
        <img src="${profile.photo || assets.portrait}" fetchpriority="high" alt="มกรธวัช นิธิวริศวรกุล">
      </div>
      <div class="vista-copy">
        <h1 lang="en">Makorntawat Nithiwaritworakun</h1>
        <p class="signature" lang="th">มกรธวัช นิธิวริศวรกุล</p>
        <div class="captions" aria-live="off" aria-atomic="true">${slides
          .map(
            (s, i) => `
          <a href="${s.href}" ${i ? 'hidden' : ''}>${e(s.title)}</a>`,
          )
          .join('')}</div>
        <div class="intro-links">
          <a class="primary" href="#projects">ดูผลงาน ${icon('arrow-right', 20)}</a>
          <button class="secondary" data-action="cv" aria-haspopup="dialog">${icon('open-book', 21)} ประวัติย่อ</button>
        </div>
        ${
          slides.length > 1
            ? `<div class="slide-tools" role="group" aria-label="ควบคุมสไลด์">
          <strong class="slide-index">01</strong><span class="slide-line"><i></i></span><span>${twoDigits(slides.length)}</span>
          <button class="prev" aria-label="ภาพก่อนหน้า">${icon('chevron', 23)}</button>
          <button class="play-toggle" aria-label="หยุดสไลด์"><i></i></button>
          <button class="next" aria-label="ภาพถัดไป">${icon('chevron', 23)}</button>
        </div>`
            : ''
        }
      </div>
      ${landscape.foreground}
      <button class="welcome" data-action="guide" aria-haspopup="dialog" aria-label="ให้มกรพาชมเว็บไซต์" ${compactGuide ? 'hidden' : ''}>
        ${guideArt('wave')}
        <svg class="hello-rays" viewBox="0 0 40 40" fill="none" stroke-linecap="round" stroke-width="4" aria-hidden="true">
          <path stroke="#eda21a" d="M6 26l11 2M13 10l9 9M30 4l1 11"/>
        </svg>
        <span class="greeting"><b>สวัสดีครับ</b><span>พาชมเว็บไซต์ ${icon('arrow-right', 17)}</span></span>
      </button>
    </section>
    ${notes ? `<div class="grove">${notes}</div>` : ''}
    <section class="journey" aria-label="เส้นทางอาชีพของมกร">
      <h2>เส้นทาง<span>อาชีพ</span></h2>
      <div class="island" role="group" aria-label="มกรเดินไปทำงาน 4 จุด เลือกหมุดเพื่อหยุดดูงาน กดหมุดเดิมอีกครั้งเพื่อเดินต่อ">
        <picture>
          <source media="(min-width: 768px)" srcset="${assets.wavePanorama}" width="2640" height="576">
          <img src="${assets.waveIsland}" alt="เมืองจำลองริมแม่น้ำ มีมหาวิทยาลัย คลินิก ไซต์ก่อสร้างสายส่งไฟฟ้า อาคารสำนักงาน และโรงงาน" width="1536" height="1024">
        </picture>
        <canvas class="island-motion" width="1536" height="1024" aria-hidden="true"></canvas>
        <button type="button" class="motion-toggle" aria-label="หยุดภาพเคลื่อนไหวในเมือง" hidden></button>
        ${stops.map(marker).join('')}
      </div>
      ${
        stops.length
          ? `<div id="stop-story" class="stops" role="group" aria-label="เลือกดูแต่ละอาชีพ">
        ${stops
          .map(
            (stop, i) => `<div class="chapter">
          <h3><button type="button" class="stop-name" data-stop="${i}" id="chapter-name-${i}"
            aria-controls="chapter-${i}" aria-expanded="${i === 0}">
            <span>${twoDigits(i + 1)}</span>${e(stop.title)}${icon('chevron', 19)}
          </button></h3>
          <div class="journey-entry" role="region" id="chapter-${i}" aria-labelledby="chapter-name-${i}" aria-hidden="${i !== 0}">
            <div class="chapter-body">
              ${storyPhoto(stop)}
              <p>${e(stop.story).replace('ชุมชนบางกะพี้', '<span class="journey-place">ชุมชนบางกะพี้</span>').replace('115 kV', '115&nbsp;kV')}</p>
              <a href="#${stop.row.kind}/${stop.row.id}">${e(stop.link)} ${icon('arrow-right', 17)}</a>
            </div>
          </div>
        </div>`,
          )
          .join('')}</div>`
          : `<a href="#work">ประสบการณ์ทำงาน ${icon('arrow-right')}</a>`
      }
    </section>
    ${goalBand()}
    ${
      showcase.length
        ? `<section class="coast" aria-labelledby="work-picks">
      <div class="album-strip">
        <div class="strip-heading">
          <h2 id="work-picks">${waveHeading('ผลงาน', showcase.length)}</h2>
          <a href="#projects">ดูผลงานทั้งหมด</a>
        </div>
        <div class="project-jumps" role="group" aria-label="เลือกหมวดผลงาน">
          ${groups.map((g, i) => `<button data-jump="${g.slug}" aria-controls="work-slides" aria-pressed="${i === 0}">${e(g.label)}</button>`).join('')}
          ${publicLink()}
        </div>
        <div class="strip" id="work-slides" aria-label="ผลงานแยกตามประเภท">
          ${groups.map((g) => g.rows.map((r) => projectSpotlight(r, '#projects/' + r.id, g)).join('')).join('')}
        </div>
        <div class="strip-controls" ${showcase.length < 2 ? 'hidden' : ''}>
            <button class="back-card" aria-label="ผลงานก่อนหน้า">${icon('arrow-left')}</button>
            <span aria-live="polite" aria-atomic="true"><b>01</b> / ${twoDigits(showcase.length)}</span>
            <button class="next-card" aria-label="ผลงานถัดไป">${icon('arrow-right')}</button>
        </div>
      </div>
    </section>`
        : ''
    }
  </div>`;
}
// Only animate artwork when a visitor reaches it. Links and hit areas stay
// where they are, even if the visitor scrolls quickly or skips a section.
function revealWaveArt(signal, motion) {
  if (motion.matches || !('IntersectionObserver' in window)) return;
  const targets = main.querySelectorAll(
    page === 'projects'
      ? '.project .plate, .reader .full-image, .originals .plate-link'
      : '.field-art, .island, .strip .plate',
  );
  if (!targets.length) return;
  function arrive(group) {
    group.forEach((node, index) => {
      if (node.matches('.playing,:focus-visible')) return;
      node.style.setProperty('--pop-delay', Math.min(index, 3) * 95 + 'ms');
      node.classList.add('wave-pop');
    });
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (signal.aborted || motion.matches) return;
      const entered = [];
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (!isIntersecting) continue;
        // Wait until the top of the illustration reaches the viewport.
        if (target.matches('.island') && intersectionRatio < 0.22) continue;
        if (target.matches('.field-art') && intersectionRatio < 0.08) continue;
        entered.push(target);
      }
      for (const node of entered) observer.unobserve(node);
      arrive(entered);
    },
    { threshold: [0, 0.08, 0.22] },
  );
  for (const target of targets) observer.observe(target);
  const stop = () => observer.disconnect();
  signal.addEventListener('abort', stop, { once: true });
  motion.addEventListener('change', stop, { signal, once: true });
}
// Keep the heading as real, selectable text. Only split English letters so
// Thai vowels and tone marks stay together on the second line.
function mountNameWave(title, motion, signal) {
  if (!title) return;
  const name = title.textContent;
  const letters = [];
  title.setAttribute('aria-label', name);
  title.replaceChildren();
  for (const word of name.split(' ')) {
    const part = document.createElement('span');
    part.className = 'name-word';
    part.setAttribute('aria-hidden', 'true');
    if (letters.length) title.append(' ');
    for (const char of word) {
      const letter = document.createElement('span');
      letter.textContent = char;
      letter.style.setProperty('--order', letters.length);
      letters.push(letter);
      part.append(letter);
    }
    title.append(part);
  }

  // A single crest follows the pointer. Read positions before writing styles.
  let frame, pointerX;
  function follow() {
    frame = 0;
    const radius = letters[0].offsetHeight * 1.4;
    const distances = letters.map((letter) => {
      const { left, width } = letter.getBoundingClientRect();
      return Math.abs(left + width / 2 - pointerX) / radius;
    });
    letters.forEach((letter, i) => {
      const lift = distances[i] < 1 ? (1 + Math.cos(Math.PI * distances[i])) / 2 : 0;
      letter.style.setProperty('--lift', lift.toFixed(3));
    });
  }
  function settle() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const letter of letters) letter.style.removeProperty('--lift');
  }
  title.addEventListener('pointermove', (event) => {
    if (motion.matches || event.pointerType !== 'mouse' || event.buttons) return;
    pointerX = event.clientX;
    if (!frame) frame = requestAnimationFrame(follow);
  }, { signal });
  title.addEventListener('pointerleave', settle, { signal });
  signal.addEventListener('abort', settle, { once: true });

  // Touch plays one ripple from the tapped letter, without blocking scroll.
  let ripple = [];
  function stopRipple() {
    for (const animation of ripple) animation.cancel();
    ripple = [];
  }
  title.addEventListener('click', (event) => {
    if (motion.matches || event.pointerType === 'mouse' || !title.animate) return;
    const origin = Math.max(0, letters.indexOf(event.target));
    stopRipple();
    ripple = letters.map((letter, i) => letter.animate([
      { transform: 'translateY(0)' },
      { transform: 'translateY(-0.18em)', color: 'var(--hero-accent)', offset: 0.4 },
      { transform: 'translateY(0)' }
    ], { duration: 440, delay: Math.abs(i - origin) * 26, easing: 'ease-in-out' }));
  }, { signal });
  motion.addEventListener('change', () => { settle(); stopRipple(); }, { signal });
}

function mountWave() {
  disposeWave?.();
  document.body.classList.toggle('wave-home', page === 'home');
  if (!['home', 'projects'].includes(page)) return;
  const events = new AbortController();
  const { signal } = events;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let tick;
  disposeWave = () => {
    events.abort();
    clearInterval(tick);
  };
  revealWaveArt(signal, motion);
  if (page !== 'home') return;
  const hero = $('.vista');
  const portrait = $('.vista-portrait', hero);
  const pictures = [...hero.querySelectorAll('.scene')],
    captions = $('.captions');
  mountNameWave($('.vista-copy h1', hero), motion, signal);
  mountWindFarm(hero, motion, signal);
  mountFieldNotes(motion, signal);
  const visitStop = animateIsland($('.island'), motion, signal, (index) => {
    // Keep a closed story closed and leave keyboard focus where the reader put it.
    if (timeline?.querySelector('[aria-expanded="true"]') && !timeline.matches(':focus-within')) {
      selectStop(index, false, true);
    }
  });
  let slide = 0,
    playing = !motion.matches,
    start;
  if (pictures.length > 1) {
    const toggle = $('.play-toggle');
    function show(index) {
      slide = (index + pictures.length) % pictures.length;
      hero.classList.toggle('introducing', slide === 0);
      portrait.setAttribute('aria-hidden', slide !== 0);
      pictures.forEach((pic, i) => {
        pic.setAttribute('aria-hidden', i !== slide);
        captions.children[i].hidden = i !== slide;
      });
      $('.slide-index').textContent = twoDigits(slide + 1);
      $('.intro-links .primary', hero).href = slide ? captions.children[slide].hash : '#projects';
      $('.slide-line i').style.width = (100 * (slide + 1)) / pictures.length + '%';
    }
    function autoplay(on) {
      playing = on;
      clearInterval(tick);
      toggle.classList.toggle('paused', !playing);
      toggle.setAttribute('aria-label', playing ? 'หยุดสไลด์' : 'เล่นสไลด์');
      captions.setAttribute('aria-live', playing ? 'off' : 'polite');
      if (playing)
        tick = setInterval(() => {
          if (
            !document.hidden &&
            !panel.open &&
            !captions.matches(':hover') &&
            hero.getBoundingClientRect().bottom > 100
          )
            show(slide + 1);
        }, 9000);
    }
    function step(by) {
      autoplay(false);
      show(slide + by);
    }
    show(0);
    autoplay(playing);
    motion.addEventListener(
      'change',
      (ev) => {
        if (ev.matches) autoplay(false);
      },
      { signal },
    );
    toggle.onclick = () => autoplay(!playing);
    $('.prev').onclick = () => step(-1);
    $('.next').onclick = () => step(1);
    hero.onfocusin = (ev) => {
      if (
        captions.contains(ev.target) ||
        (ev.target.matches(':focus-visible') && ev.target !== toggle)
      )
        autoplay(false);
    };
    hero.onkeydown = (ev) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(ev.key)) return;
      ev.preventDefault();
      step(ev.key === 'ArrowRight' ? 1 : -1);
      if (captions.contains(ev.target)) captions.children[slide].focus({ preventScroll: true });
    };
    hero.addEventListener(
      'touchstart',
      (ev) => {
        start = ev.touches.length === 1 ? ev.touches[0] : null;
      },
      { passive: true },
    );
    hero.addEventListener(
      'touchend',
      (ev) => {
        if (!start) return;
        const dx = ev.changedTouches[0].clientX - start.clientX;
        const dy = ev.changedTouches[0].clientY - start.clientY;
        if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
        start = null;
      },
      { passive: true },
    );
  }
  const chapters = [...main.querySelectorAll('.stop-name')];
  const entries = [...main.querySelectorAll('.journey-entry')];
  const pins = [...main.querySelectorAll('.island-pin')];
  const stories = [...main.querySelectorAll('#stop-story a')];
  // The same space moves between chapters. Measure the natural content, not
  // the animated panels, so switching stories never displaces the city.
  const timeline = $('#stop-story');
  timeline?.style.setProperty('--stop-count', chapters.length);
  if (timeline && 'ResizeObserver' in window) {
    const bodies = [...timeline.querySelectorAll('.chapter-body')];
    const measure = () =>
      timeline.style.setProperty(
        '--story-height',
        Math.max(...bodies.map((el) => el.offsetHeight)) + 'px',
      );
    measure();
    const observer = new ResizeObserver(measure);
    bodies.forEach((el) => observer.observe(el));
    signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  }
  function selectStop(index, animate = false, fromWalk = false) {
    if (!fromWalk) visitStop?.(index, !animate);
    // The panorama shares one detail row. Swap its contents without collapsing the row.
    if (index >= 0 && timeline.querySelector('[aria-expanded="true"]') &&
        matchMedia($('.island source', main).media).matches) animate = false;
    // Start every panel at its current height, even during a quick reversal.
    // Equal durations keep the sum constant while the open chapter changes.
    const from =
      animate && allowEntry.matches && timeline?.animate
        ? entries.map((el) => el.getBoundingClientRect().height)
        : null;
    chapters.forEach((button, i) => {
      const active = i === index;
      button.setAttribute('aria-expanded', active);
      pins[i].setAttribute('aria-pressed', active);
      entries[i].setAttribute('aria-hidden', !active);
      for (const a of entries[i].getAnimations?.() ?? []) if (a.id === 'chapter-slide') a.cancel();
    });
    if (!from) return;
    const to = entries.map((el) => el.getBoundingClientRect().height);
    entries.forEach((el, i) => {
      if (from[i] !== to[i])
        el.animate(
          { height: [from[i] + 'px', to[i] + 'px'] },
          { id: 'chapter-slide', duration: 340, easing: 'cubic-bezier(.25,.75,.25,1)' },
        );
    });
  }
  for (const group of [chapters, pins])
    group.forEach((button, index) => {
      button.onclick = () => {
        const open = chapters[index].getAttribute('aria-expanded') !== 'true';
        selectStop(open ? index : -1, true);
        if (open) revealContent(stories[index].parentElement);
      };
      button.onkeydown = (ev) => {
        if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
        const count = group.length,
          forward = (index + 1) % count,
          back = (index + count - 1) % count;
        const next = {
          ArrowRight: forward,
          ArrowDown: forward,
          ArrowLeft: back,
          ArrowUp: back,
          Home: 0,
          End: count - 1,
        };
        if (!Object.hasOwn(next, ev.key)) return;
        ev.preventDefault();
        const target = group[next[ev.key]];
        target.focus({ preventScroll: true });
        if (chapters[next[ev.key]].getAttribute('aria-expanded') !== 'true') target.click();
      };
    });
  const community = $('[data-community-photo]', main);
  if (community)
    community.onclick = () => {
      modal(
        'ลงพื้นที่ชุมชนบางกะพี้',
        `<figure class="expanded"><div class="picture-frame">
      <button data-action="zoom" aria-pressed="false" aria-label="ขยายหรือย่อภาพ">
      <img src="${assets.fieldwork}" alt="ลงพื้นที่ทำงานอนามัยกับชุมชนบางกะพี้"></button>
      </div><figcaption>สาธารณสุขชุมชน | มหาวิทยาลัยราชภัฏสวนสุนันทา</figcaption></figure>`,
        'viewer',
      );
      $('[data-action=close]', panel).focus({ preventScroll: true });
    };
  // Store the destination in the current browser history entry only. A new
  // visitor always starts at the first published chapter.
  for (const link of stories)
    link.onclick = (ev) => {
      if (ev.button === 0 && !ev.metaKey && !ev.ctrlKey && !ev.shiftKey && !ev.altKey)
        history.replaceState({ ...history.state, waveChapter: link.hash, waveNote: null }, '');
    };
  const returning = stories.findIndex((link) => link.hash === history.state?.waveChapter);
  if (returning >= 0) selectStop(returning);
  if (returning >= 0 || location.hash === '#journey') {
    requestAnimationFrame(() => {
      if (signal.aborted) return;
      const section = $('.journey');
      const fits = section.offsetHeight + $('#bar').offsetHeight <= innerHeight;
      section.scrollIntoView({ block: fits ? 'center' : 'start', behavior: 'instant' });
      if (returning >= 0) stories[returning].focus({ preventScroll: true });
    });
  }
  const strip = $('.strip'),
    buttons = $('.strip-controls');
  if (strip && strip.children.length > 1) {
    const slides = [...strip.children],
      jumps = [...main.querySelectorAll('[data-jump]')];
    const counter = $('b', buttons);
    let current = -1;
    const sync = () => {
      if (signal.aborted || !strip.isConnected) return;
      const step = slides[1].offsetLeft - slides[0].offsetLeft;
      if (step <= 0) return;
      const index = Math.max(0, Math.min(slides.length - 1, Math.round(strip.scrollLeft / step)));
      if (current === index) return;
      current = index;
      counter.textContent = twoDigits(index + 1);
      for (const jump of jumps)
        jump.setAttribute('aria-pressed', jump.dataset.jump === slides[index].dataset.group);
      $('.back-card').disabled = index === 0;
      $('.next-card').disabled = index === slides.length - 1;
    };
    sync();
    window.addEventListener('resize', sync, { signal });
    strip.addEventListener('scroll', sync, { signal, passive: true });
    function show(index) {
      if (!slides[index]) return;
      const left = slides[index].offsetLeft - slides[0].offsetLeft;
      strip.scrollTo({
        left,
        behavior: motion.matches || Math.abs(index - current) > 1 ? 'instant' : 'smooth',
      });
      if (Math.abs(index - current) > 1) revealContent(slides[index]);
      sync();
    }
    for (const jump of jumps)
      jump.onclick = () => show(slides.findIndex((s) => s.dataset.group === jump.dataset.jump));
    $('.back-card').onclick = () => show(current - 1);
    $('.next-card').onclick = () => show(current + 1);
  }
}
