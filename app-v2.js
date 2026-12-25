const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const M=JSON.parse($('#media').textContent),LINES=JSON.parse($('#lines').textContent);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,TG='https://t.me/DanilaNS';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>{t=clamp(t);return 1-(1-t)**3};
const isVid=m=>m.v===1,mqm=matchMedia('(max-width:760px)'),mob=()=>mqm.matches,coarse=matchMedia('(pointer:coarse)').matches;
/* phone browsers fire resize whenever the address bar slides: only a new width is a real resize */
const onResize=[],box=()=>[innerWidth,innerHeight];let last0=box(),rzT=0;
const relay=()=>{const n=box();if(coarse&&n[0]===last0[0]&&Math.abs(n[1]-last0[1])<last0[1]*.3)return;last0=n;onResize.forEach(f=>f())};
addEventListener('resize',()=>{const turned=innerWidth!==last0[0];relay();if(turned&&(coarse||mob())){clearTimeout(rzT);rzT=setTimeout(()=>{last0=[0,0];relay()},350)}});

/* ---------- sound: soft synthesized mechanics of an old phone, starts only after a touch ---------- */
let ac=null;
function audio(){try{ac=ac||new (window.AudioContext||webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}}
const snd=(()=>{
 let own=null,bus,room,noise;
 function rig(){const a=audio();if(!a)return null;if(own===a)return a;own=a;
  bus=a.createGain();bus.gain.value=1.3;const lp=a.createBiquadFilter(),hp=a.createBiquadFilter(),cp=a.createDynamicsCompressor();lp.type='lowpass';lp.frequency.value=4200;lp.Q.value=.3;hp.type='highpass';hp.frequency.value=90;cp.threshold.value=-20;cp.knee.value=14;cp.ratio.value=5;cp.attack.value=.002;cp.release.value=.12;
  bus.connect(hp).connect(lp).connect(cp).connect(a.destination);
  const n=Math.round(a.sampleRate*.22),ir=a.createBuffer(1,n,a.sampleRate),d=ir.getChannelData(0);let y=0;for(let i=0;i<n;i++){y+=((Math.random()*2-1)-y)*.35;d[i]=y*(1-i/n)**4}
  const cv=a.createConvolver();cv.buffer=ir;room=a.createGain();room.gain.value=.22;room.connect(cv).connect(bus);
  noise=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const z=noise.getChannelData(0);for(let i=0;i<z.length;i++)z[i]=Math.random()*2-1;return a}
 const env=(a,t,v,at,len)=>{const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+len);g.connect(bus);g.connect(room);return g};
 const mode=(a,t,f,v,len)=>{const o=a.createOscillator();o.frequency.value=f;o.connect(env(a,t,v,.0015,len));o.start(t);o.stop(t+len+.02)};
 const puff=(a,t,f,q,v,len)=>{const n=a.createBufferSource(),b=a.createBiquadFilter();n.buffer=noise;b.type='bandpass';b.frequency.value=f;b.Q.value=q;n.connect(b).connect(env(a,t,v,.001,len));n.start(t,Math.random()*1.5,len+.05)};
 const knock=(d,k,f,v)=>{const a=rig();if(!a)return;const t=a.currentTime+d,w=.96+Math.random()*.08;puff(a,t,f*w,1.1,v*1.5,.014);k.forEach(([m,g,l])=>mode(a,t,m*w,g*v,l))};
 return{
  tick:b=>knock(0,[[620,.30,.018],[1480,.14,.010]],b?1500:1150,b?.17:.10),
  press:()=>knock(0,[[190,.7,.045],[430,.55,.028],[960,.18,.014]],850,.26),
  stop:()=>{knock(0,[[230,.9,.055],[690,.35,.040],[1730,.10,.050]],900,.23);knock(.028,[[310,.5,.03]],800,.07)},
  button:()=>{knock(0,[[150,.9,.05],[480,.3,.02]],650,.20);knock(.085,[[240,.6,.03]],900,.09)},
  lift:()=>{knock(0,[[190,.8,.06],[520,.35,.03]],800,.18);knock(.07,[[330,.5,.03],[880,.2,.02]],1200,.09)},
  hang:()=>{knock(0,[[140,1,.08],[360,.4,.04]],600,.26);knock(.055,[[210,.7,.05]],750,.12);const a=rig();if(a){const t=a.currentTime+.01;[[1180,.012,.9],[1395,.009,.8],[2790,.003,.4]].forEach(([f,v,l])=>mode(a,t,f,v,l))}},
  whirr:len=>{const a=rig();if(!a||len<.15)return;const t=a.currentTime,n=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain(),l=a.createOscillator(),lg=a.createGain();n.buffer=noise;n.loop=true;b.type='bandpass';b.frequency.value=520;b.Q.value=1.3;l.frequency.value=31;lg.gain.value=.011;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.042,t+.06);g.gain.setValueAtTime(.042,t+len-.07);g.gain.linearRampToValueAtTime(0,t+len);const e=a.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(1,t+.06);e.gain.setValueAtTime(1,t+len-.07);e.gain.linearRampToValueAtTime(0,t+len);l.connect(lg).connect(e).connect(g.gain);n.connect(b).connect(g).connect(bus);n.start(t);l.start(t);n.stop(t+len);l.stop(t+len)},
  line:()=>{const a=rig();if(!a)return;const t=a.currentTime+.12,len=.62,g=a.createGain(),f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.6;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.040,t+.07);g.gain.setValueAtTime(.040,t+len-.2);g.gain.linearRampToValueAtTime(0,t+len);[[425,1],[850,.10],[1275,.04]].forEach(([h,v])=>{const o=a.createOscillator(),k=a.createGain();o.frequency.value=h;k.gain.value=v;o.connect(k).connect(f);o.start(t);o.stop(t+len)});const n=a.createBufferSource(),k=a.createGain();n.buffer=noise;k.gain.value=.10;n.connect(k).connect(f);n.start(t,.2,len);f.connect(g).connect(bus)}}})();
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};

