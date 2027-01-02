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

// Simple Icons 11.15.0 (CC0) · https://github.com/simple-icons/simple-icons/tree/11.15.0/icons
// ใช้สีเดียวกับไอคอนโทรศัพท์ ตัวหนังสือข้างโลโก้เป็นชื่อสำหรับโปรแกรมอ่านหน้าจอ
const contactLogos = {
  line: 'M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314',
  linkedin: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
};

function contactLogo(name) {
  return `<svg class="icon i-${name}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="${contactLogos[name]}"/>
  </svg>`;
}

// An ID can be copied into LINE search. Only use a link if the owner supplied one.
function lineCopyButton() {
  if (!profile.lineId || profile.lineUrl) return '';
  return `<button class="contact-line" type="button" data-action="copy-line"
    aria-label="คัดลอก LINE ID ${e(profile.lineId)}" title="คัดลอก LINE ID">
    ${contactLogo('line')}<b>LINE</b><span>${e(profile.lineId)}</span>${icon('copy', 16)}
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
  const social = (url, brand, title) => {
    if (!url) return '';
    const label = contactLogo(brand) + '<b>' + title + '</b>';
    return `<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  };
  const networks =
    phoneLink() +
    lineCopyButton() +
    social(profile.lineUrl, 'line', 'LINE') +
    social(profile.linkedInUrl, 'linkedin', 'LinkedIn');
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
