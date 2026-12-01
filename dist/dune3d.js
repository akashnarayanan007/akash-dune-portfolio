// Scroll-driven melange: layered grains in a continuous, wind-shaped stream.
const canvas = document.querySelector('#dune3d');
const ctx = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let width = 0, height = 0, scroll = scrollY, previous = scrollY;
let wind = 0, time = 0, last = 0, frame = 0;
let seed = 19791;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const grains = Array.from({length: 420}, () => ({
  x: random(), y: random(), depth: .2 + random() * .8,
  phase: random() * Math.PI * 2, size: .45 + random() * 1.5
}));
function resize() {
  width = innerWidth; height = innerHeight;
  const ratio = Math.min(devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  requestDraw();
}
function requestDraw() { if (!frame && !document.hidden) frame = requestAnimationFrame(draw); }
const wrap = (n, range) => ((n % range) + range) % range;
function draw(now) {
  frame = 0;
  const paused = document.body.classList.contains('still') || reducedMotion.matches;
  const dt = Math.min((now - (last || now)) / 1000, .05); last = now;
  if (!paused) {
    time += dt;
    scroll += (scrollY - scroll) * Math.min(1, dt * 9);
    wind += ((scrollY - previous) * .018 - wind) * Math.min(1, dt * 7);
  }
  previous = scrollY;
  ctx.clearRect(0, 0, width, height);
  const monochrome = document.body.dataset.region === 'work';
  const rgb = monochrome ? '224,225,224' : '244,174,69';
  const count = width < 640 ? 190 : grains.length;
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < count; i++) {
    const p = grains[i], z = p.depth;
    const travel = scroll;
    const y = wrap(p.y * (height + 100) - travel * (.13 + z * .42) - time * (8 + z * 12), height + 100) - 50;
    // Concentrate the spice in a rolling ribbon to the right, away from the copy.
    const ribbon = width * (.73 + .15 * Math.sin(y / height * 5 + travel * .0008));
    const x = wrap(ribbon + (p.x - .5) * width * .65 + Math.sin(time * .3 + p.phase + y * .004) * 42 * z + wind * 15 * z, width + 80) - 40;
    const r = p.size * (.4 + z * 1.4);
    const pulse = .65 + .35 * Math.sin(time * 1.1 + p.phase);
    ctx.globalAlpha = (.16 + z * .4) * pulse;
    if (z > .8) {
      const glow = ctx.createRadialGradient(x,y,0,x,y,r*5);
      glow.addColorStop(0, `rgba(${rgb},.3)`); glow.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = glow; ctx.fillRect(x-r*5,y-r*5,r*10,r*10);
    }
    ctx.fillStyle = `rgb(${rgb})`;
    ctx.beginPath(); ctx.ellipse(x,y,r*.65,r*(1+Math.min(Math.abs(wind),2)),p.phase + time*.12,0,Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (!paused) requestDraw();
}
addEventListener('resize', resize);
addEventListener('scroll', requestDraw, {passive:true});
addEventListener('worldchange', requestDraw);
new MutationObserver(requestDraw).observe(document.body,{attributes:true,attributeFilter:['class','data-region']});
reducedMotion.addEventListener('change', requestDraw);
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(frame);frame=0}else requestDraw()});
resize();