/* ---------- the giant word ---------- */
const stage=$('.stage'),word=$('.word'),phone=$('.phone'),show=$('.show'),flood=$('.flood');
let current=null,text='Алло?';
function fit(){const cv=fit.c||(fit.c=document.createElement('canvas').getContext('2d'));cv.font='100px Dela, Portfolio';const w=cv.measureText(text).width*.985,small=mob(),call=small?word.classList.contains('up'):stage.classList.contains('call');
 const max=small?innerWidth*.92:innerWidth*(call?.47:.94),cap=small?innerWidth*(call?.105:.27):stage.offsetHeight*(call?.2:.32);const flat=!small&&innerHeight<=520;if(flat){word.style.fontSize=Math.min(innerWidth*(call?.4:.5)/w*100,stage.offsetHeight*(call?.12:.3))+'px';return}word.style.fontSize=Math.min(max/w*100,cap)+'px'}
async function say(t){word.classList.add('off');await wait(calm?0:170);text=t;word.classList.toggle('up',t!=='Алло?');word.replaceChildren(...[...t].map((c,i)=>{const s=document.createElement('span');s.textContent=c;s.style.setProperty('--i',i);return s}));fit();word.offsetWidth;word.classList.remove('off')}
(document.fonts?document.fonts.load('100px Dela','Алло?'):Promise.resolve()).then(fit);onResize.push(()=>{place();fit();if(current!=null){plate(LINES[current].word);if(current>0)size()}});
/* phone layout: the set is laid out big, shown small while it waits, and brought close once it is touched */
function place(){stage.style.height='';if(!mob()){phone.style.removeProperty('--h');return}
 const W=stage.offsetWidth,S=stage.offsetHeight;stage.style.height=S+'px';const D=Math.round(Math.min(W*.80,S*.415)),H=D/.5417,u=H/960,h0=Math.min(W*.8,S*.5);
 phone.style.setProperty('--h',H+'px');stage.style.setProperty('--D',D+'px');
 phone.style.setProperty('--idle',`translate(${W/2-663*h0/960}px,${S*.5-W*.18}px) scale(${h0/H})`);phone.style.setProperty('--near',`translate(${W/2-679*u}px,${S-20-D/2-487.7*u}px)`);
 const hs=Math.max(46,Math.min(56,D*.2));stage.style.setProperty('--hs',hs+'px');stage.style.setProperty('--hx',Math.min(W/2+322*u,W-hs/2-8)-hs/2+'px');stage.style.setProperty('--hy',S-20-D/2+236*u-hs/2+'px');const y0=S-20-D/2-487.7*u;place.seat={W,u,lie:y0+61*u+7,stand:y0+149*u+8};stage.style.setProperty('--seat',place.seat.lie+'px');place.s=h0/H;stage.classList.add('rdy')}
place();

