/* ========== Chess App: chess.js + Stockfish ========== */

const PIECE_URLS = (() => {
  // Inline SVG pieces (cburnett-style) from jsdelivr — fully CORS-friendly.
  const base = "https://cdn.jsdelivr.net/gh/lichess-org/lila@master/public/piece/cburnett";
  const map = {};
  ["w","b"].forEach(c => ["K","Q","R","B","N","P"].forEach(p => {
    map[c + p] = `${base}/${c}${p}.svg`;
  }));
  return map;
})();

const FILES = ["a","b","c","d","e","f","g","h"];
const RANKS = ["1","2","3","4","5","6","7","8"];

const game = new Chess();

const state = {
  orientation: "w",   // 'w' or 'b' — bottom side
  playerColor: "w",   // user's color
  selected: null,     // square e.g. 'e2'
  legalTargets: [],   // [{from,to,flags,promotion?}]
  lastMove: null,
  level: 5,
  thinking: false,
  pendingPromotion: null,  // {from, to}
  mode: "play",            // 'play' or 'review'
  review: null,            // {game, index} when in review mode
  beginnerMode: false,     // auto-suggest after each AI move
  activeHint: null,        // {from, to} currently displayed
};

/* ---------- Stockfish worker ---------- */
let sf = null;
let sfReady = false;
let sfBestMoveResolver = null;

function initStockfish() {
  const code = `importScripts('https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js');`;
  const blob = new Blob([code], {type: 'application/javascript'});
  sf = new Worker(URL.createObjectURL(blob));
  sf.onmessage = (e) => {
    const line = typeof e.data === "string" ? e.data : "";
    if (line === "uciok") {
      sf.postMessage("isready");
    } else if (line === "readyok") {
      sfReady = true;
    } else if (line.startsWith("bestmove")) {
      const parts = line.split(" ");
      const move = parts[1];
      if (sfBestMoveResolver) {
        const r = sfBestMoveResolver; sfBestMoveResolver = null;
        r(move);
      }
    } else if (line.startsWith("info") && line.includes(" score ")) {
      handleEvalInfo(line);
    }
  };
  sf.postMessage("uci");
}

function setSkillLevel(level) {
  if (!sf) return;
  sf.postMessage(`setoption name Skill Level value ${level}`);
}

function askBestMove(fen, level) {
  return new Promise((resolve) => {
    sfBestMoveResolver = resolve;
    setSkillLevel(level);
    sf.postMessage("ucinewgame");
    sf.postMessage(`position fen ${fen}`);
    // movetime scales with level for more variety
    const moveTime = 200 + level * 80;  // 200..1800ms
    const depth = Math.min(2 + Math.floor(level / 2), 18);
    sf.postMessage(`go depth ${depth} movetime ${moveTime}`);
  });
}

function handleEvalInfo(line) {
  // parse score cp / score mate
  const cpMatch = line.match(/score cp (-?\d+)/);
  const mateMatch = line.match(/score mate (-?\d+)/);
  let evalCp = 0;
  let mate = null;
  if (mateMatch) mate = parseInt(mateMatch[1], 10);
  else if (cpMatch) evalCp = parseInt(cpMatch[1], 10) / 100;

  // engine reports from side to move perspective; we want from White's perspective
  if (game.turn() === "b") {
    evalCp = -evalCp;
    if (mate !== null) mate = -mate;
  }
  updateEvalUI(evalCp, mate);
}

/* ---------- Board rendering ---------- */
const boardEl = document.getElementById("board");

function renderBoard() {
  boardEl.innerHTML = "";
  const ranks = state.orientation === "w" ? [...RANKS].reverse() : [...RANKS];
  const files = state.orientation === "w" ? FILES : [...FILES].reverse();
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const rank = ranks[r];
      const file = files[f];
      const sq = file + rank;
      const isLight = (FILES.indexOf(file) + parseInt(rank,10)) % 2 === 1;
      const cell = document.createElement("div");
      cell.className = "sq " + (isLight ? "light" : "dark");
      cell.dataset.sq = sq;

      // Coordinates (only on edges)
      if (f === 0) {
        const rc = document.createElement("div");
        rc.className = "coord rank";
        rc.textContent = rank;
        cell.appendChild(rc);
      }
      if (r === 7) {
        const fc = document.createElement("div");
        fc.className = "coord file";
        fc.textContent = file;
        cell.appendChild(fc);
      }

      const piece = game.get(sq);
      if (piece) {
        const pe = document.createElement("div");
        pe.className = "piece";
        const key = (piece.color === "w" ? "w" : "b") + piece.type.toUpperCase();
        pe.style.backgroundImage = `url("${PIECE_URLS[key]}")`;
        cell.appendChild(pe);
      }

      cell.addEventListener("click", onSquareClick);
      boardEl.appendChild(cell);
    }
  }
  applyHighlights();
}

