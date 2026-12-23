const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const M=JSON.parse($('#media').textContent),LINES=JSON.parse($('#lines').textContent);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,TG='https://t.me/DanilaNS';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>{t=clamp(t);return 1-(1-t)**3};
const isVid=m=>m.v===1;

/* ---------- sound: synthesized, starts only after a touch ---------- */
let ac=null,mute=false;
function audio(){if(mute)return null;try{ac=ac||new (window.AudioContext||webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}}
function click(v=.12,f=2400){const a=audio();if(!a)return;const n=a.createBufferSource(),b=a.createBuffer(1,a.sampleRate*.018,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3;n.buffer=b;const q=a.createBiquadFilter();q.type='bandpass';q.frequency.value=f;q.Q.value=1.4;const g=a.createGain();g.gain.value=v*3;n.connect(q).connect(g).connect(a.destination);n.start()}
function tone(f,t0,len,v=.035){const a=audio();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+len-.03);g.gain.linearRampToValueAtTime(0,t+len);o.connect(g).connect(a.destination);o.start(t);o.stop(t+len)}

/* ---------- the giant word ---------- */
const stage=$('.stage'),word=$('.word'),phone=$('.phone'),show=$('.show'),flood=$('.flood');
let current=null,text='Алло?';
function fit(){const cv=fit.c||(fit.c=document.createElement('canvas').getContext('2d'));cv.font='100px Dela, Portfolio';const w=cv.measureText(text).width*.985,mob=innerWidth<=760,call=stage.classList.contains('call');
 const max=mob?innerWidth*.92:innerWidth*(call?.47:.94),cap=mob?innerWidth*(call?.2:.27):stage.offsetHeight*(call?.2:.32);word.style.fontSize=Math.min(max/w*100,cap)+'px'}
async function say(t){word.classList.add('off');await wait(calm?0:170);text=t;word.replaceChildren(...[...t].map((c,i)=>{const s=document.createElement('span');s.textContent=c;s.style.setProperty('--i',i);return s}));fit();word.offsetWidth;word.classList.remove('off')}
(document.fonts?document.fonts.load('100px Dela','Алло?'):Promise.resolve()).then(fit);addEventListener('resize',()=>{fit();if(current!=null&&current>0)size()});

/* ---------- rotary dial ---------- */
const dialEl=$('.dial'),rotor=$('.rotor'),STOP=31,STEP=25.56,deg=d=>-65.5-STEP*((d||10)-1),full=d=>STOP-deg(d);
let rot=0,spin=0,busy=false;
/* tap hint: a thin ring on a finger hole; later it only follows the mouse */
const hint=$('.taphint'),HOLE=[[65.3,82],[65.8,15.6],[50,13.1],[34.1,16.4],[22,26],[14.2,39.4],[12.9,54.4],[18.9,69.7],[31.1,80.6],[48.3,85.2]];
const aim=d=>{hint.style.setProperty('--x',HOLE[d][0]+'%');hint.style.setProperty('--y',HOLE[d][1]+'%')};aim(4);
const put=a=>{const k=Math.floor(a/STEP);if(k!==put.k){put.k=k;click(.07,1700)}rot=a;rotor.style.transform=`rotate(${a}deg)`;hint.style.setProperty('--r',a+'deg')};put.k=0;
function run(from,to,ms,fn=t=>t){const id=++spin;return new Promise(res=>{if(calm){put(to);return res()}const t0=performance.now();(function f(n){if(id!==spin)return res();const t=clamp((n-t0)/ms);put(from+(to-from)*fn(t));t<1?requestAnimationFrame(f):res()})(t0)})}
const back=()=>run(rot,0,Math.max(120,rot*3.1));
async function dial(d){if(busy)return;busy=true;wake();const m=full(d);await run(0,m,200+m*1.7,t=>t<.5?2*t*t:1-(-2*t+2)**2/2);click(.22,900);connect(d);await wait(60);await back();busy=false}
const polar=e=>{const r=dialEl.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;return{a:Math.atan2(y,x)*180/Math.PI,r:Math.hypot(x,y)/r.width}};
const norm=a=>((a+540)%360)-180;let g=null;
function hit(p){if(p.r<.25||p.r>.52)return null;let best=null,bd=15;for(let d=0;d<10;d++){const x=Math.abs(norm(p.a-deg(d)));if(x<bd){bd=x;best=d}}return best}
dialEl.addEventListener('pointerdown',e=>{if(busy)return;const p=polar(e),d=hit(p);if(d==null)return;wake();audio();dialEl.setPointerCapture(e.pointerId);spin++;g={d,last:p.a,sum:0,moved:0};click(.1)});
dialEl.addEventListener('pointermove',e=>{if(!g){if(e.pointerType==='mouse'){const d=busy?null:hit(polar(e));dialEl.style.cursor=d==null?'':'pointer';hint.classList.toggle('over',d!=null);if(d!=null)aim(d);else if(!touched)aim(4)}return}const p=polar(e),dl=norm(p.a-g.last);g.last=p.a;g.sum=clamp(g.sum+dl,-20,full(g.d)+20);g.moved=Math.max(g.moved,Math.abs(g.sum));put(clamp(g.sum,0,full(g.d)))});
async function up(){if(!g)return;const {d,moved}=g;g=null;if(moved<7){put(0);dial(d);return}busy=true;if(rot>full(d)-16){click(.22,900);connect(d)}await back();busy=false}
dialEl.addEventListener('pointerleave',()=>{if(g)return;hint.classList.remove('over');if(!touched)aim(4)});dialEl.addEventListener('pointerup',up);dialEl.addEventListener('pointercancel',()=>{g=null;back()});
$$('[data-dial]').forEach(b=>b.onclick=()=>{if(!b.closest('.stage'))scrollTo({top:0,behavior:calm?'auto':'smooth'});const go=()=>dial(+b.dataset.dial);b.closest('.stage')?go():setTimeout(go,calm?0:650)});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||$('dialog').open)return;if(/^\d$/.test(e.key)&&scrollY<innerHeight*.6)dial(+e.key);if(e.key==='Escape'&&current!=null)hang()});
$('.lucky').onclick=()=>{let n;do n=1+Math.floor(Math.random()*9);while(n===current);click(.2,600);dial(n)};
$('.hs').onclick=()=>{wake();click(.25,500);current==null?dial(1+Math.floor(Math.random()*9)):hang()};

