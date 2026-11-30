(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  if (document.body.classList.contains('case-page')) {
    document.querySelectorAll('.case-image img, .case-body > .archive-shot img').forEach(img => {
      if (img.closest('a,button')) return;
      const link = document.createElement('a'); link.href = img.getAttribute('src'); link.className = 'image-open'; link.setAttribute('aria-label', `Enlarge ${img.alt}`); img.replaceWith(link); link.append(img);
    });
    document.querySelectorAll('.case-body a:has(img)').forEach(link => {
      link.dataset.image = link.querySelector('img').getAttribute('src');
      link.dataset.caption = link.closest('figure')?.querySelector('figcaption')?.textContent || link.querySelector('img').alt;
    });
    const caseBody = document.querySelector('.case-body'); if(caseBody)caseBody.dataset.gallery = 'case';
    const chapters = [...document.querySelectorAll('.chapter')];
    if(chapters.length){
      const toc = document.createElement('nav'); toc.className = 'case-toc'; toc.setAttribute('aria-label','On this page');
      chapters.forEach((chapter,i) => { chapter.id = `section-${i+1}`; const link = document.createElement('a'); link.href = `#${chapter.id}`; link.textContent = chapter.querySelector('h2').textContent.replace(/^\d+\s*\/\s*/,''); toc.append(link); });
      document.querySelector('.meta').after(toc);
      const observer = new IntersectionObserver(entries => entries.forEach(entry => { if(!entry.isIntersecting)return; toc.querySelectorAll('a').forEach(a => { if(a.hash === `#${entry.target.id}`)a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current'); }); }), {rootMargin:'-15% 0px -60% 0px'});
      chapters.forEach(chapter => observer.observe(chapter));
    }
    const progress = document.createElement('div'); progress.className = 'reading-progress'; progress.setAttribute('aria-hidden','true'); document.body.append(progress);
    let pending = false;
    const update = () => { const travel = document.documentElement.scrollHeight-innerHeight; progress.style.transform = `scaleX(${travel>0?scrollY/travel:0})`; pending=false; };
    addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update);}},{passive:true}); update();
  }
  const galleries = {
    kt:[['kt-map.webp','KT PLIP — map and filter interface'],['kt-overview.webp','KT PLIP — analysis overview'],['kt-charts.webp','KT PLIP — chart results'],['kt-table.webp','KT PLIP — filtered data table']],
    bridge:[['bridge-record.webp','Bridge Note — recording'],['bridge-transcript.webp','Bridge Note — transcript'],['bridge-summary.webp','Bridge Note — summary'],['bridge-edit.webp','Bridge Note — editing notes']],
    public:[['gokseong-overview.webp','Gokseong smart dashboard'],['donghae.png','Donghae public data dashboard'],['gangwon.png','Gangwon public data dashboard']],
    commerce:[['commerce-products.webp','E-commerce — product administration'],['commerce-order.webp','E-commerce — manual order creation'],['commerce-sales.webp','E-commerce — sales reporting']]
  };
  const dialog = document.createElement('dialog'); dialog.className = 'image-viewer'; dialog.setAttribute('aria-labelledby','viewer-title');
  dialog.innerHTML = '<div class="viewer-toolbar"><div><h2 id="viewer-title">Project screen</h2><span class="viewer-count" aria-live="polite"></span></div><button class="viewer-close" aria-label="Close image viewer">Close ×</button></div><div class="viewer-viewport"><img alt=""></div><div class="viewer-bottom"><div class="viewer-nav"><button class="viewer-prev" aria-label="Previous screenshot">← Previous</button><button class="viewer-next" aria-label="Next screenshot">Next →</button></div><span>Arrow keys to browse · Esc to close</span><button class="viewer-zoom" aria-pressed="false">Zoom in +</button></div>';
  document.body.append(dialog);
  const viewport=dialog.querySelector('.viewer-viewport'), image=viewport.querySelector('img'), title=dialog.querySelector('h2'), counter=dialog.querySelector('.viewer-count'), zoom=dialog.querySelector('.viewer-zoom'), prev=dialog.querySelector('.viewer-prev'), next=dialog.querySelector('.viewer-next');
  let slides=[],index=0,opener=null,zoomed=false;
  const resetZoom = ()=>{zoomed=false;viewport.classList.remove('zoomed');zoom.textContent='Zoom in +';zoom.setAttribute('aria-pressed','false');viewport.scrollTo(0,0);};
  const render = ()=>{resetZoom();image.src=slides[index].src;image.alt=slides[index].caption;title.textContent=slides[index].caption;counter.textContent=`${index+1} / ${slides.length}`;prev.disabled=next.disabled=slides.length<2;};
  const step = amount=>{index=(index+amount+slides.length)%slides.length;render();};
  const toggleZoom = ()=>{if(zoomed){resetZoom();return;}const width=image.getBoundingClientRect().width;viewport.style.setProperty('--zoom-width',`${Math.max(width*2,image.naturalWidth)}px`);zoomed=true;viewport.classList.add('zoomed');zoom.textContent='Fit to screen −';zoom.setAttribute('aria-pressed','true');};
  document.querySelectorAll('[data-image]').forEach(trigger=>trigger.addEventListener('click',event=>{
    event.preventDefault();const group=trigger.closest('[data-gallery]');
    slides=galleries[group?.dataset.gallery]?.map(([src,caption])=>({src:`assets/${src}`,caption}))||[...(group?group.querySelectorAll('[data-image]'):[trigger])].map(el=>({src:el.dataset.image,caption:el.dataset.caption||el.querySelector('img').alt}));
    slides=slides.filter((x,i,a)=>a.findIndex(y=>y.src===x.src)===i);index=Math.max(0,slides.findIndex(x=>x.src===trigger.dataset.image));opener=trigger;render();dialog.showModal();document.body.classList.add('modal-open');dialog.querySelector('.viewer-close').focus();
  }));
  dialog.querySelector('.viewer-close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');resetZoom();opener?.focus({preventScroll:true});});
  dialog.addEventListener('keydown',e=>{if(zoomed)return;if(e.key==='ArrowRight'){e.preventDefault();step(1);}if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}});
  prev.onclick=()=>step(-1);next.onclick=()=>step(1);zoom.onclick=toggleZoom;image.onclick=toggleZoom;
  let start=null;
  viewport.addEventListener('touchstart',e=>{if(!zoomed&&e.touches.length===1)start={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
  viewport.addEventListener('touchend',e=>{if(!start||zoomed)return;const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1);start=null;},{passive:true});
  document.querySelectorAll('[data-screenshot]').forEach(button=>button.addEventListener('click',()=>{
    const panel=button.closest('[data-gallery]'),main=panel.querySelector('.main-shot'),img=main.querySelector('img');img.src=button.dataset.screenshot;img.alt=button.dataset.caption;main.dataset.image=button.dataset.screenshot;main.dataset.caption=button.dataset.caption;main.setAttribute('aria-label',`Enlarge ${button.dataset.caption}`);panel.querySelectorAll('[data-screenshot]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
  }));
  document.querySelectorAll('[data-tilt]').forEach(panel=>{
    panel.addEventListener('pointermove',event=>{if(reduced.matches||!finePointer.matches)return;const r=panel.getBoundingClientRect(),x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5;panel.style.transform=`perspective(1400px) rotateX(${-y*3}deg) rotateY(${x*4}deg)`;});
    panel.addEventListener('pointerleave',()=>panel.style.transform='');panel.addEventListener('focusin',()=>panel.style.transform='');
  });
  if(!reduced.matches&&'IntersectionObserver' in window){const blocks=[...document.querySelectorAll('.project-feature,.archive-project,.about-section')];const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.remove('waiting');observer.unobserve(entry.target);}}),{threshold:.06,rootMargin:'0px 0px 30px 0px'});blocks.forEach(el=>{el.classList.add('reveal');if(el.getBoundingClientRect().top>innerHeight)el.classList.add('waiting');observer.observe(el);});reduced.addEventListener('change',()=>{if(reduced.matches)blocks.forEach(el=>el.classList.remove('waiting'));});}
})();
