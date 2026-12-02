/* Scroll-linked typography, native scrolling, and progressive enhancement. */
const prefersReduced=matchMedia('(prefers-reduced-motion: reduce)');
const intro=document.querySelector('.hero-content');
const statement=document.querySelector('.about-statement');
const words=[...statement.querySelectorAll('span')];
const cover=document.querySelector('.region-cover');
let queued=false;
function animateScroll(){queued=false;const still=document.body.classList.contains('still')||prefersReduced.matches;
const rect=statement.getBoundingClientRect(),progress=Math.max(0,Math.min(1,(innerHeight*.85-rect.top)/(innerHeight*.7+rect.height)));
words.forEach((word,i)=>word.classList.toggle('lit',still||progress>i/words.length));
intro.style.setProperty('--hero-shift',still?'0px':Math.min(scrollY*.09,90)+'px');
const about=document.querySelector('#about').getBoundingClientRect();cover.style.setProperty('--orbit',still?'0deg':Math.max(-40,Math.min(120,-about.top*.05))+'deg');
}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(animateScroll);}},{passive:true});addEventListener('resize',animateScroll);
new MutationObserver(animateScroll).observe(document.body,{attributes:true,attributeFilter:['class']});prefersReduced.addEventListener('change',animateScroll);animateScroll();
const reveal=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('in-view');reveal.unobserve(e.target);}},{threshold:.06});
function observeCards(){document.querySelectorAll('.project:not(.motion-card),.expertise-grid article:not(.motion-card)').forEach((el,i)=>{el.classList.add('motion-card');el.style.setProperty('--delay',(i%2)*90+'ms');reveal.observe(el);});}
observeCards();new MutationObserver(observeCards).observe(document.querySelector('#projects'),{childList:true});
const grid=document.querySelector('#projects');grid.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||prefersReduced.matches||document.body.classList.contains('still'))return;const card=e.target.closest('.project-art');if(!card)return;const r=card.getBoundingClientRect();card.style.setProperty('--rx',(e.clientY-r.top-r.height/2)/r.height*-5+'deg');card.style.setProperty('--ry',(e.clientX-r.left-r.width/2)/r.width*7+'deg');});grid.addEventListener('pointerout',e=>{const card=e.target.closest('.project-art');if(card&&!card.contains(e.relatedTarget)){card.style.setProperty('--rx','0deg');card.style.setProperty('--ry','0deg');}});
const menuButton=document.querySelector('#menu'),menuPanel=document.querySelector('#mobile-nav');menuPanel.addEventListener('keydown',e=>{if(e.key==='Escape'){menuPanel.hidden=true;menuButton.setAttribute('aria-expanded','false');menuButton.focus();}});
