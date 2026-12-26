/* Kelvane: page engine, six navigations, scroll story. Pages work without this file. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wide=()=>innerWidth>900;
const live=document.documentElement.dataset.mode==='site'&&location.protocol!=='file:';
const FILES={'':'home','index.html':'home','products.html':'products','robots.html':'robots','core.html':'core','sight.html':'sight','run.html':'run','stack.html':'stack','software.html':'software','iot.html':'iot','services.html':'services','company.html':'company','quote.html':'quote'};
const NAMES={home:'Kelvane',products:'Products',robots:'Robots',services:'Services',company:'Company',quote:'Quote',core:'Core',sight:'Sight',run:'Run',stack:'Stack',software:'Software',iot:'IoT'};
const UP={core:'products',sight:'products',run:'products',stack:'products',software:'services',iot:'services'};
const NAV={home:'morph',products:'drop',robots:'push',services:'layer',company:'diag',quote:'right',core:'drop',sight:'diag',run:'push',stack:'drop',software:'layer',iot:'right'};
const shell=$('#shell'),inner=$('#inner'),veil=$('#veil'),tog=$('#tog'),mtog=$('#mtog'),morph=$('#morph');
gsap.registerPlugin(ScrollTrigger,SplitText);
let cur=$('main:not([hidden])').dataset.page,ctx,stops=[],lenis;
if(!calm){lenis=new Lenis({lerp:.11});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
const jump=(y,smooth)=>lenis?lenis.scrollTo(y,{immediate:!smooth,force:true,offset:typeof y==='number'?0:-70}):typeof y==='number'?scrollTo(0,y):y.scrollIntoView();

/* ---------- navigation ---------- */
let menu=null,busy=false,held=0;
const hold=()=>{held=scrollY;document.body.style.height=document.documentElement.scrollHeight+'px';lenis?.stop();shell.classList.add('held');inner.style.marginTop=-held+'px'};
const release=()=>{shell.classList.remove('held');inner.style.marginTop='';document.body.style.height='';gsap.set(shell,{clearProps:'transform,borderRadius'});lenis?.start();jump(held)};
const rise=(tl,q,at)=>calm?tl:tl.fromTo(q,{yPercent:110},{yPercent:0,duration:.75,stagger:.05,ease:'expo.out'},at);
/* the home bar: one box, revealed by a clip that grows with a small bounce */
const M={t:0};
const drawMorph=()=>{const W=morph.offsetWidth,H=morph.offsetHeight,p=40,bw=Math.min(W-2*p-24+24,W<500?W-2*p:440),k=M.t,side=(W-bw)/2,s=side+(p-side)*k,b=(H-p-56)+(p-(H-p-56))*k,sh=side-p;
  morph.style.clipPath=`inset(${p}px ${Math.max(0,s)}px ${Math.max(0,b)}px round ${28-8*Math.min(1,k)}px)`;
  const L=morph.querySelector('.mrow').children;L[0].style.transform=`translateX(${sh*(1-k)}px)`;L[2].style.transform=`translateX(${-sh*(1-k)}px)`};
