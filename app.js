
const MEDIA = window.WEDDING_MEDIA;

function driveId(url){ const m = url.match(/\/d\/([^/]+)/); return m ? m[1] : null; }
function driveView(url){ const id = driveId(url); return `https://drive.google.com/uc?export=view&id=${id}`; }
function drivePreview(url){ const id = driveId(url); return `https://drive.google.com/file/d/${id}/preview`; }
function byId(id){ return document.getElementById(id); }
function isVideo(url){
  const known = new Set([
    driveId(MEDIA.trailer.video),
    ...MEDIA.engagement.videos.map(driveId),
    ...MEDIA.haldi.videos.map(driveId),
  ]);
  return known.has(driveId(url));
}

let lightboxState = null;

function buildHero(){
  byId('heroTitle').textContent = MEDIA.site.couple;
  byId('heroDate').textContent = MEDIA.site.date;
  byId('heroSubtitle').textContent = MEDIA.site.subtitle;
  byId('passwordTitle').textContent = MEDIA.site.couple;
  byId('closingSignature').textContent = MEDIA.site.couple;

  const wrap = byId('heroSlides');
  MEDIA.site.hero.forEach((url, idx) => {
    const slide = document.createElement('div');
    slide.className = 'hero-slide' + (idx === 0 ? ' active' : '');
    slide.style.backgroundImage = `url("${driveView(url)}")`;
    wrap.appendChild(slide);
  });
  const slides = [...wrap.children];
  let i = 0;
  setInterval(() => {
    slides[i].classList.remove('active');
    i = (i + 1) % slides.length;
    slides[i].classList.add('active');
  }, 4800);
}

function buildMusic(){
  const audio = byId('bgMusic');
  audio.src = MEDIA.site.musicUrl;
  const btn = byId('musicToggle');
  let playing = false;
  btn.addEventListener('click', async () => {
    if (!playing){
      try { await audio.play(); playing = true; btn.textContent = '♪ Music Off'; } catch(e){}
    } else {
      audio.pause(); playing = false; btn.textContent = '♪ Music On';
    }
  });
}

function maybePassword(){
  if (!MEDIA.site.passwordEnabled) return;
  byId('passwordOverlay').classList.remove('hidden');
  byId('passwordButton').addEventListener('click', () => {
    if (byId('passwordInput').value.trim() === MEDIA.site.password){
      byId('passwordOverlay').classList.add('hidden');
      byId('passwordError').textContent = '';
    } else {
      byId('passwordError').textContent = 'Wrong password';
    }
  });
}

function openTrailer(){
  byId('trailerFrame').src = drivePreview(MEDIA.trailer.video) + '?autoplay=1';
  byId('trailerModal').classList.remove('hidden');
}
function closeTrailer(){
  byId('trailerFrame').src = '';
  byId('trailerModal').classList.add('hidden');
}

function lightboxOpen(list, index){
  lightboxState = { list, index };
  renderLightbox();
}
function renderLightbox(){
  const url = lightboxState.list[lightboxState.index];
  const c = byId('lightboxContent');
  c.innerHTML = '';
  if (isVideo(url)){
    const iframe = document.createElement('iframe');
    iframe.src = drivePreview(url);
    iframe.allow = 'autoplay; encrypted-media';
    iframe.allowFullscreen = true;
    iframe.style.width = 'min(1100px, 96vw)';
    iframe.style.height = 'min(80vh, 680px)';
    iframe.style.border = '0';
    iframe.style.borderRadius = '18px';
    c.appendChild(iframe);
  } else {
    const img = document.createElement('img');
    img.src = driveView(url);
    c.appendChild(img);
  }
  byId('lightbox').classList.remove('hidden');
}
function lightboxMove(delta){
  if (!lightboxState) return;
  lightboxState.index = (lightboxState.index + delta + lightboxState.list.length) % lightboxState.list.length;
  renderLightbox();
}
function closeLightbox(){
  byId('lightbox').classList.add('hidden');
  byId('lightboxContent').innerHTML = '';
  lightboxState = null;
}

function mediaEl(url){
  if (isVideo(url)){
    const video = document.createElement('video');
    video.src = driveView(url);
    video.controls = true;
    video.preload = 'metadata';
    return video;
  }
  const img = document.createElement('img');
  img.src = driveView(url);
  img.loading = 'lazy';
  return img;
}

