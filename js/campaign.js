import { calcDamage } from "./battle.js";
import { getPlayerData, savePlayerData } from "./player.js";
import { updateTopbar } from "./ui.js";

let playerCache = null;
let currentStage = null;
let currentChapter = 1;
let playerUnits = [];
let enemyUnits = [];
let turnQueue = [];
let battleLog = [];
let battleEnded = false;
let rewardGiven = false;
let autoMode = false;

window.openCampaign = async function () {
  playerCache = await getPlayerData();

  if (!playerCache.campaign) {
    playerCache.campaign = { chapter: 1, stage: 1 };
    await savePlayerData({ campaign: playerCache.campaign });
  }

  if (!playerCache.completedStages) {
    playerCache.completedStages = [];
    await savePlayerData({ completedStages: [] });
  }

  currentChapter = playerCache.campaign.chapter || 1;

  document.getElementById("modal").classList.remove("hidden");
  document.getElementById("modalTitle").innerText = "Thao phat";

  renderCampaign();
};

function renderCampaign() {
  const unlockedChapter = playerCache.campaign.chapter || 1;
  const unlockedStage = playerCache.campaign.stage || 1;
  const completed = playerCache.completedStages || [];

  let stageHtml = "";

  for (let i = 1; i <= 10; i++) {
    const key = `${currentChapter}-${i}`;

    const canPlay =
      currentChapter < unlockedChapter ||
      (currentChapter === unlockedChapter && i <= unlockedStage);

    const isDone = completed.includes(key);

    stageHtml += `
      <button class="stage-btn ${isDone ? "done" : ""}"
        ${canPlay ? `onclick="openStageConfirm(${currentChapter}, ${i})"` : "disabled"}>
        ${key}
      </button>
    `;
  }

  document.getElementById("modalContent").innerHTML = `
    <div class="campaign-box">
      <div class="chapter-bar">
        <button onclick="changeChapter(-1)">Chuong truoc</button>
        <h3>Chuong ${currentChapter}</h3>
        <button onclick="changeChapter(1)">Chuong sau</button>
      </div>

      <div class="stage-map">${stageHtml}</div>

      <p>Thang lan dau: EXP +20, Hon thach Lv.${currentChapter} x1</p>
      <p>Danh lai ai da qua: chi nhan EXP +20.</p>
    </div>
  `;
}

window.changeChapter = function (dir) {
  const next = currentChapter + dir;
  if (next < 1 || next > 10) return;

  currentChapter = next;
  renderCampaign();
};

window.openStageConfirm = function (chapter, stage) {
  document.getElementById("modalTitle").innerText = `Ai ${chapter}-${stage}`;

  document.getElementById("modalContent").innerHTML = `
    <div class="stage-confirm">
      <h2>Ai ${chapter}-${stage}</h2>
      <p>Ban co muon vao tran khong?</p>
      <button onclick="startStage(${chapter}, ${stage})">Danh</button>
      <button onclick="openCampaign()">Huy</button>
    </div>
  `;
};

window.startStage = async function (chapter, stage) {
  currentStage = { chapter, stage };

  const owned = playerCache.characters || [];
  const team = playerCache.team || [];

  playerUnits = team
    .map(id => owned.find(c => c.id === id))
    .filter(Boolean)
    .map((c, index) => ({
      ...c,
      side: "player",
      battleHp: c.hp,
      maxHp: c.hp,
      pos: index
    }));

  if (playerUnits.length === 0) {
    alert("Chua co doi hinh. Vao Nhan vat xep slot truoc.");
    renderCampaign();
    return;
  }

  enemyUnits = createEnemies(chapter, stage);
  turnQueue = [];
  battleEnded = false;
  rewardGiven = false;
  autoMode = false;
  battleLog = [`Bat dau ai ${chapter}-${stage}`];

  renderBattleScene();
};

