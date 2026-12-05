// Native audio: attempt arrival playback; respect browser autoplay and saved mute.
const button=document.querySelector('#sound'),label=button.querySelector('.sound-label');
const track=document.createElement('audio');track.id='cinematic-audio';track.src='assets/audio/keatings-triumph.ogg';track.preload='metadata';track.loop=true;track.volume=.45;track.hidden=true;document.body.append(track);
let wanted=true,pending=false,version=0;try{wanted=localStorage.getItem('portfolio-sound')!=='off';}catch{}
button.removeAttribute('aria-expanded');button.removeAttribute('aria-controls');
function update(){const playing=!track.paused&&!track.ended;button.setAttribute('aria-pressed',String(playing));button.setAttribute('aria-label',playing?'Turn music off':'Turn music on');label.textContent=playing?'Sound on':'Sound off';button.title=pending?'Music starts on your first click or tap':playing?'Turn music off':'Turn music on';}
function save(){try{localStorage.setItem('portfolio-sound',wanted?'on':'off');}catch{}}
async function start(){if(!wanted||document.hidden)return;const token=++version;try{await track.play();if(token!==version||!wanted){track.pause();return;}pending=false;}catch(e){if(token===version)pending=e.name==='NotAllowedError';}update();}
button.addEventListener('click',()=>{if(!track.paused){wanted=false;pending=false;version++;track.pause();}else{wanted=true;start();}save();update();});
function firstGesture(e){if(e.target.closest?.('#sound'))return;if(wanted&&pending)start();}
document.addEventListener('click',firstGesture);document.addEventListener('keydown',e=>{if(!['Shift','Control','Alt','Meta','Escape'].includes(e.key))firstGesture(e);});
track.addEventListener('playing',update);track.addEventListener('pause',update);track.addEventListener('error',()=>{pending=false;update();label.textContent='Sound unavailable';});
document.addEventListener('visibilitychange',()=>{if(document.hidden){version++;track.pause();}else if(wanted)start();});addEventListener('pagehide',()=>{version++;track.pause();});update();if(wanted)start();
