// Icons by IconSaga | iconsaga.com — line icons, release 1.3.12
const paths = {
  'phone-call':
    '<g stroke-width="1.8"><path d="M8.6 3.8 6.3 4.4a2 2 0 0 0-1.4 2.1c.6 6.9 6.1 12.4 13 13a2 2 0 0 0 2.1-1.4l.6-2.3a1.5 1.5 0 0 0-.9-1.8l-2.8-1.2a1.5 1.5 0 0 0-1.7.4l-1.2 1.4a11 11 0 0 1-4.6-4.6l1.4-1.2a1.5 1.5 0 0 0 .4-1.7L10.4 4.7a1.5 1.5 0 0 0-1.8-.9z" fill="none" stroke="currentColor" class="m"/><path d="M15 3.5a6 6 0 0 1 5.5 5.5" stroke="currentColor" fill="none"/><path d="M14.5 7a2.6 2.6 0 0 1 2.5 2.5" stroke="currentColor" fill="none"/></g>',
  automation:
    '<g stroke-width="1.8"><path d="M10.4 5.6L10.62 3.31L13.38 3.31L13.6 5.6A6.6 6.6 0 0 1 15.4 6.34L17.17 4.88L19.12 6.83L17.66 8.6A6.6 6.6 0 0 1 18.4 10.4L20.69 10.62L20.69 13.38L18.4 13.6A6.6 6.6 0 0 1 17.66 15.4L19.12 17.17L17.17 19.12L15.4 17.66A6.6 6.6 0 0 1 13.6 18.4L13.38 20.69L10.62 20.69L10.4 18.4A6.6 6.6 0 0 1 8.6 17.66L6.83 19.12L4.88 17.17L6.34 15.4A6.6 6.6 0 0 1 5.6 13.6L3.31 13.38L3.31 10.62L5.6 10.4A6.6 6.6 0 0 1 6.34 8.6L4.88 6.83L6.83 4.88L8.6 6.34A6.6 6.6 0 0 1 10.4 5.6z" fill="none" stroke="currentColor" class="m"/><polygon points="10,8.5 15.5,12 10,15.5" fill="none" stroke="currentColor"/></g>',
  envelope:
    '<g stroke-width="1.8"><rect x="3.5" y="5.5" width="17" height="13" rx="2" fill="none" stroke="currentColor"/><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" class="m"/></g>',
  copy: '<g stroke-width="1.8"><path d="M4 15V5.8Q4 3.8 6 3.8H15.2" fill="none" stroke="currentColor" class="m"/><rect x="8.2" y="8.2" width="12" height="12" rx="2" fill="none" stroke="currentColor"/></g>',
  'location-pin':
    '<g stroke-width="1.8"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" fill="none" stroke="currentColor" class="m"/><circle cx="12" cy="10" r="2.4" fill="none" stroke="currentColor" class="m"/></g>',
  'grid-view':
    '<g stroke-width="1.8"><rect x="4" y="4" width="6" height="6" rx="1" fill="none" stroke="currentColor" class="m"/><rect x="14" y="4" width="6" height="6" rx="1" fill="none" stroke="currentColor" class="m"/><rect x="4" y="14" width="6" height="6" rx="1" fill="none" stroke="currentColor" class="m"/><rect x="14" y="14" width="6" height="6" rx="1" fill="none" stroke="currentColor" class="m"/></g>',
  'list-view':
    '<g stroke-width="1.8"><circle cx="4.5" cy="6.5" r="1.1" fill="currentColor"/><circle cx="4.5" cy="12" r="1.1" fill="currentColor"/><circle cx="4.5" cy="17.5" r="1.1" fill="currentColor"/><path d="M9 6.5h11" stroke="currentColor" fill="none"/><path d="M9 17.5h11" stroke="currentColor" fill="none"/><path d="M9 12h11" fill="none" stroke="currentColor" class="m"/></g>',
  cloud:
    '<g stroke-width="1.8"><path d="M7 18.5C4.5 18.5 2.5 16.5 2.5 14C2.5 11.5 4.5 10 7 10C7 7 9 5.5 12 5.5C14.5 5.5 16.5 7 17 9C19.5 9 21.5 11 21.5 13.5C21.5 16.5 19.5 18.5 17 18.5Z" fill="none" stroke="currentColor" class="m"/></g>',
  coin: '<g stroke-width="1.8"><path d="M16.14 16.14A6.5 6.5 0 1 0 7.86 7.86A6.5 6.5 0 0 1 16.14 16.14z" fill="none" stroke="currentColor" class="m"/><circle cx="10" cy="14" r="6.5" fill="none" stroke="currentColor" class="m"/><circle cx="10" cy="14" r="3.2" fill="none" stroke="currentColor" class="m"/></g>',
  'line-chart':
    '<g stroke-width="1.8"><path d="M4 4v15a1 1 0 0 0 1 1h15" fill="none" stroke="currentColor"/><path d="M7.5 15.5l3.5-4 3 2.5 5-6" fill="none" stroke="currentColor" class="d" pathLength="1"/></g>',
  leaf: '<g stroke-width="1.8"><path d="M3 21Q4 19 5.5 17" fill="none" stroke="currentColor"/><path d="M5.5 17C3 9 10 3 20.5 3.5C21 14 15 20 5.5 17Z" fill="none" stroke="currentColor" class="m"/><path d="M5.5 17L15 8.5" fill="none" stroke="currentColor" class="m"/></g>',
  'clipboard-check':
    '<g stroke-width="1.8"><path d="M8.5 4.5h-2a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V6.5a2 2 0 0 0-2-2h-2" fill="none" stroke="currentColor"/><rect x="8.5" y="2.8" width="7" height="3.4" rx="1" fill="none" stroke="currentColor"/><path d="M8 13.5l2.5 2.5L16 10.5" fill="none" stroke="currentColor" class="m d" pathLength="1"/></g>',
  forest:
    '<g stroke-width="1.8"><path d="M2.5 18 4.5 11.5Q5 10.5 5.5 11.5L7.5 18Z" fill="none" stroke="currentColor"/><path d="M16 14.5C15.5 11 21 10.5 21 14Q22 17.5 18.5 18Q15.5 18 16 14.5Z" fill="none" stroke="currentColor"/><path d="M5 18V21" stroke="currentColor" fill="none"/><path d="M12 12V21" stroke="currentColor" fill="none"/><path d="M18.5 18V21" stroke="currentColor" fill="none"/><path d="M8.5 12C5.5 11 5.5 7 8.5 6C8 3 12 2 14 4.5C18 4 19 9 15.5 11.5Q12 14 8.5 12Z" fill="none" stroke="currentColor" class="m"/><path d="M12 14 9.5 11.5M12 12 14.5 9.5" fill="none" stroke="currentColor" class="m"/></g>',
  database:
    '<g stroke-width="1.8"><path d="M4 5.5v13c0 3.3 16 3.3 16 0v-13" fill="none" stroke="currentColor"/><path d="M4 10c0 3.3 16 3.3 16 0" stroke="currentColor" fill="none"/><path d="M4 14.5c0 3.3 16 3.3 16 0" stroke="currentColor" fill="none"/><ellipse rx="8" ry="2.5" cx="12" cy="5.5" fill="none" stroke="currentColor" class="m"/></g>',
  'shield-check':
    '<g stroke-width="1.8"><path d="M4 5.5l7.3-2.74q.7-.26 1.4 0L20 5.5V12c0 4.25-3.1 7.15-7.5 9.25q-.5.25-1 0C7.1 19.15 4 16.25 4 12z" fill="none" stroke="currentColor"/><path d="M8 12.4l2.8 2.8 5.4-5.6" fill="none" stroke="currentColor" class="d" pathLength="1"/></g>',
  'chat-bubble':
    '<g stroke-width="1.8"><path d="M5 4.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-4.5 3.5v-3.5H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z" fill="none" stroke="currentColor"/><path d="M8.5 11h.01" fill="none" stroke="currentColor" class="m"/><path d="M12 11h.01" fill="none" stroke="currentColor" class="m m2"/><path d="M15.5 11h.01" fill="none" stroke="currentColor" class="m m3"/></g>',
  home: '<g stroke-width="1.8"><path d="M6 9.4V20h12V9.4" stroke="currentColor" fill="none"/><path d="M10 20v-5h4v5" stroke="currentColor" fill="none"/><path d="M3.5 11 12 4.2l8.5 6.8" fill="none" stroke="currentColor" class="m"/></g>',
  folder:
    '<g stroke-width="1.8"><path d="M3 6.5a2 2 0 0 1 2-2h4.2l2 2.2H19a2 2 0 0 1 2 2v9.8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" class="m"/><path d="M3 10h18" fill="none" stroke="currentColor" class="m"/></g>',
  briefcase:
    '<g stroke-width="1.8"><path d="M8.5 7.5v-3a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v3" fill="none" stroke="currentColor"/><rect x="3" y="7.5" width="18" height="13" rx="2" fill="none" stroke="currentColor"/><path d="M3 13.5h7" stroke="currentColor" fill="none"/><path d="M14 13.5h7" stroke="currentColor" fill="none"/><rect x="10.5" y="12" width="3" height="3.5" rx=".6" fill="currentColor" class="m"/></g>',
  'graduation-cap':
    '<g stroke-width="1.8"><path d="M6 10.5V16q6 4 12 0v-5.5" fill="none" stroke="currentColor"/><path d="M2.5 8.5 12 3.5l9.5 5-9.5 5z" fill="none" stroke="currentColor"/><path d="M21.5 8.5v8M21.5 16.5l-1 3h1.5" fill="none" stroke="currentColor" class="m"/></g>',
  medal:
    '<g stroke-width="1.8"><path d="M5 2.5h4.5L12 6.5l2.5-4H19l-5.5 6.5h-3z" fill="none" stroke="currentColor"/><path d="M12 9v2" fill="none" stroke="currentColor"/><circle cx="12" cy="16.5" r="5.5" fill="none" stroke="currentColor" class="m"/></g>',
  'open-book':
    '<g stroke-width="1.8"><path d="M12 7Q8 3.5 2.5 4.5v13Q8 16.5 12 20z" fill="none" stroke="currentColor"/><path d="M12 7q4-3.5 9.5-2.5v13Q16 16.5 12 20z" fill="none" stroke="currentColor" class="m" style="transform-box:view-box;transform-origin:12px 13.5px"/></g>',
  person:
    '<g stroke-width="1.8"><path d="M5 20.5a7 7 0 0 1 14 0z" fill="none" stroke="currentColor"/><circle cx="12" cy="7.5" r="3.5" fill="none" stroke="currentColor" class="m"/></g>',
  'page-bookmark':
    '<g stroke-width="1.8"><path d="M9 6.5H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h10.5a2 2 0 0 0 2-2V18" fill="none" stroke="currentColor"/><path d="M12.5 2.5h8v12l-4-3-4 3z" fill="none" stroke="currentColor" class="m"/></g>',
  search:
    '<g stroke-width="1.8"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" class="m"/><path d="M15.3 15.3 20 20" fill="none" stroke="currentColor" class="m"/></g>',
  moon: '<g stroke-width="1.8"><path d="M10.2 5.04A8 8 0 1 0 18.96 13.8A6.6 6.6 0 0 1 10.2 5.04z" fill="none" stroke="currentColor"/><path d="M18.7 3.4v3M17.2 4.9h3" fill="none" stroke="currentColor" class="m"/></g>',
  sunny:
    '<g stroke-width="1.8"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" fill="none" stroke="currentColor" class="m"/></g>',
  edit: '<g stroke-width="1.8"><path d="M15.6 4.4a1.9 1.9 0 0 1 2.7 0l1.3 1.3a1.9 1.9 0 0 1 0 2.7L8.6 19.4l-4.2 1 1-4.2z" fill="none" stroke="currentColor"/><path d="M13.4 6.6l4 4" fill="none" stroke="currentColor"/><path d="M13 20.5h6.5" fill="none" stroke="currentColor" class="d" pathLength="1"/></g>',
  chevron:
    '<g stroke-width="1.8"><path d="M9 6.5l5.5 5.5-5.5 5.5" fill="none" stroke="currentColor" class="m"/></g>',
  'arrow-right':
    '<g stroke-width="1.8"><path d="M4.5 12L18.5 12L13 6.5L18.5 12L13 17.5" fill="none" stroke="currentColor" class="m d" pathLength="1"/></g>',
  'arrow-left':
    '<g stroke-width="1.8"><path d="M19.5 12L5.5 12L11 17.5L5.5 12L11 6.5" fill="none" stroke="currentColor" class="m d" pathLength="1"/></g>',
  calendar:
    '<g stroke-width="1.8"><rect x="4" y="5.5" width="16" height="15" rx="2" fill="none" stroke="currentColor"/><path d="M4 10h16" stroke="currentColor" fill="none"/><path d="M8.5 3.3v4" stroke="currentColor" fill="none"/><path d="M15.5 3.3v4" stroke="currentColor" fill="none"/><rect x="13" y="13.2" width="3.6" height="3.6" rx=".9" fill="currentColor" class="m"/></g>',
  'wall-clock':
    '<g stroke-width="1.8"><path d="M10 5.5V4.2a2 2 0 0 1 4 0v1.3" fill="none" stroke="currentColor"/><circle cx="12" cy="13" r="7.5" fill="none" stroke="currentColor"/><path d="M12 8.5V13h3.5" fill="none" stroke="currentColor" class="m d" pathLength="1"/></g>',
  'cross-mark':
    '<g stroke-width="1.8"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" class="m"/></g>',
  menu: '<g stroke-width="1.8"><path d="M4 6.5h16" fill="none" stroke="currentColor" class="m"/><path d="M4 12h16" fill="none" stroke="currentColor" class="m m2"/><path d="M4 17.5h16" fill="none" stroke="currentColor" class="m m3"/></g>',
  plus: '<g stroke-width="1.8"><path d="M12 5v14" fill="none" stroke="currentColor" class="m d" pathLength="1"/><path d="M5 12h14" fill="none" stroke="currentColor" class="m m2 d" pathLength="1"/></g>',
  download:
    '<g stroke-width="1.8"><path d="M4.5 15.5v2.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2.5" fill="none" stroke="currentColor"/><path d="M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5" fill="none" stroke="currentColor" class="m"/></g>',
  'trash-can':
    '<g stroke-width="1.8"><path d="M6.5 7l.9 12a1.6 1.6 0 0 0 1.6 1.5h6a1.6 1.6 0 0 0 1.6-1.5l.9-12z" fill="none" stroke="currentColor"/><path d="M10.2 10.5v6.5" stroke="currentColor" fill="none"/><path d="M13.8 10.5v6.5" stroke="currentColor" fill="none"/><path d="M4.5 7h15M9.5 7V5.2a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7" fill="none" stroke="currentColor" class="m"/></g>',
  checkmark:
    '<g stroke-width="1.8"><path d="M4.5 12.4l4.8 4.8 9.2-9.5" fill="none" stroke="currentColor" class="d" pathLength="1"/></g>',
  microphone:
    '<g stroke-width="1.8"><rect x="9" y="3" width="6" height="10" rx="3" fill="none" stroke="currentColor" class="m"/><path d="M5.5 10.5v2a6.5 6.5 0 0 0 13 0v-2" stroke="currentColor" fill="none"/><path d="M12 19v2.5" stroke="currentColor" fill="none"/><path d="M9 21.5h6" stroke="currentColor" fill="none"/></g>',
};
