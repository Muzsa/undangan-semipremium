/* script.js - Super premium interactions */

// ---------- Countdown ----------
const eventTime = new Date("2025-12-20T10:00:00+08:00").getTime();
function updateCountdown(){
  const now = Date.now();
  const diff = Math.max(0, eventTime - now);
  const d = Math.floor(diff / (1000*60*60*24));
  const h = Math.floor((diff % (1000*60*60*24)) / (1000*60*60));
  const m = Math.floor((diff % (1000*60*60)) / (1000*60));
  const s = Math.floor((diff % (1000*60)) / 1000);
  document.getElementById('days').textContent = d;
  document.getElementById('hours').textContent = String(h).padStart(2,'0');
  document.getElementById('minutes').textContent = String(m).padStart(2,'0');
  document.getElementById('seconds').textContent = String(s).padStart(2,'0');
}
updateCountdown();
setInterval(updateCountdown, 1000);

// ---------- Swiper Gallery (3D coverflow) ----------
const swiper = new Swiper('.mySwiper', {
  effect: 'coverflow',
  grabCursor: true,
  centeredSlides: true,
  slidesPerView: 'auto',
  coverflowEffect: {
    rotate: 25,
    stretch: 0,
    depth: 140,
    modifier: 1,
    slideShadows: true,
  },
  pagination: { el: '.swiper-pagination', clickable: true },
  navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
  loop: true,
  autoplay: { delay: 3500, disableOnInteraction: false },
});

// ---------- Music control ----------
const musicToggle = document.getElementById('musicToggle');
const bgMusic = document.getElementById('bgMusic');
let musicPlaying = false;
// Autoplay often blocked; start paused — let user start explicitly for best UX
bgMusic.pause();
musicToggle.addEventListener('click', () => {
  if (!musicPlaying) {
    bgMusic.play().catch(()=>{}); // ignore autoplay rejection
    musicToggle.textContent = '⏸';
    musicToggle.setAttribute('aria-pressed','true');
    musicPlaying = true;
  } else {
    bgMusic.pause();
    musicToggle.textContent = '▶';
    musicToggle.setAttribute('aria-pressed','false');
    musicPlaying = false;
  }
});

// ---------- Copy gift numbers ----------
document.querySelectorAll('[data-copy]').forEach(btn => {
  btn.addEventListener('click', () => {
    const txt = btn.getAttribute('data-copy');
    navigator.clipboard.writeText(txt).then(() => {
      btn.textContent = 'Tersalin ✓';
      setTimeout(()=> btn.textContent = 'Salin',1200);
    }).catch(()=> alert('Salin gagal. Silakan salin manual: ' + txt));
  });
});

// ---------- RSVP form -> WhatsApp ----------
document.getElementById('formRSVP').addEventListener('submit', e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const nama = fd.get('nama') || '';
  const telp = fd.get('telp') || '';
  const status = fd.get('status') || '';
  const pesan = fd.get('pesan') || '';
  // Basic phone normalization: remove non-digit
  const phoneForWa = (telp.replace(/\D/g,'').startsWith('0')) ? ('62' + telp.replace(/\D/g,'').substring(1)) : telp.replace(/\D/g,'');
  const text = `Halo, saya *${nama}*.\nStatus: ${status}\nPesan: ${pesan}`;
  const waUrl = `https://wa.me/${phoneForWa}?text=${encodeURIComponent(text)}`;
  window.open(waUrl,'_blank');
});

// ---------- Parallax background move ----------
(function setupParallax(){
  const hero = document.getElementById('hero');
  window.addEventListener('scroll', () => {
    const sc = window.scrollY;
    // background position moves slower for parallax
    hero.style.backgroundPosition = `center ${50 - sc * 0.03}%`;
  }, {passive:true});
})();

