/* ===== STARS ===== */
(function createStars() {
  const container = document.getElementById('stars');
  for (let i = 0; i < 120; i++) {
    const s = document.createElement('div');
    s.classList.add('star');
    const size = Math.random() * 3 + 1;
    s.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random()*100}%;
      top:${Math.random()*100}%;
      --d:${(Math.random()*3+1).toFixed(2)}s;
      animation-delay:${(Math.random()*3).toFixed(2)}s;
    `;
    container.appendChild(s);
  }
})();

/* ===== STATE ===== */
const TOTAL = 5;
const blown = new Array(TOTAL).fill(false);

/* ===== ELEMENTS ===== */
const candles     = document.querySelectorAll('.candle');
const flameWraps  = document.querySelectorAll('.flame-wrap');
const blowBtn     = document.getElementById('blowBtn');
const relightBtn  = document.getElementById('relightBtn');
const instruction = document.getElementById('instruction');
const wish        = document.getElementById('wish');

/* ===== BLOW ONE CANDLE ===== */
function blowCandle(i) {
  if (blown[i]) return;
  blown[i] = true;

  const fw = flameWraps[i];
  fw.classList.add('out');
  spawnSmoke(fw);

  if (blown.every(Boolean)) {
    setTimeout(showWish, 600);
  }
}

/* ===== SMOKE EFFECT ===== */
function spawnSmoke(flamewrap) {
  for (let k = 0; k < 4; k++) {
    setTimeout(() => {
      const smoke = document.createElement('div');
      smoke.classList.add('smoke');
      smoke.style.setProperty('--sx', `${(Math.random()-0.5)*20}px`);
      flamewrap.appendChild(smoke);
      setTimeout(() => smoke.remove(), 1600);
    }, k * 180);
  }
}

/* ===== SHOW WISH ===== */
function showWish() {
  instruction.style.display = 'none';
  wish.style.display = 'block';
  launchConfetti();
}

/* ===== RELIGHT ===== */
function relightAll() {
  blown.fill(false);
  flameWraps.forEach(fw => fw.classList.remove('out'));
  wish.style.display = 'none';
  instruction.style.display = 'block';
}

/* ===== CONFETTI ===== */
function launchConfetti() {
  const container = document.getElementById('confetti-container');
  const colors = ['#ff6b9d','#ffdd57','#a78bfa','#7df9ff','#b8f07a','#ff8c00','#fff'];
  for (let i = 0; i < 100; i++) {
    setTimeout(() => {
      const p = document.createElement('div');
      p.classList.add('confetti-piece');
      p.style.cssText = `
        left:${Math.random()*100}%;
        background:${colors[Math.floor(Math.random()*colors.length)]};
        width:${Math.random()*10+6}px;
        height:${Math.random()*10+6}px;
        border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
        animation-duration:${(Math.random()*2+2).toFixed(2)}s;
        animation-delay:${(Math.random()*1).toFixed(2)}s;
      `;
      container.appendChild(p);
      setTimeout(() => p.remove(), 4000);
    }, i * 30);
  }
}

/* ===== CLICK TO BLOW ===== */
candles.forEach((candle, i) => {
  candle.addEventListener('click', () => blowCandle(i));
});

blowBtn.addEventListener('click', () => {
  const remaining = blown.map((b,i) => i).filter(i => !blown[i]);
  if (remaining.length === 0) return;
  let delay = 0;
  remaining.forEach(i => {
    setTimeout(() => blowCandle(i), delay);
    delay += 250;
  });
});

relightBtn.addEventListener('click', relightAll);

/* ===== MIC / BREATH DETECTION ===== */
(async function setupMic() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const ctx    = new AudioContext();
    const src    = ctx.createMediaStreamSource(stream);
    const anal   = ctx.createAnalyser();
    anal.fftSize = 256;
    src.connect(anal);

    const data   = new Uint8Array(anal.frequencyBinCount);
    let blowCount = 0;
    const THRESHOLD = 90;
    const SUSTAINED = 6; // frames

    function check() {
      requestAnimationFrame(check);
      anal.getByteFrequencyData(data);
      const avg = data.slice(0, 10).reduce((a,b) => a+b, 0) / 10;

      if (avg > THRESHOLD) {
        blowCount++;
        if (blowCount === SUSTAINED) {
          // blow a random unblown candle
          const remaining = blown.map((b,i) => i).filter(i => !blown[i]);
          if (remaining.length > 0) {
            const pick = remaining[Math.floor(Math.random()*remaining.length)];
            blowCandle(pick);
          }
        }
      } else {
        blowCount = 0;
      }
    }
    check();
  } catch(e) {
    // mic not available – button-only mode
  }
})();