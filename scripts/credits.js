// ที่มาภาพปกผลงาน
// Each source follows its photograph, even when the owner reuses a cover.
const coverSources = [
  [
    'poster-green-skills',
    'ภาพหน้างาน | สำรวจแหล่งปล่อยก๊าซเรือนกระจกในกิจกรรม Green Skills จ.สระบุรี',
  ],
  ["poster-nakhon-nayok", "ภาพบรรยาย | 31 มีนาคม 2569", "สำนักงานอุตสาหกรรมจังหวัดนครนายก", "https://www.facebook.com/industry.NakhonNayok/posts/pfbid02LoFsZeXLjWxC2AXDjepMUghJHLQRSfHEReQyZ6ts4iLxcnqXK9rXodq7Tg1DqT2Kl"],
  ["poster-sa-kaeo", "ภาพบรรยาย | 5 มีนาคม 2569", "สำนักงานอุตสาหกรรมจังหวัดสระแก้ว", "https://www.facebook.com/Industry.Sakaeo1/posts/pfbid02QmULWsWFjd2ZDRVPfuN12Xnsg9Ztp7UCz2ZzteNJmaMKJvvLi5C1P5TQN5Ncbz45l"],
  ['poster-gcc-four', 'ภาพประกอบกิจกรรมกลุ่มจากงานสัมมนาของสถาบันอาหาร'],
  ["poster-gcc-verification", "สื่อการอบรม | ขั้นตอนการจัดทำรายงาน"],
  ['poster-fti-seminar', 'ภาพประกอบ | กระบวนการผลิตในโรงงาน'],
  ['poster-carbonform', 'ภาพหน้างาน | เวิร์กช็อป Carbonform ของ PEA วันที่ 17 ตุลาคม 2568'],
  ['poster-gulf-safety', 'ภาพประกอบ | การฝึกภาคสนามเรื่องความปลอดภัยทางไฟฟ้าของศรีชลธร'],
  ['poster-p3', 'ทีมที่ปรึกษาเดินสำรวจโรงงาน'],
  [
    'poster-solar-roof',
    'แผงโซลาร์บนหลังคาโรงงาน',
    'Ben Issac',
    'https://unsplash.com/photos/solar-panels-cover-a-large-industrial-buildings-roof-NEIfsHMjHSQ',
  ],
  [
    'poster-solar-pond',
    'แผงโซลาร์ลอยน้ำ',
    'Dietmar Rabich',
    'https://commons.wikimedia.org/wiki/File%3AHaltern_am_See%2C_Silbersee_III%2C_Solaranlage_--_2022_--_0827.jpg',
  ],
  ['poster-biomass', 'เครื่องจักรในโรงงานแปรรูป'],
  [
    'poster-quality',
    'ตรวจเอกสารประกอบงาน',
    'Sarah Elizabeth',
    'https://unsplash.com/photos/person-holding-pen-writing-on-paper-O3gOgPB4sRU',
  ],
  ["poster-net-zero", "ภาพประกอบการสำรวจพื้นที่"],
  [
    'poster-p4',
    'หม้อแปลงไฟฟ้า',
    'Silicon Valley Power',
    'https://unsplash.com/photos/electrical-insulators-on-power-transformer-dR3Fb6dBEc0',
  ],
  [
    'poster-p6',
    'ทางเดินในโรงพยาบาล',
    'Tasha Kostyuk',
    'https://unsplash.com/photos/empty-hospital-corridor-with-benches-and-doors-Pk-KuizxQv8',
  ],
  ['poster-cfo-build', 'การเตรียมสายไฟฟ้าที่หน้างาน'],
  [
    'poster-cfo-factory',
    'อุปกรณ์ภายในตู้ไฟฟ้า',
    'Markus Spiske',
    'https://unsplash.com/photos/electrical-switch-box-with-circuit-breakers-kK7uPfb2YWU',
  ],
  [
    'poster-cfp-roof',
    'โครงหลังคาโลหะและระบบระบายอากาศ',
    'Seyjoon Park',
    'https://unsplash.com/photos/rooftop-ventilation-units-on-a-corrugated-metal-roof-fMW6eqMSYeQ',
  ],
  [
    'poster-sme-cluster',
    'ภาพประกอบ | ไร่สับปะรด จ.เชียงราย',
    'Rowan Heuvel',
    'https://unsplash.com/photos/pineapple-field-on-a-sunny-hillside-with-blue-sky-e2e_-XWp7qc',
  ],
  [
    'poster-sustainchem',
    'ภาพโรงงานจากหน้าแรกของโครงการ Sustainable Chemistry',
    'กรมโรงงานอุตสาหกรรม',
    'https://sustainchem.diw.go.th/home/',
  ],
  ["poster-tourism", "ตัวอย่างแดชบอร์ดคาร์บอนจากข้อมูลสมมติ"],
  [
    'poster-p5',
    'อุปกรณ์สปา',
    'Jennie Razumnaya',
    'https://unsplash.com/photos/a-candle-sits-on-a-stack-of-towels-next-to-a-plant-Q8Acb0NuaW8',
  ],
  ['poster-gcc-operations', 'Sales Tracker ของ GCC | หน้าจอจากชุดข้อมูลตัวอย่าง'],
  ['poster-set-carbon', 'หน้าสรุปจากคู่มือ SET Carbon สำหรับผู้ใช้ทั่วไป | ข้อมูลตัวอย่าง'],
  ["poster-cases", "ผังขั้นตอนของระบบต้นแบบ"],
  [
    'poster-p1',
    'แดชบอร์ดบนคอมพิวเตอร์และมือถือ',
    'Vagaro',
    'https://unsplash.com/photos/laptop-and-smartphone-analytics-workspace-vlILZQL3sV0',
  ],
  [
    'poster-ghg-platform',
    'การเขียนโปรแกรม',
    'Arnold Francisca',
    'https://unsplash.com/photos/black-laptop-computer-on-white-surface-nPhl2x4fk2s',
  ],
  [
    'poster-report-uat',
    'บันทึกข้อมูลขณะใช้งานระบบ',
    'MJ Duford',
    'https://unsplash.com/photos/person-is-working-on-a-laptop-and-writing-in-a-notebook-45u1mboQtQE',
  ],
  ['poster-erp', 'จุดจ่ายเชื้อเพลิงในโรงงาน'],
  ['poster-p0', 'ภาพมุมสูงของถนนและชุมชน'],
  ["poster-cfo", "สื่อการอบรม | คาร์บอนฟุตพริ้นท์ขององค์กร"],
  ['poster-cfp', 'วัตถุดิบในโรงงานแปรรูป'],
  [
    'poster-tver',
    'กังหันลมบนเนินเขา',
    '阿瞒',
    'https://unsplash.com/photos/wind-turbines-on-rolling-green-hills-with-winding-road-RWW_44m6rso',
  ],
  ['poster-ghg-lessons', 'ภาพจากบทเรียน SETCarbon | บทที่ 1', 'SET Thailand', 'https://www.youtube.com/watch?v=S0eAXQvEGzY&t=21s'],
  ['poster-p2', 'แนวสายไฟฟ้าและงานก่อสร้างริมทาง'],
  ['poster-p7', 'ภาพเรนเดอร์จากงานวิจัย VR | ฉากจำลองการทำงานในที่อับอากาศ'],
  [
    'city',
    'ภาพกรุงเทพฯ ในสไลด์แนะนำตัว',
    'Vishal Chokkala',
    'https://unsplash.com/photos/a-city-skyline-features-high-rise-buildings-XxW0kQS97Vw',
  ],
];