function applyHighlights() {
  // Last move
  document.querySelectorAll(".sq.last-move").forEach(el => el.classList.remove("last-move"));
  if (state.lastMove) {
    const a = document.querySelector(`.sq[data-sq="${state.lastMove.from}"]`);
    const b = document.querySelector(`.sq[data-sq="${state.lastMove.to}"]`);
    if (a) a.classList.add("last-move");
    if (b) b.classList.add("last-move");
  }

  // Check
  document.querySelectorAll(".sq.in-check").forEach(el => el.classList.remove("in-check"));
  if (game.in_check()) {
    const turn = game.turn();
    // find the king
    for (const f of FILES) for (const r of RANKS) {
      const p = game.get(f+r);
      if (p && p.type === "k" && p.color === turn) {
        const el = document.querySelector(`.sq[data-sq="${f+r}"]`);
        if (el) el.classList.add("in-check");
      }
    }
  }

  // Selection + dots
  document.querySelectorAll(".sq.selected, .sq.capture").forEach(el => {
    el.classList.remove("selected", "capture");
    el.querySelectorAll(".dot, .ring").forEach(c => c.remove());
  });
  if (state.selected) {
    const sel = document.querySelector(`.sq[data-sq="${state.selected}"]`);
    if (sel) sel.classList.add("selected");
    state.legalTargets.forEach(m => {
      const el = document.querySelector(`.sq[data-sq="${m.to}"]`);
      if (!el) return;
      if (m.flags.includes("c") || m.flags.includes("e") || game.get(m.to)) {
        el.classList.add("capture");
        const ring = document.createElement("div");
        ring.className = "ring";
        el.appendChild(ring);
      } else {
        const dot = document.createElement("div");
        dot.className = "dot";
        el.appendChild(dot);
      }
    });
  }
}

/* ---------- Interaction ---------- */
function onSquareClick(e) {
  if (state.mode === "review") return;
  if (state.thinking) return;
  if (game.game_over()) return;
  if (game.turn() !== state.playerColor) return;

  const sq = e.currentTarget.dataset.sq;
  const piece = game.get(sq);

  // If clicking a legal target — make the move
  const target = state.legalTargets.find(m => m.to === sq);
  if (state.selected && target) {
    tryUserMove(state.selected, sq);
    return;
  }

  // If clicking own piece — select it
  if (piece && piece.color === state.playerColor) {
    state.selected = sq;
    state.legalTargets = game.moves({square: sq, verbose: true});
    applyHighlights();
  } else {
    state.selected = null;
    state.legalTargets = [];
    applyHighlights();
  }
}

function tryUserMove(from, to) {
  const candidates = game.moves({square: from, verbose: true}).filter(m => m.to === to);
  if (candidates.length === 0) return;
  const needsPromotion = candidates.some(m => m.flags.includes("p"));
  if (needsPromotion) {
    showPromotionModal(from, to);
    return;
  }
  doMove({from, to});
}

function doMove(moveObj) {
  const mv = game.move(moveObj);
  if (!mv) return;
  state.lastMove = { from: mv.from, to: mv.to };
  state.selected = null;
  state.legalTargets = [];
  clearHint();
  renderBoard();
  updateAfterMove();
  if (!game.game_over() && game.turn() !== state.playerColor) {
    scheduleAIMove();
  }
}

