import { getPlayerData, savePlayerData } from "./player.js";
import {
  EQUIP_SLOTS,
  applyEquipStats,
  getUpgradeStoneLevel,
  getUpgradeCost
} from "./equipment.js";

let selectedChar = null;
let playerCache = null;
let selectedEquipSlot = null;

window.openCharacter = async function () {
  document.getElementById("modal").classList.remove("hidden");
  document.getElementById("modalTitle").innerText = "Nhan vat";

  playerCache = await getPlayerData();

  if (!playerCache.characters) playerCache.characters = [];
  if (!playerCache.team) playerCache.team = [null, null, null, null, null, null];
  if (!playerCache.equipments) playerCache.equipments = [];

  selectedChar = playerCache.characters[0] || null;
  selectedEquipSlot = null;

  renderCharacter();
};

function renderCharacterKeepScroll() {
  const mainBox = document.querySelector(".char-main");
  const listBox = document.querySelector(".char-list");

  const mainScroll = mainBox ? mainBox.scrollTop : 0;
  const listScroll = listBox ? listBox.scrollTop : 0;

  renderCharacter();

  requestAnimationFrame(() => {
    const newMainBox = document.querySelector(".char-main");
    const newListBox = document.querySelector(".char-list");

    if (newMainBox) newMainBox.scrollTop = mainScroll;
    if (newListBox) newListBox.scrollTop = listScroll;
  });
}

function imgHtml(char) {
  if (char && char.img) {
    return `<img class="character-model-img" src="${char.img}" onerror="this.outerHTML='<div class=character-model-empty>NO IMG</div>'">`;
  }

  return `<div class="character-model-empty">NO IMG</div>`;
}

function equipBox(slotKey) {
  const slotData = EQUIP_SLOTS.find(x => x.key === slotKey);
  const equipped = selectedChar && selectedChar.equipped ? selectedChar.equipped[slotKey] : null;

  if (equipped) {
    return `
      <div class="equip-box equipped" onclick="openEquipSlot('${slotKey}')">
        <img class="equip-img" src="${equipped.img}" onerror="this.style.display='none'">
        <div class="equip-name">${equipped.name} +${equipped.level || 0}</div>
      </div>
    `;
  }

  return `
    <div class="equip-box" onclick="openEquipSlot('${slotKey}')">
      <div class="equip-icon">+</div>
      <div class="equip-name">${slotData.name}</div>
    </div>
  `;
}

function statsHtml(char) {
  if (!char) return "";

  return `
    <div class="stats-grid">
      <div>Level: <b>${char.level}</b></div>
      <div>EXP: <b>${char.exp}</b></div>
      <div>HP: <b>${char.hp}</b></div>
      <div>MP: <b>${char.mp}</b></div>
      <div>ATK: <b>${char.atk}</b></div>
      <div>DEF: <b>${char.def}</b></div>
      <div>SPD: <b>${char.spd}</b></div>
      <div>Crit: <b>${Math.floor(char.crit * 100)}%</b></div>
    </div>
  `;
}

function renderEquipPanel() {
  if (!selectedEquipSlot || !selectedChar) return "";

  const equipped = selectedChar.equipped ? selectedChar.equipped[selectedEquipSlot] : null;
  const equips = (playerCache.equipments || []).filter(x => x.slot === selectedEquipSlot);

  if (equipped) {
    const stoneLevel = getUpgradeStoneLevel(equipped.level || 0);
    const cost = getUpgradeCost(equipped.level || 0);

    return `
      <div class="equip-panel">
        <h3>Dang mang: ${equipped.name} +${equipped.level || 0}</h3>
        <p>Nang can: Hon thach Lv.${stoneLevel} x${cost}</p>
        <button onclick="upgradeEquippedItem()">Nang</button>
        <button onclick="removeEquippedItem()">Go</button>
      </div>
    `;
  }

  const list = equips.length > 0
    ? equips.map(eq => `
      <div class="equip-choice" onclick="equipItemToChar(${eq.id})">
        <img src="${eq.img}" onerror="this.style.display='none'">
        <div>
          <b>${eq.name} +${eq.level || 0}</b><br>
          HP ${eq.stats.hp || 0} | ATK ${eq.stats.atk || 0} | DEF ${eq.stats.def || 0}
        </div>
      </div>
    `).join("")
    : `<p>Khong co trang bi loai nay trong balo.</p>`;

  return `
    <div class="equip-panel">
      <h3>Chon trang bi</h3>
      ${list}
    </div>
  `;
}

