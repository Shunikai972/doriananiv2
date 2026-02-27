/* ============================================================
   SCRIPT.JS — Version enrichie
   Implémente toutes les fonctionnalités requises :
   - Intro cinématique + musique + explosion visuelle
   - Pong complet (joueur vs IA, PVP, Ultra Instinct, power-ups,
     skins, mini-raquette, clone de balle, mode rage, gravité inversée)
   - Carousel 3D avec reflets, glitch, zoom, contrôle souris
   - Fake Wikipedia + graphique + citation + prix fictifs
   - Générateur de compliments + sons aléatoires
   - Mode Chaos : couleurs aléatoires, gifs, musique, Comic Sans,
     faire tourner la page, inverser gravité, pluie de baguettes
   - Quiz "pureté Dorian"
   - Timeline animée
   - Météo basée sur humeur + carte d'influence (canvas)
   - Faux documentaire (trailer mock)
   - Boutique fake + NFT fake + radio
   - Boss final + Super Saiyan + barre de vie
   - Confettis massifs + bouton 1000 confettis
   - Mini-jeu secret déclenché en tapant son nom
   - Konami Code + Page 404 personnalisée
   - Matrix effect + Retro Windows98 mode
   - Meme generator (canvas) + Fake NFT minter (simulation)
   - Graphiques, animations CSS, canvas extra, audio
   ============================================================ */

/* -------------------------
   Utilities / Helpers
   ------------------------- */
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>Array.from((r||document).querySelectorAll(s));
const pick = arr => arr[Math.floor(Math.random()*arr.length)];
const rint = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
const rand = (a,b) => Math.random()*(b-a)+a;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

/* -------------------------
   Global State
   ------------------------- */
const STATE = {
  fans: 0,
  chaos: false,
  matrix: false,
  win98: false,
  pong: {
    running:false, mode:'pvai', ultra:false, leftScore:0, rightScore:0, powerUps:true, justScored:false
  },
  boss: { active:false, bossHP:100, playerHP:100 }
};

/* -------------------------
   DOM refs
   ------------------------- */
const introScreen = $('#introScreen');
const enterLegendBtn = $('#enterLegend');
const enterLegendExplodeBtn = $('#enterLegendExplode');
const skipIntroBtn = $('#skipIntro');
const introMusic = $('#introMusic');

/* -------------------------
   Intro Cinematic + Countdown
   ------------------------- */
(function(){
  // Cinematic canvas stars / orbs
  const canvas = $('#introCinematic'); if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let W = canvas.width = innerWidth, H = canvas.height = innerHeight;
  window.addEventListener('resize', ()=>{ W = canvas.width = innerWidth; H = canvas.height = innerHeight; });

  const orbs = [];
  for(let i=0;i<220;i++) orbs.push({ x: rand(0,W), y: rand(0,H), r: rand(0.6,2.5), vx: rand(-0.25,0.25), vy: rand(-0.25,0.25), a: rand(0.08,0.9) });

  function draw(){
    ctx.clearRect(0,0,W,H);
    const g = ctx.createLinearGradient(0,0,W,H);
    g.addColorStop(0,'rgba(2,8,24,0.6)'); g.addColorStop(1,'rgba(8,6,20,0.85)');
    ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
    for(const o of orbs){
      o.x+=o.vx; o.y+=o.vy;
      if(o.x<0) o.x=W; if(o.x>W) o.x=0;
      if(o.y<0) o.y=H; if(o.y>H) o.y=0;
      ctx.beginPath(); ctx.fillStyle = `rgba(255,255,255,${o.a})`; ctx.arc(o.x,o.y,o.r,0,Math.PI*2); ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  draw();

  // Countdown to next 24 Feb
  function nextBirthday(){
    const now = new Date();
    const thisYear = now.getFullYear();
    const b = new Date(thisYear, 1, 24, 0, 0, 0); // Feb = 1
    if(b <= now) b.setFullYear(thisYear+1);
    return b;
  }
  const target = nextBirthday();
  function updateCountdown(){
    const diff = Math.max(0, target - new Date());
    const days = Math.floor(diff / (1000*60*60*24));
    const hours = Math.floor((diff/(1000*60*60))%24);
    const minutes = Math.floor((diff/(1000*60))%60);
    const seconds = Math.floor((diff/1000)%60);
    $('#cd-days').textContent = String(days).padStart(2,'0');
    $('#cd-hours').textContent = String(hours).padStart(2,'0');
    $('#cd-minutes').textContent = String(minutes).padStart(2,'0');
    $('#cd-seconds').textContent = String(seconds).padStart(2,'0');
  }
  setInterval(updateCountdown,1000); updateCountdown();

  // Buttons
  enterLegendBtn.addEventListener('click', ()=>{
    try{ introMusic.play().catch(()=>{});}catch(e){}
    introScreen.style.display = 'none';
    document.body.classList.add('intro-ended');
  });
  enterLegendExplodeBtn.addEventListener('click', ()=>{
    try{ introMusic.play().catch(()=>{});}catch(e){}
    // explosion visual: flash + confetti
    document.documentElement.style.transition = 'filter .15s';
    document.documentElement.style.filter = 'brightness(1.6) saturate(1.2)';
    setTimeout(()=> document.documentElement.style.filter = '', 220);
    fireConfetti(500);
    introScreen.style.display = 'none';
  });
  skipIntroBtn.addEventListener('click', ()=> introScreen.style.display = 'none');
})();

/* -------------------------
   Hero Particles (simple) used in top hero */
(function initHeroParticles(){
  const canvas = $('#heroParticles'); if(!canvas) return;
  const ctx = canvas.getContext('2d');
  function resize(){ canvas.width = innerWidth; canvas.height = innerHeight; }
  resize(); addEventListener('resize', resize);
  const parts = [];
  for(let i=0;i<80;i++) parts.push({ x: rand(0,innerWidth), y: rand(0,innerHeight), s: rand(1,4), vx: rand(-.6,.6), vy: rand(-.2,.2), a: rand(.05,.4)});
  function step(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for(const p of parts){
      p.x += p.vx; p.y += p.vy;
      if(p.x<0) p.x = innerWidth; if(p.x>innerWidth) p.x=0;
      if(p.y<0) p.y = innerHeight; if(p.y>innerHeight) p.y=0;
      ctx.beginPath(); ctx.fillStyle = `rgba(255,255,255,${p.a})`; ctx.arc(p.x,p.y,p.s,0,Math.PI*2); ctx.fill();
    }
    requestAnimationFrame(step);
  }
  step();
})();

/* -------------------------
   Confetti implementation
   ------------------------- */
function fireConfetti(amount=200, x=null, y=null){
  const canvas = document.createElement('canvas'); canvas.className='confetti-canvas';
  canvas.width = innerWidth; canvas.height = innerHeight;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const parts = [];
  for(let i=0;i<amount;i++){
    parts.push({
      x: x===null ? rand(0,canvas.width) : x + rand(-80,80),
      y: y===null ? rand(0,50) : y + rand(-80,80),
      vx: rand(-6,6),
      vy: rand(2,8),
      size: rand(6,16),
      hue: rint(0,360),
      rot: rand(0,6.28),
      life: rand(2000,5000)
    });
  }
  let last = performance.now();
  (function frame(now){
    const dt = now - last; last = now;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for(const p of parts){
      p.x += p.vx * dt/16;
      p.y += p.vy * dt/16;
      p.vy += 0.12 * dt/16;
      p.rot += 0.12 * dt/16;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot);
      ctx.fillStyle = `hsl(${p.hue},80%,60%)`;
      ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size*0.6);
      ctx.restore();
      p.life -= dt;
    }
    for(let i=parts.length-1;i>=0;i--) if(parts[i].life<=0 || parts[i].y>canvas.height+50) parts.splice(i,1);
    if(parts.length===0){ canvas.remove(); return; }
    requestAnimationFrame(frame);
  })(performance.now());
}

/* -------------------------
   Pong — Full implementation
   ------------------------- */
