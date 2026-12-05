(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Toast ---------- */
let tt;
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('on'); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove('on'),2800); }

/* ---------- Audio (cuivre synthétique) ---------- */
let ac;
function ctx(){ if(!ac) ac = new (window.AudioContext||window.webkitAudioContext)(); if(ac.state==='suspended') ac.resume(); return ac; }
function brass(freq, dur=.45, vol=.25){
  const a=ctx(), t=a.currentTime;
  const g=a.createGain(), f=a.createBiquadFilter();
  f.type='lowpass'; f.Q.value=4;
  f.frequency.setValueAtTime(freq*1.5,t); f.frequency.exponentialRampToValueAtTime(freq*6,t+.08); f.frequency.exponentialRampToValueAtTime(freq*2.5,t+dur);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.05); g.gain.exponentialRampToValueAtTime(.001,t+dur);
  [0,4].forEach(d=>{ const o=a.createOscillator(); o.type='sawtooth'; o.frequency.value=freq; o.detune.value=d; o.connect(f); o.start(t); o.stop(t+dur+.05); });
  f.connect(g).connect(a.destination);
}
function drum(){
  const a=ctx(), t=a.currentTime, o=a.createOscillator(), g=a.createGain();
  o.frequency.setValueAtTime(160,t); o.frequency.exponentialRampToValueAtTime(45,t+.15);
  g.gain.setValueAtTime(.6,t); g.gain.exponentialRampToValueAtTime(.001,t+.2);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t+.25);
}
function jingle(){ // petit air de fanfare
  [[196,0],[262,.18],[330,.36],[392,.54],[330,.8],[392,1.0,.7]].forEach(([f,d,l])=>setTimeout(()=>brass(f,l||.3,.22),d*1000));
  [0,.4,.8,1.2].forEach(d=>setTimeout(drum,d*1000));
}

/* ---------- Particules d'emojis ---------- */
function burst(x,y,list=['🎵','🎶','🎺','✨','🦣'],n=12){
  if(reduce) return;
  for(let i=0;i<n;i++){
    const e=document.createElement('span'); e.className='fly'; e.textContent=list[Math.random()*list.length|0];
    e.style.left=x+'px'; e.style.top=y+'px'; document.body.appendChild(e);
    const ang=Math.random()*Math.PI*2, d=60+Math.random()*140;
    e.animate([{transform:'translate(0,0) scale(.4)',opacity:1},{transform:`translate(${Math.cos(ang)*d}px,${Math.sin(ang)*d-80}px) scale(${.8+Math.random()}) rotate(${Math.random()*360}deg)`,opacity:0}],{duration:900+Math.random()*600,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>e.remove();
  }
}
document.addEventListener('pointerdown',e=>{
  if(e.target.closest('button,a,input,textarea,.pad,.lightbox')) return;
  burst(e.clientX,e.clientY,['🎵','🎶'],5);
});

/* ---------- Stampede de mammouths ---------- */
function stampede(){
  toast('🦣 STAMPEDE ! Attention aux défenses !');
  for(let i=0;i<14;i++){
    const e=document.createElement('span'); e.className='fly'; e.textContent='🦣';
    e.style.fontSize=(2+Math.random()*4)+'rem'; e.style.top=(10+Math.random()*80)+'vh'; e.style.left='0'; document.body.appendChild(e);
    e.animate([{transform:'translateX(-20vw)'},{transform:'translateX(120vw)'}],{duration:2200+Math.random()*1800,delay:i*180,easing:'linear',fill:'backwards'}).onfinish=()=>e.remove();
  }
  jingle();
}

/* ---------- Konami + clic logo + mot « mammouth » ---------- */
const konami=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
let kpos=0, typed='';
document.addEventListener('keydown',e=>{
  kpos = (e.key===konami[kpos]) ? kpos+1 : (e.key===konami[0]?1:0);
  if(kpos===konami.length){ kpos=0; stampede(); }
  if(e.key.length===1){ typed=(typed+e.key.toLowerCase()).slice(-8); if(typed.endsWith('mamouth')){ typed=''; stampede(); } }
});
let eggs=0;
$('#logoEgg').addEventListener('click',e=>{
  e.preventDefault(); eggs++; const r=e.target.getBoundingClientRect();
  burst(r.left+20,r.top+20,['🦣','🎺'],8); brass(110+eggs*30,.3);
  if(eggs>=5){ eggs=0; toast('🥳 Tu as trouvé le secret du mammouth !'); jingle(); for(let i=0;i<6;i++) setTimeout(()=>burst(Math.random()*innerWidth,Math.random()*innerHeight*.7,['🎉','🎊','🎺','🦣'],14),i*200); }
});
$('#tuba').addEventListener('click',e=>{
  const r=e.currentTarget.getBoundingClientRect(); brass(82.4,.7,.35); setTimeout(()=>drum(),250);
  const msgs=['POUET ! 🎺','Plus fort !','Le voisin va appeler…','Tuba power !','Ça, c\'est du cuivre !'];
  toast(msgs[Math.random()*msgs.length|0]); jiggle(); burst(r.left+r.width/2,r.top,['🎵','🎶','🎺'],14);
});

/* ---------- Nav ---------- */
const nav=$('#nav'), burger=$('#burger'), menu=$('#menu');
function setMenu(open){ menu.classList.toggle('open',open); burger.setAttribute('aria-expanded',open); menu.setAttribute('aria-hidden',!open); document.body.style.overflow=open?'hidden':''; }
burger.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
$$('a',menu).forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ setMenu(false); closeLb(); } });
addEventListener('scroll',()=>{
  nav.classList.toggle('solid',scrollY>40);
  const h=document.documentElement; $('#progress').style.width=(scrollY/(h.scrollHeight-h.clientHeight)*100)+'%';
},{passive:true});
const secs=$$('main section[id]');
secs.forEach(s=>{
  new IntersectionObserver(es=>es.forEach(en=>{ if(en.isIntersecting) $$('a',menu).forEach(a=>a.classList.toggle('cur',a.getAttribute('href')==='#'+s.id)); }),{rootMargin:'-45% 0px -50% 0px'}).observe(s);
});

