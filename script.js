const listEl = document.getElementById('game-list');
const areaEl = document.getElementById('game-area');
const titleEl = document.getElementById('game-title');
const tagEl = document.getElementById('game-tagline');
const loadingFill = document.getElementById('loading-fill');
const resetBtn = document.getElementById('new-run');

const hud = {
  score: document.getElementById('score'),
  lives: document.getElementById('lives'),
  timer: document.getElementById('timer'),
  status: document.getElementById('status')
};

let activeCleanup = () => {};
let activeGameId = null;

function setHud({ score = 0, lives = 3, timer = 0, status = 'Hazır' }) {
  hud.score.textContent = score;
  hud.lives.textContent = lives;
  hud.timer.textContent = timer;
  hud.status.textContent = status;
}

function fakeLoad(callback) {
  loadingFill.style.width = '0%';
  let pct = 0;
  const id = setInterval(() => {
    pct += 10;
    loadingFill.style.width = `${pct}%`;
    if (pct >= 100) {
      clearInterval(id);
      callback();
    }
  }, 35);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const games = [
  {
    id: 'rps',
    name: 'Taş Kağıt Makas Turbo',
    tagline: 'Klasik duel, eski Flash siteleri hissiyle.',
    init() {
      setHud({ status: 'Hamle bekleniyor' });
      areaEl.innerHTML = `
        <div>
          <p class="muted">Hamleni seç:</p>
          <div class="row">
            <button data-m="Taş">Taş</button>
            <button data-m="Kağıt">Kağıt</button>
            <button data-m="Makas">Makas</button>
          </div>
          <p id="rps-msg">...</p>
        </div>
      `;
      const msg = document.getElementById('rps-msg');
      let score = 0;
      let round = 0;
      const choices = ['Taş', 'Kağıt', 'Makas'];
      const onClick = (event) => {
        const player = event.target.dataset.m;
        if (!player) return;
        const cpu = choices[randomInt(0, 2)];
        round += 1;
        if (player === cpu) {
          msg.textContent = `El ${round}: Berabere (${player})`;
          setHud({ score, timer: round, status: 'Berabere' });
          return;
        }
        const win =
          (player === 'Taş' && cpu === 'Makas') ||
          (player === 'Kağıt' && cpu === 'Taş') ||
          (player === 'Makas' && cpu === 'Kağıt');
        score += win ? 10 : -5;
        msg.textContent = `Sen: ${player} • CPU: ${cpu} → ${win ? 'Kazandın' : 'Kaybettin'}`;
        setHud({ score, timer: round, status: win ? 'Güçlü vuruş!' : 'CPU üstün' });
      };
      areaEl.addEventListener('click', onClick);
      return () => areaEl.removeEventListener('click', onClick);
    }
  },
  {
    id: 'guess',
    name: 'Sayı Avcısı 100',
    tagline: 'Doğru sayıyı bul, puanı koru.',
    init() {
      let target = randomInt(1, 100);
      let attempts = 0;
      let score = 100;
      setHud({ score, timer: attempts, status: 'Tahmin bekleniyor' });
      areaEl.innerHTML = `
        <div>
          <div class="row">
            <input id="g-input" type="number" min="1" max="100" placeholder="1-100" />
            <button id="g-btn">Tahmin Et</button>
            <button id="g-reset">Yeni Sayı</button>
          </div>
          <p id="g-msg" class="muted">Sayıyı bul!</p>
        </div>
      `;
      const msg = document.getElementById('g-msg');
      const input = document.getElementById('g-input');
      const onClick = (event) => {
        if (event.target.id === 'g-reset') {
          target = randomInt(1, 100);
          attempts = 0;
          score = 100;
          msg.textContent = 'Yeni sayı seçildi.';
          setHud({ score, timer: attempts, status: 'Yeni tur' });
          return;
        }
        if (event.target.id !== 'g-btn') return;
        const n = Number(input.value);
        if (n < 1 || n > 100) {
          msg.textContent = 'Geçerli bir sayı gir.';
          return;
        }
        attempts += 1;
        score = Math.max(5, score - 8);
        if (n === target) {
          msg.textContent = `Doğru! ${attempts} deneme.`;
          setHud({ score: score + 40, timer: attempts, status: 'Bölüm geçildi' });
        } else {
          msg.textContent = n < target ? 'Daha büyük.' : 'Daha küçük.';
          setHud({ score, timer: attempts, status: 'Aramaya devam' });
        }
      };
      areaEl.addEventListener('click', onClick);
      return () => areaEl.removeEventListener('click', onClick);
    }
  },
  {
    id: 'ttt',
    name: 'XOX Arena',
    tagline: 'İki kişilik klasik mini arena.',
    init() {
      let board = Array(9).fill('');
      let current = 'X';
      let end = false;
      let turn = 0;
      setHud({ score: 0, timer: turn, status: 'Sıra X' });
      areaEl.innerHTML = '<div class="ttt-grid" id="ttt-grid"></div>';
      const grid = document.getElementById('ttt-grid');

      const lines = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6]
      ];

      function winner() {
        for (const [a, b, c] of lines) {
          if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
        }
        return board.every(Boolean) ? 'draw' : null;
      }

      function render() {
        grid.innerHTML = '';
        board.forEach((v, i) => {
          const cell = document.createElement('button');
          cell.className = 'tile';
          cell.textContent = v;
          cell.dataset.i = i;
          grid.appendChild(cell);
        });
      }

      const onClick = (event) => {
        const i = Number(event.target.dataset.i);
        if (Number.isNaN(i) || end || board[i]) return;
        board[i] = current;
        turn += 1;
        const w = winner();
        if (w === 'draw') {
          end = true;
          setHud({ score: 15, timer: turn, status: 'Berabere' });
        } else if (w) {
          end = true;
          setHud({ score: 50, timer: turn, status: `${w} kazandı` });
        } else {
          current = current === 'X' ? 'O' : 'X';
          setHud({ score: 0, timer: turn, status: `Sıra ${current}` });
        }
        render();
      };

      render();
      grid.addEventListener('click', onClick);
      return () => grid.removeEventListener('click', onClick);
    }
  },
  {
    id: 'clicker',
    name: 'Balon Patlatıcı',
    tagline: '10 saniyede olabildiğince tıkla.',
    init() {
      let score = 0;
      let sec = 10;
      let ended = false;
      setHud({ score, timer: sec, status: 'Başla!' });
      areaEl.innerHTML = '<button class="big-target" id="balloon">PATLAT</button>';
      const target = document.getElementById('balloon');

      const timerId = setInterval(() => {
        sec -= 1;
        setHud({ score, timer: sec, status: sec > 0 ? 'Hızlan!' : 'Süre doldu' });
        if (sec <= 0) {
          ended = true;
          clearInterval(timerId);
        }
      }, 1000);

      const onClick = () => {
        if (ended) return;
        score += 2;
        setHud({ score, timer: sec, status: 'Combo!' });
        target.style.transform = `scale(${1 + Math.random() * 0.08})`;
      };

      target.addEventListener('click', onClick);
      return () => {
        clearInterval(timerId);
        target.removeEventListener('click', onClick);
      };
    }
  },
  {
    id: 'memory',
    name: 'Hafıza Kartları',
    tagline: 'Aynı emojileri eşleştir.',
    init() {
      const icons = ['🚀', '👾', '💎', '🎲', '⚡', '🧠', '🎧', '🍀'];
      const deck = [...icons, ...icons].sort(() => Math.random() - 0.5);
      let open = [];
      let done = 0;
      let moves = 0;
      setHud({ score: 0, timer: moves, status: 'Kart aç' });
      areaEl.innerHTML = '<div class="memory-grid" id="memory-grid"></div>';
      const grid = document.getElementById('memory-grid');

      deck.forEach((_, i) => {
        const cell = document.createElement('button');
        cell.className = 'tile';
        cell.dataset.i = i;
        cell.textContent = '❓';
        grid.appendChild(cell);
      });

      const onClick = (event) => {
        const i = Number(event.target.dataset.i);
        if (Number.isNaN(i) || open.includes(i) || event.target.disabled) return;
        event.target.textContent = deck[i];
        open.push(i);
        if (open.length < 2) return;

        moves += 1;
        const [a, b] = open;
        if (deck[a] === deck[b]) {
          grid.children[a].disabled = true;
          grid.children[b].disabled = true;
          done += 1;
          setHud({ score: done * 20, timer: moves, status: 'Eşleşme!' });
          open = [];
          if (done === 8) setHud({ score: done * 20 + 50, timer: moves, status: 'Tamamlandı' });
        } else {
          setHud({ score: done * 20, timer: moves, status: 'Tekrar dene' });
          setTimeout(() => {
            grid.children[a].textContent = '❓';
            grid.children[b].textContent = '❓';
            open = [];
          }, 450);
        }
      };

      grid.addEventListener('click', onClick);
      return () => grid.removeEventListener('click', onClick);
    }
  },
  {
    id: 'reflex',
    name: 'Refleks Testi',
    tagline: 'Hazır ol sinyalinden sonra anında bas.',
    init() {
      let start = 0;
      let best = null;
      let ready = false;
      areaEl.innerHTML = '<button id="rx-btn" class="big-target">Hazırlan...</button>';
      const btn = document.getElementById('rx-btn');
      setHud({ score: 0, timer: 0, status: 'Bekleniyor' });

      function launchRound() {
        ready = false;
        btn.textContent = 'Bekle';
        btn.style.borderColor = 'var(--yellow)';
        const delay = randomInt(1000, 3200);
        setTimeout(() => {
          ready = true;
          start = performance.now();
          btn.textContent = 'ŞİMDİ TIKLA!';
          btn.style.borderColor = 'var(--cyan)';
          setHud({ score: best ? Math.max(0, 600 - best) : 0, status: 'Sinyal verildi' });
        }, delay);
      }

      const onClick = () => {
        if (!ready) {
          setHud({ score: 0, status: 'Erken bastın!' });
          return;
        }
        const ms = Math.round(performance.now() - start);
        best = best === null ? ms : Math.min(best, ms);
        setHud({ score: Math.max(0, 700 - ms), timer: ms, status: `Tepki: ${ms}ms` });
        launchRound();
      };

      btn.addEventListener('click', onClick);
      launchRound();
      return () => btn.removeEventListener('click', onClick);
    }
  },
  {
    id: 'pairs',
    name: 'Renk Eşleştir',
    tagline: 'Aynı renkleri bul, tabloyu temizle.',
    init() {
      const colors = ['🟥', '🟦', '🟩', '🟨', '🟪', '🟧', '⬛', '⬜'];
      let deck = [...colors, ...colors].sort(() => Math.random() - 0.5);
      let selected = [];
      let score = 0;
      let moves = 0;
      setHud({ score, timer: moves, status: 'Renk seç' });
      areaEl.innerHTML = '<div class="match-grid" id="match-grid"></div>';
      const grid = document.getElementById('match-grid');

      function render() {
        grid.innerHTML = '';
        deck.forEach((item, index) => {
          const cell = document.createElement('button');
          cell.className = 'tile';
          cell.dataset.i = index;
          cell.textContent = selected.includes(index) ? item : '🎴';
          grid.appendChild(cell);
        });
      }

      const onClick = (event) => {
        const idx = Number(event.target.dataset.i);
        if (Number.isNaN(idx) || selected.includes(idx)) return;
        selected.push(idx);
        render();
        if (selected.length < 2) return;
        moves += 1;
        const [a, b] = selected;
        if (deck[a] === deck[b]) {
          const chosen = deck[a];
          deck = deck.filter((v, i) => i !== a && i !== b);
          selected = [];
          score += 25;
          setHud({ score, timer: moves, status: `${chosen} eşleşti` });
          render();
          if (!deck.length) setHud({ score: score + 60, timer: moves, status: 'Hepsi temizlendi' });
          return;
        }
        setHud({ score, timer: moves, status: 'Uyumsuz' });
        setTimeout(() => {
          selected = [];
          render();
        }, 350);
      };

      render();
      grid.addEventListener('click', onClick);
      return () => grid.removeEventListener('click', onClick);
    }
  },
  {
    id: 'slot',
    name: 'Pixel Slot',
    tagline: 'Retro casino gibi döndür, sembol yakala.',
    init() {
      const symbols = ['🍒', '💎', '7️⃣', '⭐', '🔔'];
      let coins = 10;
      let score = 0;
      setHud({ score, lives: coins, status: 'Kolu çek' });
      areaEl.innerHTML = `
        <div>
          <div class="row" style="font-size:2rem;margin-bottom:0.8rem;" id="slot-view">❔ ❔ ❔</div>
          <div class="row">
            <button id="spin">Döndür</button>
          </div>
        </div>
      `;
      const view = document.getElementById('slot-view');

      const onClick = (event) => {
        if (event.target.id !== 'spin' || coins <= 0) return;
        coins -= 1;
        const roll = [symbols[randomInt(0, 4)], symbols[randomInt(0, 4)], symbols[randomInt(0, 4)]];
        view.textContent = roll.join(' ');
        const unique = new Set(roll).size;
        if (unique === 1) {
          score += 80;
          coins += 2;
          setHud({ score, lives: coins, status: 'JACKPOT!' });
        } else if (unique === 2) {
          score += 20;
          setHud({ score, lives: coins, status: 'Küçük ödül' });
        } else {
          setHud({ score, lives: coins, status: 'Tekrar dene' });
        }
        if (coins <= 0) setHud({ score, lives: 0, status: 'Jeton bitti' });
      };

      areaEl.addEventListener('click', onClick);
      return () => areaEl.removeEventListener('click', onClick);
    }
  }
];

function startGame(gameId) {
  const game = games.find((item) => item.id === gameId);
  if (!game) return;

  activeCleanup();
  activeCleanup = () => {};

  activeGameId = gameId;
  [...listEl.children].forEach((button) => {
    button.classList.toggle('active', button.dataset.id === gameId);
  });

  titleEl.textContent = game.name;
  tagEl.textContent = game.tagline;
  setHud({ score: 0, lives: 3, timer: 0, status: 'Yükleniyor...' });
  areaEl.innerHTML = '<p class="muted">Oyun başlatılıyor...</p>';

  fakeLoad(() => {
    activeCleanup = game.init() || (() => {});
  });
}

function renderLibrary() {
  listEl.innerHTML = '';
  games.forEach((game) => {
    const button = document.createElement('button');
    button.className = 'game-btn';
    button.dataset.id = game.id;
    button.innerHTML = `<strong>${game.name}</strong><br /><small class="muted">${game.tagline}</small>`;
    button.addEventListener('click', () => startGame(game.id));
    listEl.appendChild(button);
  });
}

resetBtn.addEventListener('click', () => {
  if (activeGameId) startGame(activeGameId);
});

renderLibrary();
startGame(games[0].id);