/* ---------- rotary dial ---------- */
const dialEl=$('.dial'),rotor=$('.rotor'),STOP=31,STEP=25.56,deg=d=>-65.5-STEP*((d||10)-1),full=d=>STOP-deg(d);
let g=null,rot=0,spin=0,busy=false,touched=false;
/* ten finger holes that really sink: each one is a cut-out of the dial itself */
const pitBox=$('.pits'),HOLE=[[66.29,84.1],[65.67,15.61],[49.3,12.22],[33.07,16.22],[20.15,26.83],[13.07,41.98],[13.23,58.69],[20.57,73.71],[33.68,84.08],[49.99,87.79]],PW=14.8;
const pits=HOLE.map(([x,y])=>{const p=document.createElement('i'),f=document.createElement('b');p.style.left=x+'%';p.style.top=y+'%';f.style.backgroundImage=`url("${rotor.src}")`;f.style.backgroundPosition=[x,y].map(v=>(v-PW/2)/(100-PW)*100+'%').join(' ');p.append(f);pitBox.append(p);return p});
const press=d=>{pits.forEach((p,i)=>p.classList.toggle('down',i===d));if(mob())return;if(d==null){dialEl.style.transform='';return}const[x,y]=HOLE[d];dialEl.style.transform=`perspective(700px) rotateX(${(50-y)*-.06}deg) rotateY(${(x-50)*-.06}deg)`};
const lift=d=>pits.forEach((p,i)=>p.classList.toggle('up',i===d));
const put=a=>{const k=Math.floor(a/STEP);if(k!==put.k){put.k=k;if(touched)snd.tick(a<rot)}rot=a;rotor.style.transform=`rotate(${a}deg)`;pitBox.style.transform=rotor.style.transform};put.k=0;
function run(from,to,ms,fn=t=>t){const id=++spin;return new Promise(res=>{if(calm){put(to);return res()}const t0=performance.now();(function f(n){if(id!==spin)return res();const t=clamp((n-t0)/ms);put(from+(to-from)*fn(t));t<1?requestAnimationFrame(f):res()})(t0)})}
const back=()=>{const ms=Math.max(120,rot*(mob()?2.2:3.1));if(!calm)snd.whirr(ms/1000);return run(rot,0,ms)};
/* a digit is never lost: a new press interrupts whatever the dial is doing, runs it home and dials */
let job=0;
async function dial(d,keep){const j=++job,old=()=>j!==job;busy=true;g=null;wake();lift(null);press(null);const far=mob()&&!stage.classList.contains('call');if(far){word.classList.add('off');stage.classList.add('call');phone.classList.add('live')}
 if(rot>0&&!(keep&&rot<full(d))){await run(rot,0,Math.min(190,60+rot*.6));if(old())return}
 const m=full(d),from=rot;press(d);await wait(calm||from?0:far?330:mob()?70:150);if(old())return;
 await run(from,m,mob()?160+(m-from)*1.15:200+(m-from)*1.7,t=>t<.5?2*t*t:1-(-2*t+2)**2/2);if(old())return;await land(d,j)}
async function land(d,j){snd.stop();buzz(14);press(null);connect(d);await wait(60);if(j!==job)return;await back();if(j===job)busy=false}
const polar=e=>{const r=dialEl.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;return{a:Math.atan2(y,x)*180/Math.PI,r:Math.hypot(x,y)/r.width}};
const norm=a=>((a+540)%360)-180;
function hit(p){if(p.r<.25||p.r>.52)return null;let best=null,bd=15;for(let d=0;d<10;d++){const x=Math.abs(norm(p.a-deg(d)));if(x<bd){bd=x;best=d}}return best}
dialEl.addEventListener('pointerdown',e=>{if(e.button||g||(mob()&&!stage.classList.contains('call')))return;const p=polar(e),d=hit(p);if(d==null)return;if(busy){audio();snd.press();buzz(8);dial(d);return}wake();audio();dialEl.setPointerCapture(e.pointerId);spin++;g={d,last:p.a,sum:0,moved:0,x:e.clientX,y:e.clientY,touch:e.pointerType==='touch',dy:0};lift(null);press(d);snd.press();buzz(8)});
dialEl.addEventListener('pointermove',e=>{if(!g){if(e.pointerType==='mouse'){const d=busy?null:hit(polar(e));dialEl.style.cursor=d==null?'':'pointer';lift(d)}return}const p=polar(e),dl=norm(p.a-g.last);g.last=p.a;g.dy=e.clientY-g.y;if(g.touch&&p.r<.2)g.thru=1;if(g.thru)return;g.sum=clamp(g.sum+dl,-20,full(g.d)+20);g.moved=Math.max(g.moved,Math.abs(g.sum));put(clamp(g.sum,0,full(g.d)))});
function drop(){if(!g)return;g=null;press(null);const j=++job;busy=true;back().then(()=>{if(j===job)busy=false})}
function up(){if(!g)return;const{d,touch,dy,moved,thru}=g;if(touch&&Math.abs(dy)>44&&(moved<16||thru)){drop();if(dy<0)$('#films').scrollIntoView({behavior:calm?'auto':'smooth'});return}g=null;if(rot>full(d)-16){busy=true;land(d,++job)}else dial(d,true)}
dialEl.addEventListener('pointerleave',()=>{if(!g)lift(null)});dialEl.addEventListener('pointerup',up);dialEl.addEventListener('pointercancel',drop);
/* far away the whole phone is one big target: tap it and it answers */
phone.addEventListener('click',e=>{if(!mob()||stage.classList.contains('call')||e.target.closest('button'))return;const d=hit(polar(e));audio();snd.lift();buzz(10);dial(d==null?1+Math.floor(Math.random()*9):d)});
$$('[data-dial]').forEach(b=>b.onclick=()=>{if(!b.closest('.stage'))scrollTo({top:0,behavior:calm?'auto':'smooth'});const go=()=>dial(+b.dataset.dial);b.closest('.stage')?go():setTimeout(go,calm?0:650)});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||$('dialog').open)return;if(/^\d$/.test(e.key)&&scrollY<innerHeight*.6)dial(+e.key);if(e.key==='Escape'&&current!=null)hang()});
$('.hang').onclick=()=>{wake();hang()};
$('.lucky').onclick=()=>{let n;do n=1+Math.floor(Math.random()*9);while(n===current);snd.button();dial(n)};
$('.hs').onclick=()=>{if($('.hs').dataset.skip)return;audio();wake();if(current==null){snd.lift();dial(1+Math.floor(Math.random()*9))}else hang()};