const OPEN={
  morph(){return gsap.timeline().set('#scrim',{visibility:'visible'}).to('#scrim',{opacity:.55,duration:.5},0).to(M,{t:1,duration:.95,ease:'back.out(1.35)',onUpdate:drawMorph},0).fromTo('#mbody li',{y:26,opacity:0},{y:0,opacity:1,duration:.5,stagger:.045,ease:'power3.out'},.18).fromTo('#mbody .pics',{scale:.86,opacity:0},{scale:1,opacity:1,duration:.7,ease:'expo.out'},.2)},
  push(){const m=$('#m-push'),h=$('.pushin',m).offsetHeight;hold();return gsap.timeline().set(m,{visibility:'visible'}).to(shell,{y:h,duration:.95,ease:'expo.inOut'},0).fromTo('.pushin a,.pushin p',{y:-24,opacity:0},{y:0,opacity:1,duration:.5,stagger:.025,ease:'power2.out'},.38)},
  drop(){const m=$('#m-drop');hold();const s=wide()?.4:.62;return gsap.timeline().set(m,{visibility:'visible'}).to(shell,{scale:s,y:innerHeight*(wide()?.74:.78),borderRadius:28,transformOrigin:'50% 0%',duration:1.05,ease:'expo.inOut'},0).fromTo('.cards a',{y:()=>innerHeight*.7,rotate:i=>(i-2)*5},{y:0,rotate:0,duration:1.05,stagger:.06,ease:'expo.out'},.22).fromTo('.droplinks a',{opacity:0},{opacity:1,duration:.4,stagger:.03},.6)},
  layer(){hold();return gsap.timeline().set('.layer,#m-layer',{visibility:'visible'}).to(veil,{opacity:.55,duration:.8},0).fromTo('.layer',{yPercent:-101,y:0},{yPercent:0,y:0,duration:.8,stagger:.1,ease:'expo.inOut'},0).fromTo('#m-layer',{yPercent:-101,y:0},{yPercent:0,y:0,duration:.8,ease:'expo.inOut'},.3).add(()=>{},.8)},
  diag(){const m=$('#m-diag');hold();return gsap.timeline().set(m,{visibility:'visible'}).to(shell,{y:()=>innerHeight*1.28,rotate:-9,transformOrigin:'0% 0%',duration:1.15,ease:'expo.inOut'},0).fromTo('#m-diag .pics',{y:-160,rotate:9},{y:0,rotate:0,duration:1.1,ease:'expo.out'},.35)},
  right(){const m=$('#m-right');hold();const w=$('.in',m).offsetWidth;return gsap.timeline().set(m,{visibility:'visible'}).to(shell,{x:-w,duration:.95,ease:'expo.inOut'},0).to(veil,{opacity:.35,duration:.8},0).fromTo('#m-right .in',{x:w*.35},{x:0,duration:.95,ease:'expo.inOut'},0)}};
const BOX={morph:'#mbody',push:'#m-push',drop:'#m-drop',layer:'#m-layer',diag:'#m-diag',right:'#m-right'};
const btn=()=>NAV[cur]==='morph'?mtog:tog;
function open(){if(menu||busy)return;const k=NAV[cur],tl=OPEN[k]();if(['layer','diag','right'].includes(k))rise(tl,BOX[k]+' .big a',k==='layer'?.75:.45);
  menu={k,tl,from:cur};$(BOX[k]).inert=false;inner.inert=true;btn().setAttribute('aria-expanded',true);$('#togt').textContent='Close';if(calm)tl.progress(1);
  tl.eventCallback('onReverseComplete',()=>{if(k!=='morph'){release()}gsap.set([BOX[k]==='#mbody'?null:BOX[k],'.layer','#scrim'].filter(Boolean),{visibility:'hidden'});inner.inert=false;menu=null;arrive()})}
let after=null;const arrive=()=>{const f=after;after=null;f&&f()};
function close(){if(!menu)return;const{k,tl}=menu;$(BOX[k]).inert=true;for(const b of[tog,mtog])b.setAttribute('aria-expanded',false);$('#togt').textContent='Menu';if(calm){tl.pause(0);tl.eventCallback('onReverseComplete')()}else tl.timeScale(1.35).reverse()}
for(const b of[tog,mtog])b.onclick=()=>menu?close():open();
$('#scrim').onclick=close;shell.addEventListener('click',e=>{if(menu&&menu.k!=='morph'){e.preventDefault();close()}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&menu){const b=btn();close();b.focus()}
  if(e.key==='Tab'&&menu){const f=[btn(),...$$('a',$(BOX[menu.k]))].filter(x=>x.offsetParent),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}});
$$('.pics').forEach(p=>{const box=p.parentElement;const on=e=>{const g=e.target.closest('[data-go]')?.dataset.go;if(g)$$('img',p).forEach(i=>i.classList.toggle('on',i.dataset.pic===g))};box.addEventListener('mouseover',on);box.addEventListener('focusin',on)});

/* ---------- pages ---------- */
async function fetchPage(k,file){let el=$(`main[data-page="${k}"]`);if(el)return el;
  const d=new DOMParser().parseFromString(await(await fetch(file)).text(),'text/html');el=d.querySelector('main');el.dataset.title=d.title;el.hidden=true;document.adoptNode(el);inner.insertBefore(el,$('footer',inner));return el}
function show(k,hash){leave();$$('main').forEach(m=>m.hidden=m.dataset.page!==k);cur=k;const m=$(`main[data-page="${k}"]`);document.title=m.dataset.title||document.title;
  $$('[data-go]').forEach(a=>[k,UP[k]].includes(a.dataset.go)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));dress();
  const y=()=>{const t=hash&&document.getElementById(hash);return t&&t.closest('main')===m?t:null};
  if(shell.classList.contains('held')){document.body.style.height='';const t=y();held=t?t.offsetTop:0;inner.style.marginTop=-held+'px';document.body.style.height=inner.offsetHeight+'px'}else{jump(0);const t=y();t&&jump(t)}
  enter()}