function buildSection(targetId, key, title, copy){
  const sec = MEDIA[key];
  const root = byId(targetId);
  const shell = document.createElement('div');
  shell.className = 'section-shell';
  shell.innerHTML = `<div class="section-header"><p class="eyebrow">${title}</p><h2>${title}</h2><p>${copy}</p></div>`;

  const highlights = document.createElement('div');
  highlights.className = 'highlights';
  const left = document.createElement('div');
  left.className = 'primary-highlight';
  left.appendChild(mediaEl(sec.highlights[0]));
  left.addEventListener('click', ()=> lightboxOpen(sec.highlights,0));
  highlights.appendChild(left);

  const stack = document.createElement('div');
  stack.className = 'highlight-stack';
  sec.highlights.slice(1,3).forEach((u, idx) => {
    const card = document.createElement('div');
    card.className = 'highlight-card';
    card.appendChild(mediaEl(u));
    card.addEventListener('click', ()=> lightboxOpen(sec.highlights, idx+1));
    stack.appendChild(card);
  });
  while (stack.children.length < 2){
    const filler = document.createElement('div');
    filler.className = 'highlight-card';
    filler.style.background = 'rgba(255,255,255,.35)';
    stack.appendChild(filler);
  }
  highlights.appendChild(stack);
  shell.appendChild(highlights);

  if (sec.videos && sec.videos.length){
    const row = document.createElement('div');
    row.className = 'media-row';
    sec.videos.forEach(u => {
      const card = document.createElement('div');
      card.className = 'video-card';
      card.appendChild(mediaEl(u));
      row.appendChild(card);
    });
    shell.appendChild(row);
  }

  const grid = document.createElement('div');
  grid.className = 'gallery-grid';
  sec.gallery.forEach((u, idx) => {
    const card = document.createElement('div');
    card.className = 'gallery-item';
    card.appendChild(mediaEl(u));
    card.addEventListener('click', ()=> lightboxOpen(sec.gallery, idx));
    grid.appendChild(card);
  });
  shell.appendChild(grid);
  root.appendChild(shell);
}

function buildPetals(){
  const layer = byId('petalLayer');
  for (let i=0;i<34;i++){
    const p = document.createElement('span');
    p.className = 'petal';
    p.style.setProperty('--x', (Math.random()*100) + 'vw');
    p.style.setProperty('--drift', (-22 + Math.random()*44) + 'vw');
    p.style.left = Math.random()*100 + 'vw';
    p.style.animationDuration = (10 + Math.random()*10) + 's';
    p.style.animationDelay = (-Math.random()*20) + 's';
    p.style.transform = `scale(${0.5 + Math.random()*1.2})`;
    layer.appendChild(p);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  buildHero();
  buildMusic();
  maybePassword();
  buildPetals();
  buildSection('engagementSection','engagement','Engagement','A romantic beginning full of softness, light, and the first chapter of your forever.');
  buildSection('haldiSection','haldi','Haldi','Sunlit warmth, marigolds, family laughter, and the joy of celebration.');
  buildSection('pelliSection','pellikuthuru','Pelli Kuthuru','A Telugu bridal chapter — elegant, traditional, and filled with blessing.');
  buildSection('weddingSection','wedding','Wedding','The sacred heart of your story — vows, faith, emotion, and timeless beauty.');
  buildSection('receptionSection','reception','Reception','An evening of glamour, light, joy, and everyone you love gathered together.');

  byId('openTrailer').addEventListener('click', openTrailer);
  byId('closeTrailer').addEventListener('click', closeTrailer);
  byId('trailerModal').addEventListener('click', (e)=>{ if (e.target === byId('trailerModal')) closeTrailer(); });

  byId('closeLightbox').addEventListener('click', closeLightbox);
  byId('prevLightbox').addEventListener('click', ()=> lightboxMove(-1));
  byId('nextLightbox').addEventListener('click', ()=> lightboxMove(1));
  byId('lightbox').addEventListener('click', (e)=>{ if (e.target === byId('lightbox')) closeLightbox(); });

  document.addEventListener('keydown', (e)=>{
    if (e.key === 'Escape'){ closeLightbox(); closeTrailer(); }
    if (e.key === 'ArrowLeft') lightboxMove(-1);
    if (e.key === 'ArrowRight') lightboxMove(1);
  });
});
