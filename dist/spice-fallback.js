// Lightweight fallback for disabled or unavailable WebGL.
const old=document.querySelector('#dune3d');const canvas=document.createElement('canvas');canvas.id='dune3d';old.replaceWith(canvas);const ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let w=0,h=0,frame=0,last=0,time=0,formation=0;
let seed=19791;const random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
const grains=Array.from({length:1100},()=>({x:random(),y:random(),z:random(),p:random()*Math.PI*2}));
function request(){if(!frame&&!document.hidden)frame=requestAnimationFrame(draw);}
function resize(){w=innerWidth;h=innerHeight;const d=Math.min(devicePixelRatio||1,1.5);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);request();}
function draw(now){frame=0;const dt=Math.min((now-(last||now))/1000,.05);last=now;const still=document.body.classList.contains('still')||reduced.matches;const about=document.body.dataset.region==='about',target=about?1:0;formation=still?target:formation+(target-formation)*Math.min(1,dt*2.5);if(!still)time+=dt;
ctx.clearRect(0,0,w,h);const work=document.body.dataset.region==='work';const color=work?'220,220,220':about?'139,211,183':'240,166,66';ctx.fillStyle=`rgb(${color})`;const count=w<700?500:grains.length;
for(let i=0;i<count;i++){const p=grains[i];const phi=p.x*Math.PI*2+time*.11,theta=Math.acos(p.y*2-1),radius=Math.min(w*.22,h*.30);const z=Math.sin(theta)*Math.sin(phi);const sx=w*(w<700?.5:.24)+Math.sin(theta)*Math.cos(phi)*radius,sy=h*.39+Math.cos(theta)*radius;
let x=p.x*w+Math.sin(time*.2+p.p+p.y*7)*30,y=((p.y*h-time*(8+p.z*20)-scrollY*(.05+p.z*.15))%h+h)%h;x=x*(1-formation)+sx*formation;y=y*(1-formation)+sy*formation;ctx.globalAlpha=(.12+p.z*.35)*(1-formation)+(.12+(z+1)*.25)*formation;ctx.beginPath();ctx.arc(x,y,.5+p.z*.9,0,Math.PI*2);ctx.fill();}
ctx.globalAlpha=1;if(!still)request();}
addEventListener('resize',resize);addEventListener('scroll',request,{passive:true});addEventListener('worldchange',request);new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['class','data-region']});reduced.addEventListener('change',request);document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(frame);frame=0;}else request();});resize();