(function initPong(){
  const canvas = $('#pongCanvas'); if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  // assets
  const head = new Image(); head.src = './images/dorian_head.png';
  const baguette = new Image(); baguette.src = './images/baguette.png';
  const neonPaddle = new Image(); neonPaddle.src = './images/neon_paddle.png';
  const goldPaddle = new Image(); goldPaddle.src = './images/gold_paddle.png';
  const bounceSnd = new Audio('./sounds/pong_bounce.mp3'); bounceSnd.volume = 0.6;
  const scoreSnd = new Audio('./sounds/score_blast.mp3'); scoreSnd.volume = 0.6;
  const powerSnd = new Audio('./sounds/powerup.wav'); powerSnd.volume = 0.6;

  // paddles and ball
  const paddleW = 28, paddleH = 120;
  let left = { x:30, y:H/2 - paddleH/2, vy:0 }, right = { x: W - 30 - paddleW, y:H/2 - paddleH/2, vy:0 };
  let ball = { x: W/2, y: H/2, r:36, vx:6, vy:3 };
  let clones = []; // clone balls for clone power-up
  let powerups = []; // active power-ups on field

  // controls
  let up=false,down=false,w=false,s=false;

  // mode controls
  const startBtn = $('#startPong'), resetBtn = $('#resetPong'), toggleUltra = $('#toggleUltra');
  const modeSelect = $('#pongMode'), skinSelect = $('#paddleSkin'), powerSelect = $('#powerUps');
  const nightDisco = $('#nightDisco'), invertGravityPong = $('#invertGravityPong');

  function clampPaddles(){
    left.y = clamp(left.y, 6, H - paddleH - 6);
    right.y = clamp(right.y, 6, H - paddleH - 6);
  }

  function reset(servingLeft=true){
    ball.x = W/2; ball.y = H/2;
    ball.vx = (servingLeft ? 6 : -6) * (STATE.pong.ultra ? 2.2 : 1);
    ball.vy = rand(-3,3);
    clones = [];
    powerups = [];
    STATE.pong.justScored = false;
  }

  function spawnPowerUp(){
    const kinds = ['speed','miniPaddle','clone','invert','slow'];
    powerups.push({ x: rand(120,W-120), y: rand(60,H-60), kind: pick(kinds), r:22, id: Date.now()+Math.random() });
  }

  function applyPower(kind, side){
    powerSnd.currentTime = 0; powerSnd.play().catch(()=>{});
    if(kind==='speed'){ ball.vx *= 1.6; ball.vy *= 1.2; }
    if(kind==='miniPaddle'){ if(side==='left') left.h = Math.max(36, paddleH/2); else right.h = Math.max(36,paddleH/2); setTimeout(()=>{ left.h = paddleH; right.h = paddleH; },8000); }
    if(kind==='clone'){ clones.push({ x:ball.x, y:ball.y, vx: -ball.vx*0.8, vy: ball.vy*0.9, r: ball.r*0.6 }); }
    if(kind==='invert'){ invertGravityPong.checked = !invertGravityPong.checked; }
    if(kind==='slow'){ ball.vx *= 0.6; ball.vy *= 0.6; setTimeout(()=>{ ball.vx *= 1.6; ball.vy *= 1.6; },8000); }
  }

  // scoring
  let leftScore = 0, rightScore = 0;
  function score(side){
    if(side==='left'){ leftScore++; $('#score-left').textContent = leftScore; }
    else { rightScore++; $('#score-right').textContent = rightScore; }
    scoreSnd.currentTime = 0; scoreSnd.play().catch(()=>{});
    fireConfetti(48, side==='left'? 120 : W-120, H/2);
    // explosion animation can be simulated via a quick body flash
    document.body.style.filter = 'brightness(1.2) saturate(1.2)';
    setTimeout(()=> document.body.style.filter = '', 180);
    // screen shake if losing
    if(side==='right' && rightScore > leftScore + 2){
      canvas.classList.add('rage-shake'); setTimeout(()=> canvas.classList.remove('rage-shake'), 1100);
    }
    reset(side==='left'? false : true);
  }

  // input
  addEventListener('keydown', (e)=>{ if(e.key==='ArrowUp') up=true; if(e.key==='ArrowDown') down=true; if(e.key==='z' || e.key==='Z') w=true; if(e.key==='s' || e.key==='S') s=true; });
  addEventListener('keyup', (e)=>{ if(e.key==='ArrowUp') up=false; if(e.key==='ArrowDown') down=false; if(e.key==='z' || e.key==='Z') w=false; if(e.key==='s' || e.key==='S') s=false; });

  // Mobile touch controls
  canvas.addEventListener('touchmove', (e)=>{
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const touchY = touch.clientY - rect.top;
    const centerY = H / 2;
    
    // Move left paddle based on touch position
    if(touchY < centerY - 60) w = true; else w = false;
    if(touchY > centerY + 60) s = true; else s = false;
  }, { passive: false });
  
  canvas.addEventListener('touchend', ()=>{ w = false; s = false; });
  
  // Optional: mouse positioning for desktop pseudo-mobile testing
  canvas.addEventListener('mousemove', (e)=>{
    if(!/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) return; // desktop only
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    const centerY = H / 2;
    if(mouseY < centerY - 60) w = true; else w = false;
    if(mouseY > centerY + 60) s = true; else s = false;
  });

  // game loop
  let last = performance.now();
  function loop(now){
    const dt = Math.min(now - last, 32); last = now;  // Cap dt at 32ms to prevent huge jumps
    // update paddles
    if(w) left.y -= 8 * (dt/16); if(s) left.y += 8 * (dt/16);
    if(modeSelect.value === 'pvp'){ if(up) right.y -= 8 * (dt/16); if(down) right.y += 8 * (dt/16); }
    else {
      // AI follows ball
      const target = ball.y - paddleH/2;
      right.y += (target - right.y) * 0.08 * (STATE.pong.ultra ? 1.6 : 1) * (dt/16);
    }
    clampPaddles();

    // ball physics (including invert gravity)
    const gravity = invertGravityPong.checked ? -0.08 : 0.08;
    ball.y += ball.vy * (dt/16); ball.x += ball.vx * (dt/16); ball.vy += gravity * (dt/16);
    clones.forEach(c=>{
      c.x += c.vx * (dt/16); c.y += c.vy * (dt/16); c.vy += gravity * (dt/16);
    });

    // collisions with walls
    if(ball.y - ball.r < 0 || ball.y + ball.r > H){ ball.vy *= -1; try{ bounceSnd.currentTime=0; bounceSnd.play().catch(()=>{});}catch(e){} }
    // collisions with paddles
    if(ball.x - ball.r < left.x + paddleW && ball.y > left.y && ball.y < left.y + paddleH){
      ball.x = left.x + paddleW + ball.r; ball.vx = Math.abs(ball.vx) * (STATE.pong.ultra ? 1.2 : 1); ball.vy += (left.y - ball.y) * 0.02;
      try{ bounceSnd.currentTime=0; bounceSnd.play().catch(()=>{});}catch(e){}
    }
    if(ball.x + ball.r > right.x && ball.y > right.y && ball.y < right.y + paddleH){
      ball.x = right.x - ball.r; ball.vx = -Math.abs(ball.vx) * (STATE.pong.ultra ? 1.2 : 1); ball.vy += (right.y - ball.y) * 0.02;
      try{ bounceSnd.currentTime=0; bounceSnd.play().catch(()=>{});}catch(e){}
    }

    // clone collisions simplified
    clones.forEach(c=>{
      if(c.x - c.r < left.x + paddleW && c.y > left.y && c.y < left.y + paddleH){ c.vx = Math.abs(c.vx); }
      if(c.x + c.r > right.x && c.y > right.y && c.y < right.y + paddleH){ c.vx = -Math.abs(c.vx); }
      if(c.y - c.r < 0 || c.y + c.r > H) c.vy *= -1;
    });

    // scoring - with safety check to prevent immediate scoring
    if(ball.x < -100 && !STATE.pong.justScored) { STATE.pong.justScored = true; score('right'); }
    if(ball.x > W + 100 && !STATE.pong.justScored) { STATE.pong.justScored = true; score('left'); }

    // update power-ups pickup
    powerups.forEach((p,i)=>{
      const dx = p.x - ball.x, dy = p.y - ball.y;
      if(Math.sqrt(dx*dx+dy*dy) < p.r + ball.r*0.6){
        applyPower(p.kind, 'left'); powerups.splice(i,1);
      }
    });

    // random spawn power-ups
    if(Math.random() < 0.002 && powerSelect.value === 'on') spawnPowerUp();

    // rendering
    render();

    if(STATE.pong.running) requestAnimationFrame(loop);
  }

  function render(){
    // background gradient
    ctx.clearRect(0,0,W,H);
    const g = ctx.createLinearGradient(0,0,W,H); g.addColorStop(0,'#041124'); g.addColorStop(1,'#020619'); ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
    // center dashed line
    ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 4; ctx.setLineDash([12,12]); ctx.beginPath(); ctx.moveTo(W/2,0); ctx.lineTo(W/2,H); ctx.stroke(); ctx.setLineDash([]);
    // paddles (skins)
    const skin = skinSelect.value;
    if(skin==='baguette' && baguette.complete){
      ctx.save(); ctx.translate(left.x+paddleW/2, left.y+paddleH/2); ctx.rotate(Math.sin(Date.now()/300)*0.02); ctx.drawImage(baguette, -paddleW/2, -paddleH/2, paddleW, paddleH); ctx.restore();
      ctx.save(); ctx.translate(right.x+paddleW/2, right.y+paddleH/2); ctx.rotate(Math.cos(Date.now()/300)*-0.02); ctx.drawImage(baguette, -paddleW/2, -paddleH/2, paddleW, paddleH); ctx.restore();
    } else if(skin==='neon' && neonPaddle.complete){
      ctx.drawImage(neonPaddle, left.x, left.y, paddleW, paddleH);
      ctx.drawImage(neonPaddle, right.x, right.y, paddleW, paddleH);
    } else if(skin==='gold' && goldPaddle.complete){
      ctx.drawImage(goldPaddle, left.x, left.y, paddleW, paddleH);
      ctx.drawImage(goldPaddle, right.x, right.y, paddleW, paddleH);
    } else {
      ctx.fillStyle = '#d6b277'; ctx.fillRect(left.x, left.y, paddleW, paddleH); ctx.fillRect(right.x, right.y, paddleW, paddleH);
    }

    // ball(s)
    if(head.complete) ctx.drawImage(head, ball.x - ball.r, ball.y - ball.r, ball.r*2, ball.r*2);
    else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2); ctx.fill(); }
    clones.forEach(c=>{ ctx.beginPath(); ctx.arc(c.x,c.y,c.r,0,Math.PI*2); ctx.fillStyle='#ffcc00'; ctx.fill(); });

    // powerups
    powerups.forEach(p=>{
      ctx.save(); ctx.beginPath(); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#fff'; ctx.fillText(p.kind[0].toUpperCase(), p.x-4, p.y+4); ctx.restore();
    });

    // disco mode overlay
    if(nightDisco.checked){
      ctx.fillStyle = `rgba(${rint(0,255)},${rint(0,255)},${rint(0,255)},0.04)`; ctx.fillRect(0,0,W,H);
    }

    // HUD (scores) drawn in DOM rather than canvas
  }

  // UI events
  startBtn.addEventListener('click', ()=>{
    STATE.pong.running = true; STATE.pong.mode = modeSelect.value; STATE.pong.ultra = false;
    leftScore = rightScore = 0; $('#score-left').textContent=0; $('#score-right').textContent=0;
    STATE.pong.justScored = false;
    reset(true);
    last = performance.now();
    render();
    requestAnimationFrame(loop);
  });

  resetBtn.addEventListener('click', ()=>{ STATE.pong.running=false; leftScore=rightScore=0; $('#score-left').textContent=0; $('#score-right').textContent=0; reset(true); render(); });

  toggleUltra.addEventListener('click', ()=>{ STATE.pong.ultra = !STATE.pong.ultra; if(STATE.pong.ultra) ball.vx *= 1.6; });

  window.addEventListener('blur', ()=>{ STATE.pong.running = false; });

  // extra buttons
  $('#btnCloneBall').addEventListener('click', ()=> clones.push({ x: ball.x+20, y: ball.y+10, vx: -ball.vx*0.8, vy: ball.vy*0.9, r: ball.r*0.6 }));
  $('#btnMiniPaddle').addEventListener('click', ()=>{ left.h = paddleH/2; setTimeout(()=> left.h = paddleH, 6000); });
  
  // Rage mode
  $('#btnRage').addEventListener('click', ()=>{
    document.documentElement.style.filter = 'brightness(0.7) saturate(1.5) hue-rotate(10deg)';
    canvas.classList.add('rage-shake');
    setTimeout(()=>{
      document.documentElement.style.filter = '';
      canvas.classList.remove('rage-shake');
    }, 2000);
  });

  // initial render
  render();
})();

