// Visitor-initiated playback of the exact YouTube video selected by the owner.
const button=document.querySelector('#sound');
const label=button.querySelector('.sound-label');
const panel=document.createElement('section');
panel.id='soundtrack-panel';panel.hidden=true;panel.setAttribute('aria-label','Portfolio soundtrack');
panel.innerHTML='<div class="soundtrack-heading"><span>THE SOUNDTRACK</span><button type="button" aria-label="Close soundtrack and stop playback">×</button></div><div class="soundtrack-player"></div><p>Press play to listen while you explore.</p><a href="https://www.youtube.com/watch?v=EKQKi580xzg" target="_blank" rel="noopener">Listen on YouTube ↗</a>';
document.body.append(panel);
button.setAttribute('aria-controls',panel.id);button.removeAttribute('aria-pressed');button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','Open soundtrack player');label.textContent='Soundtrack';
function close(){panel.hidden=true;panel.querySelector('.soundtrack-player').replaceChildren();button.setAttribute('aria-expanded','false');button.focus();}
function open(){const iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/EKQKi580xzg?playsinline=1&rel=0&loop=1&playlist=EKQKi580xzg';iframe.title='Selected portfolio soundtrack on YouTube';iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';iframe.referrerPolicy='strict-origin-when-cross-origin';iframe.allowFullscreen=true;panel.querySelector('.soundtrack-player').replaceChildren(iframe);panel.hidden=false;button.setAttribute('aria-expanded','true');panel.querySelector('button').focus();}
button.addEventListener('click',()=>panel.hidden?open():close());panel.querySelector('button').addEventListener('click',close);panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}});