/* ---------- Promotion ---------- */
function showPromotionModal(from, to) {
  state.pendingPromotion = {from, to};
  const modal = document.getElementById("promotion-modal");
  const list = document.getElementById("promotion-pieces");
  list.innerHTML = "";
  ["q","r","b","n"].forEach(t => {
    const b = document.createElement("button");
    const key = state.playerColor + t.toUpperCase();
    b.style.backgroundImage = `url("${PIECE_URLS[key]}")`;
    b.title = {q:"Queen",r:"Rook",b:"Bishop",n:"Knight"}[t];
    b.onclick = () => {
      hidePromotion();
      doMove({from, to, promotion: t});
      state.pendingPromotion = null;
    };
    list.appendChild(b);
  });
  showPromotionEl();
}

/* ---------- AI ---------- */
async function scheduleAIMove() {
  if (state.mode === "review") return;
  if (game.game_over()) return;
  state.thinking = true;
  updateTurnIndicator();
  const move = await askBestMove(game.fen(), state.level);
  state.thinking = false;
  if (!move || move === "(none)") return;
  const from = move.slice(0,2);
  const to = move.slice(2,4);
  const promo = move.length > 4 ? move[4] : undefined;
  const mv = game.move({from, to, promotion: promo});
  if (mv) {
    state.lastMove = {from: mv.from, to: mv.to};
    renderBoard();
    updateAfterMove();
    // Auto-suggest after AI moves if beginner mode is on
    if (state.beginnerMode && !game.game_over() && game.turn() === state.playerColor) {
      setTimeout(() => showHint(), 350);
    }
  }
}

/* ---------- UI updates ---------- */
function updateAfterMove() {
  updateTurnIndicator();
  updateHistory();
  updateCaptured();
  updateOpening();
  if (state.mode === "play" && game.game_over()) showGameOver();
}

function updateOpening() {
  const el = document.getElementById("opening-name");
  if (!el) return;
  const history = game.history();
  const name = (typeof detectOpening === "function") ? detectOpening(history) : null;
  el.textContent = name || (history.length === 0 ? "—" : "(Out of book)");
}

function updateTurnIndicator() {
  const badge = document.getElementById("turn-badge");
  const top = document.getElementById("player-top");
  const bot = document.getElementById("player-bottom");
  const mvn = document.getElementById("move-num");
  const turn = game.turn();
  badge.textContent = state.thinking ? "AI thinking…" : (turn === "w" ? "White to move" : "Black to move");
  mvn.textContent = Math.floor(game.history().length / 2) + 1;
  const userTurn = turn === state.playerColor;
  bot.classList.toggle("active", userTurn);
  top.classList.toggle("active", !userTurn);
}

function updateHistory() {
  const moves = game.history({verbose: true});
  const el = document.getElementById("moves");
  el.innerHTML = "";
  for (let i = 0; i < moves.length; i += 2) {
    const num = (i / 2) + 1;
    const n = document.createElement("div"); n.className = "mv-num"; n.textContent = num + ".";
    const w = document.createElement("div"); w.className = "mv"; w.textContent = moves[i].san;
    const b = document.createElement("div"); b.className = "mv"; b.textContent = moves[i+1] ? moves[i+1].san : "";
    if (i + 2 >= moves.length) {
      (moves[i+1] ? b : w).classList.add("current");
    }
    el.appendChild(n); el.appendChild(w); el.appendChild(b);
  }
  el.scrollTop = el.scrollHeight;
}

const PIECE_VALUES = {p:1, n:3, b:3, r:5, q:9, k:0};
const PIECE_GLYPH = {
  w: {p:"♙",n:"♘",b:"♗",r:"♖",q:"♕",k:"♔"},
  b: {p:"♟",n:"♞",b:"♝",r:"♜",q:"♛",k:"♚"}
};

function updateCaptured() {
  // Count captures from move history
  const moves = game.history({verbose: true});
  const captured = {w: [], b: []};   // pieces lost by color
  for (const m of moves) {
    if (m.captured) {
      const lostBy = m.color === "w" ? "b" : "w";
      captured[lostBy].push(m.captured);
    }
  }
  const sortFn = (a,b) => PIECE_VALUES[a] - PIECE_VALUES[b];
  captured.w.sort(sortFn); captured.b.sort(sortFn);

  // Top is opponent, bottom is player
  const opp = state.playerColor === "w" ? "b" : "w";
  const me = state.playerColor;
  const oppLost = captured[opp].map(p => PIECE_GLYPH[opp][p]).join("");
  const meLost = captured[me].map(p => PIECE_GLYPH[me][p]).join("");
  // Show pieces opponent has captured under opponent panel
  document.getElementById("captured-top").textContent = meLost;
  document.getElementById("captured-bottom").textContent = oppLost;

  // Material diff
  const matDiff = captured[opp].reduce((s,p) => s + PIECE_VALUES[p], 0)
                - captured[me].reduce((s,p) => s + PIECE_VALUES[p], 0);
  if (matDiff > 0) document.getElementById("captured-bottom").textContent += `  +${matDiff}`;
  if (matDiff < 0) document.getElementById("captured-top").textContent += `  +${-matDiff}`;
}