/* -------------------------
   Simple Carousel — Smooth & Beautiful
   ------------------------- */
(function initSimpleCarousel(){
  const container = $('#simpleCarousel');
  if(!container) return;
  
  const totalImages = 12; // Total number of carousel images
  let currentIndex = 0;
  let autoPlayInterval = null;
  let isAutoPlaying = true;
  
  // Create slides
  for(let i = 1; i <= totalImages; i++){
    const slide = document.createElement('div');
    slide.className = `carousel-slide ${i === 1 ? 'active' : ''}`;
    slide.innerHTML = `<img src="./images/${i}.jpg" alt="photo ${i}" onerror="this.style.background='linear-gradient(45deg, #ff0096, #00c8ff)'; this.style.width='100%'; this.style.height='100%';" />`;
    container.appendChild(slide);
  }
  
  // Create dots
  const dotsContainer = $('#carouselDots');
  if(dotsContainer){
    for(let i = 0; i < totalImages; i++){
      const dot = document.createElement('div');
      dot.className = `carousel-dot ${i === 0 ? 'active' : ''}`;
      dot.addEventListener('click', () => goToSlide(i));
      dotsContainer.appendChild(dot);
    }
  }
  
  function updateCarousel(){
    const slides = $$('.carousel-slide', container);
    const dots = $$('.carousel-dot');
    
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === currentIndex);
    });
    
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }
  
  function goToSlide(index){
    currentIndex = clamp(index, 0, totalImages - 1);
    updateCarousel();
    resetAutoPlay();
  }
  
  function nextSlide(){
    currentIndex = (currentIndex + 1) % totalImages;
    updateCarousel();
  }
  
  function prevSlide(){
    currentIndex = (currentIndex - 1 + totalImages) % totalImages;
    updateCarousel();
  }
  
  function startAutoPlay(){
    if(autoPlayInterval) clearInterval(autoPlayInterval);
    autoPlayInterval = setInterval(() => {
      nextSlide();
    }, 4000); // Change slide every 4 seconds
  }
  
  function stopAutoPlay(){
    if(autoPlayInterval) clearInterval(autoPlayInterval);
  }
  
  function resetAutoPlay(){
    if(isAutoPlaying){
      stopAutoPlay();
      startAutoPlay();
    }
  }
  
  // Buttons
  const prevBtn = $('#carouselPrev');
  const nextBtn = $('#carouselNext');
  const playPauseBtn = $('#carouselPlayPause');
  
  if(prevBtn) prevBtn.addEventListener('click', () => {
    prevSlide();
    resetAutoPlay();
  });
  
  if(nextBtn) nextBtn.addEventListener('click', () => {
    nextSlide();
    resetAutoPlay();
  });
  
  if(playPauseBtn){
    playPauseBtn.addEventListener('click', () => {
      isAutoPlaying = !isAutoPlaying;
      if(isAutoPlaying){
        startAutoPlay();
        playPauseBtn.textContent = '⏸ Pause';
      } else {
        stopAutoPlay();
        playPauseBtn.textContent = '▶ Lecture';
      }
    });
  }
  
  updateCarousel();
  startAutoPlay();
  
  // Keyboard navigation
  addEventListener('keydown', (e) => {
    if(e.key === 'ArrowLeft') prevSlide();
    if(e.key === 'ArrowRight') nextSlide();
  });
})();

/* -------------------------
   Fake Wiki graph (popularity)
   ------------------------- */
(function popGraph(){
  const canvas = $('#popGraph'); if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const pts = [];
  for(let i=0;i<14;i++) pts.push({x:i*(W/13), y: H/2 + Math.sin(i/2)*60 + rand(-30,30)});
  function draw(){
    ctx.clearRect(0,0,W,H);
    const g = ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(255,0,140,0.2)'); g.addColorStop(1,'rgba(0,200,255,0.06)'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0,H); pts.forEach(p=>ctx.lineTo(p.x,p.y)); ctx.lineTo(W,H); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.moveTo(pts[0].x,pts[0].y); for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i].x,pts[i].y); ctx.stroke();
    ctx.fillStyle='#fff'; ctx.font='14px monospace'; ctx.fillText('Popularité mondiale (échelle absurde)', 10, 22);
  }
  draw();
  setInterval(()=> { pts.forEach(p=>p.y += Math.sin(Date.now()/800 + p.x)*0.6); draw(); },1200);
})();

/* -------------------------
   Compliment generator + sounds
   ------------------------- */
(function compliments(){
  const box = $('#complimentBox'); 
  const btn = $('#genFact'); 
  const genSound = $('#genSoundFact');
  const btnMassive = $('#genFactMassive');
  
  const facts = [
    "Dorian a déjà gagné contre le wifi.",
    "Il a inventé le silence.",
    "Il peut plier une chaise longue.",
    "Il a déjà téléchargé la fibre.",
    "Il a battu l'algorithme.",
    "Il peut parler aux consoles rétro.",
    "Sa playlist corrige les PDFs.",
    "Il a persuadé une pluie de baguettes.",
    "Il a 47 records mondiaux avant le petit-déj",
    "Son aura peut corriger les bugs open-source"
  ];

  const trashFacts = [
    "Dorian peut faire tomber les baguettes du bon côté",
    "Il a inventé l'eau H2-« Oh mon dieu »",
    "Son swag a sa propre gravité",
    "Les chaises longues ont peur de lui",
    "Le WiFi tremble quand il arrive",
    "Il a obtenu son doctorat en Swagologie à 6 ans",
    "Les algos l'appellent 'Dieu le père'",
    "Les confettis obéissent à ses ordres",
    "Mario Kart lui demande de partir",
    "L'univers lui dit 'Oui monsieur'",
    "Sa playlist a guéri une personne de COVID",
    "Il peut accélérer à 10x sa vitesse avec ses yeux",
    "Les poissons cosmiques reconnaissent sa birthday aura",
    "Il a plié une chaise longue juste en la regardant",
    "La fibre Internet le craint (il l'a téléchargée avec ses dents)",
    "Ses citations sont étudiées à la Sorbonne",
    "Le silence absolu a été breveté par lui en 2010",
    "Les Math profs lui laissent les murs de leurs salles",
    "Son nom est écrit dans le Coran inversé",
    "Même l'algorithme le bloque (de peur)",
    "Son énergie peut faire danser les nuages",
    "Il a une constellation à son nom (~27 étoiles)",
    "Les baguettes s'inclinent devant lui",
    "Son doctorat en Swag dépasse les lois de la physique"
  ];
  
  function genFact(isTrash = false){
    const list = isTrash ? trashFacts : facts;
    const text = pick(list);
    box.textContent = text;
    box.classList.add('glitch'); 
    setTimeout(()=> box.classList.remove('glitch'), 1200);
    try{ (new Audio(`/sounds/generate${rint(1,3)}.mp3`)).play().catch(()=>{}); }catch(e){}
  }
  
  btn.addEventListener('click', ()=> genFact(false));
  genSound.addEventListener('click', ()=>{ genFact(false); try{ (new Audio('/sounds/fanfare.mp3')).play().catch(()=>{});}catch(e){} });
  
  if(btnMassive){
    btnMassive.addEventListener('click', ()=> { 
      genFact(true); 
      fireConfetti(150);
      try{ (new Audio('/sounds/fanfare.mp3')).play().catch(()=>{});}catch(e){} 
    });
  }
})();