/* ---------- Reveal + compteurs ---------- */
const io=new IntersectionObserver(es=>es.forEach(en=>{
  if(!en.isIntersecting) return; en.target.classList.add('in'); io.unobserve(en.target);
  $$('[data-count]',en.target).forEach(c=>{
    const to=+c.dataset.count, t0=performance.now();
    (function step(t){ const p=Math.min((t-t0)/1500,1); c.textContent=Math.round(to*(1-Math.pow(1-p,3))); if(p<1) requestAnimationFrame(step); })(t0);
  });
}),{threshold:.15});
const observeReveal=()=>$$('.reveal:not(.in)').forEach(el=>io.observe(el));

/* ---------- Scène d'accueil : logo dessiné, musiciens, parallaxe ---------- */
const NS='http://www.w3.org/2000/svg';
const el=(tag,attrs={},parent)=>{ const n=document.createElementNS(NS,tag); for(const k in attrs) n.setAttribute(k,attrs[k]); if(parent) parent.appendChild(n); return n; };
const addShapes=(shapes,parent,cls)=>shapes.forEach(sh=>{
  const p=el('path',{d:sh.d},parent);
  if(sh.fill) p.setAttribute('fill',sh.fill);
  if(sh.eo) p.setAttribute('fill-rule','evenodd');
  if(sh.stroke){ p.setAttribute('stroke',sh.stroke); p.setAttribute('stroke-width',sh.sw); }
  if(cls) p.setAttribute('class',cls);
  return p;
});

/* Petit éléphant dans la barre de navigation */
(function(){
  const e=LOGO.elephant, svg=$('#navLogo');
  svg.setAttribute('viewBox',`${e.x} ${e.y} ${e.w} ${e.h}`);
  e.shapes.forEach(s=>el('path',{d:s.d,'fill-rule':s.eo?'evenodd':'nonzero'},svg));
})();