// ---------- Floating leaves (generate) ----------
(function spawnLeaves(){
  const NUM = 10;
  const container = document.getElementById('leaves');

  // create an SVG leaf as data URI for nicer look
  const leafSVG = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='60' height='30' viewBox='0 0 60 30'><path d='M2 15 C20 2, 40 2, 58 15 C40 28, 20 28, 2 15 Z' fill='%23d4af37' /></svg>`);
  for(let i=0;i<NUM;i++){
    const el = document.createElement('div');
    el.className = 'leaf';
    // random size and start position
    const size = 24 + Math.round(Math.random()*34);
    el.style.width = `${size}px`;
    el.style.height = `${Math.round(size*0.5)}px`;
    el.style.left = Math.random()*100 + 'vw';
    el.style.top = (-20 - Math.random()*40) + 'vh';
    el.style.opacity = 0.6 + Math.random()*0.4;
    el.style.transform = `rotate(${Math.random()*360}deg)`;
    // use the SVG as background
    el.style.backgroundImage = `url("data:image/svg+xml;utf8,${leafSVG}")`;
    el.style.backgroundSize = 'contain';
    el.style.backgroundRepeat = 'no-repeat';
    el.style.position = 'fixed';
    el.style.zIndex = '900';
    container.appendChild(el);

    // animate each leaf with CSS-like motion using requestAnimationFrame
    (function animateLeaf(node){
      let y = parseFloat(node.style.top);
      let x = parseFloat(node.style.left);
      const speedY = 0.2 + Math.random()*0.6; // vh per frame tick factor
      const sway = 0.3 + Math.random()*1.0;
      let angle = Math.random()*Math.PI*2;
      function step(){
        y += speedY;
        angle += 0.01 * sway;
        x = (parseFloat(node.style.left) + Math.sin(angle)*6);
        node.style.top = y + 'vh';
        node.style.left = x + 'vw';
        node.style.transform = `rotate(${angle*20}deg)`;
        if (y > window.innerHeight/ (window.innerHeight/100) + 20) {
          // reset to top
          y = -10 - Math.random()*20;
          node.style.left = Math.random()*100 + 'vw';
        }
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    })(el);
  }
})();

// ---------- Sparkle canvas ----------
(function sparkleCanvas(){
  const canvas = document.getElementById('sparkleCanvas');
  const ctx = canvas.getContext('2d');
  let W = canvas.width = innerWidth;
  let H = canvas.height = innerHeight;
  const particles = [];
  const MAX = 60;

  function rand(min,max){return Math.random()*(max-min)+min}

  function makeParticle(){
    return {
      x: rand(0,W),
      y: rand(0,H),
      r: rand(0.5,2.4),
      vx: rand(-0.15,0.15),
      vy: rand(-0.05,0.2),
      life: rand(60,320),
      ttl: 0,
      hue: rand(40,55)
    };
  }

  for(let i=0;i<MAX;i++) particles.push(makeParticle());

  function resize(){
    W = canvas.width = innerWidth;
    H = canvas.height = innerHeight;
  }
  window.addEventListener('resize', resize, {passive:true});

  function frame(){
    ctx.clearRect(0,0,W,H);
    for(let p of particles){
      p.x += p.vx * (1 + Math.sin(p.ttl*0.01));
      p.y += p.vy;
      p.ttl++;
      // fade in/out
      const alpha = Math.abs(Math.sin(p.ttl * 0.02)) * 0.9;
      const grd = ctx.createRadialGradient(p.x,p.y,p.r*0.1,p.x,p.y,p.r*8);
      grd.addColorStop(0, `rgba(245,230,160,${alpha})`);
      grd.addColorStop(1, `rgba(212,175,55,${alpha*0.05})`);
      ctx.beginPath();
      ctx.fillStyle = grd;
      ctx.arc(p.x,p.y,p.r*4,0,Math.PI*2);
      ctx.fill();

      if(p.y > H + 40 || p.ttl > p.life){
        // reset
        Object.assign(p, makeParticle(), {y:-10});
      }
    }
    requestAnimationFrame(frame);
  }
  frame();
})();