function updateEvalUI(cp, mate) {
  const evalEl = document.getElementById("eval");
  const fill = document.getElementById("eval-fill");
  if (mate !== null && mate !== undefined) {
    evalEl.textContent = "M" + Math.abs(mate) * Math.sign(mate);
    fill.style.height = (mate > 0 ? 100 : 0) + "%";
    return;
  }
  evalEl.textContent = (cp >= 0 ? "+" : "") + cp.toFixed(1);
  // sigmoid map to 0..100
  const pct = 100 / (1 + Math.exp(-cp / 2.5));
  fill.style.height = pct + "%";
}

function showGameOver() {
  const t = document.getElementById("game-over-title");
  const s = document.getElementById("game-over-sub");
  let title = "Game Over", sub = "";
  if (game.in_checkmate()) {
    const loser = game.turn();
    const won = loser !== state.playerColor;
    title = won ? "Victory!" : "Defeat";
    sub = won ? "Checkmate ♔" : "Checkmated ♚";
  } else if (game.in_stalemate()) { title = "Draw"; sub = "Stalemate"; }
  else if (game.in_threefold_repetition()) { title = "Draw"; sub = "Threefold repetition"; }
  else if (game.insufficient_material()) { title = "Draw"; sub = "Insufficient material"; }
  else if (game.in_draw()) { title = "Draw"; sub = "50-move rule or other"; }
  t.textContent = title; s.textContent = sub;
  showGameOverEl();
}

/* ---------- Controls ---------- */
function newGame() {
  if (state.mode === "review") {
    // exit review cleanly first
    state.mode = "play";
    state.review = null;
    document.body.classList.remove("review-mode");
    const rp = document.getElementById("review-panel"); if (rp) rp.hidden = true;
    const exit = document.getElementById("btn-exit-review"); if (exit) exit.disabled = true;
    const sel = document.getElementById("game-select"); if (sel) sel.value = "";
  }
  game.reset();
  state.selected = null;
  state.legalTargets = [];
  state.lastMove = null;
  state.thinking = false;
  state.pendingPromotion = null;
  clearHint();
  hideGameOver();
  hidePromotion();

  // Apply color choice
  const segActive = document.querySelector("#seg-color button.active");
  let choice = segActive ? segActive.dataset.val : "w";
  if (choice === "r") choice = Math.random() < 0.5 ? "w" : "b";
  state.playerColor = choice;
  state.orientation = choice;

  renderBoard();
  updateAfterMove();
  updateEvalUI(0, null);
  if (game.turn() !== state.playerColor) scheduleAIMove();
  else if (state.beginnerMode) setTimeout(() => showHint(), 300);
}