const stage=$('#stage');
const ST=LOGO.stage, SC=ST.S;                   // échelle des musiciens
const RHYTHM=[ // un tempo propre à chaque musicien : départ, durée, style de mouvement
  {delay:.04,dur:.85,ease:'out'},  {delay:.16,dur:.60,ease:'back'}, {delay:.00,dur:.90,ease:'inout'},
  {delay:.20,dur:.55,ease:'expo'}, {delay:.08,dur:.75,ease:'out'},  {delay:.24,dur:.60,ease:'back'},
  {delay:.02,dur:.80,ease:'inout'},{delay:.18,dur:.65,ease:'expo'}, {delay:.10,dur:.60,ease:'back'},
  {delay:.22,dur:.55,ease:'out'},  {delay:.06,dur:.80,ease:'inout'}
];
const EASE={
  out:t=>1-Math.pow(1-t,3),
  inout:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,
  expo:t=>t>=1?1:1-Math.pow(2,-10*t),
  back:t=>{const c=1.4;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);}
};
const crew=[];
/* Mise en page maquette Figma : les musiciens forment un cercle autour de l'éléphant.
   Coordonnées dans un cadre de 350×355 (centre, taille du dessin non pivoté, rotation en °),
   dans l'ordre d'empilement du fond vers l'avant. */
const RING={
  'tuba':[191.3,72.9,72.2,-8.09],       'saxhorn':[103.9,78,91.5,12.07],     'trompette-3':[262.9,79.9,105.4,-18.54],
  'saxo-alto':[59.4,131.4,80.6,0],      'flute-2':[141.7,149.8,90.9,-17.52], 'trompette-2':[253.4,143.2,160.4,-16.72],
  'batterie':[196.8,255.7,103.7,9.26],  'trompette-1':[70.4,216.1,105.4,-21.81], 'saxo-bari':[93.8,276,87.9,-18.14],
  'flute-1':[293.5,188.1,81.4,17.63],   'clairon':[266.4,260.2,78.8,27.83]
};
/* Même composition centrée sur mobile et ordinateur : cercle, puis signature dessous (la taille est gérée en CSS). */
const portraitMQ=matchMedia('(max-width:700px) and (orientation:portrait)');
const MOBILE=portraitMQ.matches;
portraitMQ.addEventListener('change',e=>{ if(e.matches!==MOBILE) location.reload(); });
const R=1;
const W=LOGO.word, T=LOGO.tag, K=330/W.w;
const WY=352;                                   // logo au niveau du bas du batteur (fin du mouvement)
stage.setAttribute('viewBox',`0 0 350 ${WY+65}`);
(function buildStage(){
  const root=el('g',{},stage);
  const ids=Object.keys(RING);
  ids.forEach((id,n)=>{
    const i=LOGO.persos.findIndex(p=>p.id===id); if(i<0) return;
    const P=LOGO.persos[i], z=P.z, r=RHYTHM[i%RHYTHM.length];
    const [rx,ry,gw,rot]=RING[id], k=gw/P.w;
    const cx=rx*R, cy=ry*R, sc=k*R;
    const mvo=el('g',{transform:`translate(${cx.toFixed(1)} ${cy.toFixed(1)})`},root);
    const mv=el('g',{},mvo);
    const rg=el('g',{transform:`rotate(${rot}) translate(${(-P.w*sc/2).toFixed(1)} ${(-P.h*sc/2).toFixed(1)})`},mv);
    const pop=el('g',{class:'pop'},rg); pop.style.setProperty('--pd',(.2+n*.08).toFixed(2)+'s');
    const body=el('g',{class:'body pg',tabindex:0,role:'button','aria-label':'Faire sonner : '+P.id,'data-id':P.id},pop);
    const inner=el('g',{transform:`scale(${sc.toFixed(4)})`},body);
    addShapes(P.shapes,inner);
    // profondeur : devant = part plus bas et remonte plus vite ; fond = part plus haut, bouge peu
    const cfg={...r, dy:(z-.35)*50, rot:(z-.5)*12*(i%2?1:-1)};
    crew.push({i,id:P.id,mv,body,cfg,dx:(cx-175)*(.05+.10*z),w:P.w*sc,h:P.h*sc});
  });
  crew.sort((a,b)=>a.i-b.i);
  // MAMOUTH : lettres tracées une à une
  const ox=(350-W.w*K)/2;
  const wg=el('g',{transform:`translate(${ox.toFixed(1)} ${WY.toFixed(1)}) scale(${K.toFixed(4)}) translate(${-W.x} ${-W.y})`},root);
  W.letters.forEach((sh,i)=>{
    const p=el('path',{d:sh.d,class:'lt',pathLength:1},wg);
    p.style.setProperty('--d',(1.15+i*.2).toFixed(2)+'s');
  });
  const tg=el('g',{transform:`translate(${ox.toFixed(1)} ${(WY+W.h*K*1.17).toFixed(1)}) scale(${K.toFixed(4)}) translate(${-W.x} ${-T.y})`,class:'tg'},root);
  addShapes(T.shapes,tg);
})();

