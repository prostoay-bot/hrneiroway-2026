(() => {
  const menu = document.querySelector('.hg-menu-button');
  const mobileMenu = document.querySelector('.hg-mobile-menu');
  menu.addEventListener('click', () => {const open = menu.getAttribute('aria-expanded') !== 'true';menu.setAttribute('aria-expanded', String(open));mobileMenu.hidden = !open;mobileMenu.classList.toggle('is-open', open);});
  document.addEventListener('keydown', e => {if(e.key==='Escape'){menu.setAttribute('aria-expanded','false');mobileMenu.hidden=true;mobileMenu.classList.remove('is-open');}});
  const carousel = document.querySelector('.ob-carousel');
  const slides = [...carousel.querySelectorAll('.ob-slide')];
  const videos = slides.map(s => s.querySelector('video'));
  const dots = [...carousel.querySelectorAll('[data-slide]')];
  const playButton = carousel.querySelector('[data-play]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0, visible = false, userPaused = false, pending = 0;
  const current = () => videos[active];
  function load(video) {if (!video.getAttribute('src')) {video.src = video.dataset.src;video.load();}}
  function label() {const v = current();playButton.textContent = v.ended ? 'Повторить' : v.paused ? 'Воспроизвести' : 'Пауза';playButton.setAttribute('aria-label', `${playButton.textContent} карточку ${active+1}`);}
  async function play(manual = false) {
    if(!visible || document.hidden || (!manual && (userPaused || reduced.matches || current().ended))) return;
    const v = current();load(v);
    if(manual && v.ended) v.currentTime = 0;
    try {await v.play();if(v!==current() || !visible || document.hidden || userPaused) v.pause();}
    catch { /* The visible play button provides the autoplay fallback. */ }
    label();
  }
  function select(index) {
    ++pending;current().pause();active = (index+slides.length)%slides.length;
    slides.forEach((s,i) => {s.hidden = i!==active;s.classList.toggle('is-entering', i===active);});
    dots.forEach((d,i) => d.setAttribute('aria-current', String(i===active)));
    carousel.querySelector('.ob-counter').textContent = `${active+1} / ${slides.length}`;
    if(current().getAttribute('src')) current().currentTime=0;
    userPaused=false;label();play();
  }
  videos.forEach(v => ['play','pause','ended','error'].forEach(event => v.addEventListener(event,label)));
  carousel.querySelector('[data-prev]').addEventListener('click',()=>select(active-1));
  carousel.querySelector('[data-next]').addEventListener('click',()=>select(active+1));
  dots.forEach(d => d.addEventListener('click',()=>select(Number(d.dataset.slide))));
  playButton.addEventListener('click',()=> {if(current().paused || current().ended){userPaused=false;play(true);}else{userPaused=true;++pending;current().pause();}});
  carousel.addEventListener('keydown', e=> {if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(active+(e.key==='ArrowRight'?1:-1));}else if(e.code==='Space' && e.target===carousel){e.preventDefault();playButton.click();}});
  let touch=null;
  carousel.querySelector('.ob-stage').addEventListener('touchstart',e=>{touch=[e.changedTouches[0].clientX,e.changedTouches[0].clientY];},{passive:true});
  carousel.querySelector('.ob-stage').addEventListener('touchend',e=>{if(!touch)return;const dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.3)select(active+(dx<0?1:-1));touch=null;},{passive:true});
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)play();else{++pending;current().pause();}},{threshold:.2}).observe(carousel.querySelector('.ob-stage'));
  document.addEventListener('visibilitychange',()=>{if(document.hidden){++pending;current().pause();}else play();});
  reduced.addEventListener('change',()=>{if(reduced.matches){++pending;current().pause();}else play();});
  const form=document.querySelector('.ob-checklist form');
  function update(){const count=form.querySelectorAll(':checked').length;form.querySelector('output').textContent=`Отмечено ${count} из 7`;form.querySelector('progress').value=count;}
  form.addEventListener('change',update);form.addEventListener('reset',()=>setTimeout(update,0));label();
})();