function bindUI() {
  document.getElementById("btn-new").onclick = newGame;
  document.getElementById("game-over-new").onclick = newGame;
  document.getElementById("btn-flip").onclick = () => {
    state.orientation = state.orientation === "w" ? "b" : "w";
    renderBoard();
  };
  document.getElementById("btn-undo").onclick = () => {
    if (state.thinking) return;
    // undo player + AI move
    game.undo();
    if (game.history().length && game.turn() !== state.playerColor) game.undo();
    state.lastMove = null;
    state.selected = null; state.legalTargets = [];
    renderBoard(); updateAfterMove();
  };
  document.getElementById("btn-hint").onclick = () => showHint();
  document.getElementById("btn-resign").onclick = () => {
    if (!confirm("Confirm resignation?")) return;
    document.getElementById("game-over-title").textContent = "Resigned";
    document.getElementById("game-over-sub").textContent = "Game over";
    showGameOverEl();
  };

  // segmented color
  document.querySelectorAll("#seg-color button").forEach(b => {
    b.onclick = () => {
      document.querySelectorAll("#seg-color button").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
    };
  });
  // level slider
  const lvl = document.getElementById("level");
  const lvlLabel = document.getElementById("level-label");
  const ratingEl = document.getElementById("ai-rating");
  function ratingForLevel(l) { return 800 + Math.round(l * 110); }
  lvl.oninput = () => {
    state.level = parseInt(lvl.value, 10);
    lvlLabel.textContent = `${state.level} / 20`;
    ratingEl.textContent = `~${ratingForLevel(state.level)}`;
  };
  state.level = parseInt(lvl.value, 10);
  lvlLabel.textContent = `${state.level} / 20`;
  ratingEl.textContent = `~${ratingForLevel(state.level)}`;

  // Beginner-mode toggle
  const begToggle = document.getElementById("beginner-toggle");
  begToggle.onchange = () => {
    state.beginnerMode = begToggle.checked;
    if (state.beginnerMode &&
        state.mode === "play" &&
        !game.game_over() &&
        game.turn() === state.playerColor) {
      showHint();
    } else if (!state.beginnerMode) {
      clearHint();
    }
  };

  // Close hint card
  document.getElementById("btn-close-hint").onclick = () => clearHint();
}

/* ---------- Master-aware Hint ---------- */
function findMasterContinuations() {
  // Returns array of { move, game, playerName, playerColor }
  if (typeof MASTER_GAMES === "undefined") return [];
  const history = game.history();
  const out = [];
  for (const g of MASTER_GAMES) {
    if (g.moves.length <= history.length) continue;
    let ok = true;
    for (let i = 0; i < history.length; i++) {
      if (g.moves[i] !== history[i]) { ok = false; break; }
    }
    if (!ok) continue;
    const nextMove = g.moves[history.length];
    const whiteToMove = history.length % 2 === 0;
    out.push({
      move: nextMove,
      game: g,
      playerName: whiteToMove ? g.white : g.black,
      playerColor: whiteToMove ? "White" : "Black",
    });
  }
  return out;
}

function chooseMasterHint() {
  const conts = findMasterContinuations();
  if (conts.length === 0) return null;
  // Group by next move; pick the one with most supporters
  const groups = {};
  for (const c of conts) {
    if (!groups[c.move]) groups[c.move] = [];
    groups[c.move].push(c);
  }
  let bestMove = null, bestCount = 0;
  for (const m of Object.keys(groups)) {
    if (groups[m].length > bestCount) { bestMove = m; bestCount = groups[m].length; }
  }
  return { move: bestMove, refs: groups[bestMove], totalGames: conts.length };
}

function moveSquares(san) {
  // Resolve SAN to {from, to, promotion} using a sandbox copy
  const sandbox = new Chess(game.fen());
  const mv = sandbox.move(san);
  if (!mv) return null;
  return { from: mv.from, to: mv.to, san: mv.san, promotion: mv.promotion };
}

async function showHint(opts) {
  opts = opts || {};
  if (state.mode === "review") return;
  if (state.thinking || game.game_over()) return;
  if (game.turn() !== state.playerColor) return;

  // 1. Try master continuation
  const master = chooseMasterHint();
  if (master) {
    const sq = moveSquares(master.move);
    if (sq) {
      displayHintCard({
        san: sq.san,
        from: sq.from, to: sq.to,
        kind: "master",
        primaryRef: master.refs[0],
        totalRefs: master.refs.length,
        totalGames: master.totalGames,
      });
      highlightHintSquares(sq.from, sq.to);
      return;
    }
  }

  // 2. Try opening book continuation — find an OPENINGS entry that extends
  //    current history by exactly one move, and check if it's legal.
  if (typeof OPENINGS !== "undefined") {
    const history = game.history();
    const prefix = history.join(" ");
    for (const [moves, name] of OPENINGS) {
      const seq = moves.split(" ");
      if (seq.length === history.length + 1) {
        const match = history.every((m, i) => m === seq[i]);
        if (match) {
          const nextSan = seq[seq.length - 1];
          const sq = moveSquares(nextSan);
          if (sq) {
            displayHintCard({
              san: sq.san,
              from: sq.from, to: sq.to,
              kind: "opening",
              openingName: name,
            });
            highlightHintSquares(sq.from, sq.to);
            return;
          }
        }
      }
    }
  }

  // 3. Fallback to Stockfish
  const mv = await askBestMove(game.fen(), 20);
  if (!mv || mv === "(none)") return;
  const from = mv.slice(0,2), to = mv.slice(2,4);
  const promotion = mv.length > 4 ? mv[4] : undefined;
  const sandbox = new Chess(game.fen());
  const sanMv = sandbox.move({from, to, promotion});
  const san = sanMv ? sanMv.san : (from + to);
  displayHintCard({
    san, from, to,
    kind: "engine",
  });
  highlightHintSquares(from, to);
}

