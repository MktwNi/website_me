// Project IDs are shared with the catalogue. Do not duplicate its editable titles.
const expertiseTopics = [
  {
    group: 'คาร์บอนและมาตรฐาน',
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
    group: 'เทคโนโลยีและข้อมูล',
    label: 'การพัฒนาระบบรายงาน',
    icon: 'database',
    heading: 'พัฒนาระบบรายงานคาร์บอน',
    detail:
      'กำหนดข้อมูลที่ต้องเก็บจากแต่ละกิจกรรม จัดทำฐานข้อมูลค่าการปล่อยก๊าซ อธิบายวิธีคำนวณให้ทีมพัฒนา และตรวจหน่วยกับผลลัพธ์ที่ระบบแสดงก่อนเปิดใช้งาน',
    projects: ['set-carbon', 'ghg-platform', 'report-uat'],
  },
  {
    label: 'AI และระบบอัตโนมัติ',
    icon: 'automation',
    heading: 'ลดงานซ้ำในการติดตามข้อมูล',
    detail:
      'ใช้ n8n, Make, AppSheet และ Python ช่วยรวบรวมข้อมูลและจัดการเอกสาร ตัวอย่างหนึ่งคือระบบที่แจ้งเตือนเมื่อมีรายการรับรองคาร์บอนฟุตพริ้นท์ใหม่และส่งออกข้อมูลเป็น Excel ได้',
    projects: ['p1', 'cases'],
  },
  {
    label: 'การวิเคราะห์ธุรกิจและข้อมูล',
    icon: 'line-chart',
    heading: 'วิเคราะห์ข้อมูลเพื่อวางแผนงาน',
    detail:
      'ใช้ Excel, SQL, Power BI, SPSS และ Python วิเคราะห์ต้นทุน กำลังคน และการใช้ไฟฟ้า ตัวอย่างงานคือแดชบอร์ดที่แสดงปริมาณการปล่อยก๊าซแยกตามขอบเขตและกิจกรรม',
    projects: ['tourism', 'sme-cluster', 'gcc-operations'],
  },
  {
    group: 'งานภาคสนามและการสอน',
    label: 'ความปลอดภัยและอาชีวอนามัย',
    icon: 'shield-check',
    heading: 'ประเมินความเสี่ยงก่อนเริ่มงาน',
    detail:
      'วิเคราะห์อันตรายในแต่ละขั้นตอนของงานก่อสร้างและงานสายส่งไฟฟ้า จัดทำเอกสารความปลอดภัย และวางแผนฝึกอบรมให้ตรงกับความเสี่ยงของแต่ละงาน',
    photo: ['p2', 'pole'],
    projects: ['p2', 'p7'],
  },
  {
    label: 'งานสอนและวิทยากร',
    icon: 'microphone',
    heading: 'ฝึกเตรียมข้อมูลให้พร้อมรับการทวนสอบ',
    detail:
      'สอนการจัดการก๊าซเรือนกระจกผ่านการฝึกจัดชุดหลักฐานและนำเสนอต่อทีมทวนสอบ รวมถึงบรรยายเรื่องความปลอดภัยในงานไฟฟ้าแรงสูงและการใช้ AI ในการทำงาน',
    photo: ['current', 'job-guidance'],
    projects: ['green-skills', 'gulf-safety'],
  },
];
let activeTopic = 0;
function expertiseSection() {
  const available = new Map(published().map((r) => [r.id, r]));
  const rows = expertiseTopics
    .map((topic, i) => {
      const toggle = `<h4><button type="button" id="topic-${i}" aria-controls="example-${i}" aria-expanded="false">
      ${icon(topic.icon, 22)}<span>${e(topic.label)}</span>${icon('arrow-right', 20)}</button></h4>`;
      const examples = topic.projects
        .map((id) => available.get(id))
        .filter((r) => r?.kind === 'projects');
      // A hidden assignment or a replaced gallery cannot supply a field photograph.
      const [owner, key] = topic.photo || [];
      const field = available.get(owner)?.gallery?.find(([id]) => id === key);
      const poster = examples.find((r) => r.poster && thumb({ cover: r.poster }));
      const src = field ? thumb({ cover: key }) : poster ? thumb({ cover: poster.poster }) : '';
      const links = examples
        .map((r) => `<a href="#projects/${e(r.id)}">${e(r.title)}</a>`)
        .join('');
      return `${topic.group ? `<h3>${e(topic.group)}</h3>` : ''}${toggle}
      <div class="topic-view" id="example-${i}" role="region" aria-labelledby="topic-${i}" hidden>
        <div class="topic-visual">
          ${src ? `<img src="${e(src)}" alt="${e(field?.[1] || '')}"${field ? ` data-scene="${key}"` : ''}>` : ''}
          <strong>${e(topic.heading)}</strong>
        </div>
        <p>${e(topic.detail).replace(/ISO(?:\/IEC)? [0-9-]+/g, (s) => s.replace(' ', '&nbsp;'))}</p>
        ${links ? `<div class="topic-work"><h5>ผลงานที่เกี่ยวข้อง</h5>${links}</div>` : ''}
      </div>`;
    })
    .join('');
  const rowCount = expertiseTopics.length + expertiseTopics.filter((t) => t.group).length;
  return `<section id="expertise" aria-labelledby="expertise-title">
    <div class="expertise-heading"><h2 id="expertise-title">ความเชี่ยวชาญและงานสอน</h2>
      ${published('certificates').length ? `<a href="#certificates">${icon('medal', 19)} ดูใบรับรอง ${icon('arrow-right', 17)}</a>` : ''}
    </div>
    <div class="expertise-grid" style="--topic-rows:${rowCount}">${rows}</div>
  </section>`;
}
const inlineTopics = matchMedia('(max-width:780px)');
function updateTopics(folded = false) {
  const buttons = main.querySelectorAll('#expertise button[aria-controls]');
  buttons.forEach((button, i) => {
    const open = i === activeTopic && !folded;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-disabled', String(open && !inlineTopics.matches));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
  });
}
// A collapsed mobile list always has a selected detail again on a wide screen.
inlineTopics.addEventListener('change', () => updateTopics());
function mountExpertise() {
  const section = $('#expertise', main);
  const buttons = [...section.querySelectorAll('button[aria-controls]')];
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