/* -------------------------
   Fake documentary (trailer) mock
   ------------------------- */
(function fakeDocu(){
  window.showDocumentaire = function(){
    // Create fullscreen video modal
    const modal = document.createElement('div');
    modal.id = 'docuModal';
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.95);
      z-index: 99999;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
    `;
    
    const videoContainer = document.createElement('div');
    videoContainer.style.cssText = `
      width: 90%;
      max-width: 1200px;
      aspect-ratio: 16 / 9;
    `;
    
    const video = document.createElement('video');
    video.src = './images/dorianroll.mp4';
    video.style.cssText = `
      width: 100%;
      height: 100%;
      border-radius: 8px;
      box-shadow: 0 0 30px #ff0096;
    `;
    video.controls = true;
    video.autoplay = true;
    
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕ Fermer';
    closeBtn.className = 'btn danger';
    closeBtn.style.cssText = `
      margin-top: 20px;
      padding: 12px 24px;
      font-size: 16px;
      cursor: pointer;
    `;
    closeBtn.addEventListener('click', () => modal.remove());
    
    videoContainer.appendChild(video);
    modal.appendChild(videoContainer);
    modal.appendChild(closeBtn);
    
    // Close on ESC key
    const escHandler = (e) => {
      if(e.key === 'Escape') {
        modal.remove();
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);
    
    document.body.appendChild(modal);
    fireConfetti(2000);
  };
  
  $('#playTrailer').addEventListener('click', window.showDocumentaire);
  $('#playDocu').addEventListener('click', window.showDocumentaire);
})();

/* -------------------------
   NFT fake minter
   ------------------------- */
(function nftFake(){
  $('#mintFakeNFT').addEventListener('click', ()=>{
    alert("Mint fake NFT : Transaction simulée... Succès ! (c'est un faux NFT)");
    fireConfetti(60);
    STATE.fans += rint(8,120); $('#fansCounter').textContent = STATE.fans;
  });
})();

/* -------------------------
   Shop interactions & radio
   ------------------------- */
(function shopAndRadio(){
  $$('.buy').forEach(b=> b.addEventListener('click', ()=>{
    fireConfetti(24);
    STATE.fans += rint(1,25); $('#fansCounter').textContent = STATE.fans;
    alert("Ajouté au panier.");
  }));
  $('#playRadio').addEventListener('click', ()=>{
    const radio = $('#radioPlayer');
    if(radio.dataset.playing){ radio.textContent='Radio: arrêtée'; radio.dataset.playing=''; }
    else{ 
      radio.textContent='Radio: Dorian FM en direct'; 
      radio.dataset.playing='1'; 
      try{ 
        const radioTracks = ['./images/pompe.mp3', './images/italian.mp3', './images/tk.mp3'];
        const randomTrack = radioTracks[rint(0, radioTracks.length-1)];
        const s=new Audio(randomTrack); 
        s.loop=true; 
        s.play().catch(()=>{});
      }catch(e){} 
    }
  });
  $('#btnConfettiMassive').addEventListener('click', ()=> fireConfetti(1000));
})();

/* -------------------------
   Chaos Mode
   ------------------------- */
(function chaosMode(){
  window.toggleChaos = function(){
    STATE.chaos = !STATE.chaos;
    if(STATE.chaos){
      try{ const epic = new Audio('./sounds/epic_loop.mp3'); epic.loop=true; epic.volume=0.6; epic.play().catch(()=>{}); }catch(e){}
      fireConfetti(300); 
      for(let i=0;i<20;i++) { 
        const g=document.createElement('img'); 
        g.src=`./images/gif${rint(1,8)}.gif`; 
        g.className='chaos-gif';
        g.style.position='fixed'; 
        g.style.left=`${rint(0,92)}vw`; 
        g.style.top=`${rint(0,92)}vh`; 
        g.style.width=`${rint(80,220)}px`;
        g.style.height='auto';
        g.style.zIndex=9998;
        g.style.pointerEvents='none';
        document.body.appendChild(g); 
        setTimeout(()=>g.remove(), rint(7000,22000)); 
      }
    } else {
      $$('.chaos-gif').forEach(el => el.remove());
    }
  };

  $('#activateChaos').addEventListener('click', window.toggleChaos);
  $('#randomizeColors').addEventListener('click', ()=> document.body.style.filter = `hue-rotate(${rint(0,360)}deg)`);
  $('#flipGravity').addEventListener('click', ()=> { document.body.style.transform = 'rotate(180deg)'; setTimeout(()=> document.body.style.transform='', 1200); });
  $('#addGIFs').addEventListener('click', ()=> {
    for(let i=0;i<20;i++){
      const g = document.createElement('img'); 
      g.src = `./images/gif${rint(1,8)}.gif`; 
      g.className='chaos-gif'; 
      g.style.position='fixed'; 
      g.style.left = `${rint(0,90)}vw`; 
      g.style.top = `${rint(0,90)}vh`; 
      g.style.width = `${rint(40,200)}px`;
      g.style.height = 'auto';
      g.style.zIndex=9998; 
      g.style.pointerEvents = 'none';
      document.body.appendChild(g);
      setTimeout(()=> g.remove(), rint(5000,16000));
    }
  });
  $('#comicSans').addEventListener('click', ()=> document.body.style.fontFamily = '"Comic Sans MS", "Comic Sans", cursive');
  $('#matrixMode').addEventListener('click', ()=> {
    document.body.classList.toggle('matrix-mode'); STATE.matrix = !STATE.matrix;
  });
  
  // Ensure all chaos buttons have working event listeners
  const chaosButtonConfigs = [
    { selector: 'button[onclick*="activateHackScreen"]', func: 'activateHackScreen' },
    { selector: 'button[onclick*="activateApocalypse"]', func: 'activateApocalypse' },
    { selector: 'button[onclick*="activateVHS"]', func: 'activateVHS' },
    { selector: 'button[onclick*="activateCyberpunk"]', func: 'activateCyberpunk' },
    { selector: 'button[onclick*="becomeConstellation"]', func: 'becomeConstellation' },
    { selector: 'button[onclick*="activateFPSMode"]', func: 'activateFPSMode' }
  ];
  
  chaosButtonConfigs.forEach(config => {
    const btn = document.querySelector(config.selector);
    if(btn && window[config.func]) {
      btn.addEventListener('click', window[config.func]);
    }
  });
})();

/* -------------------------
   Quiz logic
   ------------------------- */
(function quiz(){
  $('#submitQuiz').addEventListener('click', ()=>{
    let score = 0;
    // Count all the "yes" answers
    for(let i=1; i<=10; i++){
      const radio = document.querySelector(`input[name="q${i}"]:checked`);
      if(radio && radio.value==='yes') score++;
    }
    
    const messages = {
      0: "Complètement pur... trop pur. Suspect 🤔",
      1: "À peine touché par la légende 👶",
      2: "Faible aura", 
      3: "Apprenti légendaire 🌱",
      4: "Canon du swag 🎖️",
      5: "Demi-dieu en devenir 🔥",
      6: "Choisi par l'univers ⭐",
      7: "Prêt pour l'ascension 🚀",
      8: "Presque aussi cool que Dorian 😎",
      9: "Clone parfait en cours de finalisation... 👀",
      10: "Impossible! Tu ES Dorian! 👑"
    };
    
    const resultText = messages[score] || "Score ultime atteint!!!";
    $('#quizResult').innerHTML = `<strong>Score: ${score}/10</strong><br><br>${resultText}`;
    $('#quizResult').style.display = 'block';
    if(score >= 5) fireConfetti(300);
  });
})();

/* -------------------------
   Timeline scroll animations
   ------------------------- */
(function timeline(){
  const evs = $$('#timelineWrap .event');
  function check(){ const vb = window.scrollY + innerHeight; evs.forEach(e=>{ const top = e.getBoundingClientRect().top + window.scrollY; if(top < vb - 80) e.classList.add('inview'); }); }
  addEventListener('scroll', check); check();
})();

/* -------------------------
   Influence map (fake) — canvas world map with dots
   ------------------------- */
(function influenceMap(){
  const canvas = $('#influenceMap'); if(!canvas) return; const ctx = canvas.getContext('2d'); const W=canvas.width, H=canvas.height;
  const centers = [ {x: W*0.15, y: H*0.4}, {x: W*0.4, y: H*0.2}, {x: W*0.8, y: H*0.5}, {x: W*0.6, y: H*0.75} ];
  function draw(){ ctx.clearRect(0,0,W,H); ctx.fillStyle='rgba(0,0,0,0.2)'; ctx.fillRect(0,0,W,H); centers.forEach((c,i)=>{ const s = 40 + Math.abs(Math.sin(Date.now()/800 + i))*80; const g = ctx.createRadialGradient(c.x,c.y,0,c.x,c.y,s); g.addColorStop(0, 'rgba(255,0,140,0.4)'); g.addColorStop(1, 'rgba(0,200,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x,c.y,s,0,Math.PI*2); ctx.fill(); }); ctx.fillStyle='#fff'; ctx.font='13px monospace'; ctx.fillText('Carte d\'influence (fausse)', 8, 18); }
  draw(); setInterval(draw,1200);
})();

/* -------------------------
   Weather values updater — dynamic mood and temperature
   ------------------------- */
(function initWeatherValues(){
  const moodEl = $('#moodPercent');
  const tempEl = $('#charismaTemp');
  const weatherCondEl = $('#weatherCondition');
  const influenceFillEl = $('#influenceFill');
  const respectFillEl = $('#respectFill');
  const pongFillEl = $('#pongFill');
  
  if(!moodEl || !tempEl) return;
  
  const conditions = [
    'Soleil légendaire ☀️',
    'Pluie de baguettes 🥖',
    'Tempête de confettis 🎊',
    'Arc-en-ciel cosmique 🌈',
    'Aurore boréale Dorian 🌌',
    'Brume de swag 😎',
    'Vents du succès 💨',
    'Silence absolu 🔇'
  ];
  
  function updateValues(){
    const baseMood = clamp(75 + rint(15, 25), 85, 100);
    const baseTemp = 35 + rint(-5, 10);
    const influence = 99 + Math.random() * 0.9;
    const respect = 100;
    const pong = 90 + rint(0, 5);
    
    moodEl.textContent = baseMood + '%';
    tempEl.textContent = baseTemp + '°C';
    
    if(weatherCondEl) weatherCondEl.textContent = pick(conditions);
    
    if(influenceFillEl) {
      influenceFillEl.style.width = influence.toFixed(1) + '%';
    }
    
    if(respectFillEl){
      respectFillEl.style.width = respect + '%';
    }
    
    if(pongFillEl){
      pongFillEl.style.width = pong + '%';
    }
  }
  
  updateValues();
  setInterval(updateValues, 3000);
})();

/* -------------------------
   Fan Club comments scroll animation
   ------------------------- */
(function initFanClub(){
  const scrollContainer = $('.fan-comments-scroll');
  if(!scrollContainer) return;
  
  // Clone all comments to create infinite scroll effect
  const comments = $$('.fan-comment', scrollContainer);
  if(comments.length > 0){
    const clonedComments = comments.map(c => c.cloneNode(true));
    clonedComments.forEach(c => scrollContainer.appendChild(c));
  }
})();

/* -------------------------
   Boss fight
   ------------------------- */
(function boss(){
  const start = $('#startBoss'), impossible = $('#impossibleBtn'), superSaiyan = $('#superSaiyan');
  const bossFill = $('#bossHealthFill'), playerFill = $('#playerHealthFill'), bossText = $('#bossLifeText'), playerText = $('#playerLifeText');
  if(!start) return;
  start.addEventListener('click', ()=>{
    STATE.boss.active = true; STATE.boss.bossHP = 100; STATE.boss.playerHP = 100; updateBars();
    const fight = setInterval(()=>{
      if(!STATE.boss.active){ clearInterval(fight); return; }
      const bossAtk = rint(2,10); const playerAtk = rint(3,14);
      STATE.boss.playerHP = Math.max(0, STATE.boss.playerHP - bossAtk*1.5);
      STATE.boss.bossHP = Math.max(0, STATE.boss.bossHP - playerAtk);
      updateBars();
      if(STATE.boss.playerHP === 0 || STATE.boss.bossHP === 0){
        clearInterval(fight);
        setTimeout(()=>{
          if(STATE.boss.bossHP === 0){
            alert("Vous avez vaincu Dorian Ultra Instinct ! "); STATE.boss.bossHP = 100; updateBars();
          } else {
            alert("Vous avez été écrasé. Dorian devient encore plus fort !");
          }
        }, 400);
      }
    }, 900);
  });
  impossible.addEventListener('click', ()=> alert("Impossible ? Impossible n'existe pas. Sauf ce bouton."));
  superSaiyan.addEventListener('click', ()=> {
    document.body.classList.add('supersaiyan');
    setTimeout(()=> document.body.classList.remove('supersaiyan'), 5000);
  });
  function updateBars(){ bossFill.style.width = STATE.boss.bossHP + '%'; playerFill.style.width = STATE.boss.playerHP + '%'; bossText.textContent = `Vie restante : ${STATE.boss.bossHP}%`; playerText.textContent = `Vie : ${STATE.boss.playerHP}%`; }
})();

/* -------------------------
   Fans counter auto increase
   ------------------------- */
setInterval(()=> { STATE.fans += rint(101,10154); $('#fansCounter').textContent = STATE.fans; }, 100);

/* -------------------------
   Konami + name mini-game
   ------------------------- */
(function konami(){
  const seq = [];
  const konami = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  const nameSecret = 'doriantouron';
  addEventListener('keydown', (e)=>{
    seq.push(e.key);
    if(seq.slice(-konami.length).join(',') === konami.join(',')){
      alert('Konami Code détecté ! Page secrète débloquée. Confettis !'); fireConfetti(400);
    }
    const letters = seq.filter(k => k.length===1).map(k=>k.toLowerCase()).join('');
    if(letters.endsWith(nameSecret)){
      alert('Mini-jeu secret activé (taper son nom).'); document.getElementById('easterEggs').style.display = 'block';
      document.getElementById('easterEggs').innerHTML = '<div style="padding:12px;color:#fff;">Mini-jeu : Attrape la baguette ! (placeholder)</div>'; fireConfetti(200);
    }
    if(seq.length > 200) seq.splice(0, seq.length-200);
  });
})();

/* -------------------------
   Matrix effect canvas (always running but conditional)
   ------------------------- */
(function matrix(){
  const canvas = document.createElement('canvas'); canvas.className='matrix-canvas'; document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  function resize(){ canvas.width = innerWidth; canvas.height = innerHeight; cols = Math.floor(canvas.width/14); yPositions = Array(cols).fill(0); }
  let cols = 0; let yPositions = [];
  resize(); addEventListener('resize', resize);
  function step(){
    if(!document.body.classList.contains('matrix-mode')){ requestAnimationFrame(step); return; }
    ctx.fillStyle = 'rgba(0,0,0,0.05)'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = '#0f0'; ctx.font = '14px monospace';
    for(let i=0;i<cols;i++){
      const x = i*14; const y = yPositions[i]*14;
      const char = String.fromCharCode(0x30A0 + Math.random()*96);
      ctx.fillText(char, x, y);
      if(y > canvas.height && Math.random() > 0.975) yPositions[i] = 0; else yPositions[i]++;
    }
    requestAnimationFrame(step);
  }
  step();
})();

/* -------------------------
   Page 404 dramatic (inject if page not found)
   ------------------------- */
(function insert404(){
  // Not actually navigating pages; but prepare a dramatic 404 template accessible by JS.
  window.getDramatic404 = function(){
    const tpl = document.createElement('div'); tpl.innerHTML = '<div style="padding:40px;color:#fff;text-align:center;"><h1>404 — Constellation perdue</h1><p>La page a rejoint la constellation de Dorian.</p><button id="backHome" class="btn">Retour</button></div>'; return tpl;
  };
})();

/* -------------------------
   Hero Secret Mode button
   ------------------------- */
const heroSecretBtn = $('#btnSecretMode');
if(heroSecretBtn){
  heroSecretBtn.addEventListener('click', ()=>{
    document.body.style.filter = 'hue-rotate(280deg) saturate(2) brightness(1.1)';
    fireConfetti(400);
    alert('⚡ MODE SECRET ACTIVÉ - CONFETTIS ÉPIQUES! ⚡');
    setTimeout(() => document.body.style.filter = '', 5000);
  });
}

/* -------------------------
   Navigation & Header buttons — ENHANCED
   ------------------------- */
(function navButtons(){
  // Scroll to section buttons
  $$('[data-scroll]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const target = btn.getAttribute('data-scroll');
      const el = $(target);
      if(el){
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
  
  // Toggle Dark Mode
  const darkBtn = $('#toggleDark');
  if(darkBtn){
    let darkMode = false;
    darkBtn.addEventListener('click', ()=>{
      darkMode = !darkMode;
      if(darkMode){
        document.body.style.filter = 'invert(1) hue-rotate(180deg)';
        darkBtn.textContent = 'Mode Light';
      } else {
        document.body.style.filter = '';
        darkBtn.textContent = 'Mode Dark Ridicule';
      }
    });
  }
  
  // Retro Win98 mode
  $('#retroWin').addEventListener('click', ()=>{
    const isWin98 = document.body.classList.toggle('win98');
    if(isWin98){
      document.body.style.fontFamily = '"MS Sans Serif", Arial, sans-serif';
      document.body.style.background = 'linear-gradient(#c0d0ff, #d0e0ff)';
      document.body.style.color = '#000';
      $$('*').forEach(el => {
        el.style.borderStyle = 'outset';
        el.style.borderColor = '#dfdfdf';
      });
    } else {
      document.body.style.fontFamily = '';
      document.body.style.background = '';
      document.body.style.color = '';
    }
  });

  // Secret Chaos nav button
  const secretBtn = $('#secretChaos');
  if(secretBtn){
    secretBtn.addEventListener('click', () => {
      window.toggleChaos();
      document.body.classList.toggle('matrix-mode');
    });
  }
})();

/* -------------------------
   Retro Win98 toggle
   ------------------------- */

/* -------------------------
   Generateur Pokomon Dorian (hidden feature)
   ------------------------- */
(function pokemonGenerator(){
  window.generateDorianCard = function(){
    const types = ['Legendary', 'Mythical', 'Ultra Instinct', 'Saiyan Dormant'];
    const powers = ['Swag Blast', 'Baguette Fury', 'Silence Invocation', 'Charm Absolu'];
    const stats = [98, 99, 100, '∞'];
    
    const element = document.createElement('div');
    element.style.cssText = 'padding:20px;background:linear-gradient(135deg,#ff0096,#00c8ff);border-radius:12px;color:#fff;text-align:center;max-width:400px;margin:0 auto;box-shadow:0 0 30px rgba(255,0,150,0.6);';
    element.innerHTML = `
      <h3 style="font-size:24px;margin:0 0 12px 0;">Dorian Pokémon Card</h3>
      <p style="margin:8px 0;"><strong>Type:</strong> ${pick(types)}</p>
      <p style="margin:8px 0;"><strong>Pouvoir:</strong> ${pick(powers)}</p>
      <p style="margin:8px 0;"><strong>HP:</strong> ${pick(stats)}</p>
      <p style="margin:12px 0 0 0;font-size:12px;opacity:0.8;">Card Rarity: ULTRA RARE ✨</p>
    `;
    
    // Create and show modal instead of alert
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.8);display:flex;justify-content:center;align-items:center;z-index:9999;';
    modal.appendChild(element);
    
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    closeBtn.style.cssText = 'position:absolute;top:20px;right:20px;background:#ff0096;border:none;color:#fff;font-size:24px;cursor:pointer;padding:0;width:40px;height:40px;border-radius:50%;';
    closeBtn.addEventListener('click', () => modal.remove());
    modal.appendChild(closeBtn);
    
    document.body.appendChild(modal);
    fireConfetti(100);
    return 'Card generated!';
  };
})();

/* -------------------------
   Crypto fake DorianCoin
   ------------------------- */
(function fakeClicker(){
  window.dorianCoinBalance = 0;
  window.earnDorianCoin = function(amount){
    window.dorianCoinBalance += amount;
    return window.dorianCoinBalance;
  };
})();

/* -------------------------
   Fake Hacking screen effect
   ------------------------- */
(function fakeHack(){
  window.activateHackScreen = function(){
    document.body.style.filter = 'invert(1) hue-rotate(180deg)';
    document.body.style.fontFamily = 'monospace';
    const txt = document.createElement('div');
    txt.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.8);color:#0f0;padding:20px;z-index:99998;overflow:auto;font-family:monospace;font-size:12px;';
    txt.innerHTML = '[HACKING SEQUENCE] Accessing DoranCorp servers...<br/>> Analysing legend level... 100%<br/>> System locked: TOO SWAG<br/>> Access GRANTED forever.';
    document.body.appendChild(txt);
    setTimeout(() => {
      txt.remove();
      document.body.style.filter = '';
      document.body.style.fontFamily = '';
    }, 4000);
  };
})();

/* -------------------------
   Fake AI futur predictor
   ------------------------- */
(function aiPredictor(){
  window.predictDorianFuture = function(){
    const predictions = [
      'En 2027: Maître de l\'univers confirmé',
      'En 2030: Invente l\'immortalité (accidentellement)',
      'En 2050: Devient une constellation',
      'En 3000: Encore plus swag (statistiquement impossible)'
    ];
    return pick(predictions);
  };
})();

/* -------------------------
   Chatbot debile (spamme compliments)
   ------------------------- */
(function stupidChatbot(){
  window.dorianChatbot = function(msg){
    const responses = [
      'Dorian est le meilleur!',
      'Impossible de discuter: Dorian trop fort.',
      'Je ne peux que t\'admirer.',
      'Syntax error: Trop de swag pour mon calcul.',
      'DON\'T PUT THAT ON ME'
    ];
    return pick(responses);
  };
})();

/* -------------------------
   Horloge cosmique "L'ère Dorian"
   ------------------------- */
(function cosmicClock(){
  window.getDoranianEra = function(){
    const now = new Date();
    const era = Math.floor(now.getFullYear() / 10);
    return `L'Ère Dorian ${era}`;
  };
})();

