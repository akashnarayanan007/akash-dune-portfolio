// Continuous spice currents. All decoration yields to native scrolling and motion preferences.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const canvas=document.createElement('canvas');canvas.className='spice-current';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
const ctx=canvas.getContext('2d');
let width=0,height=0,frame=0,last=0,time=0,points=[],scrollEnergy=0,lastScroll=scrollY;
const enabled=()=>!document.hidden&&!reduced.matches&&!document.body.classList.contains('still');
function resize(){width=innerWidth;height=innerHeight;const d=Math.min(devicePixelRatio||1,1.25);canvas.width=width*d;canvas.height=height*d;ctx?.setTransform(d,0,0,d,0,0);points=Array.from({length:width<700?65:150},()=>({x:Math.random()*width,y:Math.random()*height,z:.3+Math.random()*.7,phase:Math.random()*6.28}));start();}
function start(){if(ctx&&enabled()&&!frame)frame=requestAnimationFrame(draw);}
function draw(now){frame=0;if(!enabled())return;const dt=Math.min((now-(last||now))/1000,.04);last=now;time+=dt;scrollEnergy*=Math.exp(-dt*3);ctx.clearRect(0,0,width,height);
for(const p of points){const x=p.x,y=p.y;const angle=-.6+Math.sin(y/height*5+time*.16+p.phase*.15)*.65;const speed=(10+scrollEnergy*75)*p.z;p.x+=Math.cos(angle)*speed*dt;p.y+=Math.sin(angle)*speed*dt-dt*3;ctx.strokeStyle=`rgba(228,193,128,${.08+p.z*.16})`;ctx.lineWidth=.4+p.z*.55;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(p.x+Math.cos(angle)*(1+scrollEnergy*12)*p.z,p.y+Math.sin(angle)*(1+scrollEnergy*12)*p.z);ctx.stroke();if(p.x>width+10){p.x=-10;p.y=Math.random()*height;}if(p.y<-10)p.y=height+10;if(p.y>height+10)p.y=-10;}
frame=requestAnimationFrame(draw);}
addEventListener('scroll',()=>{scrollEnergy=Math.min(2,scrollEnergy+Math.abs(scrollY-lastScroll)/600);lastScroll=scrollY;start();},{passive:true});
function reset(){cancelAnimationFrame(frame);frame=0;last=0;if(!enabled())ctx?.clearRect(0,0,width,height);else start();}
new MutationObserver(reset).observe(document.body,{attributes:true,attributeFilter:['class']});reduced.addEventListener('change',reset);document.addEventListener('visibilitychange',reset);addEventListener('resize',resize);resize();
// Repeatable staggered reveals for project collections, with content visible by default.
const reveal=new IntersectionObserver(entries=>{for(const e of entries)e.target.classList.toggle('kinetic-visible',e.isIntersecting);},{threshold:.08});
const cards=[...document.querySelectorAll('.project-art,.expertise-grid article')];cards.forEach((el,i)=>{el.classList.add('kinetic-card');el.style.setProperty('--reveal-delay',(i%3)*65+'ms');reveal.observe(el);});
for(const stage of document.querySelectorAll('.film-stage')){const veil=document.createElement('div');veil.className='cinema-veil';veil.setAttribute('aria-hidden','true');stage.append(veil);}
// Tilt uses a separate CSS transform axis so existing reveal/zoom choreography survives.
if(matchMedia('(pointer:fine)').matches){for(const card of document.querySelectorAll('.project-art')){card.addEventListener('pointermove',e=>{if(!enabled())return;const r=card.getBoundingClientRect();card.style.setProperty('--tilt-x',((e.clientY-r.top)/r.height-.5)*-5+'deg');card.style.setProperty('--tilt-y',((e.clientX-r.left)/r.width-.5)*6+'deg');});card.addEventListener('pointerleave',()=>{card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg');});}}
