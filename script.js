(function(){
  const byId = (id)=>document.getElementById(id);
  const qs = (sel,el=document)=>el.querySelector(sel);
  const qsa = (sel,el=document)=>[...el.querySelectorAll(sel)];
  const { quotes, gallery } = window.APP_CONFIG || { quotes:[], gallery:[] };

  // Year
  byId('year').textContent = new Date().getFullYear();

  // Quote (no heading)
  const quoteEl = byId('randomQuote');
  if (quoteEl && quotes.length){
    const pick = quotes[Math.floor(Math.random()*quotes.length)];
    quoteEl.textContent = pick;
  }

  // Build gallery
  const grid = byId('galleryGrid');
  if (grid && gallery.length){
    gallery.forEach((item, idx)=>{
      const card = document.createElement('figure');
      card.className = 'card reveal';
      const img = document.createElement('img');
      img.src = 'assets/images/' + item.src;
      img.alt = item.caption || ('Fotoğraf ' + (idx+1));
      img.loading = 'lazy';
      card.appendChild(img);
      const cap = document.createElement('figcaption');
      cap.className = 'caption-mini';
      cap.textContent = item.caption || '';
      card.appendChild(cap);
      card.addEventListener('click', ()=> openLightbox(idx));
      grid.appendChild(card);
    });
  }

  // Reveal on scroll
  const IO = new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if (e.isIntersecting){ e.target.classList.add('visible'); IO.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  qsa('.reveal').forEach(el=>IO.observe(el));

  // Lightbox
  const lb = byId('lightbox');
  const lbImg = byId('lightboxImg');
  const lbCap = byId('lightboxCaption');
  let lbIndex = 0;
  function openLightbox(i){
    lbIndex = i;
    const item = gallery[lbIndex];
    lbImg.src = 'assets/images/' + item.src;
    lbImg.alt = item.caption || '';
    lbCap.textContent = item.caption || '';
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox(){
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  function prev(){ lbIndex = (lbIndex - 1 + gallery.length) % gallery.length; openLightbox(lbIndex); }
  function next(){ lbIndex = (lbIndex + 1) % gallery.length; openLightbox(lbIndex); }
  qs('.lightbox-close', lb)?.addEventListener('click', closeLightbox);
  qs('.lightbox-prev', lb)?.addEventListener('click', (e)=>{ e.stopPropagation(); prev(); });
  qs('.lightbox-next', lb)?.addEventListener('click', (e)=>{ e.stopPropagation(); next(); });
  lb.addEventListener('click', (e)=>{ if (e.target === lb) closeLightbox(); });
  window.addEventListener('keydown', (e)=>{
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  });

  // Surprise: confetti + swap the on-page quote without alert
  const quoteElRef = byId('randomQuote');
  byId('surpriseBtn')?.addEventListener('click', ()=>{
    launchConfetti();
    if (!quoteElRef || !quotes.length) return;
    // Pick a different quote than current if possible
    const current = quoteElRef.textContent || "";
    let next = quotes[Math.floor(Math.random()*quotes.length)];
    if (quotes.length > 1){
      let safety = 0;
      while (next === current && safety < 6){
        next = quotes[Math.floor(Math.random()*quotes.length)];
        safety++;
      }
    }
    // Apply fade-in
    quoteElRef.classList.remove('fade-in');
    void quoteElRef.offsetWidth; // reflow to restart animation
    quoteElRef.textContent = next;
    quoteElRef.classList.add('fade-in');
  });

  // Confetti
  const canvas = byId('confetti-canvas');
  const ctx = canvas.getContext('2d');
  let W, H;
  function resize(){
    W = canvas.width = window.innerWidth * devicePixelRatio;
    H = canvas.height = window.innerHeight * devicePixelRatio;
  }
  window.addEventListener('resize', resize);
  resize();

  function launchConfetti(){
    const particles = [];
    const colors = ['#ff6b6b','#ffd166','#4ecdc4','#a29bfe','#feca57','#ff9ff3'];
    const count = Math.min(220, Math.floor((window.innerWidth*window.innerHeight)/6000));
    for (let i=0;i<count;i++){
      particles.push({
        x: (Math.random()*W),
        y: -20 * devicePixelRatio,
        w: 6 * devicePixelRatio * (Math.random()*1.2+0.4),
        h: 10 * devicePixelRatio * (Math.random()*1.2+0.4),
        vx: (Math.random()-0.5)*2*devicePixelRatio,
        vy: (Math.random()*3+3)*devicePixelRatio,
        r: Math.random()*Math.PI,
        vr: (Math.random()-0.5)*0.2,
        color: colors[(Math.random()*colors.length)|0],
        life: 0
      });
    }
    const start = performance.now();
    function step(t){
      ctx.clearRect(0,0,W,H);
      particles.forEach(p=>{
        p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life += 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
        ctx.restore();
      });
      if (performance.now() - start < 3800){
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0,0,W,H);
      }
    }
    requestAnimationFrame(step);
  }
})();