function dress(){const home=NAV[cur]==='morph';morph.hidden=!home&&menu?.k!=='morph';$('#chrome').hidden=home&&(!menu||menu.k==='morph');if(home)drawMorph()}
async function go(k,hash,push=true){if(busy)return;const file=Object.keys(FILES).find(f=>f&&FILES[f]===k);
  if(k===cur){if(menu){after=()=>{const t=hash&&document.getElementById(hash);jump(t||0,true)};close()}else jump(hash&&document.getElementById(hash)||0,true);return}
  busy=true;try{await fetchPage(k,file)}catch{location.href=file+(hash?'#'+hash:'');return}
  const url=()=>{if(!push)return;live?history.pushState({k},'',file+(hash?'#'+hash:'')):history.pushState?.({k},'','#'+(hash||k))};
  const land=()=>{busy=false;dress();ScrollTrigger.refresh();inner.focus({preventScroll:true})};
  if(menu&&menu.k!=='morph'){show(k,hash);try{url()}catch{}after=land;busy=false;close();return}
  if(menu){after=null;close()}
  const w=$('#wipe');$('b',w).textContent=NAMES[k];
  const swap=()=>{show(k,hash);try{url()}catch{}};
  if(calm){swap();land();return}
  gsap.timeline({onComplete:land}).set(w,{yPercent:0,y:'101%'}).to(w,{y:'0%',duration:.6,ease:'expo.inOut'}).fromTo($('b',w),{yPercent:60,opacity:0},{yPercent:0,opacity:1,duration:.4,ease:'expo.out'},.3).add(swap,.75).to(w,{y:'-101%',duration:.65,ease:'expo.inOut'},.95)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;const[f,h]=a.getAttribute('href').split('#');if(!(f in FILES)||(f===''&&h===undefined))return;if(f===''&&h==='inner')return;e.preventDefault();go(f===''?cur:FILES[f],h)});
const route=()=>{const h=location.hash.slice(1);if(live)return[FILES[location.pathname.split('/').pop()]||'home',h];if(h in NAV)return[h];const t=h&&document.getElementById(h)?.closest('main');return t?[t.dataset.page,h]:['home']};
addEventListener('popstate',()=>{const[k,h]=route();if(k!==cur)go(k,h,false)});

/* ---------- each page's motion ---------- */
function leave(){stops.forEach(f=>f());stops=[];ctx?.revert();ctx=null}
function enter(){const m=$(`main[data-page="${cur}"]`);ctx=gsap.context(()=>{
  if($('#stage',m))stage();if($('#rail',m))rail();if($('#oa',m))oee();if($('#game',m))game();if($('#belt',m))belt();if($('#rack',m))rack();
  if(!calm){
    $$('.pic img,.film>img,.film>video',m).forEach(i=>gsap.fromTo(i,{yPercent:-5},{yPercent:5,ease:'none',scrollTrigger:{trigger:i.parentElement,start:'top bottom',end:'bottom top',scrub:true}}));
    document.fonts.ready.then(()=>{if(!ctx||m.hidden)return;ctx.add(()=>{$$('h1,h2',m).filter(h=>!h.closest('.beat')).forEach(h=>{const big=h.matches('h1,.close h2'),first=h.matches('h1');SplitText.create(h,{type:'lines',mask:'lines',autoSplit:true,onSplit:s=>{const t=gsap.timeline({delay:first?.2:0,scrollTrigger:first?null:{trigger:h,start:'top 92%'}});t.from(s.lines,{yPercent:105,duration:1,stagger:.09,ease:'expo.out'},0);
   /* display lines leave narrow and extend to full width, like an actuator */
   if(big){gsap.set(s.lines,{whiteSpace:'nowrap'});t.fromTo(s.lines,{fontStretch:'62%'},{fontStretch:'125%',duration:1.25,stagger:.09,ease:'expo.inOut'},.05)}return t}})})})})}
 });
 $$('video[data-src]',m).forEach(v=>{const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){if(!v.src)v.src=v.dataset.src;if(!calm)v.play().catch(()=>{})}else v.pause()},{rootMargin:'300px'});io.observe(v);stops.push(()=>{io.disconnect();v.pause()})});
 if($('#cmp',m))$('#cmpr',m).oninput=e=>$('#cmp').style.setProperty('--p',e.target.value+'%');
 picks(m);waves(m);if($('#arm',m)){let off;lib('vendor/three.min.js').then(()=>lib('vendor/GLTFLoader.js')).then(()=>lib('js/robot-model.js')).then(()=>lib('js/robot.js')).then(()=>{if(cur==='robots')off=KelvaneRobot($('#arm',m),calm)}).catch(()=>{});stops.push(()=>off&&off())}
 ScrollTrigger.refresh()}