function displayHintCard(info) {
  const card = document.getElementById("hint-card");
  document.getElementById("hint-move").textContent = info.san;
  const creditEl = document.getElementById("hint-credit");
  const srcEl = document.getElementById("hint-source");
  const explainEl = document.getElementById("hint-explain");

  if (info.kind === "master") {
    const r = info.primaryRef;
    const g = r.game;
    creditEl.textContent = `Reference: ${r.playerName}`;
    srcEl.innerHTML = `<strong>${g.white}</strong> vs <strong>${g.black}</strong> · ${g.event} · ${g.year}` +
                      ` <span class="muted">(${g.result})</span>`;
    const colorTxt = r.playerColor === "White" ? "White" : "Black";
    let explain = `${r.playerName} (as ${colorTxt}) chose <strong>${info.san}</strong> in this exact position`;
    if (info.totalRefs > 1) {
      explain += `. ${info.totalRefs} master games in the library all played this move`;
    }
    if (info.totalGames > info.totalRefs) {
      explain += ` (${info.totalGames} total games reached this position)`;
    }
    explain += `. Opening: ${g.opening}`;
    if (g.note) explain += ` · ${g.note}`;
    explainEl.innerHTML = explain + ".";
  } else if (info.kind === "opening") {
    creditEl.textContent = "Reference: Opening Theory";
    srcEl.textContent = info.openingName;
    explainEl.textContent = `Mainline move ${info.san} — standard continuation of ${info.openingName}.`;
  } else {
    creditEl.textContent = "Reference: Stockfish Engine";
    srcEl.textContent = "Position has left both master games and opening theory";
    explainEl.innerHTML = `Engine evaluation suggests <strong>${info.san}</strong> as the best response. No master precedent — play by engine judgement.`;
  }
  state.activeHint = { from: info.from, to: info.to };
  card.hidden = false;
}

function highlightHintSquares(from, to) {
  document.querySelectorAll(".sq.hint").forEach(el => el.classList.remove("hint"));
  [from, to].forEach(s => {
    const el = document.querySelector(`.sq[data-sq="${s}"]`);
    if (el) el.classList.add("hint");
  });
}

function clearHint() {
  state.activeHint = null;
  const card = document.getElementById("hint-card");
  if (card) card.hidden = true;
  document.querySelectorAll(".sq.hint").forEach(el => el.classList.remove("hint"));
}

/* ---------- Master Games Library ---------- */
function populateGameLibrary() {
  const sel = document.getElementById("game-select");
  if (!sel || typeof MASTER_GAMES === "undefined") return;
  MASTER_GAMES.forEach((g, i) => {
    const opt = document.createElement("option");
    opt.value = String(i);
    opt.textContent = `${g.white} vs ${g.black} · ${g.event} ${g.year}`;
    sel.appendChild(opt);
  });
  const cnt = document.getElementById("library-count");
  if (cnt) cnt.textContent = String(MASTER_GAMES.length);
}

function enterReviewMode(gameIndex) {
  const g = MASTER_GAMES[gameIndex];
  if (!g) return;
  state.mode = "review";
  state.review = { game: g, index: 0 };
  state.selected = null; state.legalTargets = [];
  state.thinking = false;
  clearHint();
  hideGameOver();
  hidePromotion();
  document.body.classList.add("review-mode");
  document.getElementById("review-panel").hidden = false;
  document.getElementById("btn-exit-review").disabled = false;

  // meta + note
  const meta = document.getElementById("game-meta");
  meta.innerHTML = `
    <div class="gm-players">${g.white} <span class="muted">vs</span> ${g.black}</div>
    <div class="gm-event">${g.event} · ${g.year} · <span class="gm-result">${g.result}</span></div>
    <div class="gm-event">Opening: ${g.opening}</div>
  `;
  document.getElementById("game-note").textContent = g.note || "";

  applyReviewPosition();
}

