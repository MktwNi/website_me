// Project IDs are shared with the catalogue. Do not duplicate its editable titles.
const expertiseTopics = [
  {
    group: 'สาธารณสุข',
    label: 'การสื่อสารสุขภาพในชุมชน',
    icon: 'graduation-cap',
    heading: 'ทำสื่อสุขภาพให้ผู้สูงอายุที่บางกะพี้',
    detail:
      'ตอนเรียนสาธารณสุขชุมชน ผมสรุปข้อมูลจากการลงพื้นที่ เลือกภาษาที่ผู้สูงอายุเข้าใจง่าย และนำสื่อที่ทำไปใช้จัดกิจกรรมให้ความรู้ในชุมชน',
    projects: ['r5'],
  },
  {
    group: 'ความปลอดภัย',
    label: 'ความปลอดภัยและอาชีวอนามัย',
    icon: 'shield-check',
    heading: 'ประเมินความเสี่ยงก่อนเริ่มงาน',
    detail:
      'วิเคราะห์อันตรายในแต่ละขั้นตอนของงานก่อสร้างและงานสายส่งไฟฟ้า จัดทำเอกสารความปลอดภัย และวางแผนฝึกอบรมให้ตรงกับความเสี่ยงของแต่ละงาน',
    photo: ['p2', 'pole'],
    projects: ['p2', 'p7', 'gulf-safety'],
  },
  {
    group: 'เทคโนโลยีและธุรกิจ',
    label: 'การพัฒนาระบบรายงาน',
    icon: 'database',
    heading: 'พัฒนาระบบรายงานคาร์บอน',
    detail:
      'กำหนดข้อมูลที่ต้องเก็บจากแต่ละกิจกรรม จัดทำฐานข้อมูลค่าการปล่อยก๊าซ อธิบายวิธีคำนวณให้ทีมพัฒนา และตรวจหน่วยกับผลลัพธ์ที่ระบบแสดงก่อนเปิดใช้งาน',
    projects: ['set-carbon', 'ghg-platform', 'report-uat'],
  },
  {
    label: 'การพัฒนาเว็บไซต์',
    key: 'frontend',
    icon: 'grid-view',
    heading: 'พัฒนาและเผยแพร่เว็บไซต์',
    detail:
      'ผมพัฒนาเว็บ Sustainable Chemistry ด้วย Next.js และ React ส่วนเว็บแฟ้มผลงานนี้ใช้ HTML วางโครงสร้าง ใช้ CSS จัดหน้าสำหรับคอมพิวเตอร์และมือถือ และใช้ JavaScript ทำระบบค้นหา ผมใช้ Codex ช่วยแก้โค้ดและทดสอบ ใช้ Node.js ตรวจข้อมูลและสร้างไฟล์ออฟไลน์ เก็บโค้ดบน GitHub และเผยแพร่ผ่าน GitHub Pages',
    photo: ['sustainchem', 'diw-home'],
    projects: ['sustainchem'],
  },
  {
    label: 'AI และระบบอัตโนมัติ',
    key: 'automation',
    icon: 'automation',
    heading: 'ลดงานซ้ำในการติดตามข้อมูล',
    detail:
      'ผมใช้ Gemini, Claude และ ChatGPT เป็นผู้ช่วย AI ส่วนงานอัตโนมัติ ผมใช้ n8n, Make, AppSheet และ Python ช่วยรวบรวมข้อมูลและจัดการเอกสาร ตัวอย่างหนึ่งคือระบบที่แจ้งเตือนเมื่อมีรายการรับรองคาร์บอนฟุตพริ้นท์ใหม่และส่งออกข้อมูลเป็น Excel ได้',
    projects: ['p1', 'cases'],
  },
  {
    label: 'การวิเคราะห์ธุรกิจและข้อมูล',
    icon: 'line-chart',
    heading: 'วิเคราะห์ข้อมูลเพื่อวางแผนงาน',
    detail:
      'ผมศึกษาตลาดบริการคาร์บอนและออกแบบระบบให้ฝ่ายขายติดตามใบเสนอราคาได้จากประวัติลูกค้า ส่วนงานวิเคราะห์ข้อมูล ผมใช้ Excel, SQL และ Power BI จัดทำรายงานให้ทีมเทียบตัวเลขรายปีและแยกดูแต่ละกิจกรรม',
    projects: ['tourism', 'sme-cluster', 'gcc-operations'],
  },
  {
    group: 'คาร์บอน',
    label: 'การทวนสอบก๊าซเรือนกระจก',
    icon: 'clipboard-check',
    heading: 'ตรวจสอบที่มาของตัวเลขคาร์บอน',
    detail:
      'วางแผนสุ่มตรวจตามความเสี่ยงและเทียบรายงานกับหลักฐานหน้างาน โดยอ้างอิง ISO 14064-1 และ ISO 14064-3 สำหรับโครงการ T-VER ร่วมตรวจสอบความใช้ได้ของข้อเสนอก่อนขึ้นทะเบียน',
    photo: ['current', 'job-verification'],
    projects: ['p3', 'solar-roof'],
  },
  {
    label: 'ที่ปรึกษาด้านคาร์บอน',
    icon: 'leaf',
    heading: 'วางแผนลดการปล่อยก๊าซเรือนกระจก',
    detail:
      'ร่วมกับทีมงานกำหนดขอบเขตการประเมินคาร์บอนฟุตพริ้นท์ขององค์กรและผลิตภัณฑ์ ลงพื้นที่สำรวจกระบวนการผลิต และรวบรวมข้อมูลวัตถุดิบกับพลังงานเพื่อหาจุดที่ลดการปล่อยได้',
    photo: ['net-zero', 'consulting'],
    projects: ['net-zero', 'p4'],
  },
  {
    label: 'ระบบคุณภาพ',
    icon: 'medal',
    heading: 'วางระบบคุณภาพให้หน่วยทวนสอบ',
    detail:
      'จัดระบบควบคุมเอกสาร วางแผนตรวจติดตามภายใน และติดตามการแก้ไขข้อบกพร่องตาม ISO 14065 และ ISO/IEC 17029 รวมถึงออกแบบขั้นตอนอนุมัติให้ตรวจสอบย้อนหลังได้',
    projects: ['quality', 'cases'],
  },
  {
    label: 'วิทยากรด้านคาร์บอน',
    key: 'presentation',
    icon: 'microphone',
    heading: 'ฝึกเตรียมข้อมูลให้พร้อมรับการทวนสอบ',
    detail:
      'ผมใช้ Microsoft PowerPoint (PPTX) ทำสไลด์ประกอบการอบรมเรื่องก๊าซเรือนกระจก ในเวิร์กช็อป ผู้เข้าอบรมได้ฝึกคำนวณคาร์บอนฟุตพริ้นท์ขององค์กรและผลิตภัณฑ์ จัดชุดหลักฐาน และนำเสนอต่อทีมทวนสอบ',
    photo: ['current', 'job-guidance'],
    projects: ['green-skills', 'sa-kaeo'],
  },
];
let activeTopic = 0;
function expertiseSection() {
  const available = new Map(published().map((r) => [r.id, r]));
  const topics = expertiseTopics.filter((topic) => topic.projects.some((id) => available.has(id)));
  const rows = topics
    .map((topic, i) => {
      const toggle = `<h4><button type="button" data-topic="${e(topic.key || '')}" id="topic-${i}" aria-controls="example-${i}" aria-expanded="false">
      ${icon(topic.icon, 22)}<span>${e(topic.label)}</span>${icon('arrow-right', 20)}</button></h4>`;
      const examples = topic.projects
        .map((id) => available.get(id))
        .filter((r) => r?.kind === 'projects' || r?.kind === 'education');
      // A hidden assignment or a replaced gallery cannot supply a field photograph.
      const [owner, key] = topic.photo || [];
      const field = available.get(owner)?.gallery?.find(([id]) => id === key);
      const poster = examples.find((r) => r.poster && thumb({ cover: r.poster }));
      const community = examples.some((r) => r.id === 'r5');
      const src = community ? assets.fieldwork : field ? thumb({ cover: key }) : poster ? thumb({ cover: poster.poster }) : '';
      const links = examples
        .map((r) => `<a href="#${r.kind}/${e(r.id)}">${e(r.title)}</a>`)
        .join('');
      return `${topic.group ? `<h3>${e(topic.group)}</h3>` : ''}${toggle}
      <div class="topic-view" id="example-${i}" role="region" aria-labelledby="topic-${i}" hidden>
        <div class="topic-visual">
          ${src ? `<img src="${e(src)}" alt="${e(community ? 'ลงพื้นที่ชุมชนบางกะพี้' : field?.[1] || '')}"${field ? ` data-scene="${key}"` : ''}>` : ''}
          <strong>${e(topic.heading)}</strong>
        </div>
        <p>${e(topic.detail).replace(/ISO(?:\/IEC)? [0-9-]+/g, (s) => s.replace(' ', '&nbsp;'))}</p>
        ${links ? `<div class="topic-work"><h5>${community ? 'การศึกษาที่เกี่ยวข้อง' : 'ผลงานที่เกี่ยวข้อง'}</h5>${links}</div>` : ''}
      </div>`;
    })
    .join('');
  const rowCount = topics.length + topics.filter((t) => t.group).length;
  return `<section id="expertise" aria-labelledby="expertise-title">
    <div class="expertise-heading"><h2 id="expertise-title">ทักษะจาก 4 สายงาน</h2>
      ${published('certificates').length ? `<a href="#certificates">${icon('medal', 19)} ดูใบรับรอง ${icon('arrow-right', 17)}</a>` : ''}
    </div>
    <div class="expertise-grid" style="--topic-rows:${rowCount}">${rows}</div>
  </section>`;
}
const inlineTopics = matchMedia('(max-width:780px)');
function updateTopics(folded = false) {
  const buttons = main.querySelectorAll('#expertise button[aria-controls]');
  if (activeTopic >= buttons.length) activeTopic = 0;
  buttons.forEach((button, i) => {
    const open = i === activeTopic && !folded;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-disabled', String(open && !inlineTopics.matches));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
  });
}
// A collapsed mobile list always has a selected detail again on a wide screen.
inlineTopics.addEventListener('change', () => updateTopics());
function mountExpertise(topicKey) {
  const section = $('#expertise', main);
  const buttons = [...section.querySelectorAll('button[aria-controls]')];
  if (topicKey) {
    const selected = buttons.findIndex(button => button.dataset.topic === topicKey);
    if (selected >= 0) activeTopic = selected;
  }
  updateTopics();
  function select(button) {
    const index = buttons.indexOf(button);
    if (index < 0 || button.getAttribute('aria-disabled') === 'true') return;
    const fold = inlineTopics.matches && button.getAttribute('aria-expanded') === 'true';
    activeTopic = index;
    updateTopics(fold);
    if (inlineTopics.matches && !fold) button.scrollIntoView({ block: 'start' });
  }
  section.addEventListener('click', (event) => select(event.target.closest('button')));
  section.addEventListener('keydown', (event) => {
    const i = buttons.indexOf(event.target);
    if (i < 0 || event.altKey || event.ctrlKey || event.metaKey) return;
    const next = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: buttons.length - 1 }[event.key];
    if (typeof next !== 'number') return;
    event.preventDefault();
    const button = buttons[(next + buttons.length) % buttons.length];
    button.focus();
    select(button);
  });
}
