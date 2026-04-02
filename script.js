const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let mode = 'tech'; 
let secretTimer;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 2 + 1;
    this.speedX = (Math.random() - 0.5) * 2;
    this.speedY = (Math.random() - 0.5) * 2;
    this.color = mode === 'tech' ? '#00fffc' : '#0f0';
    this.char = String.fromCharCode(0x30A0 + Math.random() * 96);
  }
  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    if (mode === 'matrix') this.y += 5;
    if (mode === 'supernova') { this.x += this.speedX * 8; this.y += this.speedY * 8; }
    if (this.y > canvas.height) this.y = -20;
    if (this.x > canvas.width || this.x < 0) this.speedX *= -1;
  }
  draw() {
    ctx.fillStyle = this.color;
    if (mode === 'tech') {
      ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill();
    } else if (mode === 'matrix') {
      ctx.font = "15px Source Code Pro"; ctx.fillText(this.char, this.x, this.y);
    } else {
      ctx.shadowBlur = 10; ctx.shadowColor = this.color;
      ctx.beginPath(); ctx.arc(this.x, this.y, this.size * 2, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
}

function init() {
  particles = [];
  for (let i = 0; i < 120; i++) particles.push(new Particle());
}

function connect() {
  for (let a = 0; a < particles.length; a++) {
    for (let b = a; b < particles.length; b++) {
      let dx = particles[a].x - particles[b].x;
      let dy = particles[a].y - particles[b].y;
      let dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 150) {
        ctx.strokeStyle = `rgba(0, 255, 252, ${1 - dist/150})`;
        ctx.lineWidth = 0.5; ctx.beginPath();
        ctx.moveTo(particles[a].x, particles[a].y);
        ctx.lineTo(particles[b].x, particles[b].y); ctx.stroke();
      }
    }
  }
}

function animate() {
  ctx.fillStyle = mode === 'matrix' ? 'rgba(0,0,0,0.1)' : 'rgba(0,0,0,1)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { p.update(); p.draw(); });
  if (mode === 'tech') connect();
  requestAnimationFrame(animate);
}

function iniciarSistema() {
  document.getElementById('ui-inicial').classList.add('fade-out');
  particles.forEach(p => { p.speedX *= 15; p.speedY *= 15; });

  setTimeout(() => {
    mode = 'matrix';
    document.getElementById('ui-inicial').style.display = 'none';
    document.getElementById('ui-matrix').style.display = 'block';
    init();
    
    let count = 3;
    const timer = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(timer);
        finalizar();
      } else {
        document.getElementById('countdown').innerText = `0${count}`;
      }
    }, 1000);
  }, 800);
}

function finalizar() {
  mode = 'supernova';
  document.getElementById('ui-matrix').style.display = 'none';
  document.getElementById('ui-final').style.display = 'block';
  document.body.classList.add('shake');
  
  const colorInterval = setInterval(() => {
    if(mode !== 'supernova') {
        clearInterval(colorInterval);
        return;
    }
    particles.forEach(p => p.color = `hsl(${Math.random() * 360}, 100%, 50%)`);
  }, 100);

  setTimeout(() => document.body.classList.remove('shake'), 2000);

  secretTimer = setTimeout(() => {
    document.getElementById('secret-msg').style.display = 'block';
  }, 10000);
}

function rebootSistema() {
  clearTimeout(secretTimer);
  document.body.classList.remove('shake');
  document.getElementById('ui-final').style.display = 'none';
  document.getElementById('secret-msg').style.display = 'none';
  const inicial = document.getElementById('ui-inicial');
  inicial.style.display = 'block';
  inicial.classList.remove('fade-out');
  mode = 'tech';
  document.getElementById('countdown').innerText = '03';
  init();
}

init();
animate();