function renderCharacter() {
  if (!playerCache) return;

  const chars = playerCache.characters || [];
  const team = playerCache.team || [null, null, null, null, null, null];

  const teamHtml = team.map((charId, index) => {
    const char = chars.find(c => c.id === charId);

    return `
      <div class="slot"
           ondragover="allowDrop(event)"
           ondrop="dropToSlot(event, ${index})">
        ${
          char
            ? `
              <div class="slot-content"
                   draggable="true"
                   ondragstart="dragCharacter(event, ${char.id})">
                <img class="slot-img" src="${char.img}" onerror="this.style.display='none'">
                <div class="slot-name">${char.name}</div>
              </div>
            `
            : `<div class="slot-empty">Slot ${index + 1}</div>`
        }
      </div>
    `;
  }).join("");

  const listHtml = chars.length > 0
    ? chars.map(char => `
      <div class="char-card"
           onclick="selectCharacter(${char.id})"
           draggable="true"
           ondragstart="dragCharacter(event, ${char.id})">
        ${char.img
          ? `<img class="list-img" src="${char.img}" onerror="this.style.display='none'">`
          : `<div class="mini-no-img">NO</div>`}
        <div>
          <b>${char.name}</b><br>
          ${char.rarity} - ${char.role}<br>
          Lv.${char.level}
        </div>
      </div>
    `).join("")
    : `<p>Chua co nhan vat. Vao Gacha quay truoc.</p>`;

  const detailHtml = selectedChar
    ? `
      <div class="character-board">
        <div class="equip-column">
          ${equipBox("non")}
          ${equipBox("ao")}
          ${equipBox("quan")}
        </div>

        <div class="model-center">
          <div class="model-frame">
            ${imgHtml(selectedChar)}
          </div>

          <h2>${selectedChar.name}</h2>
          <p>${selectedChar.rarity} - ${selectedChar.role}</p>
        </div>

        <div class="equip-column">
          ${equipBox("giay")}
          ${equipBox("trangsuc")}
          ${equipBox("vongtay")}
        </div>
      </div>

      ${renderEquipPanel()}

      <h3>Thong so</h3>
      ${statsHtml(selectedChar)}

      <p class="hint-text">Keo nhan vat vao doi hinh. Bam o trang bi de mang / nang / go.</p>
    `
    : `
      <div class="character-model-empty">NO IMG</div>
      <h3>Chua chon nhan vat</h3>
    `;

  document.getElementById("modalContent").innerHTML = `
    <div class="char-layout">
      <div class="char-main">
        ${detailHtml}

        <h3>Doi hinh 6 slot</h3>
        <div class="team-grid">
          ${teamHtml}
        </div>

        <br>
        <button onclick="clearTeam()">Xoa doi hinh</button>
      </div>

      <div class="char-list">
        <h3>Danh sach nhan vat da so huu</h3>
        ${listHtml}
      </div>
    </div>
  `;
}

function saveSelectedCharBack() {
  const index = playerCache.characters.findIndex(c => c.id === selectedChar.id);
  if (index !== -1) {
    playerCache.characters[index] = selectedChar;
  }
}

window.openEquipSlot = function (slotKey) {
  selectedEquipSlot = slotKey;
  renderCharacterKeepScroll();
};