function createEnemies(chapter, stage) {
  const count = Math.min(6, 2 + Math.floor(stage / 2));
  const arr = [];

  for (let i = 0; i < count; i++) {
    arr.push({
      id: "enemy_" + i,
      name: "Quai " + (i + 1),
      img: `./assets/img/monsters/monster${Math.floor(Math.random() * 5) + 1}.jpg`,
      icon: "Q",
      side: "enemy",
      level: stage,
      battleHp: 120 + chapter * 40 + stage * 20,
      maxHp: 120 + chapter * 40 + stage * 20,
      atk: 25 + chapter * 5 + stage * 2,
      def: 8 + chapter * 2,
      spd: 60 + i * 3,
      crit: 0.05,
      pos: i
    });
  }

  return arr;
}

function renderBattleScene() {
  document.getElementById("modalTitle").innerText =
    "Battle " + currentStage.chapter + "-" + currentStage.stage;

  document.getElementById("modalContent").innerHTML = `
    <div id="battleScene" class="battle-moba">
      <div class="battle-ground">
        <div class="player-team battle-team">
          ${playerUnits.map(unitBattleHtml).join("")}
        </div>

        <div class="enemy-team battle-team">
          ${enemyUnits.map(unitBattleHtml).join("")}
        </div>

        <div id="hitEffect" class="hit-effect hidden">HIT</div>
      </div>

      <div class="battle-ui">
        <div>
          ${
            battleEnded
              ? `<button onclick="leaveBattle()">Roi</button>`
              : `
                <button onclick="nextTurn()">Danh 1 luot</button>
                <button onclick="autoBattle()">${autoMode ? "Tat Auto" : "Auto"}</button>
              `
          }
        </div>

        <div class="battle-log">
          ${battleLog.slice(-8).map(x => `<p>${x}</p>`).join("")}
        </div>
      </div>
    </div>
  `;
}

function unitBattleHtml(unit) {
  const hpPercent = Math.max(0, Math.floor(unit.battleHp / unit.maxHp * 100));

  const avatar = unit.img
    ? `<img src="${unit.img}" onerror="this.outerHTML='<div class=unit-icon>${unit.icon || "Q"}</div>'">`
    : `<div class="unit-icon">${unit.icon || "Q"}</div>`;

  return `
    <div class="battle-piece ${unit.side} ${unit.battleHp <= 0 ? "dead" : ""}"
         id="${unit.side}_${unit.pos}">
      ${avatar}
      <div class="battle-name">${unit.name}</div>
      <div class="hp-bar"><div style="width:${hpPercent}%"></div></div>
      <small>${unit.battleHp}/${unit.maxHp}</small>
    </div>
  `;
}

function alive(units) {
  return units.filter(u => u.battleHp > 0);
}

function makeTurnQueue() {
  return [...alive(playerUnits), ...alive(enemyUnits)]
    .sort((a, b) => b.spd - a.spd);
}

window.nextTurn = async function () {
  if (battleEnded) return;

  const endedBefore = await checkBattleEnd();
  if (endedBefore) return;

  if (turnQueue.length === 0) {
    turnQueue = makeTurnQueue();
  }

  const attacker = turnQueue.shift();

  if (!attacker || attacker.battleHp <= 0) {
    renderBattleScene();
    return;
  }

  const targets = attacker.side === "player" ? alive(enemyUnits) : alive(playerUnits);

  if (targets.length === 0) {
    await checkBattleEnd();
    return;
  }

  const target = targets[0];

  await playAttackAnimation(attacker, target);

  const result = calcDamage(attacker, target, 1);

  target.battleHp -= result.damage;
  if (target.battleHp < 0) target.battleHp = 0;

  battleLog.push(
    attacker.name + " danh " + target.name + " -" + result.damage +
    (result.isCrit ? " CRIT" : "")
  );

  renderBattleScene();

  await checkBattleEnd();
};

window.autoBattle = async function () {
  autoMode = !autoMode;

  renderBattleScene();

  if (!autoMode) return;

  while (autoMode && !battleEnded) {
    await window.nextTurn();
    await wait(550);
  }

  autoMode = false;
  renderBattleScene();
};