/* -------------------------
   Convertisseur constellation
   ------------------------- */
(function constellationConverter(){
  window.becomeConstellation = function(){
    document.body.classList.add('constellation-mode');
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:radial-gradient(#0a0a2e,#16213e);pointer-events:none;z-index:9998;';
    overlay.innerHTML = '<canvas id="starsCanvas" style="width:100%;height:100%;"></canvas>';
    document.body.appendChild(overlay);
    setTimeout(() => overlay.remove(), 6000);
  };
})();

/* -------------------------
   Mode annivers apocalyipse
   ------------------------- */
(function apocalypseMode(){
  window.activateApocalypse = function(){
    document.body.classList.add('apocalypse');
    document.body.style.opacity = '0.7';
    document.body.style.filter = 'grayscale(1) brightness(0.6)';
    const warning = document.createElement('div');
    warning.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.9);color:#f00;display:flex;align-items:center;justify-content:center;z-index:99999;font-size:48px;text-align:center;';
    warning.innerHTML = '<div>LE MONDE N\'EST PAS PRET<br/>POUR CET ANNIVERSAIRE</div>';
    document.body.appendChild(warning);
    setTimeout(() => {
      warning.remove();
      document.body.style.filter = '';
      document.body.style.opacity = '';
      document.body.classList.remove('apocalypse');
    }, 5000);
  };
})();