/* Parallaxe : les musiciens se resserrent au scroll, chacun à son rythme */
const calmMotion=matchMedia('(prefers-reduced-motion: reduce)');
let ticking=false;
function updateCrew(){
  ticking=false;
  const hero=$('#accueil'), vh=innerHeight;
  const p=calmMotion.matches?1:Math.max(0,Math.min(1.2,-hero.getBoundingClientRect().top/(vh*.35)));
  for(const c of crew){
    const t=Math.max(0,Math.min(1,(p-c.cfg.delay)/c.cfg.dur));
    const e=1-EASE[c.cfg.ease](t);                 // 1 = écarté (haut de page), 0 = maquette (en défilant)
    c.mv.style.transform=`translate(${(c.dx*e).toFixed(1)}px,${(c.cfg.dy*e).toFixed(1)}px) rotate(${(c.cfg.rot*e).toFixed(1)}deg) scale(${(1-.16*e).toFixed(3)})`;
  }
}
const requestUpdate=()=>{ if(!ticking){ ticking=true; requestAnimationFrame(updateCrew); } };
addEventListener('scroll',requestUpdate,{passive:true});
addEventListener('resize',requestUpdate);
updateCrew();

/* Pouet ! chaque musicien joue son instrument (fichier fourni, sinon son synthétique) */
const SYNTH={ // fréquence, durée, timbre
  'tuba':[73.4,.8,'brass'],'trompette-1':[466,.45,'brass'],'trompette-2':[392,.5,'brass'],'trompette-3':[523,.4,'brass'],
  'flute-1':[880,.55,'flute'],'flute-2':[1046,.5,'flute'],'saxo-bari':[130.8,.65,'brass'],'saxo-alto':[294,.55,'brass'],
  'clairon':[349,.5,'brass'],'saxhorn':[196,.6,'brass'],'trombone':[110,.7,'brass'],'batterie':[0,0,'drum']
};
const samples={};
function loadSample(id){
  const url=(SITE.sons||{})[id]; if(!url||id in samples) return;
  samples[id]=null;
  fetch(url).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>ctx().decodeAudioData(b)).then(buf=>{samples[id]=buf;}).catch(()=>{});
}
Object.keys(SITE.sons||{}).forEach(loadSample);
function flute(f,d){
  const a=ctx(),t=a.currentTime,o=a.createOscillator(),v=a.createOscillator(),vg=a.createGain(),g=a.createGain();
  o.type='sine'; o.frequency.value=f; v.frequency.value=5.5; vg.gain.value=f*.012; v.connect(vg).connect(o.frequency);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.22,t+.06); g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(a.destination); o.start(t); v.start(t); o.stop(t+d+.05); v.stop(t+d+.05);
}
function soundOf(id){
  const buf=samples[id];
  if(buf){ const a=ctx(),s=a.createBufferSource(); s.buffer=buf; s.connect(a.destination); s.start(); return; }
  const [f,d,kind]=SYNTH[id]||[330,.5,'brass'];
  if(kind==='drum') { drum(); setTimeout(drum,160); }
  else if(kind==='flute') flute(f,d);
  else brass(f,d,.3);
}
const HONKS=['POUET !','TUUUT !','PRRROUT !','TUTUUUT !','BRAAAP !','POUÈÈÈT !'];
function honk(c,x,y){
  soundOf(c.id);
  if(!reduce) c.body.animate([
    {transform:'scale(1,1) rotate(0)'},
    {transform:'scale(1.16,.84) rotate(-3deg)',offset:.22},
    {transform:'scale(.92,1.12) rotate(2.5deg)',offset:.5},
    {transform:'scale(1.04,.97) rotate(-1deg)',offset:.75},
    {transform:'scale(1,1) rotate(0)'}],{duration:480,easing:'ease-out'});
  const b=document.createElement('span'); b.className='bubble'; b.textContent=HONKS[Math.random()*HONKS.length|0];
  b.style.left=(x-40)+'px'; b.style.top=(y-50)+'px'; document.body.appendChild(b);
  b.animate([{transform:'translateY(0) scale(.5) rotate(-6deg)',opacity:0},{transform:'translateY(-18px) scale(1.1) rotate(3deg)',opacity:1,offset:.25},{transform:'translateY(-60px) scale(1)',opacity:0}],{duration:1100,easing:'ease-out'}).onfinish=()=>b.remove();
  burst(x,y,['🎵','🎶','✨'],7);
}
crew.forEach(c=>{
  c.body.addEventListener('pointerdown',e=>{ e.stopPropagation(); honk(c,e.clientX,e.clientY); });
  c.body.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); const r=c.body.getBoundingClientRect(); honk(c,r.left+r.width/2,r.top); } });
});
/* « Fais du bruit ! » : tous les musiciens sautillent, l'un après l'autre */
function jiggle(){
  if(reduce) return;
  crew.forEach((c,k)=>setTimeout(()=>c.body.animate([
    {transform:'translateY(0) rotate(0)'},
    {transform:`translateY(-16px) rotate(${k%2?5:-5}deg)`,offset:.35},
    {transform:`translateY(0) rotate(${k%2?-3:3}deg)`,offset:.7},
    {transform:'translateY(0) rotate(0)'}],{duration:420,easing:'ease-out'}),k*55));
}