function showCoverSources() {
  const current = new Set(published('projects').map((r) => r.poster));
  if (assets.city) current.add('city');
  const items = coverSources.filter(([id]) => current.has(id) && assets[id]);
  const link = (url, text) =>
    `<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(text)}</a>`;
  const entries = items
    .map(([id, caption, author, url]) => {
      const source = ['poster-nakhon-nayok', 'poster-sa-kaeo', 'poster-sustainchem', 'poster-ghg-lessons'].includes(id)
        ? link(url, author)
        : !author
          ? 'ภาพจากแฟ้มงานของมกรธวัช'
          : id === 'poster-solar-pond'
            ? `Dietmar Rabich / Wikimedia Commons / ${link(url, 'Haltern am See, Silbersee III, Solaranlage -- 2022 -- 0827')} / ${link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0')} | ย่อเป็น WebP และจัดกรอบตามขนาดหน้าจอ`
            : `${link(url, author)} | ${link('https://unsplash.com/license', 'Unsplash')}`;
      return `<li><img src="${assets[id]}" alt=""><div><b>${e(caption)}</b><small>${source}</small></div></li>`;
    })
    .join('');
  modal(
    'ที่มาของภาพถ่าย',
    `<p>ภาพในหน้าประสบการณ์ทำงานมาจากแฟ้มของแต่ละงาน บางภาพแสดงเฉพาะสถานที่หรือกิจกรรมหน้างาน</p><p>ปกที่ระบุว่า “ภาพหน้างาน” ถ่ายในกิจกรรมนั้น ส่วนภาพประกอบอาจมาจากงานอื่นที่มีหัวข้อใกล้เคียงกัน เปิดแต่ละผลงานเพื่อดูภาพและเอกสารที่เกี่ยวข้อง</p>
    ${entries ? `<ul>${entries}</ul>` : ''}${published('projects').some((r) => r.poster?.startsWith('data:')) ? '<p>ภาพปกที่อัปโหลดเพิ่มเติมมาจากเจ้าของเว็บไซต์</p>' : ''}`,
    'photo-sources',
  );
}