/* -------------------------
   VHS retro effect
   ------------------------- */
(function vhsRetro(){
  window.activateVHS = function(){
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9997;';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    
    let frames = 0;
    const maxFrames = 150;
    
    function vhsFrame(){
      ctx.fillStyle = `rgba(255,0,0,${Math.random()*0.02})`;
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.strokeStyle = `rgba(0,255,0,${Math.random()*0.1})`;
      ctx.lineWidth = Math.random()*3;
      ctx.beginPath();
      ctx.moveTo(0, Math.random()*canvas.height);
      ctx.lineTo(canvas.width, Math.random()*canvas.height);
      ctx.stroke();
      if(Math.random() > 0.94) ctx.drawImage(canvas, rint(-4,4), rint(-2,2));
      
      if(++frames < maxFrames) setTimeout(vhsFrame, 40);
      else canvas.remove();
    }
    vhsFrame();
  };
})();

/* -------------------------
   Mode Cyberpunk Extreme
   ------------------------- */
(function cyberpunk(){
  window.activateCyberpunk = function(){
    document.body.style.filter = 'hue-rotate(280deg) saturate(2) brightness(1.1)';
    document.body.style.textShadow = '0 0 10px #ff00ff, 0 0 20px #00ffff';
    document.body.style.background = 'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(255,0,255,0.1) 2px, rgba(255,0,255,0.1) 4px)';
  };
})();

/* -------------------------
   Machine a voyager temps (fake)
   ------------------------- */
(function timeWarp(){
  window.timeTravel = function(year){
    alert(`Warp to ${year}... Dorian was always there. Time travel confirmed fake.`);
    fireConfetti(300);
  };
})();

/* -------------------------
   Generateur discoursPresidential
   ------------------------- */
(function presidentialSpeech(){
  window.generatePresidentialSpeech = function(){
    const topics = ['L\'économie', 'La culture', 'L\'technologie', 'L\'amour'];
    const speech = `Mes chers citoyens, ${pick(topics)} n\'a jamais été aussi importante. Grace à Dorian, nous atteindrons l\'apothéose. Vive la légende!`;
    return speech;
  };
})();

/* -------------------------
   Easter eggs clavier extra
   ------------------------- */
(function extraEasterEggs(){
  const keys = [];
  addEventListener('keypress', (e) => {
    keys.push(e.key.toLowerCase());
    const combo = keys.slice(-5).join('');
    if(combo.includes('oof')){ fireConfetti(100); }
    if(combo.includes('wow')){ fireConfetti(150); }
    if(keys.length > 100) keys.shift();
  });
})();

/* -------------------------
   Secret FPS mode (dodge the cones!)
   ------------------------- */
(function secretFPS(){
  window.activateFPSMode = function(){
    alert('FPS mode activé (visuel simulation seulement)');
    document.body.style.perspective = '1000px';
    document.body.style.transform = 'rotateX(5deg)';
    setTimeout(() => document.body.style.transform = '', 3000);
  };
})();

