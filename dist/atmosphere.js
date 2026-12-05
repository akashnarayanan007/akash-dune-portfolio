// Progressive motion enhancement; native scrolling and pointer remain unchanged.
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer:fine)');
const enabled=()=>!reduced.matches&&!document.body.classList.contains('still');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cursor=document.createElement('div');cursor.className='spice-cursor';cursor.setAttribute('aria-hidden','true');document.body.append(cursor);
const trail=document.createElement('canvas');trail.className='spice-wake';trail.setAttribute('aria-hidden','true');document.body.append(trail);const ctx=trail.getContext('2d');
let w=0,h=0,raf=0,last=0,mx=0,my=0,cx=0,cy=0,visible=false,wake=[],target=null;
const stages=[...document.querySelectorAll('.film-stage')];
const sections=[...document.querySelectorAll('.chapter')];
const headingObserver=new IntersectionObserver(entries=>entries.forEach(e=>{e.target.classList.toggle('motion-visible',e.isIntersecting);}),{threshold:.18});
for(const el of document.querySelectorAll('.section-heading h2,.portrait-panel,.credentials,.recognition,.resume-links,.contact-paths,.direct-contact')){el.classList.add('editorial-reveal');headingObserver.observe(el);}
const activity=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('ambient-active',e.isIntersecting)));document.querySelectorAll('.film-stage,.craft-marquee').forEach(el=>activity.observe(el));
for(const stage of stages){const light=document.createElement('div');light.className='atmosphere-light';light.setAttribute('aria-hidden','true');stage.append(light);}
function size(){w=innerWidth;h=innerHeight;const d=Math.min(devicePixelRatio||1,1.5);trail.width=w*d;trail.height=h*d;ctx.setTransform(d,0,0,d,0,0);schedule();}
function schedule(){if(!raf&&!document.hidden&&enabled())raf=requestAnimationFrame(frame);}
function frame(now){raf=0;const dt=Math.min((now-(last||now))/1000,.05);last=now;if(!enabled())return;cx+=(mx-cx)*Math.min(1,dt*14);cy+=(my-cy)*Math.min(1,dt*14);cursor.style.transform=`translate3d(${cx}px,${cy}px,0)`;
ctx.clearRect(0,0,w,h);wake=wake.filter(p=>p.life>0);for(const p of wake){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=3*dt;ctx.globalAlpha=Math.max(0,p.life/p.max)*.5;ctx.fillStyle='#e8c48c';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();}ctx.globalAlpha=1;
for(const section of sections){const r=section.getBoundingClientRect();if(r.bottom<0||r.top>h)continue;section.style.setProperty('--chapter-drift',clamp((h*.5-r.top-r.height*.5)*.035,-30,30)+'px');}
for(const stage of stages){const r=stage.getBoundingClientRect();if(r.bottom<0||r.top>h)continue;stage.style.setProperty('--gaze-x',((cx/w-.5)*12)+'px');stage.style.setProperty('--gaze-y',((cy/h-.5)*8)+'px');}
if(wake.length||(visible&&Math.hypot(mx-cx,my-cy)>.2))schedule();}
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!fine.matches||!enabled())return;const dx=e.clientX-mx,dy=e.clientY-my;mx=e.clientX;my=e.clientY;if(!visible){cx=mx;cy=my;}visible=true;cursor.classList.add('visible');const over=e.target.closest('a,button,summary');cursor.classList.toggle('interactive',!!over);if(Math.hypot(dx,dy)>3){for(let i=0;i<2;i++){const life=.45+Math.random()*.4;wake.push({x:mx,y:my,vx:-dx*.5+(Math.random()-.5)*15,vy:-dy*.5-10,r:.4+Math.random()*.9,life,max:life});}if(wake.length>70)wake.splice(0,wake.length-70);}
const card=e.target.closest('.project-art,.expertise-grid article,.portrait-frame');if(target&&target!==card){target.style.removeProperty('--hot-x');target.style.removeProperty('--hot-y');}target=card;if(card){const r=card.getBoundingClientRect();card.style.setProperty('--hot-x',100*(mx-r.left)/r.width+'%');card.style.setProperty('--hot-y',100*(my-r.top)/r.height+'%');}schedule();},{passive:true});
document.addEventListener('pointerleave',()=>{visible=false;cursor.classList.remove('visible');});
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',size);
function reset(){if(!enabled()){cancelAnimationFrame(raf);raf=0;wake=[];ctx.clearRect(0,0,w,h);cursor.classList.remove('visible');for(const el of [...sections,...stages]){el.style.removeProperty('--chapter-drift');el.style.removeProperty('--gaze-x');el.style.removeProperty('--gaze-y');}}else schedule();}
reduced.addEventListener('change',reset);new MutationObserver(reset).observe(document.body,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('page-hidden',document.hidden);last=0;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else schedule();});size();
