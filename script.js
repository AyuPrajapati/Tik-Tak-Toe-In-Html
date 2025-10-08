console.log("JS Loaded!");

const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const quitBtn = document.getElementById('quitBtn');
const setupEl = document.getElementById('setup');
const gameEl = document.getElementById('game');
const messageEl = document.getElementById('message');
const boardEl = document.getElementById('board');

let board = Array(9).fill(' ');
let human = 'X';
let ai = 'O';
let turn = 'H';

const lines = [
[0,1,2],[3,4,5],[6,7,8],
[0,3,6],[1,4,7],[2,5,8],
[0,4,8],[2,4,6]
];

function winner(b){
  for(const [a,c,d] of lines){
    if(b[a] !== ' ' && b[a] === b[c] && b[a] === b[d]) return b[a];
  }
  return null;
}

function full(b){ return b.every(x => x !== ' '); }
function moves(b){ return b.map((v,i)=> v===' ' ? i : -1).filter(i=>i>=0); }
function eval_board(b, aiSym, huSym){
  const w = winner(b);
  if(w === aiSym) return 1;
  if(w === huSym) return -1;
  return 0;
}

function minimax(b, depth, alpha, beta, maxim, aiSym, huSym){
  const e = eval_board(b, aiSym, huSym);
  if(e !== 0 || full(b)) return {val: e, move: null};
  if(maxim){
    let best = {val: -Infinity, move: null};
    for(const m of moves(b)){
      b[m] = aiSym;
      const res = minimax(b, depth+1, alpha, beta, false, aiSym, huSym);
      b[m] = ' ';
      if(res.val > best.val) best = {val: res.val, move: m};
      alpha = Math.max(alpha, res.val);
      if(beta <= alpha) break;
    }
    return best;
  } else {
    let best = {val: Infinity, move: null};
    for(const m of moves(b)){
      b[m] = huSym;
      const res = minimax(b, depth+1, alpha, beta, true, aiSym, huSym);
      b[m] = ' ';
      if(res.val < best.val) best = {val: res.val, move: m};
      beta = Math.min(beta, res.val);
      if(beta <= alpha) break;
    }
    return best;
  }
}

function best_move(b, aiSym, huSym){
  if(b.filter(x=>x===' ').length === 9){
    const choices = [0,2,4,6,8];
    return choices[Math.floor(Math.random()*choices.length)];
  }
  return minimax(b,0,-Infinity,Infinity,true,aiSym,huSym).move;
}

function render(){
  boardEl.innerHTML = '';
  board.forEach((val, i)=>{
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.idx = i;
    cell.textContent = (val === ' ') ? '' : val;
    if(val === ' ' && turn === 'H') cell.addEventListener('click', onHumanMove);
    else if(val !== ' ') cell.classList.add('taken');
    boardEl.appendChild(cell);
  });
}

function onHumanMove(e){
  const i = Number(e.currentTarget.dataset.idx);
  if(board[i] !== ' ') return;
  if(turn !== 'H') return;
  board[i] = human;
  turn = 'A';
  update();
}

function aiTurn(){
  const m = best_move(board, ai, human);
  if(m == null) return;
  board[m] = ai;
  turn = 'H';
}

function update(){
  render();
  const w = winner(board);
  if(w || full(board)){
    if(w){
      messageEl.textContent = (w === human) ? 'You win!' : 'AI wins!';
    } else {
      messageEl.textContent = 'Draw.';
    }
    render();
    return;
  }
  messageEl.textContent = (turn === 'H') ? 'Your turn' : 'AI thinking...';
  if(turn === 'A'){
    setTimeout(()=>{ aiTurn(); update(); }, 200);
  }
}

function startGame(){
  human = document.getElementById('humanSelect').value;
  ai = (human === 'X') ? 'O' : 'X';
  const goFirst = document.getElementById('firstSelect').value === 'Y';
  board = Array(9).fill(' ');
  turn = goFirst ? 'H' : 'A';
  setupEl.classList.add('hidden');
  gameEl.classList.remove('hidden');
  messageEl.textContent = '';
  render();
  if(turn === 'A') update();
}

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', ()=>{
  setupEl.classList.remove('hidden');
  gameEl.classList.add('hidden');
});
quitBtn.addEventListener('click', ()=>{
  setupEl.classList.remove('hidden');
  gameEl.classList.add('hidden');
});

render();
