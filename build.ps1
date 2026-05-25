Write-Host "Add mobile joystick + click to interact NPC..." -ForegroundColor Cyan

@'
const player = document.getElementById("player");

import { getPlayerData } from "./player.js";
import { updateLeaderAvatar } from "./ui.js";

let x = 180;
let y = 180;
let speed = 4;
const keys = {};

let targetNpc = null;
let targetX = null;
let targetY = null;

let joyActive = false;
let joyDx = 0;
let joyDy = 0;

async function loadLobbyAvatar() {
  const data = await getPlayerData();
  updateLeaderAvatar(data);
}

document.addEventListener("keydown", e => {
  if (!e.key) return;

  const key = e.key.toLowerCase();
  keys[key] = true;

  if (e.key === "Escape") closeModal();

  if (key === "e") checkNpcInteract();
});

document.addEventListener("keyup", e => {
  if (!e.key) return;
  keys[e.key.toLowerCase()] = false;
});

function movePlayer() {
  let moving = false;

  if (keys["w"] || keys["arrowup"]) {
    y -= speed;
    moving = true;
    clearAutoTarget();
  }

  if (keys["s"] || keys["arrowdown"]) {
    y += speed;
    moving = true;
    clearAutoTarget();
  }

  if (keys["a"] || keys["arrowleft"]) {
    x -= speed;
    moving = true;
    clearAutoTarget();
  }

  if (keys["d"] || keys["arrowright"]) {
    x += speed;
    moving = true;
    clearAutoTarget();
  }

  if (joyActive) {
    x += joyDx * speed;
    y += joyDy * speed;
    moving = true;
    clearAutoTarget();
  }

  if (targetNpc && targetX !== null && targetY !== null) {
    const dx = targetX - x;
    const dy = targetY - y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > 10) {
      x += (dx / dist) * speed;
      y += (dy / dist) * speed;
      moving = true;
    }

    if (dist < 85) {
      openNpc(targetNpc);
      clearAutoTarget();
    }
  }

  x = Math.max(0, Math.min(window.innerWidth - 90, x));
  y = Math.max(65, Math.min(window.innerHeight - 150, y));

  player.style.left = x + "px";
  player.style.top = y + "px";

  setPlayerMoving(moving);

  requestAnimationFrame(movePlayer);
}

function setPlayerMoving(isMoving) {
  const img = player.querySelector("img");
  if (!img) return;

  if (isMoving) {
    img.classList.add("moving-player");
  } else {
    img.classList.remove("moving-player");
  }
}

function clearAutoTarget() {
  targetNpc = null;
  targetX = null;
  targetY = null;
}

function distanceTo(elementId) {
  const npc = document.getElementById(elementId);
  if (!npc) return 9999;

  const rect = npc.getBoundingClientRect();

  const npcX = rect.left + rect.width / 2;
  const npcY = rect.top + rect.height / 2;

  const dx = x - npcX;
  const dy = y - npcY;

  return Math.sqrt(dx * dx + dy * dy);
}

function checkNpcInteract() {
  if (distanceTo("npcGacha") < 130) {
    window.openGacha();
  } else if (distanceTo("npcMonster") < 130) {
    window.openCampaign();
  }
}

function openNpc(npcId) {
  if (npcId === "npcGacha") {
    window.openGacha();
  }

  if (npcId === "npcMonster") {
    window.openCampaign();
  }
}

function goToNpc(npcId) {
  const npc = document.getElementById(npcId);
  if (!npc) return;

  const rect = npc.getBoundingClientRect();

  targetNpc = npcId;
  targetX = rect.left + rect.width / 2;
  targetY = rect.top + rect.height / 2 + 35;
}

function setupNpcClick() {
  const gacha = document.getElementById("npcGacha");
  const monster = document.getElementById("npcMonster");

  if (gacha) {
    gacha.onclick = () => {
      if (distanceTo("npcGacha") < 130) {
        window.openGacha();
      } else {
        goToNpc("npcGacha");
      }
    };
  }

  if (monster) {
    monster.onclick = () => {
      if (distanceTo("npcMonster") < 130) {
        window.openCampaign();
      } else {
        goToNpc("npcMonster");
      }
    };
  }
}

