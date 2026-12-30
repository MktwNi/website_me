// แสดงช่องทางติดต่อที่กำหนดไว้ใน data/profile.js
// Only profile links from these services may appear in the contact strip.
function publicChannel(value, service) {
  if (typeof value !== 'string' || !value || value.length > 400) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return '';
    const { hostname: host, pathname: path } = url;
    const valid =
      service === 'line'
        ? (host === 'lin.ee' && /^\/[\w-]+\/?$/.test(path)) ||
          (host === 'line.me' && /^\/(?:R\/)?ti\/p\/(?:%40|~|@)?[\w.-]+\/?$/i.test(path))
        : /^(?:(?:www|[a-z]{2})\.)?linkedin\.com$/.test(host) &&
          /^\/in\/(?:[\w.-]|%[\da-f]{2})+\/?$/i.test(path);
    return valid ? url.origin + path : '';
  } catch {
    return '';
  }
}
function hasContact() {
  return !!(profile.email || profile.lineUrl || profile.linkedInUrl);
}
function contactStrip() {
  const target = $('#contact'),
    visible = hasContact();
  $('.nav-contact').hidden = !visible;
  target.hidden = !visible;
  if (!visible) {
    target.replaceChildren();
    return;
  }
  const email = profile.email;
  const social = (url, glyph, title) => {
    if (!url) return '';
    const label = icon(glyph, 20) + '<b>' + title + '</b>';
    return `<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  };
  const networks =
    social(profile.lineUrl, 'chat-bubble', 'LINE') +
    social(profile.linkedInUrl, 'briefcase', 'LinkedIn');
  const photo =
    assets['job-training'] &&
    published('work').some((r) => r.gallery?.some(([id]) => id === 'job-training'));
  target.innerHTML = `
    ${photo ? `<img class="contact-photo" src="${assets['job-training']}" alt="">` : ''}
    <div class="contact-inner">
      <div class="contact-copy">
        <div class="contact-intro"><h2 id="contact-title">ติดต่องาน</h2>${profileLocation()}</div>
        <p class="contact-lead">สอบถามงานทวนสอบก๊าซเรือนกระจก ปรึกษาโครงการคาร์บอน<wbr> หรือเชิญเป็นวิทยากร</p>
        ${
          email
            ? `<div class="contact-mail">${icon('envelope', 27)}
          <a href="mailto:${e(email)}">${e(email)}</a>
          <button type="button" data-action="copy-email" aria-label="คัดลอกอีเมล" title="คัดลอกอีเมล">${icon('copy', 19)}</button>
        </div>`
            : ''
        }
        ${networks ? `<div class="contact-social">${networks}</div>` : ''}

      </div>
    </div>`;
}
function showContact(smooth = false) {
  const section = $('#contact');
  if (section.hidden) return;
  if (panel.open) panel.close();
  section.focus({ preventScroll: true });
  section.scrollIntoView({
    block: 'start',
    behavior: smooth && allowEntry.matches ? 'smooth' : 'instant',
  });
}
async function copyContactEmail() {
  if (!profile.email) return;
  try {
    await navigator.clipboard.writeText(profile.email);
    notify('คัดลอกอีเมลแล้ว');
  } catch {
    const email = $('.contact-mail a');
    if (!email) return;
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    notify('เลือกอีเมลไว้แล้ว กดคัดลอกบนอุปกรณ์ของคุณ');
  }
}