/* ---------- call: colour floods out of the dial, picture opens through its ten holes ---------- */
let call=0,item=null;
function paint(c,ink){const r=dialEl.getBoundingClientRect(),s=stage.getBoundingClientRect(),x=r.left-s.left+r.width/2,y=r.top-s.top+r.height/2,R=Math.hypot(Math.max(x,s.width-x),Math.max(y,s.height-y));flood.style.background=c;
 stage.style.setProperty('--on',ink?'#17130d':'#fff');const end=()=>{stage.style.setProperty('--ground',c);flood.style.clipPath='circle(0)'};if(calm)return end();
 paint.a&&paint.a.cancel();if(mob()){flood.style.cssText=`background:${c};clip-path:none;inset:auto;width:128px;height:128px;border-radius:50%;left:${x-64}px;top:${y-64}px;transform:scale(0)`;paint.a=flood.animate([{transform:'scale(.05)'},{transform:`scale(${R/60})`}],{duration:520,easing:'cubic-bezier(.5,0,.2,1)'});paint.a.onfinish=()=>stage.style.setProperty('--ground',c);return}flood.style.cssText=`background:${c}`;paint.a=flood.animate([{clipPath:`circle(0px at ${x}px ${y}px)`},{clipPath:`circle(${R}px at ${x}px ${y}px)`}],{duration:750,easing:'cubic-bezier(.6,0,.2,1)'});paint.a.onfinish=end}
function holes(el,ms=1150){if(calm)return;if(mob()){el.animate([{transform:'translateY(-54px) rotate(-5deg)',opacity:0},{opacity:1,offset:.35},{transform:'translateY(5px) rotate(1.2deg)',offset:.62},{transform:'translateY(-3px) rotate(-.5deg)',offset:.82},{transform:'none',opacity:1}],{duration:520,easing:'ease-out'});return}const id=call,t0=performance.now();(function f(n){const t=clamp((n-t0)/ms),w=el.offsetWidth,h=el.offsetHeight,m=Math.min(w,h),D=Math.hypot(w,h);if(t>=1||id!==call){el.style.clipPath='';return}
 const r=m*.085*ease(t/.35)+D*.62*clamp((t-.42)/.58)**2.4,q=m*(.33+.1*t),a0=-1.14+(1-ease(t))*4.2;let p='';for(let i=0;i<10;i++){const a=a0-i*.446,x=w/2+Math.cos(a)*q,y=h/2+Math.sin(a)*q;p+=`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`}
 el.style.clipPath=`path("${p}")`;requestAnimationFrame(f)})(t0)}
function size(){const el=$('.media',show);if(!el)return;
 if(mob()){const{W,u,lie,stand}=place.seat,ar=item.w/item.h,flat=ar>1.05,seat=flat?lie:stand,a=flat?ar:Math.max(.66,ar),H=seat-64,w=Math.min(flat?W*.92:372*u,H*a),h=w/a;el.style.cssText+=`;position:absolute;width:${w}px;height:${h}px;left:${(W-w)/2}px;top:${seat-h}px`;return}
 el.style.position=el.style.left=el.style.top='';const cs=show.getBoundingClientRect(),W=cs.width,H=cs.height,a=item.w/item.h,w=Math.min(W,H*a);el.style.width=w+'px';el.style.height=w/a+'px';}
