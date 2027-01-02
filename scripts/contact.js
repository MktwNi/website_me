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
// Store the local number as text so the initial zero is preserved.
function contactPhone(value) {
  if (typeof value !== 'string') return '';
  const local = value.replace(/[ ()-]/g, '').replace(/^\+66/, '0');
  return /^0[1-9]\d{8}$/.test(local) ? local : '';
}

function contactLineId(value) {
  return typeof value === 'string' && /^[a-zA-Z0-9._-]{1,40}$/.test(value) ? value : '';
}

function phoneLink() {
  if (!profile.phone) return '';
  const display = profile.phone.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3');
  return `<a class="contact-phone" href="tel:+66${profile.phone.slice(1)}" aria-label="โทร ${display}">
    ${icon('phone-call', 20)}<b>${display}</b></a>`;
}

// An ID can be copied into LINE search. Only use a link if the owner supplied one.
function lineCopyButton() {
  if (!profile.lineId || profile.lineUrl) return '';
  return `<button class="contact-line" type="button" data-action="copy-line"
    aria-label="คัดลอก LINE ID ${e(profile.lineId)}" title="คัดลอก LINE ID">
    ${icon('chat-bubble', 20)}<b>LINE</b><span>${e(profile.lineId)}</span>${icon('copy', 16)}
  </button>`;
}

function hasContact() {
  return !!(profile.email || profile.phone || profile.lineId || profile.lineUrl || profile.linkedInUrl);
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
    phoneLink() +
    lineCopyButton() +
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
        <nav class="contact-lead role-links" aria-label="ผลงานตามบทบาท">
          <a href="https://mktwni.github.io/website_me/speaker/">วิทยากรด้านคาร์บอน</a>
          <a href="https://mktwni.github.io/website_me/consultant/">ที่ปรึกษา CFO และ CFP</a>
          <a href="https://mktwni.github.io/website_me/verifier/">ผู้ทวนสอบก๊าซเรือนกระจก</a>
        </nav>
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
async function copyContactDetail(selector, label) {
  const source = $(selector);
  if (!source) return;
  try {
    await navigator.clipboard.writeText(source.textContent);
    notify('คัดลอก' + label + 'แล้ว');
  } catch {
    const range = document.createRange();
    range.selectNodeContents(source);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    notify('เลือก' + label + 'ไว้แล้ว กดคัดลอกบนอุปกรณ์ของคุณ');
  }
}
