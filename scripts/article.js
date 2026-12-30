// ตัวอย่างในหลังบ้านและเว็บจริงใช้การจัดย่อหน้าแบบเดียวกัน รับข้อความธรรมดาเท่านั้น
function articleBlocks(value) {
  const container = document.createElement('div');
  let group;
  for (const line of String(value ?? '').replace(/\r\n?/g, '\n').split('\n')) {
    if (!line.trim()) {
      group = null;
      continue;
    }
    if (line.startsWith('## ')) {
      const heading = document.createElement('h2');
      heading.textContent = line.slice(3);
      container.append(heading);
      group = null;
      continue;
    }
    const bullet = line.startsWith('- ');
    const tag = bullet ? 'ul' : 'p';
    if (group?.localName !== tag) {
      group = document.createElement(tag);
      container.append(group);
    }
    if (bullet) {
      const item = document.createElement('li');
      item.textContent = line.slice(2);
      group.append(item);
    } else {
      group.append((group.hasChildNodes() ? '\n' : '') + line);
    }
  }
  return container;
}
function articleBody(value) {
  return articleBlocks(value).innerHTML;
}