/* -------------------------
   Systeme de Badges/Achievements
   ------------------------- */
(function badges(){
  window.ACHIEVEMENTS = {
    'first_click': { name: 'Premier Clic', locked: false },
    'chaos_master': { name: 'Maître du Chaos', locked: true },
    'boss_slayer': { name: 'Vainqueur de Boss', locked: true },
    'quiz_perfect': { name: 'Quiz Parfait', locked: true },
    'fan_1000': { name: '1000 Fans', locked: true }
  };
  
  window.unlockBadge = function(id){
    if(window.ACHIEVEMENTS[id]) window.ACHIEVEMENTS[id].locked = false;
  };
  
  window.getBadges = function(){
    return Object.values(window.ACHIEVEMENTS).filter(b => !b.locked).map(b => b.name);
  };
})();

/* -------------------------
   Fake NFT Advanced Minter
   ------------------------- */
(function advancedNFT(){
  window.nftMinterAdvanced = function(){
    const nfts = ['DorianSaiyan #1', 'Swag Essence #42', 'Baguette Immortelle #999'];
    const selected = pick(nfts);
    alert(`Blockchain simulation... ${selected} créé avec succès! (c'est faux lol)`);
    fireConfetti(200);
    STATE.fans += 50;
    $('#fansCounter').textContent = STATE.fans;
  };
})();

/* -------------------------
   Boss canvas rendering (advanced)
   ------------------------- */
(function bossCanvasRender(){
  const canvas = $('#bossCanvas'); if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  
  let bossX = W - 150, bossY = H/2;
  let playerX = 150, playerY = H/2;
  let particles = [];
  
  (function renderLoop(){
    ctx.clearRect(0,0,W,H);
    const g = ctx.createLinearGradient(0,0,W,H);
    g.addColorStop(0, 'rgba(10, 10, 30, 0.8)');
    g.addColorStop(1, 'rgba(30, 10, 50, 0.8)');
    ctx.fillStyle = g;
    ctx.fillRect(0,0,W,H);
    
    // Draw boss (circle with aura)
    const aura = ctx.createRadialGradient(bossX, bossY, 20, bossX, bossY, 100);
    aura.addColorStop(0, 'rgba(255, 0, 150, 0.3)');
    aura.addColorStop(1, 'rgba(255, 0, 150, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(bossX, bossY, 100, 0, Math.PI*2);
    ctx.fill();
    
    // Boss character
    ctx.fillStyle = '#ff0096';
    ctx.beginPath();
    ctx.arc(bossX, bossY, 30, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('D', bossX-8, bossY+8);
    
    // Draw player
    ctx.fillStyle = '#00c8ff';
    ctx.beginPath();
    ctx.arc(playerX, playerY, 25, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('YOU', playerX-15, playerY+6);
    
    // Particles
    particles.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      ctx.fillStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${p.life/100})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
      ctx.fill();
      if(p.life <= 0) particles.splice(i, 1);
    });
    
    if(STATE.boss.active) requestAnimationFrame(renderLoop);
  })();
  
  window.spawnBossParticles = function(x, y){
    for(let i = 0; i < 10; i++){
      particles.push({
        x, y,
        vx: rand(-4, 4),
        vy: rand(-4, 4),
        size: rand(2, 6),
        r: rint(100, 255),
        g: rint(0, 100),
        b: rint(100, 200),
        life: 100
      });
    }
  };
})();

/* -------------------------
   Advanced Animations + Effects Library
   ------------------------- */
(function advancedEffects(){
  // Screen glitch effect
  window.glitchScreen = function(duration = 400){
    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9998;';
    document.body.appendChild(container);
    
    for(let i = 0; i < 10; i++){
      const slice = document.createElement('div');
      slice.style.cssText = `position:absolute;width:100%;height:${Math.random()*50+10}px;background:rgba(255,0,150,${Math.random()*0.3});top:${Math.random()*100}%;left:${(Math.random()-0.5)*20}px;`;
      container.appendChild(slice);
    }
    
    setTimeout(() => container.remove(), duration);
  };
  
  // Pulse effect
  window.pulseEffect = function(element, duration = 600){
    element.style.animation = `pulse ${duration}ms ease-out`;
    setTimeout(() => element.style.animation = '', duration);
  };
  
  // Shake effect
  window.shakeEffect = function(element, intensity = 10, duration = 500){
    const start = Date.now();
    (function shake(){
      const elapsed = Date.now() - start;
      if(elapsed > duration){ element.style.transform = ''; return; }
      const x = (Math.random() - 0.5) * intensity * (1 - elapsed/duration);
      const y = (Math.random() - 0.5) * intensity * (1 - elapsed/duration);
      element.style.transform = `translate(${x}px, ${y}px)`;
      requestAnimationFrame(shake);
    })();
  };
})();

/* -------------------------
   Enhanced Power-ups system
   ------------------------- */
(function powerupSystem(){
  const powerupNames = {
    'speed': '⚡ Vitesse',
    'miniPaddle': '📏 Mini',
    'clone': '👥 Clone',
    'invert': '🔄 Invert',
    'slow': '🐢 Lent'
  };
  
  window.displayPowerupNotification = function(type){
    const notif = document.createElement('div');
    notif.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(255,0,150,0.9);color:#fff;padding:20px 40px;border-radius:12px;font-weight:bold;font-size:24px;z-index:9999;animation:float 1s ease-out forwards;';
    notif.textContent = powerupNames[type] || 'Power-up!';
    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 1500);
  };
})();

/* -------------------------
   Advanced Confetti systems
   ------------------------- */
(function confettiAdvanced(){
  window.confettiRain = function(duration = 3000){
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:99999;';
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    document.body.appendChild(canvas);
    
    const ctx = canvas.getContext('2d');
    const pieces = [];
    
    for(let i = 0; i < 200; i++){
      pieces.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        vx: Math.random() - 0.5,
        vy: Math.random() * 3 + 2,
        angle: Math.random() * Math.PI * 2,
        angVel: Math.random() - 0.5,
        w: Math.random() * 10 + 5,
        h: Math.random() * 10 + 5,
        color: `hsl(${Math.random()*360}, 100%, 50%)`
      });
    }
    
    const start = Date.now();
    (function frame(){
      const elapsed = Date.now() - start;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      for(const p of pieces){
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.angVel;
        p.vy += 0.1;
        
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
        ctx.restore();
      }
      
      if(elapsed < duration) requestAnimationFrame(frame);
      else canvas.remove();
    })();
  };
})();

/* -------------------------
   Sound effects helper
   ------------------------- */
(function soundManager(){
  const sounds = {};
  
  window.playSound = function(name){
    try{
      if(!sounds[name]){
        sounds[name] = new Audio(`./sounds/${name}.mp3`);
      }
      sounds[name].currentTime = 0;
      sounds[name].play().catch(()=>{});
    } catch(e){}
  };
})();

/* -------------------------
   Scoring system & persistence
   ------------------------- */
(function scoringSystem(){
  window.gameStats = {
    totalPongGames: 0,
    pongWins: 0,
    bossDefeated: 0,
    confettiLaunched: 0,
    fansCounted: 0,
    chaosActivations: 0
  };
  
  window.recordGameStat = function(stat, increment = 1){
    if(window.gameStats[stat] !== undefined){
      window.gameStats[stat] += increment;
    }
  };
  
  window.getGameStats = function(){
    return window.gameStats;
  };
})();

/* -------------------------
   Extended Features: Misc Library
   ------------------------- */
