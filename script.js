const tracks = [
  {id:1,name:'Neon Drift',difficulty:'Easy',time:'02:18',emoji:'🏁',cars:'8 lanes'},
  {id:2,name:'Desert Sprint',difficulty:'Medium',time:'03:06',emoji:'🏜️',cars:'10 lanes'},
  {id:3,name:'Midnight City',difficulty:'Hard',time:'04:12',emoji:'🌃',cars:'12 lanes'},
  {id:4,name:'Mountain Rush',difficulty:'Pro',time:'05:05',emoji:'⛰️',cars:'14 lanes'}
];

let game = {
  running:false,
  over:false,
  score:0,
  speed:4,
  lane:2,
  enemySpeed:4,
  maxLanes:5,
  enemies:[],
  items:[]
};

function money(n){return n}
function rand(min,max){return Math.floor(Math.random()*(max-min+1))+min}

function mountCommon(){
  const cartBtn = document.getElementById('cartBtn');
  if(cartBtn){
    cartBtn.onclick = ()=>alert('This is a racing game demo. Use the race page to play.');
  }
}

function renderTrackCards(){
  const wrap = document.getElementById('trackGrid');
  if(!wrap) return;
  wrap.innerHTML = tracks.map(t=>`
    <article class="card">
      <div class="track">
        <div class="emoji">${t.emoji}</div>
      </div>
      <div class="card-body">
        <span class="pill">${t.difficulty}</span>
        <div class="title">${t.name}</div>
        <div class="meta"><span>Best lap: ${t.time}</span><span>${t.cars}</span></div>
        <div class="cta" style="margin-top:14px">
          <a class="btn primary" href="game.html">Play</a>
          <button class="btn ghost" onclick="alert('Track: ${t.name}')">Details</button>
        </div>
      </div>
    </article>
  `).join('');
}

function setupGame(){
  const area = document.getElementById('gameArea');
  if(!area) return;

  const player = document.getElementById('playerCar');
  const scoreEl = document.getElementById('score');
  const speedEl = document.getElementById('speed');
  const bestEl = document.getElementById('best');
  const overlay = document.getElementById('overlay');
  const finalScore = document.getElementById('finalScore');
  const bestScore = Number(localStorage.getItem('bestScore') || 0);

  if(bestEl) bestEl.textContent = bestScore;
  if(scoreEl) scoreEl.textContent = 0;
  if(speedEl) speedEl.textContent = game.speed;

  const laneWidth = area.clientWidth / game.maxLanes;
  const laneCenters = Array.from({length:game.maxLanes}, (_,i)=> (i + 0.5) * laneWidth);

  function setPlayerLane(l){
    game.lane = Math.max(0, Math.min(game.maxLanes - 1, l));
    player.style.left = laneCenters[game.lane] + 'px';
  }
  setPlayerLane(2);

  function spawnEnemy(){
    const e = document.createElement('div');
    e.className = 'opponentCar';
    e.textContent = '🚗';
    const lane = rand(0, game.maxLanes - 1);
    e.style.left = laneCenters[lane] + 'px';
    e.dataset.lane = lane;
    e.dataset.y = -140;
    area.appendChild(e);
    game.enemies.push(e);
  }

  function spawnCoin(){
    const c = document.createElement('div');
    c.className = 'coin';
    c.textContent = '🪙';
    const lane = rand(0, game.maxLanes - 1);
    c.style.left = laneCenters[lane] + 'px';
    c.dataset.y = -60;
    area.appendChild(c);
    game.items.push(c);
  }

  function spawnOil(){
    const o = document.createElement('div');
    o.className = 'oil';
    o.textContent = '🛢️';
    const lane = rand(0, game.maxLanes - 1);
    o.style.left = laneCenters[lane] + 'px';
    o.dataset.y = -60;
    area.appendChild(o);
    game.items.push(o);
  }

  function rectsHit(a,b){
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    return !(ra.right < rb.left || ra.left > rb.right || ra.bottom < rb.top || ra.top > rb.bottom);
  }

  function endGame(){
    game.over = true;
    game.running = false;
    const prev = Number(localStorage.getItem('bestScore') || 0);
    if(game.score > prev) localStorage.setItem('bestScore', String(game.score));
    if(finalScore) finalScore.textContent = game.score;
    if(bestEl) bestEl.textContent = localStorage.getItem('bestScore') || 0;
    overlay.classList.add('show');
  }

  function loop(){
    if(!game.running) return;
    game.score += 1;
    game.speed = Math.min(14, 4 + Math.floor(game.score / 120));
    game.enemySpeed = game.speed;
    if(scoreEl) scoreEl.textContent = game.score;
    if(speedEl) speedEl.textContent = game.speed;

    if(Math.random() < 0.03) spawnEnemy();
    if(Math.random() < 0.02) spawnCoin();
    if(Math.random() < 0.01) spawnOil();

    [...game.enemies].forEach(el=>{
      el.dataset.y = Number(el.dataset.y) + game.enemySpeed;
      el.style.top = el.dataset.y + 'px';
      if(rectsHit(player, el)) endGame();
      if(Number(el.dataset.y) > area.clientHeight + 160){
        el.remove();
        game.enemies = game.enemies.filter(x=>x !== el);
      }
    });

    [...game.items].forEach(el=>{
      el.dataset.y = Number(el.dataset.y) + game.speed;
      el.style.top = el.dataset.y + 'px';
      if(rectsHit(player, el)){
        if(el.classList.contains('coin')) game.score += 30;
        if(el.classList.contains('oil')) game.speed = Math.max(3, game.speed - 2);
        el.remove();
        game.items = game.items.filter(x=>x !== el);
      }
      if(Number(el.dataset.y) > area.clientHeight + 80){
        el.remove();
        game.items = game.items.filter(x=>x !== el);
      }
    });

    requestAnimationFrame(loop);
  }

  document.addEventListener('keydown', e=>{
    if(!game.running && !game.over) return;
    if(e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') setPlayerLane(game.lane - 1);
    if(e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') setPlayerLane(game.lane + 1);
    if(e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') game.speed = Math.min(16, game.speed + 1);
    if(e.key === 'ArrowDown' || e.key.toLowerCase() === 's') game.speed = Math.max(3, game.speed - 1);
  });

  document.getElementById('startBtn').onclick = ()=>{
    if(game.running) return;
    game.running = true;
    game.over = false;
    overlay.classList.remove('show');
    requestAnimationFrame(loop);
  };

  document.getElementById('restartBtn').onclick = ()=>{
    location.reload();
  };
}

window.addEventListener('DOMContentLoaded', ()=>{
  mountCommon();
  renderTrackCards();
  setupGame();
  const best = document.getElementById('best');
  if(best) best.textContent = localStorage.getItem('bestScore') || 0;
});