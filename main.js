
// ゲーム全体の管理

let gameState = "title";
let score = 0;

// ゲームを初期化
function resetGame() {
  score = 0;
  resetPlayer();
  resetEnemies();
}

// ゲーム開始
function startGame() {
  resetGame();
  gameState = "play";
}

// キーボード操作
document.addEventListener("keydown", (e) => {
  if (e.repeat) {
    return;
  }

  if (
    e.code === "Enter" &&
    (gameState === "title" || gameState === "gameover")
  ) {
    startGame();
  }

  if (e.code === "KeyP") {
    if (gameState === "play") {
      gameState = "pause";
    } else if (gameState === "pause") {
      gameState = "play";
    }
  }
});

// クリックでも開始
canvas.addEventListener("pointerdown", () => {
  if (
    gameState === "title" ||
    gameState === "gameover"
  ) {
    startGame();
  }
});

// 更新処理
function update(dt) {
  if (gameState !== "play") {
    return;
  }

  const prevBottom = player.y + player.h;

  updatePlayer(dt);
  spawnEnemies(dt);
  updateEnemies(dt);
  collideWithEnemies(prevBottom);

  const newState = decideState();

  if (newState !== player.state) {
    player.state = newState;
    player.frameIndex = 0;
    player.frameTimer = 0;
  }

  if (player.hp <= 0) {
    gameState = "gameover";
  }
}

// 中央にメッセージを描く
function drawMessage(text, sub) {
  ctx.save();

  ctx.fillStyle = "#e8eeff";
  ctx.textAlign = "center";

  ctx.font = "bold 32px sans-serif";
  ctx.fillText(text, canvas.width / 2, 150);

  ctx.font = "16px sans-serif";
  ctx.fillText(sub, canvas.width / 2, 190);

  ctx.restore();
}

// HUDを描く
function drawHud() {
  ctx.save();

  ctx.fillStyle = "#e8eeff";
  ctx.textAlign = "left";

  // ラウンド表示
  ctx.font = "bold 20px monospace";
  ctx.fillText("ROUND " + round, 20, 30);

  // 敵の種類
  ctx.fillStyle = getEnemyType().color;
  ctx.font = "14px sans-serif";
  ctx.fillText(getEnemyType().name, 20, 52);

  // スコア
  ctx.fillStyle = "#e8eeff";
  ctx.textAlign = "right";
  ctx.font = "bold 18px monospace";
  ctx.fillText("SCORE " + score, 620, 30);

  // HP
  ctx.font = "14px monospace";
  ctx.fillText(
    "HP " + player.hp + "/" + MAX_HP,
    620,
    50
  );

  // HPバー
  ctx.strokeStyle = "#e8eeff";
  ctx.strokeRect(470, 60, 150, 12);

  ctx.fillStyle = player.hp <= 1
    ? "#ff6666"
    : "#7ef5e1";

  ctx.fillRect(
    470,
    60,
    150 * player.hp / MAX_HP,
    12
  );

  ctx.restore();
}

// 次の敵の予告
function drawNextEnemy() {
  if (enemies.length !== 0) {
    return;
  }

  const data = getEnemyType();

  ctx.save();

  ctx.textAlign = "center";
  ctx.fillStyle = data.color;

  ctx.font = "bold 18px monospace";
  ctx.fillText(
    "NEXT ENEMY",
    canvas.width / 2,
    125
  );

  ctx.font = "bold 32px sans-serif";
  ctx.fillText(
    data.name,
    canvas.width / 2,
    165
  );

  // 次の敵までの時間をバーで表示
  ctx.strokeStyle = "#e8eeff";
  ctx.strokeRect(240, 185, 160, 6);

  ctx.fillRect(
    240,
    185,
    160 * Math.min(spawnTimer / nextSpawn, 1),
    6
  );

  ctx.restore();
}

// 半透明の暗い背景
function drawOverlay() {
  ctx.save();
  ctx.fillStyle = "rgba(11, 16, 32, 0.75)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
}

// 描画処理
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawStage();

  // タイトル画面
  if (gameState === "title") {
    drawMessage(
      "踏破 - STOMP RUSH -",
      "Enter かクリックで始める"
    );

    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#aabbdc";
    ctx.font = "14px sans-serif";

    ctx.fillText(
      "次々に現れる敵を踏み倒せ！",
      canvas.width / 2,
      230
    );

    ctx.fillText(
      "← →：移動 / Space：ジャンプ",
      canvas.width / 2,
      255
    );

    ctx.restore();

    drawAim();
    return;
  }

  drawEnemies();
  drawPlayer();
  drawHud();

  // 次の敵を予告
  if (gameState === "play") {
    drawNextEnemy();
  }

  // 一時停止
  if (gameState === "pause") {
    drawOverlay();
    drawMessage("PAUSE", "P でつづける");
  }

  // ゲームオーバー
  if (gameState === "gameover") {
    drawOverlay();

    drawMessage(
      "GAME OVER",
      "撃破数：" + score + "体"
    );

    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#e8eeff";
    ctx.font = "14px sans-serif";

    ctx.fillText(
      "Enter かクリックでもう一度",
      canvas.width / 2,
      230
    );

    ctx.restore();
  }

  drawAim();
}

// ゲームループ
let last = performance.now();

function loop(now) {
  const dt = Math.min(
    (now - last) / 1000,
    0.033
  );

  last = now;

  update(dt);
  draw();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