/* ---------- Hero : notes flottantes ---------- */
(function(){
  const cv=$('#notes'), c=cv.getContext('2d'); let W,H,ps=[],mx=-999,my=-999;
  const sym=['♪','♫','♩','♬'];
  function size(){ W=cv.width=cv.offsetWidth; H=cv.height=cv.offsetHeight; }
  addEventListener('resize',size); size();
  for(let i=0;i<40;i++) ps.push({x:Math.random()*W,y:Math.random()*H,s:14+Math.random()*34,v:.3+Math.random()*.8,r:Math.random()*6,t:sym[i%4],a:.1+Math.random()*.25});
  cv.parentElement.addEventListener('pointermove',e=>{ const b=cv.getBoundingClientRect(); mx=e.clientX-b.left; my=e.clientY-b.top; });
  if(reduce) return;
  (function loop(){
    c.clearRect(0,0,W,H);
    for(const p of ps){
      p.y-=p.v; p.r+=.01; if(p.y<-40){ p.y=H+40; p.x=Math.random()*W; }
      const dx=p.x-mx, dy=p.y-my, d=Math.hypot(dx,dy);
      if(d<120){ p.x+=dx/d*3; p.y+=dy/d*3; }
      c.save(); c.translate(p.x+Math.sin(p.r)*20,p.y); c.globalAlpha=d<120?.7:p.a; c.fillStyle='#fff038'; c.font=p.s+'px serif'; c.fillText(p.t,0,0); c.restore();
    }
    requestAnimationFrame(loop);
  })();
})();