/* ---------- call: colour floods out of the dial, picture opens through its ten holes ---------- */
let call=0,item=null;
function paint(c,ink){const r=dialEl.getBoundingClientRect(),s=stage.getBoundingClientRect(),x=r.left-s.left+r.width/2,y=r.top-s.top+r.height/2,R=Math.hypot(Math.max(x,s.width-x),Math.max(y,s.height-y));flood.style.background=c;
 stage.style.setProperty('--on',ink?'#17130d':'#fff');const end=()=>{stage.style.setProperty('--ground',c);flood.style.clipPath='circle(0)'};if(calm)return end();
 paint.a&&paint.a.cancel();paint.a=flood.animate([{clipPath:`circle(0px at ${x}px ${y}px)`},{clipPath:`circle(${R}px at ${x}px ${y}px)`}],{duration:750,easing:'cubic-bezier(.6,0,.2,1)'});paint.a.onfinish=end}
function holes(el,ms=1150){if(calm)return;const id=call,t0=performance.now();(function f(n){const t=clamp((n-t0)/ms),w=el.offsetWidth,h=el.offsetHeight,m=Math.min(w,h),D=Math.hypot(w,h);if(t>=1||id!==call){el.style.clipPath='';return}
 const r=m*.085*ease(t/.35)+D*.62*clamp((t-.42)/.58)**2.4,q=m*(.33+.1*t),a0=-1.14+(1-ease(t))*4.2;let p='';for(let i=0;i<10;i++){const a=a0-i*.446,x=w/2+Math.cos(a)*q,y=h/2+Math.sin(a)*q;p+=`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`}
 el.style.clipPath=`path("${p}")`;requestAnimationFrame(f)})(t0)}