const libs={},lib=s=>libs[s]??=new Promise((r,j)=>{const e=document.createElement('script');e.src=s;e.onload=r;e.onerror=j;document.head.append(e)});
function waves(m){const el=$('[data-vanta]',m);if(!el||calm)return;let fx,dead;lib('vendor/three.min.js').then(()=>lib('vendor/vanta.waves.min.js')).then(()=>{if(!dead)try{fx=VANTA.WAVES({el,THREE,mouseControls:true,touchControls:true,gyroControls:false,minHeight:200,minWidth:200,color:0x1a1715,shininess:38,waveHeight:16,waveSpeed:.65,zoom:.82})}catch{}});stops.push(()=>{dead=1;fx?.destroy()})}

/* home: the camera, 90 rendered frames drawn to a canvas */
const N=90,frames=[];
function stage(){const cv=$('#cam'),g=cv.getContext('2d'),pin=$('.pin'),st=$('#stage'),tags=$('#tags'),L=['Ring light','Sealed window','Lens','Image sensor','AI board','Housing','Connectors'],H=[70,118,64,104,58,82,48];
 tags.innerHTML=L.map((t,i)=>`<span class="tag" style="--h:${H[i]}px"><i></i><b>${t}</b></span>`).join('');const T=[...tags.children];
 let W,Hh,D,p=0,want=0,mx=0,my=0,px=0,py=0,dirty=1;const lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=t=>t*t*(3-2*t);
 const load=(i,d)=>{if(frames[i])return;const im=frames[i]=new Image();im.decoding='async';im.onload=()=>{im.ok=1;dirty=1};im.src=`seq/f${String(i).padStart(3,'0')}.webp`};
 load(0);const order=[];for(const s of[16,8,4,2,1])for(let i=0;i<N;i+=s)if(!order.includes(i))order.push(i);order.splice(6,0,N-1);const q=wide()?order:order.filter(i=>i%2===0||i===N-1);let qi=0;const pump=()=>{for(let k=0;k<4&&qi<q.length;k++)load(q[qi++]);if(qi<q.length)setTimeout(pump,60)};setTimeout(pump,250);
 const near=f=>{for(let d=0;d<N;d++){if(frames[f-d]?.ok)return f-d;if(frames[f+d]?.ok)return f+d}return-1};
 const size=()=>{W=pin.clientWidth;Hh=pin.clientHeight;D=Math.min(devicePixelRatio||1,2);cv.width=W*D;cv.height=Hh*D;dirty=1};
 const bg=gsap.utils.interpolate('#ff5a1f','#141312');
 const draw=()=>{const f=cl((p-.07)/.72),e=sm(cl((f-.1)/.74)),tall=W/Hh<.85;let iw,cx,cy,r;
  if(tall){iw=lerp(W*1.85,Hh*.74,e);cx=lerp(W*.60,W*.40,e);cy=lerp(Hh*.32,Hh*.40,e);r=lerp(0,-.98,e)}else{const b=Math.max(W,Hh*1.45);iw=lerp(b*.93,Math.min(W*1.02,Hh*1.9),e);cx=lerp(W*.5+b*.238,W*.5,e);cy=lerp(Hh*.5,Hh*.43,e);r=0}
  cx+=px*14;cy+=py*10;const s=iw/1600,i=near(Math.round(f*(N-1)));
  pin.style.background=bg(cl((p-.06)/.2));g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
  if(i>=0){const c=Math.cos(r)*s*D,n=Math.sin(r)*s*D;g.setTransform(c,n,-n,c,cx*D,cy*D);g.drawImage(frames[i],-800,-450,1600,900)}
  const a=cl((f-.86)/.1),K=TRACK[Math.round(f*(N-1))],mob=!wide();T.forEach((t,j)=>{const x=(K[j][0]-.5)*1600*s,y=(K[j][1]-.5)*900*s,X=cx+x*Math.cos(r)-y*Math.sin(r)+(mob&&tall?iw*.035:0),Y=cy+x*Math.sin(r)+y*Math.cos(r);t.style.transform=`translate(${X}px,${Y}px)`;t.style.setProperty('--h',mob?'26px':H[j]*(.75+Hh/3600)+'px');t.style.opacity=cl(a*2-j*.14)})};
 const tick=()=>{if(calm)p=want;else{px+=(mx-px)*.06;py+=(my-py)*.06}const d=want-p;if(Math.abs(d)>.0002)p+=d*.22;else p=want;if(dirty||Math.abs(d)>.0002||Math.abs(mx-px)+Math.abs(my-py)>.002){dirty=0;const b=st.getBoundingClientRect();if(b.bottom>0&&b.top<innerHeight)draw()}};
 const mv=e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5};size();
 ScrollTrigger.create({trigger:st,start:'top top',end:'bottom bottom',onUpdate:s=>want=s.progress,onRefresh:s=>want=s.progress});
 const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:st,start:'top top',end:'bottom bottom',scrub:true}});
 tl.to('.hero',{y:-90,autoAlpha:0,duration:.09},.03);const B=(id,a,b)=>{tl.fromTo(id,{autoAlpha:0,y:50},{autoAlpha:1,y:0,duration:.045},a);if(b)tl.to(id,{autoAlpha:0,y:-50,duration:.045},b)};B('#b1',.17,.35);B('#b2',.44,.62);B('#b3',.78);tl.to({},{duration:.001},.999);
 gsap.ticker.add(tick);addEventListener('resize',size);if(!calm)addEventListener('pointermove',mv);
 if(!calm)gsap.from('.hero>*:not(h1)',{y:60,opacity:0,duration:1.1,stagger:.1,ease:'expo.out',delay:.15});
 stops.push(()=>{gsap.ticker.remove(tick);removeEventListener('resize',size);removeEventListener('pointermove',mv)})}
