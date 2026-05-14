
const tg = window.Telegram.WebApp;
tg.expand();

let coins = 0;
let taps = 0;
let stage = 1;
let tapPower = 1;
let autoClickers = 0;
let energy = 100;

const stages = [0,1000,5000,15000,50000];

const worm = document.getElementById('worm');

const coinsEl = document.getElementById('coins');
const tapsEl = document.getElementById('taps');
const stageEl = document.getElementById('stage');
const energyEl = document.getElementById('energy');
const nextStageEl = document.getElementById('nextStage');

function updateUI() {
  coinsEl.textContent = Math.floor(coins);
  tapsEl.textContent = taps;
  stageEl.textContent = stage;
  energyEl.textContent = energy;
  nextStageEl.textContent = stages[stage] || 'MAX';

  worm.className = 'worm stage-' + stage;
}

function save() {
  localStorage.setItem('wormSave', JSON.stringify({
    coins, taps, stage, tapPower, autoClickers, energy
  }));
}

function load() {
  const data = JSON.parse(localStorage.getItem('wormSave'));

  if(data) {
    coins = data.coins || 0;
    taps = data.taps || 0;
    stage = data.stage || 1;
    tapPower = data.tapPower || 1;
    autoClickers = data.autoClickers || 0;
    energy = data.energy || 100;
  }
}

function floating(x,y,text) {
  const div = document.createElement('div');
  div.className = 'floating';
  div.textContent = '+' + text;

  div.style.left = x + 'px';
  div.style.top = y + 'px';

  document.body.appendChild(div);

  setTimeout(()=>div.remove(),1000);
}

worm.addEventListener('click',(e)=>{

  if(energy <= 0) return;

  tg.HapticFeedback.impactOccurred('medium');

  const reward = tapPower + stage;

  coins += reward;
  taps++;
  energy--;

  floating(e.clientX,e.clientY,reward);

  if(stage < stages.length && taps >= stages[stage - 1]) {
    stage++;
  }

  updateUI();
  save();
});

setInterval(()=>{

  if(energy < 100) energy++;

  if(autoClickers > 0) {
    coins += autoClickers;
  }

  updateUI();
  save();

},1000);

document.getElementById('upgradeTap').onclick = ()=>{

  const price = tapPower * 150;

  if(coins >= price) {
    coins -= price;
    tapPower++;
    alert('Тап улучшен');
  } else {
    alert('Не хватает монет');
  }

  updateUI();
};

document.getElementById('buyAuto').onclick = ()=>{

  const price = (autoClickers + 1) * 500;

  if(coins >= price) {
    coins -= price;
    autoClickers++;
    alert('Автокликер куплен');
  } else {
    alert('Недостаточно монет');
  }

  updateUI();
};

document.getElementById('dailyBtn').onclick = ()=>{

  const now = Date.now();
  const last = localStorage.getItem('dailyReward');

  if(!last || now - last > 86400000) {
    coins += 1000;
    localStorage.setItem('dailyReward', now);
    alert('Ты получил 1000 монет');
  } else {
    alert('Сегодня награда уже получена');
  }

  updateUI();
};

// LEADERBOARD
const leaderboard = [
  {name:'Player_1',score:120000},
  {name:'Player_2',score:80000},
  {name:'Player_3',score:60000},
];

const leaderboardList = document.getElementById('leaderboardList');

leaderboard.forEach(player=>{
  const li = document.createElement('li');
  li.textContent = player.name + ' — ' + player.score;
  leaderboardList.appendChild(li);
});

// RUNNER GAME
const canvas = document.getElementById('runnerCanvas');
const ctx = canvas.getContext('2d');

let runnerActive = false;

document.getElementById('runnerBtn').onclick = ()=>{

  canvas.style.display = 'block';

  if(runnerActive) return;

  runnerActive = true;

  let x = 50;
  let y = 120;
  let velocity = 0;
  let gravity = 0.6;

  const obstacles = [];

  document.addEventListener('click',()=>{
    velocity = -10;
  });

  function gameLoop() {

    ctx.clearRect(0,0,canvas.width,canvas.height);

    velocity += gravity;
    y += velocity;

    if(y > 120) y = 120;

    ctx.fillStyle = '#00ff9d';
    ctx.fillRect(x,y,30,30);

    if(Math.random() < 0.02) {
      obstacles.push({
        x: canvas.width,
        y: 130,
        w: 20,
        h: 20
      });
    }

    for(let i=0;i<obstacles.length;i++) {

      let ob = obstacles[i];

      ob.x -= 5;

      ctx.fillStyle = 'red';
      ctx.fillRect(ob.x,ob.y,ob.w,ob.h);

      if(
        x < ob.x + ob.w &&
        x + 30 > ob.x &&
        y < ob.y + ob.h &&
        y + 30 > ob.y
      ) {
        alert('Game Over');
        runnerActive = false;
        return;
      }
    }

    if(runnerActive) requestAnimationFrame(gameLoop);
  }

  gameLoop();
};

load();
updateUI();

tg.setHeaderColor('#0f0c29');
tg.setBackgroundColor('#0f0c29');