function size(){const el=$('.media',show);if(!el)return;const cs=show.getBoundingClientRect(),W=cs.width,H=cs.height,a=item.w/item.h,w=Math.min(W,H*a);el.style.width=w+'px';el.style.height=w/a+'px';}
async function connect(d){const id=++call,L=LINES[d];current=d;stage.classList.add('call');phone.classList.add('live');$$('.keys button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.dial===d)));$('.tag').textContent=d?'№ '+d:'@DanilaNS';
 paint(L.c,L.ink);say(L.word);show.replaceChildren();tone(425,.05,.28);
 if(!d){const c=document.createElement('div');c.className='card';c.innerHTML=`<p class="big">@DanilaNS</p><div class="row"><a class="pill" style="background:var(--red)" href="${TG}" target="_blank" rel="noopener">Написать в Telegram</a></div>`;show.append(c);if(!calm)c.animate([{transform:'translateY(60px) rotate(5deg)',opacity:0},{transform:'none',opacity:1}],{duration:700,easing:'cubic-bezier(.34,1.5,.5,1)'});return}
 const m=item=M[L.m],b=document.createElement('button');b.className='media';b.setAttribute('aria-label','Открыть: '+m.t);let e;
 if(isVid(m)){e=document.createElement('video');e.muted=e.loop=e.playsInline=true;e.poster=`thumbs/${m.i}-960.webp`;e.src=`media/${m.i}.mp4`}else{e=new Image();e.alt=m.t;e.src=`thumbs/${m.i}-960.webp`}
 b.append(e);b.onclick=()=>open(L.m,[1,2,3,4,5,6,7,8,9].map(n=>LINES[n].m));
 b.style.visibility='hidden';show.append(b);size();
 if(!isVid(m)&&e.decode)await Promise.race([e.decode().catch(()=>{}),wait(2500)]);await wait(calm?0:180);if(id!==call)return;b.style.visibility='';holes(b);if(isVid(m)){if(!calm)e.play().catch(()=>{})}else{const hi=new Image();hi.src=`media/${m.i}.jpg`;(hi.decode?hi.decode():Promise.resolve()).then(()=>{if(id===call)e.src=hi.src}).catch(()=>{})}}
function hang(){call++;current=null;item=null;show.replaceChildren();stage.classList.remove('call');phone.classList.remove('live');$('.tag').textContent='';$$('.keys button').forEach(b=>b.setAttribute('aria-pressed','false'));click(.25,500);paint('#86b3e6',true);say('Алло?')}

/* the phone rings until someone answers */
let touched=false;function wake(){touched=true;hint.classList.add('gone');hint.classList.remove('over');phone.classList.remove('ring')}
if(!calm)setInterval(()=>{if(touched||document.hidden||scrollY>200)return;phone.classList.remove('ring');phone.offsetWidth;phone.classList.add('ring');if(hint.classList.contains('over'))return;run(0,34,420,t=>1-(1-t)**2).then(()=>!g&&!busy&&back())},4200);

/* ---------- films ---------- */
const films=$$('.film'),hover=matchMedia('(hover:hover) and (pointer:fine)').matches;
const on=f=>{const v=$('video',f);if(!v.src)v.src=v.dataset.src;const p=v.play();p&&p.then(()=>f.classList.add('on')).catch(()=>{})},off=f=>{$('video',f).pause();f.classList.remove('on')};
films.forEach((f,i)=>{if(hover&&i){f.onmouseenter=()=>on(f);f.onmouseleave=()=>off(f)}f.onclick=()=>{off(f);open(+f.dataset.m,films.map(x=>+x.dataset.m))}});
if(!calm){const fio=new IntersectionObserver(es=>es.forEach(e=>e.intersectionRatio>.6?on(e.target):off(e.target)),{threshold:[0,.61]});films.forEach((f,i)=>{if(!hover||!i)fio.observe(f)})}
const strip=$('.strip');$$('.arrows button').forEach((b,i)=>b.onclick=()=>strip.scrollBy({left:(i?1:-1)*innerWidth*.6,behavior:calm?'auto':'smooth'}));

/* ---------- images ---------- */
const pics=$$('.pic'),tabs=$$('.tabs button'),more=$('.more');let tab='all',lim=16;
const sel=()=>pics.filter(p=>tab==='all'||p.dataset.g===tab);
function wall(){const s=sel();pics.forEach(p=>p.hidden=s.indexOf(p)<0||s.indexOf(p)>=lim);more.hidden=s.length<=lim;tabs.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.t===tab)))}
tabs.forEach(t=>t.onclick=()=>{tab=t.dataset.t;lim=16;wall();if(!calm)sel().slice(0,16).forEach((p,i)=>p.animate([{transform:'translateY(40px)',opacity:0},{transform:'none',opacity:1}],{duration:500,delay:i*25,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'}))});
$('button',more).onclick=()=>{lim=99;wall()};wall();pics.forEach(p=>p.onclick=()=>open(+p.dataset.m,sel().map(x=>+x.dataset.m)));

/* ---------- viewer ---------- */
const dlg=$('dialog'),vm=$('.vm');let seq=[],at=0,from=null;
function draw(){const m=M[seq[at]];let e;if(isVid(m)){e=document.createElement('video');e.controls=e.playsInline=true;e.poster=`thumbs/${m.i}-960.webp`;e.src=`media/${m.i}.mp4`}else{e=new Image();e.alt=m.t;e.src=`media/${m.i}.jpg`}vm.replaceChildren(e);$('.vb p').textContent=m.t;if(isVid(m))e.play().catch(()=>{})}
function open(k,list){from=document.activeElement;seq=list;at=Math.max(0,list.indexOf(k));$$('.show video').forEach(v=>v.pause());draw();dlg.showModal()}
const step=n=>{at=(at+n+seq.length)%seq.length;draw()};$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);$('#close').onclick=()=>dlg.close();
dlg.addEventListener('close',()=>{vm.replaceChildren();if(!calm)$$('.show video').forEach(v=>v.play().catch(()=>{}));from&&from.focus({preventScroll:true})});dlg.onclick=e=>{if(e.target===vm)dlg.close()};dlg.onkeydown=e=>{if(e.target.tagName==='VIDEO')return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)};

/* ---------- mini phone, copy ---------- */
{const seen=new Set([stage]),io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));$('.mini').classList.toggle('in',!seen.size)});io.observe(stage);io.observe($('.call-me'))}