function setupJoystick() {
  if (document.getElementById("joystick")) return;

  const joy = document.createElement("div");
  joy.id = "joystick";
  joy.innerHTML = `<div id="joystickKnob"></div>`;

  document.body.appendChild(joy);

  const knob = document.getElementById("joystickKnob");

  function getPoint(e) {
    if (e.touches && e.touches.length > 0) {
      return {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY
      };
    }

    return {
      x: e.clientX,
      y: e.clientY
    };
  }

  function start(e) {
    joyActive = true;
    clearAutoTarget();
    moveJoy(e);
  }

  function moveJoy(e) {
    if (!joyActive) return;

    e.preventDefault();

    const p = getPoint(e);
    const rect = joy.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = p.x - centerX;
    let dy = p.y - centerY;

    const max = 38;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > max) {
      dx = (dx / dist) * max;
      dy = (dy / dist) * max;
    }

    joyDx = dx / max;
    joyDy = dy / max;

    knob.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  function end() {
    joyActive = false;
    joyDx = 0;
    joyDy = 0;
    knob.style.transform = `translate(0px, 0px)`;
  }

  joy.addEventListener("mousedown", start);
  document.addEventListener("mousemove", moveJoy);
  document.addEventListener("mouseup", end);

  joy.addEventListener("touchstart", start, { passive: false });
  document.addEventListener("touchmove", moveJoy, { passive: false });
  document.addEventListener("touchend", end);
}

movePlayer();
loadLobbyAvatar();
setupNpcClick();
setupJoystick();

document.getElementById("btnCharacter").onclick = async () => {
  await window.openCharacter();
};

document.getElementById("btnBag").onclick = () => window.openInventory();
document.getElementById("btnGacha").onclick = () => window.openGacha();
document.getElementById("btnShop").onclick = () => window.openShop();

document.getElementById("playerAvatar").onclick = async () => {
  await window.openCharacter();
};

window.closeModal = async function () {
  document.getElementById("modal").classList.add("hidden");

  const data = await getPlayerData();
  updateLeaderAvatar(data);
};

document.getElementById("btnCloseModal").onclick = closeModal;
'@ | Set-Content js\lobby.js -Encoding UTF8

Add-Content -Encoding UTF8 css\ui.css @'

/* =========================
   MOBILE JOYSTICK
========================= */

#joystick {
  position: fixed;
  left: 22px;
  bottom: 92px;
  width: 105px;
  height: 105px;
  border-radius: 50%;
  z-index: 3000;

  background:
    radial-gradient(circle, rgba(255,255,255,0.6), rgba(97,203,255,0.25));
  border: 2px solid rgba(66,191,245,0.65);
  box-shadow:
    0 8px 24px rgba(0,0,0,0.18),
    inset 0 0 18px rgba(255,255,255,0.65);

  display: flex;
  align-items: center;
  justify-content: center;

  touch-action: none;
  user-select: none;
}

#joystickKnob {
  width: 44px;
  height: 44px;
  border-radius: 50%;

  background:
    linear-gradient(180deg, #ffffff, #61cbff);
  border: 2px solid rgba(13,141,202,0.55);

  box-shadow:
    0 6px 14px rgba(0,0,0,0.18),
    inset 0 1px 0 rgba(255,255,255,0.8);

  transition: transform 0.04s linear;
}

/* Nhân vật có cảm giác đang bay khi di chuyển */
.moving-player {
  animation: movingFloat 0.45s ease-in-out infinite alternate;
  filter: drop-shadow(0 8px 8px rgba(0,0,0,0.24));
}

@keyframes movingFloat {
  from {
    transform: translateY(0) scale(1);
  }

  to {
    transform: translateY(-7px) scale(1.03);
  }
}

/* NPC dễ biết là bấm được */
.npc {
  cursor: pointer;
}

.npc::after {
  content: "Tap";
  display: block;
  font-size: 11px;
  color: #0d8dca;
  margin-top: 3px;
  font-weight: bold;
}

/* Trên máy tính vẫn hiện joystick nhỏ, trên màn lớn làm mờ bớt */
@media (min-width: 900px) {
  #joystick {
    opacity: 0.45;
  }

  #joystick:hover {
    opacity: 1;
  }
}

/* Trên điện thoại joystick to và rõ hơn */
@media (max-width: 768px) {
  #joystick {
    width: 120px;
    height: 120px;
    left: 18px;
    bottom: 86px;
    opacity: 1;
  }

  #joystickKnob {
    width: 50px;
    height: 50px;
  }
}
'@

Write-Host "Done joystick + click NPC move." -ForegroundColor Green