/* the white centre of the dial carries the name, the way old sets carried their number */
function plate(t){const p=$('.disc');p.textContent=t;if(!mob()||!t)return;const cv=fit.c;cv.font='100px Dela, Portfolio';p.style.fontSize=Math.min(30,parseFloat(stage.style.getPropertyValue('--D'))*.45/cv.measureText(t).width*100)+'px';if(!calm)p.animate([{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.34,1.5,.5,1)'})}
async function connect(d){const id=++call,L=LINES[d];current=d;stage.classList.add('call');phone.classList.add('live');cord.kick();$$('.keys button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.dial===d)));$('.tag').textContent=d?'№ '+d:'@DanilaNS';
 paint(L.c,L.ink);say(L.word);plate(L.word);show.replaceChildren();snd.line();
 if(!d){const c=document.createElement('div');c.className='card';c.innerHTML=`<p class="big">@DanilaNS</p><div class="row"><a class="pill" style="background:var(--red)" href="${TG}" target="_blank" rel="noopener">Написать в Telegram</a></div>`;show.append(c);if(!calm)c.animate([{transform:'translateY(60px) rotate(5deg)',opacity:0},{transform:'none',opacity:1}],{duration:700,easing:'cubic-bezier(.34,1.5,.5,1)'});return}
 const m=item=M[L.m],b=document.createElement('button');b.className='media';b.setAttribute('aria-label','Открыть: '+m.t);let e;
 if(isVid(m)){e=document.createElement('video');e.muted=e.loop=e.playsInline=true;e.poster=`thumbs/${m.i}-960.webp`;e.src=mob()?`media/${m.i}-m.mp4`:`media/${m.i}.mp4`}else{e=new Image();e.alt=m.t;e.src=`thumbs/${m.i}-960.webp`}
 b.append(e);b.onclick=()=>open(L.m,[1,2,3,4,5,6,7,8,9].map(n=>LINES[n].m));
 b.style.visibility='hidden';show.append(b);size();
 if(!isVid(m)&&e.decode)await Promise.race([e.decode().catch(()=>{}),wait(2500)]);await wait(calm?0:180);if(id!==call)return;b.style.visibility='';holes(b);if(isVid(m)){if(!calm)e.play().catch(()=>{})}else if(!mob()){const hi=new Image();hi.src=`media/${m.i}.jpg`;(hi.decode?hi.decode():Promise.resolve()).then(()=>{if(id===call)e.src=hi.src}).catch(()=>{})}}
function hang(){call++;job++;g=null;press(null);if(rot>0){const j=job;busy=true;back().then(()=>{if(j===job)busy=false})}else busy=false;current=null;item=null;plate('');show.replaceChildren();stage.classList.remove('call');phone.classList.remove('live');cord.kick();$('.tag').textContent='';$$('.keys button').forEach(b=>b.setAttribute('aria-pressed','false'));snd.hang();paint('#86b3e6',true);say('Алло?')}

/* the phone rings until someone answers */
function wake(){touched=true;pits.forEach(p=>p.classList.remove('demo'));phone.classList.remove('ring')}
let ringN=0;if(!calm)setInterval(()=>{if(touched||document.hidden||scrollY>200)return;if(mob()&&++ringN%2)return;phone.classList.remove('ring');phone.offsetWidth;phone.classList.add('ring');pits.forEach((p,i)=>{p.classList.remove('demo');p.offsetWidth;p.style.animationDelay=900+((i||10)-1)*85+'ms';p.classList.add('demo')});if(!coarse)cord.kick()},4200);

/* ---------- films ---------- */
const films=$$('.film'),hover=matchMedia('(hover:hover) and (pointer:fine)').matches;
const on=f=>{const v=$('video',f);if(mob())films.forEach(x=>x!==f&&off(x));if(!v.src)v.src=mob()?v.dataset.src.replace('.mp4','-m.mp4'):v.dataset.src;const p=v.play();p&&p.then(()=>f.classList.add('on')).catch(()=>{})},off=f=>{$('video',f).pause();f.classList.remove('on')};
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
function draw(){const m=M[seq[at]];let e;if(isVid(m)){e=document.createElement('video');e.controls=e.playsInline=true;e.poster=`thumbs/${m.i}-960.webp`;e.src=`media/${m.i}.mp4`}else{e=new Image();e.alt=m.t;e.src=`media/${m.i}.jpg`}vm.replaceChildren(e);$('.vb p').textContent=`${at+1} / ${seq.length}`;if(isVid(m))e.play().catch(()=>{})}
function open(k,list){from=document.activeElement;seq=list;at=Math.max(0,list.indexOf(k));$$('.show video').forEach(v=>v.pause());draw();dlg.showModal()}
const step=n=>{at=(at+n+seq.length)%seq.length;draw()};$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);$('#close').onclick=()=>dlg.close();
dlg.addEventListener('close',()=>{vm.replaceChildren();if(!calm)$$('.show video').forEach(v=>v.play().catch(()=>{}));from&&from.focus({preventScroll:true})});{let x=null,y=0;vm.addEventListener('touchstart',e=>{x=e.touches.length===1?e.touches[0].clientX:null;y=e.touches[0].clientY},{passive:true});vm.addEventListener('touchend',e=>{if(x==null)return;const t=e.changedTouches[0],dx=t.clientX-x,dy=t.clientY-y;x=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4)step(dx<0?1:-1);else if(dy>90&&dy>Math.abs(dx)*1.4)dlg.close()})}
dlg.onclick=e=>{if(e.target===vm)dlg.close()};dlg.onkeydown=e=>{if(e.target.tagName==='VIDEO')return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)};

/* ---------- mini phone, copy ---------- */
{const seen=new Set([stage]),io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));$('.mini').classList.toggle('in',!seen.size)});io.observe(stage);io.observe($('.call-me'))}