window.equipItemToChar = async function (equipId) {
  if (!selectedChar || !selectedEquipSlot) return;

  const equipIndex = playerCache.equipments.findIndex(x => Number(x.id) === Number(equipId));
  if (equipIndex === -1) return;

  const equip = playerCache.equipments[equipIndex];

  if (!selectedChar.equipped) selectedChar.equipped = {};

  const oldEquip = selectedChar.equipped[selectedEquipSlot];

  if (oldEquip) playerCache.equipments.push(oldEquip);

  selectedChar.equipped[selectedEquipSlot] = equip;
  playerCache.equipments.splice(equipIndex, 1);

  selectedChar = applyEquipStats(selectedChar);
  saveSelectedCharBack();

  await savePlayerData({
    characters: playerCache.characters,
    equipments: playerCache.equipments
  });

  renderCharacterKeepScroll();
};

window.removeEquippedItem = async function () {
  if (!selectedChar || !selectedEquipSlot) return;

  const equipped = selectedChar.equipped ? selectedChar.equipped[selectedEquipSlot] : null;
  if (!equipped) return;

  playerCache.equipments.push(equipped);
  selectedChar.equipped[selectedEquipSlot] = null;

  selectedChar = applyEquipStats(selectedChar);
  saveSelectedCharBack();

  await savePlayerData({
    characters: playerCache.characters,
    equipments: playerCache.equipments
  });

  renderCharacterKeepScroll();
};

window.upgradeEquippedItem = async function () {
  if (!selectedChar || !selectedEquipSlot) return;

  const equipped = selectedChar.equipped ? selectedChar.equipped[selectedEquipSlot] : null;
  if (!equipped) return;

  const stoneLevel = getUpgradeStoneLevel(equipped.level || 0);
  const cost = getUpgradeCost(equipped.level || 0);

  const inventory = playerCache.inventory || [];
  const stone = inventory.find(x => x.type === "stone" && x.level === stoneLevel);

  if (!stone || stone.quantity < cost) {
    alert("Khong du Hon thach Lv." + stoneLevel);
    return;
  }

  stone.quantity -= cost;
  equipped.level = (equipped.level || 0) + 1;

  if (stone.quantity <= 0) {
    playerCache.inventory = inventory.filter(x => x.id !== stone.id);
  }

  selectedChar = applyEquipStats(selectedChar);
  saveSelectedCharBack();

  await savePlayerData({
    characters: playerCache.characters,
    inventory: playerCache.inventory
  });

  renderCharacterKeepScroll();
};

window.selectCharacter = function (ownedId) {
  const listBox = document.querySelector(".char-list");
  const saveScroll = listBox ? listBox.scrollTop : 0;

  selectedChar = playerCache.characters.find(c => c.id === ownedId);
  selectedEquipSlot = null;

  renderCharacter();

  requestAnimationFrame(() => {
    const newListBox = document.querySelector(".char-list");
    if (newListBox) newListBox.scrollTop = saveScroll;
  });
};

window.dragCharacter = function (event, charId) {
  event.dataTransfer.setData("charId", String(charId));
};

window.allowDrop = function (event) {
  event.preventDefault();
};

window.dropToSlot = async function (event, slotIndex) {
  event.preventDefault();

  const charId = Number(event.dataTransfer.getData("charId"));
  if (!charId) return;

  const team = playerCache.team || [null, null, null, null, null, null];

  const oldSlotIndex = team.findIndex(id => id === charId);
  const targetCharId = team[slotIndex];

  if (oldSlotIndex === slotIndex) return;

  if (oldSlotIndex !== -1) {
    team[oldSlotIndex] = targetCharId || null;
  }

  team[slotIndex] = charId;
  playerCache.team = team;

  await savePlayerData({ team });

  renderCharacterKeepScroll();
};

window.clearTeam = async function () {
  playerCache.team = [null, null, null, null, null, null];

  await savePlayerData({
    team: playerCache.team
  });

  renderCharacterKeepScroll();
};