function rail(){const r=$('#rail'),t=$('#track');const mm=gsap.matchMedia();mm.add('(min-width:901px)',()=>{const d=()=>t.scrollWidth-innerWidth,set=()=>r.style.height=d()+innerHeight+'px';set();ScrollTrigger.addEventListener('refreshInit',set);
  gsap.to(t,{x:()=>-d(),ease:'none',scrollTrigger:{trigger:r,start:'top top',end:'bottom bottom',scrub:calm?true:.6,invalidateOnRefresh:true}});$$('img',t).forEach(i=>gsap.fromTo(i,{xPercent:0},{xPercent:-12,ease:'none',scrollTrigger:{trigger:r,start:'top top',end:'bottom bottom',scrub:true}}));
  const foc=e=>{const a=e.target.closest('a');if(a&&a.matches(':focus-visible')){$('#tb').scrollLeft=0;jump(r.offsetTop+Math.min(d(),a.offsetLeft-40))}};t.addEventListener('focusin',foc);
  return()=>{r.style.height='';ScrollTrigger.removeEventListener('refreshInit',set);t.removeEventListener('focusin',foc)}});stops.push(()=>mm.revert())}
function oee(){const I=['a','p','q'],f=()=>{const v=I.map(k=>+$('#o'+k).value);I.forEach((k,i)=>$(`#o${k}o`).textContent=v[i]+'%');const o=v.reduce((a,b)=>a*b/100,1),h=8*o,g=Math.round(h*2);$('#on').textContent=Math.round(o*100)+'%';$('#os').textContent=`${h.toFixed(1)} good hours in an 8-hour shift. ${(8-+h.toFixed(1)).toFixed(1)} hours lost.`;$('#ol').innerHTML=Array.from({length:16},(_,i)=>`<i${i<g?'':' class="x"'}></i>`).join('')};I.forEach(k=>$('#o'+k).oninput=f);f()}
/* ---------- one hands-on demo per product page ---------- */
function game(){const g=$('#cans'),b=$('#gs'),r=$('#gr'),N=40;let bad=-1,t0=0,tm;
 const deal=()=>{bad=t0?Math.floor(Math.random()*N):-1;g.innerHTML=Array.from({length:N},(_,i)=>`<button type="button" aria-label="Can ${i+1}${i===bad?', no ring pull':''}"${t0?'':' disabled'} style="--r:${(i*47)%360}deg"><i${i===bad?' class="x"':''}></i></button>`).join('')};
 deal();b.onclick=()=>{t0=performance.now();deal();b.textContent='Start again';clearInterval(tm);tm=setInterval(()=>r.textContent=((performance.now()-t0)/1000).toFixed(1)+' seconds',100)};
 g.onclick=e=>{const c=e.target.closest('button');if(!c||!t0)return;const i=[...g.children].indexOf(c);if(i!==bad){c.classList.add('no');return}const s=(performance.now()-t0)/1000;clearInterval(tm);t0=0;c.classList.add('yes');$$('button',g).forEach(x=>x.disabled=true);r.textContent=`You: ${s.toFixed(2)} seconds. Sight: under 0.02. It could have checked ${Math.max(1,Math.floor(s/.02)).toLocaleString('en')} cans by now.`};
 stops.push(()=>clearInterval(tm))}
