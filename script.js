const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

// Theme
const themeToggle = $('#themeToggle');
const setDarkMode = enabled => {
  document.body.classList.toggle('dark', enabled);
  themeToggle.setAttribute('aria-pressed', String(enabled));
  themeToggle.textContent = enabled ? '☀' : '◐';
};
try {
  setDarkMode(localStorage.getItem('portfolio-theme') === 'dark');
} catch {
  // The current page still supports theme switching when storage is unavailable.
}
themeToggle.addEventListener('click', () => {
  const enabled = !document.body.classList.contains('dark');
  setDarkMode(enabled);
  try {
    localStorage.setItem('portfolio-theme', enabled ? 'dark' : 'light');
  } catch {}
});

// Mobile navigation
const navToggle = $('#navToggle');
const mainNav = $('#mainNav');
const setMenuOpen = open => navToggle.setAttribute('aria-expanded', String(open));
navToggle.addEventListener('click', () => setMenuOpen(navToggle.getAttribute('aria-expanded') === 'false'));
mainNav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenuOpen(false);
});
$('.site-header').addEventListener('keydown', event => {
  if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    navToggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.site-header')) setMenuOpen(false);
});

// Project filters
const projectFilters = $$('.filter[data-filter]');
const projectCards = $$('.project-card');
const selectProjectFilter = selected => {
  projectFilters.forEach(button => {
    const active = button === selected;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const category = selected.dataset.filter;
  projectCards.forEach(card => {
    card.hidden = category !== 'all' && card.dataset.type !== category;
  });
};
projectFilters.forEach(button => {
  button.addEventListener('click', () => selectProjectFilter(button));
});

// Common close controls; native dialogs handle Escape and restore focus.
$$('dialog').forEach(dialog => {
  $('.lightbox-close', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
});

// Photo preview, with navigation for multi-photo collections.
const lightbox = $('#lightbox');
const lightboxImage = $('#lightboxImage');
const lightboxPrev = $('#lightboxPrev');
const lightboxNext = $('#lightboxNext');
let previewPhotos = [];
let previewIndex = 0;

const changePreview = index => {
  if (index < 0 || index >= previewPhotos.length) return;
  previewIndex = index;
  const {src, label} = previewPhotos[index];
  lightboxImage.src = src;
  lightboxImage.alt = label;
  const count = previewPhotos.length;
  $('#lightboxCaption').textContent = count > 1 ? label + ' · ' + (index + 1) + ' / ' + count : label;
  lightboxPrev.setAttribute('aria-disabled', String(index === 0));
  lightboxNext.setAttribute('aria-disabled', String(index === count - 1));
};

const openPhotoPreview = (photos, index = 0) => {
  previewPhotos = photos;
  $('#lightboxControls').hidden = photos.length <= 1;
  changePreview(index);
  lightbox.showModal();
};

const lifeTiles = $$('.photo-tile');
const lifePhotos = lifeTiles.map(tile => ({
  src: tile.dataset.image,
  label: $('img', tile).alt
}));
lifeTiles.forEach((tile, index) => {
  tile.addEventListener('click', () => openPhotoPreview(lifePhotos, index));
});
lightboxPrev.addEventListener('click', () => changePreview(previewIndex - 1));
lightboxNext.addEventListener('click', () => changePreview(previewIndex + 1));
lightbox.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  changePreview(previewIndex + (event.key === 'ArrowRight' ? 1 : -1));
});
let swipeStart = null;
lightboxImage.addEventListener('touchstart', event => {
  swipeStart = event.touches.length === 1 ? event.touches[0] : null;
}, {passive: true});
lightboxImage.addEventListener('touchcancel', () => { swipeStart = null; });
lightboxImage.addEventListener('touchend', event => {
  if (!swipeStart) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - swipeStart.clientX;
  const dy = touch.clientY - swipeStart.clientY;
  swipeStart = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
    changePreview(previewIndex + (dx < 0 ? 1 : -1));
  }
}, {passive: true});

