/* Scroll-directed, original Arrakis sequences, reconstructed from the supplied motion reference. */
import * as THREE from './vendor/three.module.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const paused=()=>reduced.matches||document.body.classList.contains('still');
const pointer={x:0,y:0};
addEventListener('pointermove',e=>{pointer.x=e.clientX/innerWidth*2-1;pointer.y=e.clientY/innerHeight*2-1;},{passive:true});
let randomSeed=8214;const random=()=>((randomSeed=randomSeed*16807%2147483647)-1)/2147483646;
const particles=Array.from({length:1800},()=>({a:random()*Math.PI*2,b:random()*Math.PI*2,r:random(),z:random(),size:random()}));
function explorer(){
 const group=new THREE.Group();const cloth=new THREE.MeshStandardMaterial({color:0x806748,roughness:.92,metalness:.08,side:THREE.DoubleSide});
 const dark=new THREE.MeshStandardMaterial({color:0x171a19,metalness:.55,roughness:.34});const bronze=new THREE.MeshStandardMaterial({color:0xb7a07b,metalness:.65,roughness:.3});
 const add=(geo,mat,x,y,z,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);group.add(m);return m;};
 add(new THREE.CapsuleGeometry(.31,.65,6,12),dark,0,1.15,0,1.35,1, .7);
 add(new THREE.SphereGeometry(.33,20,16),cloth,0,1.94,0,1.14,1.15,1.05);
 add(new THREE.SphereGeometry(.26,20,12),dark,0,1.94,.17,1,.65,.65);
 const eyes=new THREE.MeshBasicMaterial({color:0x79cdf0});add(new THREE.BoxGeometry(.29,.022,.02),eyes,0,1.99,.348);
 for(const side of [-1,1]){const arm=add(new THREE.CapsuleGeometry(.11,.6,4,10),cloth,side*.43,1.16,0);arm.rotation.z=side*.15;add(new THREE.SphereGeometry(.12,10,8),dark,side*.50,.73,.02);add(new THREE.CapsuleGeometry(.14,.68,4,10),dark,side*.2,.45,0);add(new THREE.BoxGeometry(.25,.16,.4),dark,side*.2,.03,.09);}
 const cloakGeo=new THREE.CylinderGeometry(.35,.76,1.65,32,12,true,Math.PI*.28,Math.PI*1.44);const pos=cloakGeo.attributes.position;
 for(let i=0;i<pos.count;i++){const y=pos.getY(i),x=pos.getX(i);pos.setZ(i,pos.getZ(i)+Math.sin(x*25+y*2)*.045*(1-y*.4));}cloakGeo.computeVertexNormals();add(cloakGeo,cloth,0,1.05,-.10);
 for(let i=0;i<4;i++)add(new THREE.BoxGeometry(.49,.055,.08),bronze,0,1.42-i*.13,.24);
 add(new THREE.TorusGeometry(.2,.025,8,24,Math.PI*1.4),bronze,.16,1.64,.25).rotation.z=-.5;
 return group;
}
function buildWorld(canvas,kind){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.4));renderer.setClearColor(0x060707);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
 const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x070907,.022);const camera=new THREE.PerspectiveCamera(55,1,.1,250);
 scene.add(new THREE.HemisphereLight(0xaadbd5,0x171008,1.6));const key=new THREE.DirectionalLight(0xffd7a0,4);key.position.set(2,6,4);scene.add(key);const rim=new THREE.PointLight(0x7edbdb,65,40,2);rim.position.set(-3,4,1);scene.add(rim);
 const person=explorer();scene.add(person);
 const rockMaterial=new THREE.MeshStandardMaterial({color:0x82745b,roughness:.62,metalness:.45});
 const count=innerWidth<700?320:720;const rocks=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),rockMaterial,count);rocks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(rocks);const dummy=new THREE.Object3D();
 const particleGeometry=new THREE.BufferGeometry();const xyz=new Float32Array(particles.length*3);particleGeometry.setAttribute('position',new THREE.BufferAttribute(xyz,3));
 const dust=new THREE.Points(particleGeometry,new THREE.PointsMaterial({color:0xe7b772,size:.035,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(dust);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100,100,100),new THREE.MeshStandardMaterial({color:0x4b4333,roughness:.93,metalness:.1}));ground.rotation.x=-Math.PI/2;const verts=ground.geometry.attributes.position;
 for(let i=0;i<verts.count;i++){let x=verts.getX(i),y=verts.getY(i);let ridge=Math.pow(Math.abs(x)/30,1.5)*4;verts.setZ(i,ridge*(.65+.35*Math.sin(y*.3+x*.2))+Math.sin(x*.5+y*.4)*.12);}ground.geometry.computeVertexNormals();ground.position.y=-.1;scene.add(ground);
 const beam=new THREE.Mesh(new THREE.ConeGeometry(2.8,17,48,1,true),new THREE.MeshBasicMaterial({color:0xbbe9cf,transparent:true,opacity:.065,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));beam.position.set(0,8,0);scene.add(beam);
 const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.38,2),new THREE.MeshStandardMaterial({color:0xffe1a5,emissive:0xffba51,emissiveIntensity:3,metalness:.5,roughness:.2}));core.position.set(0,5,0);scene.add(core);const coreLight=new THREE.PointLight(0xffcd83,75,28,2);coreLight.position.copy(core.position);scene.add(coreLight);
 const tunnel=new THREE.Group();scene.add(tunnel);const frameMaterial=new THREE.MeshStandardMaterial({color:0x7a725e,metalness:.9,roughness:.2});const glowMaterial=new THREE.MeshBasicMaterial({color:0xf3aa41});
 const frameGeo=new THREE.BoxGeometry(1,1,1);
 const frameMesh=new THREE.InstancedMesh(frameGeo,frameMaterial,32*8);const lightsMesh=new THREE.InstancedMesh(frameGeo,glowMaterial,32*4);tunnel.add(frameMesh,lightsMesh);
 for(let i=0;i<32;i++){const angle=i*.13;for(let j=0;j<8;j++){const a=j*Math.PI/4+angle;dummy.position.set(Math.cos(a)*5.6,Math.sin(a)*5.6, -i*4);dummy.rotation.set(0,0,a+Math.PI/2);dummy.scale.set(4.7,.08,.15);dummy.updateMatrix();frameMesh.setMatrixAt(i*8+j,dummy.matrix);}for(let j=0;j<4;j++){const a=j*Math.PI/2+angle;dummy.position.set(Math.cos(a)*5.5,Math.sin(a)*5.5,-i*4+.2);dummy.rotation.set(0,0,a);dummy.scale.set(.1,.65,.12);dummy.updateMatrix();lightsMesh.setMatrixAt(i*4+j,dummy.matrix);}}
 const emblems=new THREE.Group();scene.add(emblems);
 for(let i=0;i<14;i++){const shape=i%3===0?new THREE.TorusGeometry(.35,.035,6,36):i%3===1?new THREE.OctahedronGeometry(.33):new THREE.TorusKnotGeometry(.25,.025,48,6,2,3);const mesh=new THREE.Mesh(shape,new THREE.MeshStandardMaterial({color:i%2?0xd8b875:0x85c8d8,metalness:.8,roughness:.2,emissive:i%2?0x523312:0x123944,emissiveIntensity:.6}));emblems.add(mesh);}
 function size(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 function draw(p,t,still){
 const mx=still?0:pointer.x,my=still?0:pointer.y;
 if(kind==='about'){
 const reveal=smooth(.18,.83,p);camera.position.set(mx*.3,THREE.MathUtils.lerp(3.2,4.8,reveal)+my*.12,THREE.MathUtils.lerp(7,19,reveal));camera.lookAt(0,THREE.MathUtils.lerp(3.3,2.8,reveal),0);ground.visible=reveal>.1;ground.material.transparent=true;ground.material.opacity=reveal;person.scale.setScalar(.85*reveal);beam.material.opacity=.065*reveal;core.scale.setScalar(.4+reveal*.6);tunnel.visible=false;emblems.visible=false;
 for(let i=0;i<count;i++){const q=particles[i],angle=q.a+t*.16*(.3+q.z);const r=1.3+q.r*2.8;dummy.position.set(Math.cos(angle)*r*(1+reveal*.8),3.8+Math.sin(q.b+t*.1)*r*(1-reveal*.6),Math.sin(angle)*r);dummy.rotation.set(t*.15+q.b,q.a+t*.12,angle);let scale=(.015+q.size*.075)*(1+reveal*.3);dummy.scale.set(scale,scale*(1+q.r),scale);dummy.updateMatrix();rocks.setMatrixAt(i,dummy.matrix);}
 for(let i=0;i<particles.length;i++){const q=particles[i],angle=q.a+t*(.12+q.z*.08);const r=.4+q.r*3.3;xyz[i*3]=Math.cos(angle)*r;xyz[i*3+1]=3.8+Math.sin(q.b+t*.13)*r*(1-reveal*.45);xyz[i*3+2]=Math.sin(angle)*r;}
 }else{
 const arrival=smooth(.56,.9,p);const travel=p*100;camera.position.set(mx*.2,my*.1,5-travel);camera.rotation.set(0,0,Math.sin(p*6)*.15*(1-arrival));camera.lookAt(0,0,-130);tunnel.position.z=0;tunnel.visible=arrival<.995;tunnel.rotation.z=t*.025+p*.7;
 ground.visible=false;beam.visible=false;core.visible=false;person.visible=arrival>.01;person.position.set(0,-1.2,-22-travel+arrival*22);person.scale.setScalar(1.1);person.rotation.y=Math.sin(t*.3)*.12+mx*.12;person.rotation.z=Math.sin(t*.2)*.035;
 for(let i=0;i<count;i++){const q=particles[i];const a=q.a+t*.08;const r=2+q.r*7;dummy.position.set(Math.cos(a)*r,Math.sin(a)*r,-q.z*90+5-travel);dummy.rotation.set(q.a+t*.2,q.b+t*.1,t*.1);const scale=.035+q.size*.2;dummy.scale.set(scale,scale*(1+q.z),scale);dummy.updateMatrix();rocks.setMatrixAt(i,dummy.matrix);}
 for(let i=0;i<particles.length;i++){const q=particles[i];xyz[i*3]=Math.cos(q.a)*7;xyz[i*3+1]=Math.sin(q.a)*7;xyz[i*3+2]=-q.z*100+5-travel;}
 emblems.visible=arrival>.01;emblems.children.forEach((m,i)=>{let a=i/14*Math.PI*2+t*.05;const r=2.7+(i%3)*.7;m.position.set(Math.cos(a)*r,Math.sin(a)*r*.65,-5-travel);m.rotation.set(t*.15+i,t*.2+i*.3,a);m.scale.setScalar(arrival);});rim.position.set(-2,3,-2-travel);key.position.set(1,4,5-travel);
 }
 rocks.instanceMatrix.needsUpdate=true;particleGeometry.attributes.position.needsUpdate=true;renderer.render(scene,camera);
 }
 return {draw,size};
}
function fallback(canvas,kind){
 const ctx=canvas.getContext('2d');let w=0,h=0;
 function size(x,y){w=x;h=y;const ratio=Math.min(devicePixelRatio||1,1.3);canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);}
 function figure(x,y,s,t){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(Math.sin(t*.2)*.025);let cape=ctx.createLinearGradient(-.5,0,.5,0);cape.addColorStop(0,'#292820');cape.addColorStop(.5,'#ae9570');cape.addColorStop(1,'#37352c');ctx.fillStyle=cape;ctx.beginPath();ctx.moveTo(-.19,-.65);ctx.quadraticCurveTo(-.47,-.45,-.6,.7);ctx.lineTo(.57,.7);ctx.quadraticCurveTo(.42,-.45,.19,-.65);ctx.closePath();ctx.fill();ctx.fillStyle='#1b2423';ctx.fillRect(-.22,.48,.17,.44);ctx.fillRect(.06,.48,.17,.44);ctx.fillStyle=cape;ctx.beginPath();ctx.ellipse(0,-.63,.23,.28,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#070b0d';ctx.beginPath();ctx.ellipse(0,-.64,.17,.13,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#72dce9';ctx.fillRect(-.1,-.67,.2,.015);ctx.strokeStyle='#d3b889';ctx.lineWidth=.018;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(-.18,-.31+i*.1);ctx.lineTo(.18,-.31+i*.1);ctx.stroke();}ctx.restore();}
 function crystal(x,y,r,a,alpha){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=alpha;ctx.fillStyle='#d5c198';ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.55,0);ctx.lineTo(0,r);ctx.lineTo(-r*.55,0);ctx.closePath();ctx.fill();ctx.fillStyle='#fff3d4';ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.55,0);ctx.lineTo(0,r*.2);ctx.closePath();ctx.fill();ctx.restore();}
 function draw(p,t,still){ctx.globalAlpha=1;ctx.fillStyle='#070a0a';ctx.fillRect(0,0,w,h);let cx=w/2,cy=h*.45;const reveal=smooth(.18,.83,p);const arrival=smooth(.56,.9,p);
 const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,w*.65);glow.addColorStop(0,kind==='about'?'#263a30':'#362514');glow.addColorStop(1,'#050707');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 if(kind==='about'){
 ctx.globalAlpha=reveal;for(let layer=0;layer<5;layer++){ctx.fillStyle=['#1f2925','#26312b','#30372e','#3b4032','#464635'][layer];ctx.beginPath();ctx.moveTo(0,h);for(let x=0;x<=w+8;x+=8){const edge=Math.pow(Math.abs(x/w-.5)*2,1.3);const y=h*(.82-edge*(.24+layer*.04))+Math.sin(x*.009+layer)*h*.018+Math.sin(x*.031+layer*3)*h*.01;ctx.lineTo(x,y);}ctx.lineTo(w,h);ctx.fill();}
 ctx.globalAlpha=reveal*.6;const beam=ctx.createLinearGradient(0,0,0,h*.84);beam.addColorStop(0,'#cbe7b500');beam.addColorStop(.35,'#cbe7b51a');beam.addColorStop(1,'#cbe7b550');ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(cx-w*.015,0);ctx.lineTo(cx+w*.015,0);ctx.lineTo(cx+w*.16,h*.85);ctx.lineTo(cx-w*.16,h*.85);ctx.fill();ctx.globalAlpha=1;
 const rBase=Math.min(w*.28,h*.34)*(1-reveal*.68);cy=h*(.42-reveal*.11);
 for(let i=0;i<1000;i++){const q=particles[i],angle=q.a+t*.16;const r=(.3+q.r)*rBase;const x=cx+Math.cos(angle)*r+Math.sin(q.b+t*.2)*r*.3;const y=cy+Math.sin(q.b+t*.1)*r*.8;const depth=(Math.sin(angle)+1)/2;crystal(x,y,1+q.size*4*(1-reveal*.4),q.b+t*.2,.12+depth*.65);}
 const core=ctx.createRadialGradient(cx,cy,0,cx,cy,rBase*.65);core.addColorStop(0,'#fff4c5a0');core.addColorStop(.08,'#fff4c560');core.addColorStop(1,'#e0c97500');ctx.fillStyle=core;ctx.fillRect(cx-rBase,cy-rBase,rBase*2,rBase*2);if(reveal>.1)figure(cx,h*.79,Math.min(w,h)*.072*reveal,t);
 }else{
 ctx.save();ctx.translate(cx,cy);ctx.rotate(Math.sin(p*6)*.15*(1-arrival));const length=28;for(let i=length;i>=0;i--){const z=((i-p*48)%length+length)%length+.4;const scale=2/z;const rw=w*.52*scale,rh=h*.65*scale;ctx.globalAlpha=(1-arrival)*clamp(1-z/length)*.8;ctx.save();ctx.rotate(i*.11+t*.015);ctx.strokeStyle=i%3===0?'#d6ab68':'#6d8b7d';ctx.lineWidth=Math.max(1,scale*5);ctx.strokeRect(-rw,-rh,rw*2,rh*2);ctx.strokeStyle='#ecbb6a';ctx.lineWidth=scale*8;ctx.beginPath();ctx.moveTo(-rw,-rh*.4);ctx.lineTo(-rw,-rh*.1);ctx.moveTo(rw,rh*.3);ctx.lineTo(rw,rh*.5);ctx.stroke();ctx.restore();}ctx.restore();ctx.globalAlpha=1;
 for(let i=0;i<180;i++){const q=particles[i],a=q.a+t*.05;const z=((q.z-p*.8)%1+1)%1+.12;const r=Math.min(w,h)*(.15+q.r*.3)/z;crystal(cx+Math.cos(a)*r,cy+Math.sin(a)*r,2+q.size*8/z,q.b+t*.15,.2+arrival*.5);}
 if(arrival>.01){ctx.globalAlpha=arrival;figure(cx,h*.58,Math.min(w,h)*.34,t);ctx.globalAlpha=1;for(let i=0;i<10;i++){const a=i/10*Math.PI*2+t*.035;const x=cx+Math.cos(a)*w*.38,y=cy+Math.sin(a)*h*.34;ctx.save();ctx.translate(x,y);ctx.rotate(a+t*.08);ctx.strokeStyle=i%2?'#ecc185':'#8bcac8';ctx.lineWidth=2;ctx.globalAlpha=arrival*.85;ctx.beginPath();if(i%2)ctx.arc(0,0,16+i%3*7,0,Math.PI*2);else{ctx.moveTo(0,-24);ctx.lineTo(20,18);ctx.lineTo(0,8);ctx.lineTo(-20,18);ctx.closePath();}ctx.stroke();ctx.restore();}}
 }
 ctx.globalAlpha=1;const shade=ctx.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#0004');shade.addColorStop(.5,'#0000');shade.addColorStop(1,'#0008');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
 }
 return {draw,size};
}
const sequences=[...document.querySelectorAll('.film-sequence')].map(section=>{let canvas=section.querySelector('canvas'),world;try{world=buildWorld(canvas,section.dataset.scene);section.dataset.renderer='webgl';}catch{const replacement=canvas.cloneNode();canvas.replaceWith(replacement);canvas=replacement;world=fallback(canvas,section.dataset.scene);section.dataset.renderer='canvas';}return{section,world,p:0,visible:false};});
let raf=0,last=0,time=0;
function request(){if(!raf&&!document.hidden)raf=requestAnimationFrame(frame);}
function frame(now){raf=0;const dt=Math.min((now-(last||now))/1000,.05);last=now;const still=paused();if(!still)time+=dt;let active=false;
 for(const s of sequences){const rect=s.section.getBoundingClientRect(),vh=innerHeight;s.visible=rect.top<vh&&rect.bottom>0;if(!s.visible)continue;active=true;const target=clamp(-rect.top/Math.max(1,rect.height-vh));s.p=still?target:s.p+(target-s.p)*Math.min(1,dt*10);const p=still?(s.section.dataset.scene==='about'?.86:1):s.p;s.world.draw(p,time,still);s.section.style.setProperty('--film-progress',p);s.section.style.setProperty('--title-opacity',1-smooth(.05,.27,p));s.section.style.setProperty('--title-turn',(-18*p)+'deg');s.section.style.setProperty('--title-rise',(-220*p)+'px');s.section.style.setProperty('--caption-opacity',smooth(.42,.72,p));s.section.style.setProperty('--arrival',smooth(.56,.9,p));const finalTitle=s.section.querySelector('.finale-title');if(finalTitle)finalTitle.inert=p<.6;s.section.querySelector('.film-progress i').style.transform=`scaleX(${target})`;}
 if(active&&!still)request();}
function resize(){for(const s of sequences)s.world.size(s.section.clientWidth,innerHeight);request();}
addEventListener('scroll',request,{passive:true});addEventListener('resize',resize);new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['class']});reduced.addEventListener('change',request);document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else request();});resize();