/* ---------- coiled cord: a real helix, lit in WebGL, hung on a small rope simulation ---------- */
const cord=(()=>{
 const cv=$('.cord'),hsEl=$('.hs'),A=$('.ma'),B=$('.mb'),X0=-420,Y0=-640,CW=1400,CH=1650,K=22,LEN=930,END=[300,812];
 const edge=y=>y<110?360:y<435?360-(y-110)*.2:y<750?295-(y-435)*.147:246;
 let U=1,gl=null,ctx=null,pr,uN,uS,cnt=0,P=[],raf=0,quiet=0,seen=true,last=0,acc=0;
 const VS=`precision highp float;attribute vec2 a;uniform vec2 N[${K}];uniform vec4 S;uniform float Q;varying vec3 n;varying vec3 q;varying vec2 w;
vec2 cr(float u){float f=clamp(u,0.,1.)*${K-1}.;float i=min(floor(f),${K-2}.);float t=f-i;int k=int(i);vec2 p1=N[k],p2=N[k+1];vec2 p0=k>0?N[k-1]:2.*p1-p2;vec2 p3=k<${K-2}?N[k+2]:2.*p2-p1;
return .5*((2.*p1)+(p2-p0)*t+(2.*p0-5.*p1+4.*p2-p3)*t*t+(3.*p1-p0-3.*p2+p3)*t*t*t);}
float env(float u){return smoothstep(.035,.085,u)*smoothstep(.0,.06,1.-u);}
vec3 hx(float u){vec2 c=cr(u),d=normalize(cr(u+.004)-cr(u-.004));float f=6.2831853*(u*25.+.2);float R=33.*env(u);return vec3(c+vec2(-d.y,d.x)*cos(f)*R,sin(f)*R);}
void main(){float u=a.x,t=a.y;vec3 c=hx(u),T=normalize(hx(u+.0008)-hx(u-.0008));vec3 ax=vec3(cr(u),0.);vec3 r=c-ax;float e=env(u);
vec3 e1=mix(vec3(0.,0.,1.),r/max(length(r),.001),step(.02,e));e1=normalize(e1-T*dot(e1,T));vec3 e2=cross(T,e1);
float boot=1.-smoothstep(.028,.042,u);float rad=15.5+boot*(6.5+1.6*sin(u*1500.));
n=e1*cos(t)+e2*sin(t);vec3 p=c+n*rad;q=vec3(cos(t)*e,sin(t)*e,c.z);w=vec2(u,p.x);
vec2 s=vec2(p.x+p.z*.06,p.y+p.z*.3);gl_Position=vec4((s-S.xy)/S.zw*2.-1.,-p.z/400.,1.);gl_Position.y*=-1.;}`;
 const FS=`precision highp float;varying vec3 n;varying vec3 q;varying vec2 w;uniform float Q;
void main(){vec3 N=normalize(n);vec3 r=reflect(vec3(0.,0.,-1.),N);
float d=max(dot(N,normalize(vec3(-.45,-.75,.55))),0.);
float ao=mix(.12,1.,smoothstep(-.95,.45,q.x))*(1.-.62*q.y*q.y*Q)*mix(.4,1.,smoothstep(-34.,14.,q.z));
float win=smoothstep(.50,.66,-r.y)*(1.-smoothstep(.90,.99,-r.y))*smoothstep(-.62,-.42,r.x)*(1.-smoothstep(.12,.34,r.x));
float hot=pow(max(dot(r,normalize(vec3(-.42,-.72,.55))),0.),70.);
float sky=smoothstep(.0,1.,-r.y)*.10;float fr=pow(1.-max(N.z,0.),3.);
vec3 c=vec3(.016,.015,.015)+d*vec3(.050,.048,.047)+sky*vec3(.75,.85,1.)+win*vec3(.40,.41,.43)+hot*vec3(.55);
c+=fr*(vec3(.10,.12,.15)*max(-N.x,0.)+vec3(.34,.20,.03)*max(N.x,0.)*smoothstep(-40.,240.,w.y)*.7);
c*=ao;gl_FragColor=vec4(pow(c,vec3(.80)),1.);}`;
 try{gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true})}catch(e){}
 function init(){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('link');gl.useProgram(pr);
  const R=900,M=14,v=[],ix=[];for(let i=0;i<=R;i++)for(let j=0;j<=M;j++)v.push(i/R,j/M*Math.PI*2);for(let i=0;i<R;i++)for(let j=0;j<M;j++){const p=i*(M+1)+j;ix.push(p,p+1,p+M+1,p+1,p+M+2,p+M+1)}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.linkProgram(pr);gl.useProgram(pr);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.enable(gl.DEPTH_TEST);uN=gl.getUniformLocation(pr,'N');uS=gl.getUniformLocation(pr,'S');cnt=ix.length}
 if(gl)try{init()}catch(e){console.warn(e);gl=null}
 if(!gl){const c2=cv.cloneNode();cv.replaceWith(c2);ctx=c2.getContext('2d')}
 const el=()=>$('.cord');
 cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{try{init();size();draw();kick()}catch(e){}});
 function size(){U=phone.offsetWidth/1254;const k=Math.min(devicePixelRatio||1,2)*U*(mob()?(place.s||1)*1.15:1),c=el();c.width=Math.round(CW*k);c.height=Math.round(CH*k);if(gl)gl.viewport(0,0,c.width,c.height)}
 /* handset end in phone units, whatever css is doing to it */
 function anchor(){const r=phone.getBoundingClientRect(),k=1254/r.width,f=m=>{const b=m.getBoundingClientRect();return[(b.left+b.width/2-r.left)*k,(b.top+b.height/2-r.top)*k]};return[f(A),f(B)]}
 let a=[0,0],dir=[-1,.3],rest=LEN/(K-1);
 function read(){const[o,i]=anchor(),dx=o[0]-i[0],dy=o[1]-i[1],l=Math.hypot(dx,dy)||1,mv=Math.hypot(o[0]-a[0],o[1]-a[1]);a=o;dir=[dx/l,dy/l];const D=Math.hypot(a[0]-END[0],a[1]-END[1]);rest=Math.max(LEN,D*1.13)/(K-1);return mv}
 function reset(){read();P=[];for(let i=0;i<K;i++){const t=i/(K-1),x=a[0]+(END[0]-a[0])*t-Math.sin(t*Math.PI)*170,y=a[1]+(END[1]-a[1])*t+Math.sin(t*Math.PI)*60;P.push([x,y,x,y])}for(let i=0;i<500;i++)step()}
 function step(){let e=0;for(let i=2;i<K-2;i++){const p=P[i],vx=(p[0]-p[2])*.982,vy=(p[1]-p[3])*.982;p[2]=p[0];p[3]=p[1];p[0]+=vx;p[1]+=vy+.24;e+=vx*vx+vy*vy}
  const pin=()=>{P[0][0]=a[0];P[0][1]=a[1];P[1][0]=a[0]+dir[0]*rest;P[1][1]=a[1]+dir[1]*rest;P[K-1][0]=END[0];P[K-1][1]=END[1];P[K-2][0]=END[0]-rest;P[K-2][1]=END[1]+6};
  for(let n=0;n<14;n++){pin();for(let i=0;i<K-1;i++){const p=P[i],q=P[i+1],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,f=(l-rest)/l*.5;p[0]+=dx*f;p[1]+=dy*f;q[0]-=dx*f;q[1]-=dy*f}
   for(let i=0;i<K-2;i++){const p=P[i],q=P[i+2],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,m=rest*1.92;if(l<m){const f=(l-m)/l*.34;p[0]+=dx*f;p[1]+=dy*f;q[0]-=dx*f;q[1]-=dy*f}}
   for(let i=3;i<K-3;i++){const p=P[i];if(p[1]>860)p[1]=860;const x=edge(p[1])-44;if(a[0]<330&&p[1]>90&&p[0]>x)p[0]+=(x-p[0])*.5}}
  pin();return e}
 function draw(){if(gl){const f=new Float32Array(K*2);P.forEach((p,i)=>{f[i*2]=p[0];f[i*2+1]=p[1]});gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2fv(uN,f);gl.uniform4f(uS,X0,Y0,CW,CH);gl.uniform1f(gl.getUniformLocation(pr,'Q'),clamp(1.5-(rest*(K-1)/LEN-1)*3-.5,.25,1));gl.drawElements(gl.TRIANGLES,cnt,gl.UNSIGNED_SHORT,0)}
  else{const c=el(),k=c.width/CW;ctx.setTransform(k,0,0,k,-X0*k,-Y0*k);ctx.clearRect(X0,Y0,CW,CH);ctx.lineCap='round';for(let i=0;i<K-1;i++)for(let j=0;j<2;j++){const t=j/2,p=P[i],q=P[i+1],x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t,g=Math.atan2(q[1]-p[1],q[0]-p[0])+1.3,s=i<1?6:33;for(const[w,col,o]of[[30,'#0b0a0a',0],[20,'#1f1e1e',-3],[4,'#8b8d91',-8]]){ctx.lineWidth=w;ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(x-Math.cos(g)*s,y-Math.sin(g)*s+o);ctx.lineTo(x+Math.cos(g)*s*(w<5?.2:1),y+Math.sin(g)*s*(w<5?.2:1)+o);ctx.stroke()}}}}
 function loop(t){raf=0;if(!seen||document.hidden)return;const mv=read();acc=Math.min(acc+(t-last)/1000,.05);last=t;let e=0;while(acc>1/120){e=step();acc-=1/120}draw();quiet=e<.02&&mv<.02?quiet+1:0;if(quiet<30)raf=requestAnimationFrame(loop)}
 function kick(){if(mob())return;quiet=0;if(calm){setTimeout(()=>{reset();draw()},40);return}if(!raf&&seen){last=performance.now();raf=requestAnimationFrame(loop)}}
 size();reset();draw();kick();
 const still=()=>{if(mob()&&stage.classList.contains('call'))return;size();reset();draw();kick()};onResize.push(still);mqm.addEventListener('change',still);document.addEventListener('visibilitychange',()=>{if(mob()){if(!document.hidden)draw()}else kick()});
 new IntersectionObserver(es=>{seen=es[0].isIntersecting;if(seen)kick()}).observe(stage);
 return{kick,get P(){return P}}})();

