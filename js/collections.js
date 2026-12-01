/* ══ Collection detail page — renders from SVARCI_CATALOG ══ */
(function(){
  const root=document.getElementById('collectionRoot');
  if(!root||typeof SVARCI_CATALOG==='undefined') return;
  const live=SVARCI_CATALOG.filter(c=>svarciIsLive(c.slug));
  const slug=new URLSearchParams(location.search).get('cat')||(live[0]||SVARCI_CATALOG[0]).slug;
  const c=SVARCI_CATALOG.find(x=>x.slug===slug)||live[0]||SVARCI_CATALOG[0];
  document.title=c.name+' — Svarci Handicrafts';

  /* closed collection: show a coming-soon page instead of the pieces */
  if(!svarciIsLive(c.slug)){
    const open=live[0];
    root.innerHTML=`
<div class="page-hero coll-hero" style="background-color:#FBF9F6">
<a href="gallery.html" class="text-overline coll-back">← All collections</a>
<h1 class="display-lg">${c.name}</h1>
<p>${c.blurb}</p>
</div>
<section class="section-sm coll-body"><div class="container">
<div class="coll-soon">
<div class="coll-soon-frame is-soon"><div class="frame"><img class="fill-img" src="${svarciCover(c)}" alt="" onerror="svarciFallback(this)"/>${typeof svarciSoonVeil!=='undefined'?svarciSoonVeil:''}</div></div>
<div class="coll-soon-text">
<p class="text-overline">Coming soon</p>
<h2 class="display-md">This collection is being handmade</h2>
<p class="text-body">I'm still crafting and photographing the ${c.name.toLowerCase()} pieces. They'll be here soon — in the meantime, ask me about a piece made just for you.</p>
<div class="coll-soon-actions">${open?`<a href="collection.html?cat=${open.slug}" class="btn btn-primary">See the ${open.name}</a>`:''}<a href="contact.html" class="btn btn-outline">Get in Touch</a></div>
</div></div></div></section>`;
    return;
  }

  /* Previous / Next cycle through open collections only */
  const ci=live.indexOf(c);
  const prev=live[(ci-1+live.length)%live.length], next=live[(ci+1)%live.length];

  const fig=(i,tag)=>{const label=svarciItemName(c.items[i]),src=svarciItemImg(c,i),thumb=svarciItemThumb(c,i);
    return `<figure class="coll-figure" data-label="${label}" data-src="${src}"><button class="coll-open" aria-label="Enlarge ${label}"><div class="frame" style="aspect-ratio:1/1"><img class="fill-img" src="${thumb}" data-full="${src}" alt="${label}" loading="lazy" decoding="async" onerror="svarciFallback(this)"/></div></button><figcaption>${label}<span>${tag}</span></figcaption></figure>`;};

  let rows;
  if(c.sets){
    let n=0;
    rows=c.sets.map(s=>{const start=n;n+=s.items.length;
      return `<section class="coll-set"><div class="coll-set-head fade-up"><h2 class="coll-set-title">${s.title}</h2><span class="text-overline">${s.items.length} pieces</span></div><div class="coll-grid fade-up">${s.items.map((_,k)=>fig(start+k,s.title)).join('')}</div></section>`;}).join('');
  } else {
    rows=`<div class="coll-grid fade-up">${c.items.map((_,i)=>fig(i,c.name)).join('')}</div>`;
  }

  root.innerHTML=`
<div class="page-hero coll-hero" style="background-color:#FBF9F6">
<a href="gallery.html" class="text-overline coll-back">← All collections</a>
<h1 class="display-lg">${c.name}</h1>
<p>${c.blurb}</p>
<p class="text-overline coll-count">${c.items.length} pieces</p>
</div>
<section class="section-sm coll-body"><div class="container"><div class="coll-stack">${rows}</div>
<div class="coll-cta fade-up">
<h2 class="display-md">Something like this, made for you</h2>
<p class="text-body">Every piece in this collection can be adapted — colours, size, names and dates. Tell me what the occasion is.</p>
<a href="contact.html" class="btn btn-primary">Get in Touch</a>
</div></div></section>
${live.length>1?`<nav class="coll-pager">
<a href="collection.html?cat=${prev.slug}"><span class="text-overline">Previous</span><span class="coll-pager-name">${prev.name}</span></a>
<a href="collection.html?cat=${next.slug}" class="next"><span class="text-overline">Next</span><span class="coll-pager-name">${next.name}</span></a>
</nav>`:''}`;

  /* lightbox */
  const box=document.createElement('div');
  box.className='lightbox';
  box.innerHTML='<button class="lb-close" aria-label="Close">✕</button><button class="lb-nav prev" aria-label="Previous">‹</button><figure class="lb-figure"><img class="fill-img" alt="" onerror="svarciFallback(this)"/><figcaption></figcaption></figure><button class="lb-nav next" aria-label="Next">›</button>';
  document.body.appendChild(box);
  const shots=[...root.querySelectorAll('.coll-figure')].map(f=>({label:f.dataset.label,src:f.dataset.src}));
  let li=0;
  const img=box.querySelector('.fill-img');
  const paint=()=>{img.classList.remove('is-placeholder');delete img.dataset.fallback;img.src=shots[li].src;img.alt=shots[li].label;box.querySelector('figcaption').textContent=shots[li].label+' · '+c.name;};
  const open=n=>{li=(n+shots.length)%shots.length;paint();box.classList.add('open');document.body.style.overflow='hidden';};
  const close=()=>{box.classList.remove('open');document.body.style.overflow='';};
  root.querySelectorAll('.coll-open').forEach((b,n)=>b.addEventListener('click',()=>open(n)));
  box.querySelector('.lb-close').addEventListener('click',close);
  box.querySelector('.lb-nav.next').addEventListener('click',()=>open(li+1));
  box.querySelector('.lb-nav.prev').addEventListener('click',()=>open(li-1));
  box.addEventListener('click',e=>{if(e.target===box) close();});
  addEventListener('keydown',e=>{
    if(!box.classList.contains('open')) return;
    if(e.key==='Escape') close();
    if(e.key==='ArrowRight') open(li+1);
    if(e.key==='ArrowLeft') open(li-1);
  });

  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}}),{threshold:.06});
  root.querySelectorAll('.fade-up').forEach(el=>io.observe(el));
})();
