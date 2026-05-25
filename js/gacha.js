import { getBannerCharacters } from "./dataManager.js";
import { getPlayerData, savePlayerData } from "./player.js";
import { updateTopbar } from "./ui.js";

window.openGacha = function () {
  document.getElementById("modal").classList.remove("hidden");
  document.getElementById("modalTitle").innerText = "Gacha";

  document.getElementById("modalContent").innerHTML = `
    <div style="text-align:center">
      <div id="gachaResult" class="gacha-circle">?</div>
      <button onclick="rollOne()">Quay 1 lan</button>
      <button onclick="rollTen()">Quay 10 lan</button>
    </div>
  `;
};

async function randomCharacter() {
  const chars = await getBannerCharacters();

  if (!chars || chars.length === 0) {
    alert("Banner chua co nhan vat!");
    return null;
  }

  const index = Math.floor(Math.random() * chars.length);

  return chars[index];
}

function createOwnedCharacter(char) {
  return {
    id: Date.now() + Math.floor(Math.random() * 999999),
    characterId: char.id,
    code: char.code || char.id,
    name: char.name,
    role: char.role,
    rarity: char.rarity,
    img: char.img,level: 1,
    exp: 0,

    baseStats: {
      hp: char.hp,
      mp: char.mp,
      atk: char.atk,
      def: char.def,
      spd: char.spd,
      crit: char.crit
    },

    hp: char.hp,
    mp: char.mp,
    atk: char.atk,
    def: char.def,
    spd: char.spd,
    crit: char.crit,

    equipped: {
      non: null,
      ao: null,
      quan: null,
      giay: null,
      trangsuc: null,
      vongtay: null
    },

    soulStones: []
  };
}

function resultCard(char) {
  return `
    <div>
      <img src="${char.img}" class="gacha-img" onerror="this.style.display='none'">
      <h3>${char.name}</h3>
      <p>${char.rarity} - ${char.role}</p>
    </div>
  `;
}

window.rollOne = async function () {
  const player = await getPlayerData();

  if (!player) {
    alert("Chua dang nhap!");
    return;
  }

  if ((player.ticket || 0) <= 0) {
    alert("Het ve quay!");
    return;
  }

  const char = await randomCharacter();
  if (!char) return;

  const ownedChar = createOwnedCharacter(char);

  const newCharacters = player.characters || [];
  newCharacters.push(ownedChar);

  const newTicket = (player.ticket || 0) - 1;

  await savePlayerData({
    ticket: newTicket,
    characters: newCharacters
  });

  updateTopbar({
    ...player,
    ticket: newTicket
  });

  document.getElementById("gachaResult").innerHTML = resultCard(char);
};

window.rollTen = async function () {
  const player = await getPlayerData();

  if (!player) {
    alert("Chua dang nhap!");
    return;
  }

  if ((player.ticket || 0) < 10) {
    alert("Khong du 10 ve quay!");
    return;
  }

  const newCharacters = player.characters || [];
  let result = "";

  for (let i = 0; i < 10; i++) {
    const char = await randomCharacter();
    if (!char) return;

    const ownedChar = createOwnedCharacter(char);

    newCharacters.push(ownedChar);

    result += `
      <div class="gacha-small-card">
        <img src="${char.img}" onerror="this.style.display='none'">
        <span>${char.name}</span>
      </div>
    `;
  }

  const newTicket = (player.ticket || 0) - 10;

  await savePlayerData({
    ticket: newTicket,
    characters: newCharacters
  });

  updateTopbar({
    ...player,
    ticket: newTicket
  });

  document.getElementById("gachaResult").innerHTML = `
    <div class="gacha-result-list">
      ${result}
    </div>
  `;
};