function applyReviewPosition() {
  const { game: gObj, index } = state.review;
  game.reset();
  let last = null;
  for (let i = 0; i < index; i++) {
    const mv = game.move(gObj.moves[i]);
    if (mv) last = { from: mv.from, to: mv.to };
  }
  state.lastMove = last;
  renderBoard();
  updateTurnIndicator();
  updateHistory();
  updateCaptured();
  updateOpening();
  document.getElementById("nav-pos").textContent = `${index} / ${gObj.moves.length}`;
}

function navReview(delta) {
  if (state.mode !== "review") return;
  const { game: gObj, index } = state.review;
  let next = index + delta;
  if (next < 0) next = 0;
  if (next > gObj.moves.length) next = gObj.moves.length;
  state.review.index = next;
  applyReviewPosition();
}

function navReviewTo(target) {
  if (state.mode !== "review") return;
  const { game: gObj } = state.review;
  state.review.index = Math.max(0, Math.min(target, gObj.moves.length));
  applyReviewPosition();
}

function exitReviewMode(keepPosition) {
  if (state.mode !== "review") return;
  const fen = keepPosition ? game.fen() : null;
  state.mode = "play";
  state.review = null;
  document.body.classList.remove("review-mode");
  document.getElementById("review-panel").hidden = true;
  document.getElementById("btn-exit-review").disabled = true;
  document.getElementById("game-select").value = "";
  if (keepPosition && fen) {
    // Set the user's color to the side currently to move so they can immediately play
    game.load(fen);
    state.playerColor = game.turn();
    state.orientation = state.playerColor;
    state.selected = null; state.legalTargets = [];
    state.lastMove = null;
    renderBoard();
    updateAfterMove();
    if (game.turn() !== state.playerColor) {
      // shouldn't happen, but if so, let AI move
      scheduleAIMove();
    }
  } else {
    newGame();
  }
}

function bindLibraryUI() {
  populateGameLibrary();
  document.getElementById("btn-load-game").onclick = () => {
    const v = document.getElementById("game-select").value;
    if (v === "") return;
    enterReviewMode(parseInt(v, 10));
  };
  document.getElementById("btn-exit-review").onclick = () => exitReviewMode(false);
  document.getElementById("btn-play-from").onclick = () => exitReviewMode(true);
  document.getElementById("nav-start").onclick = () => navReviewTo(0);
  document.getElementById("nav-prev").onclick  = () => navReview(-1);
  document.getElementById("nav-next").onclick  = () => navReview(+1);
  document.getElementById("nav-end").onclick   = () => navReviewTo(Infinity);

  // Keyboard arrows in review mode
  document.addEventListener("keydown", (e) => {
    if (state.mode !== "review") return;
    if (e.key === "ArrowLeft")  { navReview(-1); e.preventDefault(); }
    if (e.key === "ArrowRight") { navReview(+1); e.preventDefault(); }
    if (e.key === "Home")       { navReviewTo(0); e.preventDefault(); }
    if (e.key === "End")        { navReviewTo(Infinity); e.preventDefault(); }
  });
}

/* ---------- Init ---------- */
// Defensive: force-hide modals at boot in case stale CSS keeps them visible
document.getElementById("game-over").style.display = "none";
document.getElementById("promotion-modal").style.display = "none";

function hideGameOver() {
  const el = document.getElementById("game-over");
  el.hidden = true; el.style.display = "none";
}
function showGameOverEl() {
  const el = document.getElementById("game-over");
  el.hidden = false; el.style.display = "grid";
}
function hidePromotion() {
  const el = document.getElementById("promotion-modal");
  el.hidden = true; el.style.display = "none";
}
function showPromotionEl() {
  const el = document.getElementById("promotion-modal");
  el.hidden = false; el.style.display = "grid";
}

bindUI();
bindLibraryUI();
initStockfish();
renderBoard();
updateAfterMove();