/* ---------- Événements ---------- */
const MOIS=['JAN','FÉV','MAR','AVR','MAI','JUN','JUL','AOÛ','SEP','OCT','NOV','DÉC'];
let evMode='future';
function renderEvents(){
  const now=Date.now();
  const all=SITE.evenements.map(e=>({...e,d:new Date(e.date)})).sort((a,b)=>a.d-b.d);
  const future=all.filter(e=>e.d>=now), past=all.filter(e=>e.d<now).reverse();
  const list=evMode==='future'?future:past;
  const hh=e=>e.sansHeure?'':String(e.d.getHours()).padStart(2,'0')+'h'+String(e.d.getMinutes()).padStart(2,'0');
  const where=e=>[e.lieu,hh(e)].filter(Boolean).join(' · ')||'Détails bientôt';
  $('#eventList').innerHTML=list.length?list.map(e=>`<li class="reveal in"><div class="date"><b>${e.d.getDate()}</b><span>${MOIS[e.d.getMonth()]} ${e.d.getFullYear()}</span></div><div class="info"><h4>${esc(e.titre)}${e.aConfirmer?' <em class="tbc">à confirmer</em>':''}</h4><p class="where">📍 ${esc(where(e))}</p><p>${esc(e.desc||'')}</p></div></li>`).join(''):'<li class="empty">Rien pour le moment… mais on répète !</li>';
  const n=future[0], box=$('#next');
  if(!n){ box.innerHTML='<h3>🦣 On prépare la suite…</h3><p>Suivez-nous sur les réseaux !</p>'; return; }
  box.innerHTML=`<p>Prochain concert</p><h3>${esc(n.titre)}${n.lieu?' — '+esc(n.lieu):''}</h3><div class="cd"><div><b id="cdD">0</b><span>JOURS</span></div><div><b id="cdH">0</b><span>HEURES</span></div><div><b id="cdM">0</b><span>MIN</span></div><div><b id="cdS">0</b><span>SEC</span></div></div>`;
  clearInterval(renderEvents.t);
  const tick=()=>{ let s=Math.max(0,(n.d-Date.now())/1000|0); const set=(i,v)=>{const el=$('#'+i); if(el) el.textContent=v;};
    set('cdD',s/86400|0); set('cdH',s%86400/3600|0); set('cdM',s%3600/60|0); set('cdS',s%60); };
  tick(); renderEvents.t=setInterval(tick,1000);
}
$$('[data-ev]').forEach(b=>b.addEventListener('click',()=>{ $$('[data-ev]').forEach(x=>x.classList.toggle('on',x===b)); evMode=b.dataset.ev; renderEvents(); }));

/* ---------- Photos ---------- */
const COLORS=['#0028f8','#0a1fc0','#2f4bff','#000e94','#1a35e0','#0020c8'];
const RATIOS=['169/170','169/220','169/190'];
let cur=0, shown=[], PHOTOS=SITE.photos;
function fake(p,i){ return `<div class="fake" style="background:${COLORS[i%6]};--ar:${RATIOS[i%3]}"><div>📷<small>${esc(p.titre)}</small></div></div>`; }
function imgHtml(p,i){ return `<img src="${esc(p.src)}" alt="${esc(p.titre)}" loading="lazy" onerror="this.outerHTML=window.__fake(${i})">`; }
window.__fake=i=>fake(PHOTOS[i],i);
const galleryMQ=matchMedia('(min-width:701px)');   // 3 colonnes sur ordinateur, 2 sur mobile
let photoFilter='tout';
function renderPhotos(filter=photoFilter){
  photoFilter=filter;
  const cats=['tout',...new Set(PHOTOS.map(p=>p.cat))];
  $('#photoFilters').innerHTML=cats.length<=2?'':cats.map(c=>`<button class="${c===filter?'on':''}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
  $$('#photoFilters button').forEach(b=>b.addEventListener('click',()=>renderPhotos(b.dataset.c)));
  shown=PHOTOS.map((p,i)=>({...p,i})).filter(p=>filter==='tout'||p.cat===filter);
  // on n'affiche que des rangées complètes : le rectangle reste régulier, le reste s'ouvre dans la visionneuse
  const cols=galleryMQ.matches?3:2;
  const nVis=shown.length>=cols?Math.floor(shown.length/cols)*cols:shown.length;
  const hidden=shown.length-nVis;
  $('#gallery').innerHTML=shown.slice(0,nVis).map((p,k)=>`<div class="ph" data-k="${k}">${imgHtml(p,p.i)}<div class="cap">${esc(p.titre)}</div>${hidden&&k===nVis-1?`<span class="more-ov">+${hidden}</span>`:''}</div>`).join('');
  $$('.ph').forEach(el=>el.addEventListener('click',()=>openLb(+el.dataset.k)));
}
galleryMQ.addEventListener('change',()=>renderPhotos());
function showLb(){ const p=shown[cur]; $('#lbImg').innerHTML=imgHtml(p,p.i); $('#lbCap').innerHTML=esc(p.titre)+'  ('+(cur+1)+'/'+shown.length+')'+(p.credit?` · Photo : ${esc(p.credit)}`:'')+(p.lien?` · <a href="${esc(p.lien)}" target="_blank" rel="noopener" style="color:#fff038">Voir sur Instagram</a>`:''); }
function openLb(k){ cur=k; $('#lightbox').hidden=false; showLb(); }
function closeLb(){ $('#lightbox').hidden=true; }
const step=d=>{ cur=(cur+d+shown.length)%shown.length; showLb(); };
$('.lb-x').onclick=closeLb; $('.lb-prev').onclick=()=>step(-1); $('.lb-next').onclick=()=>step(1);
$('#lightbox').addEventListener('click',e=>{ if(e.target.id==='lightbox') closeLb(); });
document.addEventListener('keydown',e=>{ if($('#lightbox').hidden) return; if(e.key==='ArrowLeft') step(-1); if(e.key==='ArrowRight') step(1); });
let sx=0; $('#lightbox').addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});
$('#lightbox').addEventListener('touchend',e=>{ const d=e.changedTouches[0].clientX-sx; if(Math.abs(d)>50) step(d>0?-1:1); });

/* ---------- Galerie alimentée par Instagram (flux JSON : Behold, API Instagram…) ---------- */
async function loadInstagram(){
  const url=SITE.fluxInstagram; if(!url) return;
  try{
    const r=await fetch(url); if(!r.ok) throw new Error(r.status);
    const j=await r.json(), arr=Array.isArray(j)?j:(j.posts||j.data||[]);
    const items=arr.map(p=>({
      src:(p.sizes&&p.sizes.medium&&p.sizes.medium.mediaUrl)||p.thumbnailUrl||p.thumbnail_url||p.mediaUrl||p.media_url,
      titre:String(p.caption||'').split(/\r?\n/)[0].slice(0,90)||'Sur Instagram',
      cat:'instagram', lien:p.permalink
    })).filter(p=>p.src);
    if(items.length){ PHOTOS=items; renderPhotos(); }
  }catch(e){ /* flux indisponible : on garde la galerie locale */ }
}

/* ---------- Vidéos (chargées au clic = RGPD + rapide) ---------- */
const PLAY='<svg class="play" viewBox="0 0 70 70" aria-hidden="true"><path d="M26.5 18.5 52.5 35.5 26.5 52.5Z"/></svg>';
$('#videoGrid').innerHTML=SITE.videos.map(v=>v.id
  ? `<div class="vid"><div class="frame" data-id="${esc(v.id)}"><div class="thumb" style="background-image:url(https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg)"></div>${PLAY}</div><h4>${esc(v.titre)}</h4></div>`
  : `<div class="vid"><div class="frame nov">${PLAY}</div><h4>${esc(v.titre)}</h4></div>`).join('');
$$('.frame[data-id]').forEach(f=>f.addEventListener('click',()=>{ f.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${f.dataset.id}?autoplay=1" allow="autoplay; encrypted-media; fullscreen" allowfullscreen title="Vidéo"></iframe>`; f.style.cursor='default'; },{once:true}));