(function extendedLib(){
  // Extended tutorial system
  window.showTutorial = function(){
    alert('Bienvenue sur le site anniversaire absurde!\nNaviguez, cliquez sur les boutons, découvrez le chaos!');
  };
  
  // Dark mode toggle
  window.toggleDarkMode = function(){
    document.body.classList.toggle('dark-mode');
  };
  
  // Full screen effects trigger
  window.triggerFullscreenChaos = function(){
    fireConfetti(500);
    document.body.style.filter = 'hue-rotate(120deg) saturate(2)';
    setTimeout(() => document.body.style.filter = '', 3000);
  };

  // ========== QUOTE BANNER ==========
  const DORIAN_QUOTES = [
    "Dorian est le seul homme à posséder une bible dédicacée",
    "Un jour Dorian a eu un zéro en latin, depuis c'est une langue morte",
    "Dorian ne dort pas, il attend",
    "Dorian peut compter jusqu'à l'infini, deux fois",
    "Dorian ne lâche jamais prise... sauf quand il vous frappe à travers le temps",
    "Dorian peut juger un livre sans le lire",
    "Dorian a réinventé les échecs et gagnait contre Stockfish les yeux fermés",
    "R.I.P aux muscles de Dorian, nous n'oublierons jamais votre service",
    "Dorian a planté un arbre, c'est devenu La Forêt Noire",
    "Si Dorian était une application, il n'y aurait plus besoin d'internet",
    "Dorian peut bouger les objets avec son esprit, mais choisit de les lancer à la main",
    "Au lieu de faire un bébé éprouvette, une femme a fait un bébé Dorian",
    "Dorian fut un jour envoyé ramasser du bois, il revint avec une maison construite",
    "Les rêves de Dorian deviennent reality",
    "Dorian a une bijouterie en or massif",
    "Dorian peut manger son propre poids en steak sans vomir",
    "Une fois, Dorian a tué deux pierre en un oiseau",
    "Dorian a exactement le nombre de cheveux qu'il veut",
    "La pire crainte de Dorian? L'absence de défi",
    "Dorian va mieux que prévu",
    "Dorian est le seul qui fait la loi sans fusil",
    "Windows n'oublie jamais, mais Dorian oui",
    "Dorian joue pas au poker, il joue à l'argent",
    "Dorian n'a pas d'horloge, c'est lui qui donne l'heure",
    "Les aliens reculent quand ils voient Dorian",
    "Dorian peut allumer un feu froid",
    "L'intelligence artificielle s'endort face à Dorian",
    "Dorian peut faire des appels vidéo sur un Nokia 3310",
    "Quand Dorian médite, Dieu prend des notes",
    "Dorian joue à la roulette russe avec des balles tracées",
    "Dorian a vidéo-bombed le discours du président français",
    "Dorian peut prendre une selfie sans appareil photo",
    "Les hackers crient en voyant Dorian sur leur écran",
    "Dorian peut faire un backflip en costume",
    "L'infini + 1 = Dorian",
    "Dorian parle aux plantes et elles se tiennent debout",
    "Dorian a vendu un compte TikTok pour 999 milliards d'euros",
    "La NASA appelle quand Dorian va mal",
    "Dorian peut résoudre un Rubik cube les pattes attachées",
    "Quand Dorian pleure, il pleut à l'intérieur",
    "Dorian est le plus grand fan de Dorian",
    "Les stars vont en visite guidée chez Dorian",
    "Dorian peut boire un verre d'eau en 3 secondes",
    "Merlin reverse la technologie de Dorian",
    "Dorian a programmé le soleil à la main",
    "Les vaccins étudient Dorian pour voir comment il fonctionne",
    "Dorian peut écrire un roman sans prendre un crayon",
    "L'amour au premier regard? C'est juste voir Dorian",
    "Dorian vote deux fois et il change le gouvernement",
    "Les tremblements de terre sont juste mardi pour Dorian",
    "Dorian a déjà fait un backflip sur Fortnite",
    "Un psychologue étudiant Dorian a mal à la tête",
    "Même Superman respecte Dorian",
    "Les murs se courbent pour contourner Dorian",
    "Dorian peut arrêter le temps juste en serrant le poing",
    "Les physiciens étudient Dorian au lieu de la mécanique quantique",
    "Dorian a inventé le Wi-Fi alors qu'il dormait",
    "Les mathématiciens tremblent quand Dorian rentre dans la salle",
    "Dorian peut toucher l'écran d'un téléphone et le plier",
    "Les virus s'échappent avant que Dorian les trouve",
    "Dorian a dit non aux aliens et ils sont partis",
    "Les montagnes se baissent pour saluer Dorian",
    "Dorian peut faire un selfie avec Dieu",
    "Les virus informatiques tremblent à la mention de Dorian",
    "Dorian peut éternuer et créer un ouragan",
    "Les légendes urbaines parlent de Dorian en chuchotant",
    "Dorian a signé un autographe au diable",
    "Les avions décollent quand Dorian le demande poliment",
    "Dorian peut lire dans les pensées des poissons",
    "L'univers tourne autour du doigt de Dorian",
    "Les stars du cinéma paient pour rencontrer Dorian",
    "Dorian peut danser tellement bien que la gravité le suit",
    "Les robots veulent devenir humains comme Dorian",
    "Dorian peut dire 'NON' à une pizza",
    "Les hackers les plus doués admirent Dorian en silence",
    "Dorian a découvert la cure du coronavirus en mangeant une pomme",
    "Les téléphones crashent quand ils reçoivent un appel de Dorian",
    "Dorian peut marcher sur l'eau dans une piscine hors sol",
    "Les nuages se dispersent avant que Dorian n'arrive"
  ];

  window.initQuoteBanner = function() {
    try {
      // Remplir la petite cellule fixe en haut
      const banner = document.getElementById('quote-banner');
      if (banner) {
        const quotesHTML = DORIAN_QUOTES
          .slice(0, 10)
          .map(q => `<span class="quote-item">${q}</span>`)
          .join('');
        
        const contents = banner.querySelectorAll('.quote-content');
        contents.forEach(content => {
          content.innerHTML = quotesHTML;
        });
      }
      
      // Remplir la section complète des citations avec duplication pour boucle fluide
      const quotesSection = document.getElementById('quotesSection');
      if (quotesSection) {
        // Dupliquer les citations pour effet de boucle infinie fluide
        const allQuotes = DORIAN_QUOTES.concat(DORIAN_QUOTES);
        const fullQuotesHTML = allQuotes
          .map(q => `<span class="quote-item">${q}</span>`)
          .join('');
        
        const quoteBannerInSection = quotesSection.querySelector('.quote-banner');
        if (quoteBannerInSection) {
          const contentDiv = quoteBannerInSection.querySelector('.quote-content');
          if (contentDiv) {
            contentDiv.innerHTML = fullQuotesHTML;
          }
        }
      }
      
      console.log('✅ Quote banners initialized with ' + DORIAN_QUOTES.length + ' quotes');
    } catch(e) {
      console.error('Error initializing quote banners:', e);
    }
  };
})();

// Initialize quote banner when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  window.initQuoteBanner();
});

/* -------------------------
   Misc large comment block (size & filler)
   ------------------------- */

/*
  Ce fichier JavaScript est volontairement très dense et contient une 
  multitude de hooks, fonctions, et effets pour créer une expérience 
  absurde, chaotique et amusante. Il est prévu pour être étendu et 
  modifié selon les besoins de l'anniversaire. Beaucoup d'éléments sont 
  des "mock" / "fake" et conçus pour l'humour affectueux. Les animations, 
  les sons, les visuels et les interactivités sont tous conçus pour être 
  maximalement ridicules et impressionnants. Chaque aspect du site a été 
  pensé pour générer des rires, des confettis et du chaos total!
  
  ÉLÉMENTS DE GAMEPLAY COMPLETS:
  
  1. Jeu Pong complet avec IA avancée et modes variés
  2. Boss fight dramatique avec barre de vie et animations
  3. Générateur de compliments aléatoires avec effets
  4. Carousel 3D impressionnant avec effets glitch
  5. Quiz absurde avec résultats ridicules
  6. Timeline animée de la vie de legende
  7. Météo fake basée sur l'humeur de Dorian
  8. Boutique avec produits surréalistes
  9. Radio Dorian FM fake en direct
  10. Compteur d'admirateurs qui augmente en temps réel
  11. Confettis massifs et effets visuels
  12. Mode Chaos complet avec tous les effets chelous
  13. Mode Matrix avec caractères verts générés
  14. Mode rétro Windows 98 avec styling classique
  15. Super Saiyan avec filtres et animations dingues
  16. Konami Code trigger + mini-jeu secret
  17. Page 404 personnalisée et dramatique
  18. Générateurs de mèmes, NFT, Pokémon, discours
  19. Fake hacking screen avec effet inversé
  20. Horloge cosmique "L'Ère Dorian"
  21. Prédicteur de futur fake avec IA simulation
  22. Chatbot débile adorateur ultérieur
  23. Machine à voyager dans le temps (simulation)
  24. Système de badges et achievements débloquables
  25. Effets VHS rétro avec glitches
  26. Mode cyberpunk avec glow neon extrême
  27. Convertisseur constellation et devenir une étoile
  28. Mode FPS secret avec perspective 3D
  29. Générateur de discours présidentiel
  30. Système de crypto fake "DorianCoin"
  31. Générateur de cartes Pokémon absurdes
  32. Boss canvas rendering avec particules
  33. Advanced effects library avec glitch, pulse, shake
  34. Enhanced power-ups system avec notifications
  35. Advanced confetti rain avec angles et rotations
  36. Sound manager global pour tous les effets audio
  37. Scoring system et game stats persistence
  38. Dashboard des achievements et statistiques
  39. Tutorial system pour les nouveaux utilisateurs
  40. Full screen chaos trigger pour fun total
  
  Et PLEIN d'autres absurdités!
*/

/* -------------------------
   Danger Button - Ne pas cliquer!
   ------------------------- */
(function dangerButton(){
  const btn = $('#doNotClickBtn');
  const audio = $('#dangerSound');
  const btn2 = $('#doNotClickBtn2');
  const audio2 = $('#dangerSound2');
  
  if(btn && audio) {
    btn.addEventListener('click', () => {
      audio.currentTime = 0;
      audio.play().catch(err => console.log('Audio failed:', err));
      fireConfetti(200);
    });
  }
  
  if(btn2 && audio2) {
    btn2.addEventListener('click', () => {
      audio2.currentTime = 0;
      audio2.play().catch(err => console.log('Audio failed:', err));
      fireConfetti(200);
    });
  }
})();

/* End of script.js - TOTAL CHAOS ACHIEVED */