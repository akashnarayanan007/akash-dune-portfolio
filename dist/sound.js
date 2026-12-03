// Sound starts only after an explicit visitor gesture. The recording remains user-controlled.
const button=document.querySelector('#sound');const label=button.querySelector('.sound-label');
const track=new Audio();track.preload='none';track.loop=true;track.volume=.55;track.id='cinematic-audio';track.hidden=true;document.body.append(track);
let enabled=false,context,master,lastEffect=0,loaded=false;
function update(){button.setAttribute('aria-pressed',String(enabled));button.setAttribute('aria-label',enabled?'Mute cinematic sound':'Enable cinematic sound');label.textContent=enabled?'Sound on':'Sound off';}
function effect(type='hover'){
 if(!enabled||!context||document.hidden)return;const now=context.currentTime;if(now-lastEffect<.14)return;lastEffect=now;
 const osc=context.createOscillator(),gain=context.createGain();osc.type='sine';osc.frequency.setValueAtTime(type==='transition'?115:580,now);osc.frequency.exponentialRampToValueAtTime(type==='transition'?38:300,now+.23);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(type==='transition'?.09:.018,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+.35);osc.connect(gain);gain.connect(master);osc.start(now);osc.stop(now+.4);
}
button.addEventListener('click',async()=>{
 enabled=!enabled;update();if(!enabled){track.pause();if(context)await context.suspend();return;}
 try{if(!loaded){track.src='assets/audio/original-ambience.ogg';loaded=true;}const AudioEngine=window.AudioContext||window.webkitAudioContext;if(AudioEngine){if(!context){context=new AudioEngine();master=context.createGain();master.gain.value=.5;master.connect(context.destination);}await context.resume();}await track.play();effect('transition');}
 catch{enabled=false;track.pause();update();label.textContent='Sound unavailable';button.setAttribute('aria-label','Retry cinematic sound');}
});
document.addEventListener('pointerover',e=>{if(e.target.closest('button,a'))effect();},{passive:true});
addEventListener('worldchange',()=>effect('transition'));
let inTunnel=false;addEventListener('scroll',()=>{const r=document.querySelector('.finale-film').getBoundingClientRect();const active=r.top<innerHeight*.5&&r.bottom>innerHeight*.5;if(active&&!inTunnel)effect('transition');inTunnel=active;},{passive:true});
document.addEventListener('visibilitychange',async()=>{if(document.hidden){track.pause();if(context)await context.suspend();}else if(enabled){try{if(context)await context.resume();await track.play();}catch{enabled=false;update();}}});
addEventListener('pagehide',()=>track.pause());update();
