
// 敵：連戦・行動・当たり判定・描画

const MAX_ENEMIES = 1;
const NEXT_ENEMY_TIME = 1;

let enemies = [];
let spawnTimer = 0;
let nextSpawn = NEXT_ENEMY_TIME;
let round = 1;

// 敵の種類
const ENEMY_TYPES = [
  {
    type: "normal",
    name: "通常型",
    color: "#ff6666",
    speed: 90,
    size: 32
  },
  {
    type: "fast",
    name: "高速型",
    color: "#fb923c",
    speed: 210,
    size: 32
  },
  {
    type: "stopGo",
    name: "停止型",
    color: "#ffd166",
    speed: 240,
    size: 32
  },
  {
    type: "jumper",
    name: "跳躍型",
    color: "#a78bfa",
    speed: 110,
    size: 32
  },
  {
    type: "chaser",
    name: "追跡型",
    color: "#f472b6",
    speed: 190,
    size: 32
  },
  {
    type: "large",
    name: "大型",
    color: "#ef4444",
    speed: 140,
    size: 72
  }
];

// ラウンドに対応する敵の種類
function getEnemyType() {
  return ENEMY_TYPES[(round - 1) % ENEMY_TYPES.length];
}

// 敵を作る
function createEnemy() {
  const data = getEnemyType();

  // 6体倒すごとに強化
  const cycle = Math.floor(
    (round - 1) / ENEMY_TYPES.length
  );

  // 1周ごとに速度を15%ずつ増やす
  const speed = Math.min(
    data.speed * (1 + cycle * 0.15),
    420
  );

  // プレイヤーから離れた側に出現
  const spawnLeft = player.x > canvas.width / 2;

  return {
    x: spawnLeft ? 0 : canvas.width - data.size,
    y: floor.y - data.size,
    w: data.size,
    h: data.size,
    vx: spawnLeft ? speed : -speed,
    vy: 0,
    speed: speed,
    alive: true,
    type: data.type,
    name: data.name,
    color: data.color,
    timer: 0,
    moving: true
  };
}

// 敵とラウンドを初期化
function resetEnemies() {
  enemies = [];
  round = 1;
  spawnTimer = 0;
  nextSpawn = NEXT_ENEMY_TIME;

  enemies.push(createEnemy());
}

// 敵を倒した後に次の敵を出す
function spawnEnemies(dt) {
  if (enemies.length >= MAX_ENEMIES) {
    return;
  }

  spawnTimer += dt;

  if (spawnTimer >= nextSpawn) {
    enemies.push(createEnemy());
    spawnTimer = 0;
  }
}

// 敵を動かす
function updateEnemies(dt) {
  for (const enemy of enemies) {
    enemy.timer += dt;

    // 停止型：移動と停止を繰り返す
    if (enemy.type === "stopGo") {
      if (enemy.timer >= 0.8) {
        enemy.moving = !enemy.moving;
        enemy.timer = 0;
      }
    }

    // 跳躍型：一定時間ごとにジャンプ
    if (enemy.type === "jumper") {
      if (
        enemy.timer >= 1.3 &&
        enemy.y + enemy.h >= floor.y
      ) {
        enemy.vy = -550;
        enemy.timer = 0;
      }

      enemy.vy += 1500 * dt;
      enemy.y += enemy.vy * dt;

      if (enemy.y + enemy.h >= floor.y) {
        enemy.y = floor.y - enemy.h;
        enemy.vy = 0;
      }
    }

    // 追跡型：プレイヤーに向かって移動
    if (enemy.type === "chaser") {
      const distance =
        player.x + player.w / 2 -
        (enemy.x + enemy.w / 2);

      if (Math.abs(distance) > 4) {
        enemy.vx = distance > 0
          ? enemy.speed
          : -enemy.speed;
      } else {
        enemy.vx = 0;
      }
    }

    // 横方向に移動
    if (enemy.type !== "stopGo" || enemy.moving) {
      enemy.x += enemy.vx * dt;
    }

    // 左端で跳ね返る
    if (enemy.x < 0) {
      enemy.x = 0;
      enemy.vx = Math.abs(enemy.vx);
    }

    // 右端で跳ね返る
    if (enemy.x + enemy.w > canvas.width) {
      enemy.x = canvas.width - enemy.w;
      enemy.vx = -Math.abs(enemy.vx);
    }
  }
}

// プレイヤーと敵の当たり判定
function collideWithEnemies(prevBottom) {
  for (const enemy of enemies) {
    if (!enemy.alive) {
      continue;
    }

    // 上から踏んだ場合
    if (
      aabb(player, enemy) &&
      prevBottom <= enemy.y &&
      player.vy > 0
    ) {
      enemy.alive = false;

      player.y = enemy.y - player.h;
      player.vy = -JUMP_SPEED / 2;
      player.isGrounded = false;

      // 踏んだ後に空中ジャンプを1回使える
      player.jumpsLeft = Math.max(
        player.jumpsLeft,
        1
      );

      score++;
      round++;
      spawnTimer = 0;

    // 横や下から接触した場合
    } else if (
      aabb(player, enemy) &&
      player.hitTimer <= 0
    ) {
      player.hp = Math.max(0, player.hp - 1);
      player.hitTimer = HIT_TIME;

      // 接触した敵から少し離す
      if (player.x < enemy.x) {
        player.x -= 24;
      } else {
        player.x += 24;
      }

      player.x = Math.max(
        0,
        Math.min(player.x, canvas.width - player.w)
      );
    }
  }

  enemies = enemies.filter((enemy) => enemy.alive);
}

// 敵を描く
function drawEnemies() {
  for (const enemy of enemies) {
    ctx.fillStyle = enemy.color;

    ctx.fillRect(
      enemy.x,
      enemy.y,
      enemy.w,
      enemy.h
    );

    // 敵の目
    ctx.fillStyle = "#111a33";

    const eyeX = enemy.vx >= 0
      ? enemy.x + enemy.w - 10
      : enemy.x + 5;

    ctx.fillRect(
      eyeX,
      enemy.y + 8,
      5,
      5
    );

    // 停止中のマーク
    if (enemy.type === "stopGo" && !enemy.moving) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(enemy.x + 10, enemy.y + 17, 3, 9);
      ctx.fillRect(enemy.x + 18, enemy.y + 17, 3, 9);
    }
  }
}