/* pull the handset with the mouse: the cord stretches after it */
{const h=$('.hs');let s=null;h.addEventListener('pointerdown',e=>{if(e.button||e.pointerType!=='mouse')return;s={x:e.clientX,y:e.clientY,m:0};h.setPointerCapture(e.pointerId)});
h.addEventListener('pointermove',e=>{if(!s)return;let x=e.clientX-s.x,y=e.clientY-s.y;const l=Math.hypot(x,y),lim=innerHeight*.3;s.m=Math.max(s.m,l);if(s.m<6)return;if(l>0){const k=lim*(1-Math.exp(-l/lim))/l;x*=k;y*=k}h.classList.add('pull');h.style.translate=`${x}px ${y}px`;h.style.rotate=x*.03+'deg';cord.kick()});
const end=()=>{if(!s)return;const m=s.m;s=null;h.classList.remove('pull');h.style.translate=h.style.rotate='';cord.kick();if(m>=6){h.dataset.skip=1;setTimeout(()=>delete h.dataset.skip,0);if(m>70&&current==null){wake();snd.lift();dial(1+Math.floor(Math.random()*9))}}};
h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end)}

/* phone extras: swipe the picture for the next number, stop the clip when it is off screen, warm up pictures */
{let x=null,y=0;show.addEventListener('touchstart',e=>{x=e.touches.length===1?e.touches[0].clientX:null;y=e.touches[0].clientY},{passive:true});
show.addEventListener('touchend',e=>{if(x==null||!current)return;const t=e.changedTouches[0],dx=t.clientX-x,dy=t.clientY-y;x=null;if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.5)dial((current-1+(dx<0?1:8))%9+1)})}
new IntersectionObserver(es=>$$('.show video').forEach(v=>es[0].isIntersecting?v.play().catch(()=>{}):v.pause())).observe(stage);
if(mob())addEventListener('load',()=>setTimeout(()=>{for(let n=1;n<10;n++){const m=M[LINES[n].m];new Image().src=`thumbs/${m.i}-960.webp`}},1800));