function belt(){const s=$('#bs'),d=$('#bg'),cv=$('#bc'),g=cv.getContext('2d');let x=0,W,H,D,last=performance.now(),v=1,want=1;
 const f=()=>{want=+s.value;$('#bso').textContent=want.toFixed(1)+' m/s';$('#bgo').textContent=(+d.value).toFixed(1)+' m';$('#bn').textContent=Math.round(want*60/+d.value)};
 const size=()=>{W=cv.clientWidth;H=cv.clientHeight;D=Math.min(devicePixelRatio||1,2);cv.width=W*D;cv.height=H*D;draw()};
 const draw=()=>{const m=Math.max(150,W/7),y=H-54,gap=+d.value*m,w=.4*m;g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
  g.fillStyle='#211f1d';g.fillRect(0,y,W,16);g.fillStyle='#ff8b61';g.fillRect(0,y+16,W,6);
  for(let X=-(-x*m%44+44)%44-44;X<W+44;X+=44){g.save();g.translate(X+22,y+8);g.rotate(x*m/11);g.fillStyle='#8d8f92';g.beginPath();g.arc(0,0,11,0,7);g.fill();g.fillStyle='#211f1d';g.fillRect(-1.5,-10,3,9);g.restore()}
  const o=(x*m)%gap,k0=Math.floor(x*m/gap);for(let i=-1;i<W/gap+1;i++){const X=o+i*gap,id=((i-k0)%5+5)%5,h=w*[.8,1.05,.62,.9,.72][id],c=id===2?['#141312','#3a3633']:['#d8a673','#b98855'];g.fillStyle=c[0];g.fillRect(X,y-h,w,h);g.fillStyle=c[1];g.fillRect(X+w*.8,y-h,w*.2,h);g.fillStyle=id===2?'#ff5a1f':'#f2dfc6';g.fillRect(X+w*.12,y-h*.62,w*.34,h*.3)}};
 const step=()=>{const n=performance.now(),dt=Math.min(.05,(n-last)/1000);last=n;v+=(want-v)*.06;const b=cv.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;if(!calm)x+=v*dt;draw()};
 s.oninput=d.oninput=()=>{f();if(calm)draw()};f();size();addEventListener('resize',size);if(!calm)gsap.ticker.add(step);stops.push(()=>{gsap.ticker.remove(step);removeEventListener('resize',size)})}
