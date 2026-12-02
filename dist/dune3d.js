/* Original procedural worlds. No model downloads or animation dependencies. */
import * as THREE from './vendor/three.module.js';
const canvas=document.querySelector('#dune3d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'});}catch{document.body.classList.add('webgl-fallback');import('./spice-fallback.js');}
if(renderer){
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(48,1,.1,100);
camera.position.z=12;
const uniforms={uTime:{value:0},uScroll:{value:0},uWorld:{value:0},uAspect:{value:1},uPointer:{value:new THREE.Vector2()}};
const sky=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthWrite:false,depthTest:false,uniforms,
vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.999,1.);}`,
fragmentShader:`precision highp float;
varying vec2 vUv; uniform float uTime,uScroll,uWorld,uAspect; uniform vec2 uPointer;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
vec2 uv=vUv;float w=uWorld;
vec3 amber=vec3(.34,.105,.025),green=vec3(.035,.14,.13),white=vec3(.14);
vec3 base=mix(amber,green,smoothstep(0.,1.,w));base=mix(base,white,smoothstep(1.,2.,w));base=mix(base,amber*.5,smoothstep(2.,3.,w));
vec3 col=mix(base*.17,base*1.8,pow(uv.y,.8));
vec2 sun=vec2(.73+uPointer.x*.012,.64+uPointer.y*.01);
vec2 d=(uv-sun)*vec2(uAspect,1.);float r=length(d);
vec3 light=mix(vec3(1.,.51,.19),vec3(.51,.8,.73),smoothstep(0.,1.,w));light=mix(light,vec3(.82),smoothstep(1.,2.,w));light=mix(light,vec3(.94,.48,.19),smoothstep(2.,3.,w));
col+=light*.12/(r*r*15.+.04);col=mix(col,light*1.5,1.-smoothstep(.106,.11,r));
col=mix(col,base*.035,1.-smoothstep(.099,.102,length(d-vec2(-.012,.008))));
for(int i=0;i<7;i++){float fi=6.-float(i);float ridge=.08+fi*.045+sin(uv.x*(3.+fi*.28)+fi*1.8+uScroll*.00007+uPointer.x*.06)*(.045+fi*.007);ridge+=sin(uv.x*8.+fi+uTime*.015)*.012;
float edge=smoothstep(ridge-.003,ridge+.003,uv.y);vec3 sand=base*(.12+fi*.10);sand+=light*.045*exp(-abs(uv.y-ridge)*150.);col=mix(sand,col,edge);}
float vignette=1.-.38*pow(length((uv-.5)*vec2(1.,.7)),1.2);col*=vignette;col+=(hash(gl_FragCoord.xy+mod(uTime,60.))-.5)*.014;
gl_FragColor=vec4(col,1.);}` }));sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
const count=innerWidth<700?2200:6200,positions=new Float32Array(count*3),seeds=new Float32Array(count*3);
let seed=1701;function rand(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}
for(let i=0;i<count;i++){positions[i*3]=(rand()-.5)*24;positions[i*3+1]=(rand()-.5)*16;positions[i*3+2]=(rand()-.5)*12;seeds[i*3]=rand();seeds[i*3+1]=rand();seeds[i*3+2]=rand();}
const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));geo.setAttribute('aSeed',new THREE.BufferAttribute(seeds,3));
const pu={uTime:uniforms.uTime,uScroll:uniforms.uScroll,uWorld:uniforms.uWorld,uPointer:uniforms.uPointer,uAspect:uniforms.uAspect,uRatio:{value:1}};
const dust=new THREE.Points(geo,new THREE.ShaderMaterial({uniforms:pu,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
vertexShader:`attribute vec3 aSeed;uniform float uTime,uScroll,uWorld,uRatio,uAspect;uniform vec2 uPointer;varying float vAlpha;varying vec3 vColor;
void main(){vec3 p=position;float t=uTime;float orb=1.-smoothstep(.1,.8,abs(uWorld-1.));float ribbon=1.-orb;
p.y=mod(p.y+8.+t*(.08+aSeed.x*.12)+uScroll*.001*(.3+aSeed.z),16.)-8.;p.x+=sin(p.y*.4+t*.15+aSeed.x*6.28)*1.2;
float phi=aSeed.x*6.283+t*.10,theta=acos(2.*aSeed.y-1.);float radius=min(2.6,uAspect*3.)+sin(aSeed.z*60.+t*.3)*.07;
vec3 sphere=vec3(sin(theta)*cos(phi),cos(theta),sin(theta)*sin(phi))*radius;sphere.x-=clamp((uAspect-.7)*4.,0.,3.3);sphere.y+=.15;
p=mix(p,sphere,orb);p.xy+=uPointer*vec2(.28,.18);
vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((14.+aSeed.z*18.)/-mv.z,1.,5.)*uRatio;
vAlpha=(.25+aSeed.z*.6)*mix(.6,1.,orb);vColor=mix(vec3(1.,.53,.19),vec3(.47,.91,.77),smoothstep(0.,1.,uWorld));vColor=mix(vColor,vec3(.78),smoothstep(1.,2.,uWorld));vColor=mix(vColor,vec3(1.,.55,.22),smoothstep(2.,3.,uWorld));}`,
fragmentShader:`varying float vAlpha;varying vec3 vColor;void main(){float r=length(gl_PointCoord-.5);float a=pow(max(0.,1.-r*2.),2.);gl_FragColor=vec4(vColor,a*vAlpha);}` }));scene.add(dust);
let frame=0,last=0,time=0,smoothScroll=scrollY,world=0,targetWorld=0,quality=1,slow=0;
const pointer=new THREE.Vector2(),worlds={home:0,about:1,work:2,expertise:3,contact:3.7};
function resize(){const ratio=Math.min(devicePixelRatio||1,innerWidth<700?1.25:1.5)*quality;renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();uniforms.uAspect.value=camera.aspect;pu.uRatio.value=ratio;request();}
function request(){if(!frame&&!document.hidden)frame=requestAnimationFrame(draw);}
function draw(now){frame=0;const paused=document.body.classList.contains('still')||reduced.matches;const dt=Math.min((now-(last||now))/1000,.06);last=now;
targetWorld=worlds[document.body.dataset.region]??0;
if(!paused){time+=dt;smoothScroll+=(scrollY-smoothScroll)*Math.min(1,dt*7);world+=(targetWorld-world)*Math.min(1,dt*2);uniforms.uPointer.value.lerp(pointer,Math.min(1,dt*3));}else{world=targetWorld;smoothScroll=scrollY;uniforms.uPointer.value.set(0,0);}
uniforms.uTime.value=time;uniforms.uScroll.value=smoothScroll;uniforms.uWorld.value=world;renderer.render(scene,camera);
if(dt>.042&&!paused)slow++;else slow=Math.max(0,slow-1);if(slow>90&&quality>.65){quality=.65;resize();slow=0;}
if(!paused)request();}
addEventListener('pointermove',e=>{pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);},{passive:true});
addEventListener('resize',resize);addEventListener('scroll',request,{passive:true});addEventListener('worldchange',request);
new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['class','data-region']});reduced.addEventListener('change',request);
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(frame);frame=0;}else request();});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frame);frame=0;document.body.classList.remove('webgl-ready');});canvas.addEventListener('webglcontextrestored',()=>{document.body.classList.add('webgl-ready');resize();});
resize();document.body.classList.add('webgl-ready');
}