/* ---------- Décor : deux musiciens entre les événements et les photos (maquette Figma) ---------- */
(function(){
  const svg=$('#deco'); if(!svg) return;
  [['trompette-2',152.6,82.8,110.578,-16.72],['saxhorn',244.8,58.7,90.699,12.07]].forEach(([id,cx,cy,gw,rot])=>{
    const P=LOGO.persos.find(p=>p.id===id), k=gw/P.w;
    const g=el('g',{transform:`translate(${cx} ${cy}) rotate(${rot}) translate(${(-P.w*k/2).toFixed(2)} ${(-P.h*k/2).toFixed(2)}) scale(${k.toFixed(4)})`},svg);
    addShapes(P.shapes,g);
  });
})();

/* ---------- Contact ---------- */
$('#igLink').href=SITE.instagram; $('#lnkFb').href=SITE.facebook; $('#lnkIg').href=SITE.instagram;
$('#lnkMail').href='mailto:'+SITE.email; $('#lnkMail').textContent=SITE.email;
$('#form').addEventListener('submit',e=>{
  e.preventDefault(); const f=new FormData(e.target);
  location.href=`mailto:${SITE.email}?subject=${encodeURIComponent('Demande Mamouth — '+(f.get('evt')||''))}&body=${encodeURIComponent(f.get('msg')+'\n\n— '+f.get('nom'))}`;
  toast('Ouverture de votre messagerie… 📬');
});
$('#year').textContent=new Date().getFullYear();

renderEvents(); renderPhotos(); loadInstagram(); observeReveal();
})();