function rack(){const h=$('#rh'),l=$('#rl'),r=$('#racks');const f=()=>{const H=+h.value,L=+l.value,lv=Math.floor((H-1)/.5),cl=Math.floor(L/.5);$('#rho').textContent=H+' m';$('#rlo').textContent=L+' m';$('#rn').textContent=(lv*cl*2).toLocaleString('en');const c=Math.round(cl/4);r.style.setProperty('--n',c);if(r.dataset.k!==lv+'-'+c){r.dataset.k=lv+'-'+c;r.innerHTML=Array.from({length:lv*c},(_,i)=>`<i${['',' class="a"','',' class="b"','',' class="c"',''][(i*31+(i>>3)*7)%7]}></i>`).join('')}};h.oninput=l.oninput=f;f()}
const V={core:[['Core 1',{Machines:'1',Suits:'A first pilot or one standalone machine'}],['Core 5',{Machines:'Up to 5',Suits:'A small line'}],['Core 10',{Machines:'Up to 10',Suits:'A growing plant going digital'}],['Core 15',{Machines:'Up to 15',Suits:'A full floor, with quality checks included'}],['Core 20',{Machines:'Up to 20',Suits:'Several lines at large scale'}]].map(([n,o])=>[n,{...o,Response:'Under 50 ms at the edge',Speaks:'Modbus, OPC UA, MQTT, Allen-Bradley, Siemens',Setup:'Usually about a day'}]),
 sight:[['Sight 60',{Speed:'60 frames a second',Lens:'Fixed',Suits:'Small parts, caps and labels'}],['Sight 45',{Speed:'45 frames a second',Lens:'Varifocal, adjusts to the job',Suits:'Most production lines, with defects and code reading'}],['Sight 30',{Speed:'30 frames a second',Lens:'Wide view',Suits:'Large parts, pallets and whole scenes'}]].map(([n,o])=>[n,{...o,Decision:'Under 20 ms, on the camera',Body:'IP67, global shutter, C-mount',Connects:'GigE, USB3, REST API'}]),
 run:[['Belt',{Surface:'Flat belt',Moves:'Cartons, bags, mixed loads'}],['Roller',{Surface:'Powered rollers',Moves:'Pallets, totes, heavy goods'}],['Chain',{Surface:'Plastic modular chain',Moves:'Goods on curves and slopes, and in washdown areas'}]].map(([n,o])=>[n,{...o,Speed:'Up to 2.0 m/s, variable',Length:'500 mm sections, to 40 m and beyond',Load:'Up to 500 kg a metre',Duty:'Day and night'}])};
function picks(m){for(const b of $$('[data-pick]',m)){const k=b.dataset.pick,s=$(`[data-spec="${k}"]`,m);let n=+(b.dataset.n??(k==='sight'?1:0));const f=()=>{b.dataset.n=n;b.innerHTML=V[k].map((v,i)=>`<button type="button" aria-pressed="${i===n}">${v[0]}</button>`).join('');s.innerHTML=Object.entries(V[k][n][1]).map(([a,c])=>`<div><dt>${a}</dt><dd>${c}</dd></div>`).join('')};f();b.onclick=e=>{const i=[...b.children].indexOf(e.target);if(i<0)return;n=i;f();b.children[n].focus()}}
 const fm=$('#form',m);if(fm)fm.onsubmit=e=>{e.preventDefault();const w=$$('.need input:checked',fm).map(i=>i.value).join(', ');$('#done').textContent=`Your request${w?' for '+w:''} is complete. This is a demo, so nothing has been sent.`}}

/* ---------- footer wordmark ---------- */
{const w=$('.word'),L=[...w.children],n=L.length;let tx=.5,x=.5,k=0,tk=0,seen=false;
 const fit=()=>{L.forEach(l=>l.style.fontStretch='94%');w.style.fontSize='100px';const sum=L.reduce((a,l)=>a+l.offsetWidth,0);w.style.fontSize=100*w.clientWidth/sum*.985+'px'};
 const step=()=>{if(!seen)return;x+=(tx-x)*.12;k+=(tk-k)*.1;if(Math.abs(tx-x)+Math.abs(tk-k)<.002)return;const g=L.map((_,i)=>Math.exp(-((((i+.5)/n-x)/.2)**2))),m=g.reduce((a,b)=>a+b)/n;L.forEach((l,i)=>l.style.fontStretch=Math.max(62,Math.min(125,94+(g[i]-m)*k*62)).toFixed(1)+'%')};
 document.fonts.ready.then(fit);addEventListener('resize',fit);
 if(!calm){new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen){tk=1;tx=.12;setTimeout(()=>tx=.88,500);setTimeout(()=>tk=0,1500)}}).observe(w);gsap.ticker.add(step);w.addEventListener('pointermove',e=>{const b=w.getBoundingClientRect();tx=(e.clientX-b.left)/b.width;tk=1});w.addEventListener('pointerleave',()=>tk=0)}}
/* ---------- start ---------- */
$$('.menu,#mbody').forEach(m=>m.inert=true);dress();addEventListener('resize',()=>!morph.hidden&&drawMorph());document.fonts.ready.then(()=>{drawMorph();ScrollTrigger.refresh()});
history.scrollRestoration='manual';const[k0,h0]=route();if(k0!==cur&&$(`main[data-page="${k0}"]`))show(k0,h0);else{enter();const t=h0&&document.getElementById(h0);if(t)requestAnimationFrame(()=>jump(t))}
addEventListener('load',()=>ScrollTrigger.refresh());
})();
