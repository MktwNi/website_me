// หน้ารอโหลดและธีมที่ผู้ชมเลือกไว้
(() => {
  const loader = document.getElementById('site-loader');
  let dark = false;
  try {
    dark = JSON.parse(localStorage.getItem(loader.dataset.themeKey)) === 'dark';
  } catch {}
  loader.classList.toggle('night', dark);
  document.addEventListener(
    'DOMContentLoaded',
    () => {
      if (document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) {
        loader.remove();
        return;
      }
      loader.addEventListener('animationend', (event) => {
        if (event.target === loader) loader.remove();
      });
      loader.classList.add('leaving');
      // Also release the overlay if animations are disabled while the page is loading.
      setTimeout(() => loader.remove(), 500);
    },
    { once: true },
  );
})();