// Project details
const projectData = {
  mca: {
    kicker: 'RESEARCH / 2025.12 — 2026.09',
    title: '食管闭锁磁力吻合',
    body: '参与“先天性食管闭锁磁力压榨吻合：2例报告及文献回顾”研究，负责本院临床资料整理、国内外文献检索、病例级数据提取、英文论文撰写与投稿，并在中华医学会小儿外科学术年会完成口头汇报。',
    facts: [['研究对象','2 例 + 文献队列'],['研究重点','连续性建立 / 术后再通'],['当前状态','已投稿 JPS']],
    links: [{label:'查看会议照片',href:'assets/profile/conference.jpg',image:true}]
  },
  community: {
    kicker: 'FIELDWORK / 2024.12 — 2025.02',
    title: '社区健康调研',
    body: '作为第一负责人完成“健康中国战略下社区慢性病管理现状、问题与政策建议研究”，设计问卷与访谈提纲，整合 5 家社区卫生服务中心近三年数据及 24 名访谈对象资料，完成 NVivo 编码、研究报告与政策建议。',
    facts: [['调研范围','5 家社区中心'],['访谈对象','24 人'],['项目成果','校级创新创业大赛二等奖']],
    links: [{label:'下载完整报告',href:'assets/docs/社区慢性病管理调研报告.pdf'}]
  },
  clinical: {
    kicker: 'CLINICAL / CONTENT TO BE ADDED',
    title: '临床实习记录',
    body: '内容待补充。',
    facts: [['状态','内容待补充']],
    links: []
  },
  volunteer: {
    kicker: 'VOLUNTEER / CONTENT TO BE ADDED',
    title: '志愿活动',
    body: '志愿活动入口已保留，后续接入活动名称、时间、照片和服务记录。',
    facts: [['状态','内容待补充'],['照片','待整理'],['活动时间','待整理']],
    links: []
  }
};
const projectModal = $('#projectModal');
$$('.project-trigger').forEach(button => {
  button.addEventListener('click', () => {
    const data = projectData[button.dataset.project];
    $('#projectKicker').textContent = data.kicker;
    $('#projectTitle').textContent = data.title;
    $('#projectBody').textContent = data.body;
    $('#projectFacts').innerHTML = data.facts.map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`).join('');
    $('#projectLinks').innerHTML = data.links.map(link => `<a href="${link.href}" ${link.image ? 'data-image="'+link.href+'"' : 'download'}>${link.label} <span>↗</span></a>`).join('');
    projectModal.showModal();
  });
});
$('#projectLinks').addEventListener('click', event => {
  const link = event.target.closest('a[data-image]');
  if (!link) return;
  event.preventDefault();
  openPhotoPreview([{src: link.dataset.image, label: '学术会议照片'}]);
});

// Marathon album: first image in each group is the dedicated result screenshot.
const races = [
  {title:'南海子公园春日活力跑', stats:'2025.03.23 · 21 km · 2:52:48 · 8:13 / km', certificate:'image1.jpeg', images:['image2.png','image3.png','image4.png']},
  {title:'奥森秋季长跑节', stats:'2025.09.07 · 10.6 km · 1:03:41 · 6:00 / km', certificate:'image5.png', images:['image6.png','image7.png']},
  {title:'天津武清半程马拉松', stats:'2025.10.08 · 21.1 km · 2:02:15 · 5:48 / km', certificate:'image8.png', images:['image9.jpeg','image10.jpeg','image11.JPG','image12.JPG','image13.jpg','image14.JPG','image15.JPG','image16.JPG','image17.JPG','image18.JPG','image19.JPG','image20.jpeg','image21.jpeg','image22.jpeg','image23.jpeg']},
  {title:'平谷桃花半程马拉松', stats:'2025.11.16 · 21.1 km · 2:00:01 · 5:40 / km', certificate:'image24.jpg', images:['image25.jpeg','image26.jpeg','image27.jpeg','image28.jpeg','image29.jpeg','image30.jpeg']},
  {title:'北京亦庄半程马拉松', stats:'2026.04.19 · 21.1 km · 2:26:52 · 6:56 / km', certificate:'image31.JPG', images:['image32.jpeg','image33.jpeg','image34.jpeg','image35.jpeg','image36.jpeg','image37.jpeg']}
];
const raceModal = $('#raceModal');
const raceAlbum = $('#raceAlbum');
const raceCertificate = $('#raceCertificate');
const raceCounter = $('#raceCounter');
const racePrev = $('#racePrev');
const raceNext = $('#raceNext');
let currentRaceIndex = 0;

const updateRaceCounter = index => {
  currentRaceIndex = index;
  const count = raceAlbum.childElementCount;
  const label = (index + 1) + ' / ' + count;
  if (raceCounter.textContent !== label) raceCounter.textContent = label;
  racePrev.setAttribute('aria-disabled', String(index === 0));
  raceNext.setAttribute('aria-disabled', String(index === count - 1));
};

$$('.open-race').forEach(button => {
  button.addEventListener('click', () => {
    const race = races[Number(button.closest('.race-card').dataset.race)];
    $('#raceTitle').textContent = race.title;
    $('#raceStats').textContent = race.stats;
    raceCertificate.src = 'assets/marathon/' + race.certificate;
    raceCertificate.alt = race.title + '成绩证书';
    const slides = race.images.map((name, index) => {
      const slide = document.createElement('div');
      slide.className = 'race-slide';
      const image = document.createElement('img');
      image.src = 'assets/marathon/' + name;
      image.alt = race.title + '现场照片 ' + (index + 1);
      image.loading = index === 0 ? 'eager' : 'lazy';
      slide.append(image);
      return slide;
    });
    raceAlbum.replaceChildren(...slides);
    $('.race-modal-inner').scrollTop = 0;
    raceModal.showModal();
    raceAlbum.scrollLeft = 0;
    updateRaceCounter(0);
  });
});

const raceSlideOffset = slide => slide.offsetLeft - raceAlbum.firstElementChild.offsetLeft;
const moveRace = direction => {
  const nextIndex = currentRaceIndex + direction;
  const slide = raceAlbum.children[nextIndex];
  if (!slide) return;
  raceAlbum.scrollLeft = raceSlideOffset(slide);
  updateRaceCounter(nextIndex);
};
raceAlbum.addEventListener('scroll', () => {
  const secondSlide = raceAlbum.children[1];
  if (!raceModal.open || !secondSlide) return;
  const step = raceSlideOffset(secondSlide);
  if (step > 0) updateRaceCounter(Math.round(raceAlbum.scrollLeft / step));
}, {passive: true});
racePrev.addEventListener('click', () => moveRace(-1));
raceNext.addEventListener('click', () => moveRace(1));
raceModal.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  moveRace(event.key === 'ArrowRight' ? 1 : -1);
});

// Contact and account actions
const contactReveal = $('#contactReveal');
const contactInfo = $('#contactInfo');
contactReveal.addEventListener('click', () => {
  contactInfo.hidden = !contactInfo.hidden;
  contactReveal.setAttribute('aria-expanded', String(!contactInfo.hidden));
  $('.contact-toggle-label', contactReveal).textContent = contactInfo.hidden ? '显示联系方式' : '收起联系方式';
  $('.contact-toggle-icon', contactReveal).textContent = contactInfo.hidden ? '＋' : '−';
});
const toast = $('#toast');
let toastTimer;
const showToast = message => {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
};
const copyValue = async (valueElement, successMessage) => {
  try {
    await navigator.clipboard.writeText(valueElement.textContent.trim());
    showToast(successMessage);
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(valueElement);
    selection.removeAllRanges();
    selection.addRange(range);
    showToast('未能自动复制，已选中文字');
  }
};
$$('.copy-contact').forEach(button => {
  button.addEventListener('click', () => copyValue(button.previousElementSibling, '联系方式已复制'));
});
$$('.social-card').forEach(button => {
  button.addEventListener('click', () => copyValue($('small', button), '账号 ID 已复制'));
});
$('#friendHint').addEventListener('click', () => showToast('好友输入器将在下一版接入：人物、时间线、事件和照片都可追加。'));

// Small pointer glow on desktop
const glow = $('.cursor-glow');
window.addEventListener('pointermove', e => { glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; });
