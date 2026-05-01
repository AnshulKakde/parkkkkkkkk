/* ===== SMART PARKING SYSTEM - script.js ===== */

const TOTAL_SLOTS = 6;   // fixed 6 slots always
let occupied = [false, false, false, false, false, false];

// ── Navbar scroll
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40);
});

// ── Particle canvas
(function () {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
  resize(); window.addEventListener('resize', resize);
  function rand(a, b) { return Math.random() * (b - a) + a; }
  function spawn() { return { x: rand(0, canvas.width), y: rand(0, canvas.height), r: rand(1, 2.5), dx: rand(-0.3, 0.3), dy: rand(-0.4, -0.1), alpha: rand(0.1, 0.5), col: Math.random() > 0.5 ? '0,212,255' : '168,85,247' }; }
  for (let i = 0; i < 80; i++) particles.push(spawn());
  (function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p, i) => {
      p.x += p.dx; p.y += p.dy; p.alpha -= 0.0005;
      if (p.alpha <= 0 || p.y < -10) particles[i] = spawn();
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.col},${p.alpha})`; ctx.fill();
    }); requestAnimationFrame(draw);
  })();
})();

// ── Build parking lot grid
// ── Slot expand notification toast
function showSlotExpandNotice(newTotal) {
  let toast = document.getElementById('slotExpandToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'slotExpandToast';
    toast.style.cssText = 'position:fixed;bottom:30px;right:30px;z-index:999;background:linear-gradient(135deg,rgba(0,212,255,.15),rgba(168,85,247,.15));border:1px solid rgba(0,212,255,.4);border-radius:14px;padding:14px 20px;font-family:Orbitron,monospace;font-size:13px;color:#00d4ff;backdrop-filter:blur(20px);box-shadow:0 0 30px rgba(0,212,255,.3);transition:opacity .5s;opacity:0;pointer-events:none';
    document.body.appendChild(toast);
  }
  toast.textContent = `⬆ Slots expanded to ${newTotal}`;
  toast.style.opacity = '1';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.style.opacity = '0'; }, 3000);
}

function buildParkingLot() {
  const lot = document.getElementById('parkingLot');
  if (!lot) return;
  lot.innerHTML = '';
  occupied.forEach((isOcc, i) => {
    const s = document.createElement('div');
    s.className = `lot-slot ${isOcc ? 'occup' : 'avail'}`;
    s.innerHTML = `<span class="lot-slot-num">P${String(i+1).padStart(2,'0')}</span>
      <span class="lot-slot-emoji">${isOcc ? '🚗' : '🅿️'}</span>
      <span class="lot-slot-label">${isOcc ? 'TAKEN' : 'FREE'}</span>`;
    lot.appendChild(s);
  });
}

// ── Update all status UI
function updateAll() {
  const avail = occupied.filter(v => !v).length;
  const occ   = TOTAL_SLOTS - avail;
  const pct   = Math.round((occ / TOTAL_SLOTS) * 100);
  const full  = avail === 0;

  const heroAvail = document.getElementById('heroAvailable');
  if (heroAvail) heroAvail.textContent = String(avail).padStart(2, '0');

  // Update all "/X" total labels dynamically
  document.querySelectorAll('.counter-total').forEach(el => el.textContent = String(TOTAL_SLOTS).padStart(2,'0'));
  document.querySelectorAll('.of-total').forEach(el => el.textContent = `/ ${TOTAL_SLOTS}`);
  const heroBar = document.getElementById('heroBar');
  if (heroBar) heroBar.style.width = `${(avail / TOTAL_SLOTS) * 100}%`;
  const heroStatus = document.getElementById('heroStatus');
  if (heroStatus) {
    const dot = heroStatus.querySelector('.status-dot');
    const lbl = heroStatus.querySelectorAll('span')[1];
    dot.className = full ? 'status-dot full' : 'status-dot available';
    lbl.textContent = full ? 'Parking Full' : 'Slots Available';
  }

  const el = (id) => document.getElementById(id);
  if (el('liveAvailable')) el('liveAvailable').textContent = avail;
  if (el('liveOccupied'))  el('liveOccupied').textContent  = occ;
  if (el('liveStatusText')) {
    el('liveStatusText').textContent = full ? 'Full' : 'Available';
    el('liveStatusText').style.color = full ? 'var(--orange)' : 'var(--green)';
  }
  if (el('capFill')) {
    el('capFill').style.width = `${pct}%`;
    el('capFill').style.background = pct >= 80
      ? 'linear-gradient(90deg,var(--orange),var(--pink))'
      : pct >= 50 ? 'linear-gradient(90deg,var(--blue),var(--orange))'
      : 'linear-gradient(90deg,var(--green),var(--blue))';
  }
  if (el('capPercent'))    el('capPercent').textContent    = `${pct}%`;
  if (el('capLabelRight')) el('capLabelRight').textContent = `${pct}% Full`;

  buildParkingLot();
}

// ── Scroll fade-in
function initFadeIns() {
  const els = document.querySelectorAll('.glass-card,.step-card,.feature-card,.about-stat-card,.section-header');
  const obs = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }), { threshold: 0.12 });
  els.forEach(el => { el.classList.add('fade-in'); obs.observe(el); });
}

// ── Animated counter
function animateCounter(el, from, to, dur) {
  if (!el) return;
  const start = performance.now();
  (function step(now) {
    const t = Math.min((now - start) / dur, 1);
    el.textContent = String(Math.round(from + (to - from) * t)).padStart(2, '0');
    if (t < 1) requestAnimationFrame(step);
  })(performance.now());
}

// ── Button ripple
function initButtonRipple() {
  const btn = document.getElementById('checkBtn');
  if (!btn) return;
  const style = document.createElement('style');
  style.textContent = `@keyframes rippleAnim{to{transform:scale(30);opacity:0}}`;
  document.head.appendChild(style);
  btn.addEventListener('click', e => {
    const r = document.createElement('span');
    const rect = btn.getBoundingClientRect();
    r.style.cssText = `position:absolute;border-radius:50%;background:rgba(255,255,255,.3);width:10px;height:10px;left:${e.clientX-rect.left-5}px;top:${e.clientY-rect.top-5}px;transform:scale(0);animation:rippleAnim .6s ease-out forwards;pointer-events:none`;
    btn.appendChild(r); setTimeout(() => r.remove(), 700);
  });
}

// ── Typing effect
function initTypingEffect() {
  const el = document.querySelector('.hero-subtitle');
  if (!el) return;
  const text = el.textContent; el.textContent = ''; el.style.borderRight = '2px solid var(--blue)';
  let i = 0;
  const iv = setInterval(() => {
    el.textContent += text[i++];
    if (i >= text.length) { clearInterval(iv); setTimeout(() => el.style.borderRight = 'none', 500); }
  }, 40);
}

function staggerCards() {
  document.querySelectorAll('.step-card,.feature-card').forEach((c, i) => c.style.transitionDelay = `${i * 80}ms`);
}

// ══════════════════════════════════════════
//  SIMULATED OVERHEAD DETECTION CANVAS
// ══════════════════════════════════════════
function initCameraDetection() {
  const canvas = document.getElementById('detectionCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 840, H = 480;
  canvas.width = W; canvas.height = H;

  const SLOTS = [
    { id:0, x:60,  y:80, w:130, h:160 },
    { id:1, x:210, y:80, w:130, h:160 },
    { id:2, x:360, y:80, w:130, h:160 },
    { id:3, x:510, y:80, w:130, h:160 },
    { id:4, x:650, y:80, w:130, h:160 },
  ];

  let boxState = SLOTS.map((s, i) => ({ ...s, conf: 0, confTarget: 0, detectTimer: 0 }));
  let prevOcc = [...occupied];

  function drawBg() {
    ctx.fillStyle = '#0d1117'; ctx.fillRect(0,0,W,H);
    ctx.save(); ctx.globalAlpha=0.03;
    for(let i=0;i<600;i++){ctx.fillStyle='#fff';ctx.fillRect(Math.random()*W,Math.random()*H,1,1);}
    ctx.restore();
    const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(0,0,0,.5)'); g.addColorStop(.4,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,.6)');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.save(); ctx.setLineDash([20,14]); ctx.strokeStyle='rgba(255,255,255,.08)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(40,260); ctx.lineTo(W-40,260); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.globalAlpha=0.04; ctx.font='bold 80px Orbitron,monospace'; ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.fillText('PARKING',W/2,H/2+30); ctx.restore();
  }

  function drawLines() {
    SLOTS.forEach(s => {
      ctx.save(); ctx.strokeStyle='rgba(255,255,255,.25)'; ctx.lineWidth=2; ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(s.x,s.y); ctx.lineTo(s.x,s.y+s.h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s.x+s.w,s.y); ctx.lineTo(s.x+s.w,s.y+s.h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s.x,s.y+s.h); ctx.lineTo(s.x+s.w,s.y+s.h); ctx.stroke();
      ctx.font='bold 13px Orbitron,monospace'; ctx.fillStyle='rgba(255,255,255,.2)'; ctx.textAlign='center';
      ctx.fillText(`P${String(s.id+1).padStart(2,'0')}`,s.x+s.w/2,s.y+s.h-10); ctx.restore();
    });
  }

  function drawCar(s) {
    const cx=s.x+s.w/2, cy=s.y+s.h/2-10, cw=s.w*.7, ch=s.h*.55;
    ctx.save(); ctx.globalAlpha=0.9;
    const bg=ctx.createLinearGradient(cx-cw/2,cy-ch/2,cx+cw/2,cy+ch/2); bg.addColorStop(0,'#3a4a6b'); bg.addColorStop(1,'#1e2a40');
    ctx.fillStyle=bg; ctx.beginPath(); ctx.roundRect(cx-cw/2,cy-ch/2+20,cw,ch-20,8); ctx.fill();
    ctx.fillStyle='#2a3550'; ctx.beginPath(); ctx.roundRect(cx-cw*.65/2,cy-ch/2,cw*.65,ch*.38+10,6); ctx.fill();
    ctx.fillStyle='rgba(100,180,255,.2)'; ctx.beginPath(); ctx.roundRect(cx-cw*.65/2+6,cy-ch/2+4,cw*.65-12,ch*.38*.6,3); ctx.fill();
    [cx-cw/2+6,cx+cw/2-18].forEach(lx=>{ctx.fillStyle='rgba(255,220,80,.7)';ctx.beginPath();ctx.roundRect(lx,cy+ch/2-20,12,7,2);ctx.fill();});
    ctx.restore();
  }

  function drawBBox(s, isOcc, conf, flash) {
    const pad=6, bx=s.x+pad, by=s.y+pad, bw=s.w-pad*2, bh=s.h-pad*2;
    const [r,g,b]=isOcc?[255,107,53]:[0,255,136];
    ctx.save();
    ctx.globalAlpha = flash ? 0.5+0.5*Math.sin(Date.now()/150) : 1;
    ctx.shadowColor=`rgb(${r},${g},${b})`; ctx.shadowBlur=12;
    ctx.strokeStyle=`rgba(${r},${g},${b},.9)`; ctx.lineWidth=2; ctx.strokeRect(bx,by,bw,bh);
    ctx.shadowBlur=0; ctx.fillStyle=`rgba(${r},${g},${b},.07)`; ctx.fillRect(bx,by,bw,bh);
    const cl=14; ctx.lineWidth=3; ctx.strokeStyle=`rgb(${r},${g},${b})`;
    [[bx,by],[bx+bw,by],[bx,by+bh],[bx+bw,by+bh]].forEach(([cx2,cy2],i)=>{
      ctx.beginPath(); ctx.moveTo(cx2+(i%2===0?0:-cl),cy2); ctx.lineTo(cx2+(i%2===0?cl:0),cy2);
      ctx.moveTo(cx2,cy2+(i<2?cl:-cl)); ctx.lineTo(cx2,cy2); ctx.stroke();
    });
    const lbl=isOcc?'CAR DETECTED':'SLOT FREE', cs=isOcc?`${conf.toFixed(1)}%`:'—';
    ctx.font='bold 10px Orbitron,monospace';
    const tw=ctx.measureText(lbl).width+40, lx=bx, ly=by-22;
    ctx.fillStyle=`rgba(${r},${g},${b},.9)`;
    ctx.fillRect(lx,ly,tw,18);
    ctx.fillStyle='#000'; ctx.textAlign='left'; ctx.fillText(lbl,lx+6,ly+12);
    ctx.fillStyle='rgba(255,255,255,.9)'; ctx.fillText(cs,lx+tw-36,ly+12);
    ctx.restore();
  }

  function drawHUD(frame) {
    const det=occupied.filter(Boolean).length;
    ctx.save(); ctx.font='bold 11px Orbitron,monospace';
    ctx.fillStyle='rgba(0,212,255,.8)'; ctx.textAlign='left'; ctx.fillText(`OBJECTS: ${det}`,16,H-16);
    ctx.fillStyle='rgba(255,255,255,.3)'; ctx.fillText(`FRAME: ${String(frame%9999).padStart(4,'0')}`,140,H-16);
    ctx.fillStyle='rgba(0,255,136,.6)'; ctx.fillText('STATUS: ACTIVE',W-160,H-16); ctx.restore();
  }

  function updateSlotPanel() {
    const list=document.getElementById('slotStatusList'); if(!list)return;
    list.innerHTML=SLOTS.map(s=>{
      const isOcc=occupied[s.id], conf=isOcc?boxState[s.id].conf.toFixed(1):'—';
      return `<div class="slot-status-item"><span class="ssi-name">SLOT P${String(s.id+1).padStart(2,'0')}</span><span class="ssi-conf">conf: ${conf}${isOcc?'%':''}</span><span class="ssi-badge ${isOcc?'car-badge':'free-badge'}">${isOcc?'CAR':'FREE'}</span></div>`;
    }).join('');
  }

  function updateTimestamp() { const el=document.getElementById('camTimestamp'); if(el) el.textContent=new Date().toLocaleTimeString('en-GB',{hour12:false}); }
  setInterval(updateTimestamp,1000); updateTimestamp();
  setInterval(()=>{ const el=document.getElementById('camLatency'); if(el) el.textContent=`Latency: ${8+Math.floor(Math.random()*20)}ms`; },1500);

  const algoIds=['algoStep1','algoStep2','algoStep3','algoStep4','algoStep5']; let ai=0;
  setInterval(()=>{ algoIds.forEach((id,i)=>{ const e=document.getElementById(id); if(e) e.classList.toggle('active',i===ai); }); ai=(ai+1)%5; },700);

  let frame=0;
  (function render() {
    frame++;
    occupied.forEach((isOcc,i)=>{
      if(isOcc!==prevOcc[i]){ boxState[i].detectTimer=12; }
      boxState[i].confTarget=isOcc?boxState[i].confTarget*.99+(88+Math.random()*.5)*.01:0;
      boxState[i].conf+=(boxState[i].confTarget-boxState[i].conf)*.08;
      if(boxState[i].detectTimer>0) boxState[i].detectTimer--;
    });
    prevOcc=[...occupied];
    drawBg(); drawLines();
    SLOTS.forEach(s=>{ if(occupied[s.id]) drawCar(s); drawBBox(s,occupied[s.id],boxState[s.id].conf,boxState[s.id].detectTimer>0); });
    drawHUD(frame);
    if(frame%30===0){ updateSlotPanel(); const e=document.getElementById('camDetCount'); if(e) e.textContent=`Detected: ${occupied.filter(Boolean).length} vehicle(s)`; }
    requestAnimationFrame(render);
  })();
  updateSlotPanel();
}

// ══════════════════════════════════════════
//  REAL WEBCAM + COCO-SSD VEHICLE DETECTION
// ══════════════════════════════════════════
const VEHICLE_CLASSES = ['car','truck','bus','motorcycle','bicycle'];
let cocoModel = null;
let lcStream  = null;
let lcRunning = false;
let lcConfThreshold = 0.50;
let lastFrameTime = 0;

async function loadCocoModel() {
  const statusEl = document.getElementById('lcModelStatus');
  const setStatus = (txt, cls) => { if (statusEl) { statusEl.textContent = txt; statusEl.className = `lc-badge ${cls}`; } };
  setStatus('Loading AI...', 'purple');
  // Retry up to 3 times
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      if (typeof cocoSsd === 'undefined') {
        // Library not yet available — wait a bit
        await new Promise(r => setTimeout(r, 1500 * attempt));
      }
      cocoModel = await cocoSsd.load();
      setStatus('AI Ready ✓', 'green');
      return;
    } catch (e) {
      console.warn(`COCO-SSD attempt ${attempt} failed:`, e);
      if (attempt < 3) setStatus(`Retrying (${attempt}/3)...`, 'purple');
    }
  }
  setStatus('Model Error ✗', 'red');
  console.error('COCO-SSD failed to load after 3 attempts');
}

function updateLcTimestamp() {
  const el = document.getElementById('lcTimestamp');
  if (el) el.textContent = new Date().toLocaleTimeString('en-GB', { hour12: false });
}
setInterval(updateLcTimestamp, 1000);

async function startLcDetection() {
  const video    = document.getElementById('lcVideo');
  const canvas   = document.getElementById('lcCanvas');
  const noCam    = document.getElementById('lcNoCam');
  const startBtn = document.getElementById('lcStartBtn');
  const stopBtn  = document.getElementById('lcStopBtn');
  if (!video || !canvas) return;

  // Check camera API support
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    const icon = document.querySelector('#lcNoCam .lc-no-cam-icon');
    const txt  = document.querySelector('#lcNoCam .lc-no-cam-text');
    if (icon) icon.textContent = '⚠️';
    if (txt)  txt.textContent  = 'Camera API not supported. Please use Chrome or Edge on localhost.';
    return;
  }

  try {
    // Simple constraint — works on all laptop webcams
    lcStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    video.srcObject = lcStream;
    video.onloadedmetadata = () => {
      canvas.width  = video.videoWidth  || 640;
      canvas.height = video.videoHeight || 480;
    };
    await video.play();

    if (noCam)    noCam.classList.add('hidden');
    if (startBtn) startBtn.disabled = true;
    if (stopBtn)  stopBtn.disabled  = false;
    lcRunning = true;
    detectLoop(video, canvas);
  } catch (err) {
    const icon = document.querySelector('#lcNoCam .lc-no-cam-icon');
    const txt  = document.querySelector('#lcNoCam .lc-no-cam-text');
    if (icon) icon.textContent = '⚠️';
    if (txt)  txt.textContent  = err.name === 'NotAllowedError'
      ? 'Permission denied. Click the camera icon in your browser address bar and allow access.'
      : `Error: ${err.message}`;
    console.error('Camera error:', err.name, err.message);
  }
}

function stopLcDetection() {
  lcRunning = false;
  if (lcStream) { lcStream.getTracks().forEach(t => t.stop()); lcStream = null; }
  const video  = document.getElementById('lcVideo');
  const canvas = document.getElementById('lcCanvas');
  const noCam  = document.getElementById('lcNoCam');
  if (video) video.srcObject = null;
  if (canvas) { const ctx = canvas.getContext('2d'); ctx.clearRect(0,0,canvas.width,canvas.height); }
  if (noCam)  { noCam.classList.remove('hidden'); document.querySelector('#lcNoCam .lc-no-cam-icon').textContent='📷'; document.querySelector('#lcNoCam .lc-no-cam-text').textContent='Click "Start Camera" to begin'; }
  const startBtn = document.getElementById('lcStartBtn');
  const stopBtn  = document.getElementById('lcStopBtn');
  if (startBtn) startBtn.disabled = false;
  if (stopBtn)  stopBtn.disabled  = true;
  updateLcResults([], 0);
  updateLcDecision(0);
}

async function detectLoop(video, canvas) {
  if (!lcRunning) return;
  const ctx = canvas.getContext('2d');

  if (video.readyState >= 2) {
    canvas.width  = video.videoWidth  || canvas.width  || 640;
    canvas.height = video.videoHeight || canvas.height || 480;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (cocoModel) {
      try {
        const predictions = await cocoModel.detect(video);
        const vehicles = predictions.filter(p => VEHICLE_CLASSES.includes(p.class) && p.score >= lcConfThreshold);

        vehicles.forEach(v => {
          const [x, y, w, h] = v.bbox;
          const conf = (v.score * 100).toFixed(1);
          ctx.shadowColor = '#ff6b35'; ctx.shadowBlur = 16;
          ctx.strokeStyle = '#ff6b35'; ctx.lineWidth = 2.5;
          ctx.strokeRect(x, y, w, h);
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(255,107,53,.08)'; ctx.fillRect(x, y, w, h);
          const cl = 16; ctx.lineWidth = 3; ctx.strokeStyle = '#ff6b35';
          [[x,y],[x+w,y],[x,y+h],[x+w,y+h]].forEach(([cx2,cy2],i)=>{
            ctx.beginPath(); ctx.moveTo(cx2+(i%2===0?0:-cl),cy2); ctx.lineTo(cx2+(i%2===0?cl:0),cy2);
            ctx.moveTo(cx2,cy2+(i<2?cl:-cl)); ctx.lineTo(cx2,cy2); ctx.stroke();
          });
          ctx.font = 'bold 12px Orbitron,monospace';
          const tw = ctx.measureText(`${v.class.toUpperCase()} ${conf}%`).width + 16;
          ctx.fillStyle = 'rgba(255,107,53,.9)'; ctx.beginPath(); ctx.roundRect(x, y-24, tw, 20, 3); ctx.fill();
          ctx.fillStyle = '#000'; ctx.textAlign = 'left'; ctx.fillText(`${v.class.toUpperCase()} ${conf}%`, x+8, y-8);
        });

        const now = performance.now();
        const fps = lastFrameTime ? Math.round(1000/(now-lastFrameTime)) : 0;
        lastFrameTime = now;
        const fpsEl = document.getElementById('lcFps');
        if (fpsEl) fpsEl.textContent = `FPS: ${fps}`;
        const vcEl = document.getElementById('lcVehicleCount');
        if (vcEl) vcEl.textContent = `Vehicles: ${vehicles.length}`;

        const count = vehicles.length;
        // Fill first `count` slots as occupied (max 6), rest free
        for (let i = 0; i < TOTAL_SLOTS; i++) occupied[i] = i < count;
        updateAll();
        updateLcResults(vehicles);
        updateLcDecision(vehicles.length);
      } catch(e) { console.warn('Detection error:', e); }
    } else {
      const vcEl = document.getElementById('lcVehicleCount');
      if (vcEl) vcEl.textContent = 'AI loading...';
    }
  }

  requestAnimationFrame(() => detectLoop(video, canvas));
}

function updateLcResults(vehicles, fps) {
  const el = document.getElementById('lcResults');
  if (!el) return;
  if (vehicles.length === 0) {
    el.innerHTML = '<div class="lc-no-result">No vehicles detected in frame</div>'; return;
  }
  el.innerHTML = vehicles.map(v => {
    const conf = (v.score * 100).toFixed(1);
    return `<div class="lc-result-item">
      <div style="flex:1"><div style="display:flex;justify-content:space-between"><span class="lc-result-name">${v.class.toUpperCase()}</span><span class="lc-result-conf">${conf}%</span></div><div class="lc-result-bar" style="width:${conf}%"></div></div>
    </div>`;
  }).join('');
}

function updateLcDecision(count) {
  const icon = document.getElementById('lcDecisionIcon');
  const text = document.getElementById('lcDecisionText');
  const sub  = document.getElementById('lcDecisionSub');
  if (!icon || !text || !sub) return;
  if (count === 0) {
    icon.textContent = '✅'; text.className = 'lc-decision-text clear';
    text.textContent = 'Area Clear'; sub.textContent = 'No vehicles detected — parking slots available';
  } else if (count >= TOTAL_SLOTS) {
    icon.textContent = '🚫'; text.className = 'lc-decision-text vehicle';
    text.textContent = 'Parking Full'; sub.textContent = `${count} vehicle(s) detected — no free slots`;
  } else {
    icon.textContent = '⚠️'; text.className = 'lc-decision-text vehicle';
    text.textContent = 'Partially Occupied'; sub.textContent = `${count} vehicle(s) detected — ${TOTAL_SLOTS - count} slot(s) free`;
  }
}

function initLcControls() {
  const startBtn  = document.getElementById('lcStartBtn');
  const stopBtn   = document.getElementById('lcStopBtn');
  const slider    = document.getElementById('lcConfSlider');
  const confVal   = document.getElementById('lcConfVal');
  if (startBtn) startBtn.addEventListener('click', startLcDetection);
  if (stopBtn)  stopBtn.addEventListener('click',  stopLcDetection);
  if (slider) {
    slider.addEventListener('input', () => {
      lcConfThreshold = slider.value / 100;
      if (confVal) confVal.textContent = `${slider.value}%`;
    });
  }
}

// ── INIT
document.addEventListener('DOMContentLoaded', () => {
  buildParkingLot();
  updateAll();
  initFadeIns();
  initButtonRipple();
  staggerCards();
  try { initCameraDetection(); } catch(e) { console.warn('Simulated canvas error:', e); }
  initLcControls();
  loadCocoModel();
  setTimeout(initTypingEffect, 600);
  animateCounter(document.getElementById('heroAvailable'), 0, 0, 800);
  // Also attach stop button directly
  const stopBtn = document.getElementById('lcStopBtn');
  if (stopBtn) stopBtn.onclick = stopLcDetection;
});