async function playAttackAnimation(attacker, target) {
  const attackerEl = document.getElementById(`${attacker.side}_${attacker.pos}`);
  const targetEl = document.getElementById(`${target.side}_${target.pos}`);

  if (!attackerEl || !targetEl) return;

  const aRect = attackerEl.getBoundingClientRect();
  const tRect = targetEl.getBoundingClientRect();

  const dx = tRect.left - aRect.left;
  const dy = tRect.top - aRect.top;

  attackerEl.style.setProperty("--atk-x", dx * 0.72 + "px");
  attackerEl.style.setProperty("--atk-y", dy * 0.72 + "px");

  attackerEl.classList.add("dash-attack");

  await wait(260);

  showHitEffect(targetEl);
  shakeScreen();

  targetEl.classList.add("hit-shake");

  await wait(280);

  attackerEl.classList.remove("dash-attack");
  targetEl.classList.remove("hit-shake");
}

function showHitEffect(targetEl) {
  const effect = document.getElementById("hitEffect");
  if (!effect) return;

  const rect = targetEl.getBoundingClientRect();
  const parent = document.getElementById("battleScene").getBoundingClientRect();

  effect.style.left = rect.left - parent.left + 30 + "px";
  effect.style.top = rect.top - parent.top + 20 + "px";

  effect.classList.remove("hidden");
  effect.classList.add("hit-pop");

  setTimeout(() => {
    effect.classList.add("hidden");
    effect.classList.remove("hit-pop");
  }, 300);
}

function shakeScreen() {
  const scene = document.getElementById("battleScene");
  if (!scene) return;

  scene.classList.add("screen-shake");

  setTimeout(() => {
    scene.classList.remove("screen-shake");
  }, 280);
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function checkBattleEnd() {
  if (battleEnded) return true;

  if (alive(enemyUnits).length === 0) {
    battleEnded = true;
    autoMode = false;

    battleLog.push("Chien thang!");

    if (!rewardGiven) {
      rewardGiven = true;
      await rewardPlayer(true);
    }

    renderBattleScene();
    return true;
  }

  if (alive(playerUnits).length === 0) {
    battleEnded = true;
    autoMode = false;

    battleLog.push("That bai!");
    renderBattleScene();
    return true;
  }

  return false;
}

async function rewardPlayer(isWin) {
  if (!isWin) return;

  const stageKey = `${currentStage.chapter}-${currentStage.stage}`;
  const completedStages = playerCache.completedStages || [];
  const firstClear = !completedStages.includes(stageKey);

  const owned = playerCache.characters || [];
  const team = playerCache.team || [];

  owned.forEach(c => {
    if (team.includes(c.id)) {
      c.exp = (c.exp || 0) + 20;
    }
  });

  playerCache.exp = (playerCache.exp || 0) + 20;

  battleLog.push("Nhan EXP nhan vat +20");
  battleLog.push("Nhan EXP tai khoan +20");

  const inventory = playerCache.inventory || [];

  if (firstClear) {
    addStackItem(inventory, {
      id: "stone_lv_" + currentStage.chapter,
      name: "Hon thach Lv." + currentStage.chapter,
      type: "stone",
      level: currentStage.chapter,
      quantity: 1
    });

    completedStages.push(stageKey);

    battleLog.push("Nhan Hon thach Lv." + currentStage.chapter + " x1");

    let campaign = playerCache.campaign || { chapter: 1, stage: 1 };

    if (currentStage.chapter === campaign.chapter && currentStage.stage === campaign.stage) {
      campaign.stage++;

      if (campaign.stage > 10) {
        campaign.stage = 1;
        campaign.chapter++;
        if (campaign.chapter > 10) campaign.chapter = 10;
      }
    }

    playerCache.campaign = campaign;
  } else {
    battleLog.push("Ai da qua: khong nhan them Hon thach");
  }

  playerCache.characters = owned;
  playerCache.inventory = inventory;
  playerCache.completedStages = completedStages;

  await savePlayerData({
    characters: owned,
    inventory,
    campaign: playerCache.campaign,
    completedStages,
    exp: playerCache.exp
  });

  updateTopbar(playerCache);
}

function addStackItem(inventory, item) {
  const found = inventory.find(x => x.type === item.type && x.level === item.level);

  if (found) {
    found.quantity = (found.quantity || 0) + (item.quantity || 1);
  } else {
    inventory.push(item);
  }
}

window.leaveBattle = function () {
  renderCampaign();
};


