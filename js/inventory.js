import { getPlayerData, savePlayerData } from "./player.js";
import {
  createStarterEquipments,
  getUpgradeStoneLevel,
  getUpgradeCost
} from "./equipment.js";
import { updateTopbar } from "./ui.js";

let currentTab = "equipment";
let selectedItem = null;
let playerCache = null;

window.openInventory = async function () {
  document.getElementById("modal").classList.remove("hidden");
  document.getElementById("modalTitle").innerText = "Balo";

  playerCache = await getPlayerData();

  if (!playerCache.equipments) {
    playerCache.equipments = createStarterEquipments();

    await savePlayerData({
      equipments: playerCache.equipments
    });
  }

  renderInventory();
};

function renderInventory() {
  const equipments = playerCache.equipments || [];
  const inventory = playerCache.inventory || [];

  const items = [
    {
      id: "ticket",
      type: "item",
      itemType: "ticket",
      name: "Ve quay",
      quantity: playerCache.ticket || 0,
      img: ""
    },
    ...inventory.filter(x => x.type !== "equipment" && x.type !== "ticket")
  ];

  const data = currentTab === "equipment" ? equipments : items;

  const gridHtml = data.length > 0
    ? data.map(item => itemCard(item)).join("")
    : `<p>Khong co vat pham.</p>`;

  document.getElementById("modalContent").innerHTML = `
    <div class="bag-layout">
      <div class="bag-left">
        <div class="bag-tabs">
          <button onclick="switchBagTab('equipment')" class="${currentTab === "equipment" ? "active-tab" : ""}">Trang bi</button>
          <button onclick="switchBagTab('item')" class="${currentTab === "item" ? "active-tab" : ""}">Vat pham</button>
        </div>

        <div class="bag-grid">
          ${gridHtml}
        </div>
      </div>

      <div class="bag-detail">
        ${detailHtml()}
      </div>
    </div>
  `;
}

function itemCard(item) {
  const img = item.img
    ? `<img src="${item.img}" onerror="this.style.display='none'">`
    : `<div class="item-no-img">${item.itemType === "ticket" ? "VE" : "ITEM"}</div>`;

  const levelText = item.type === "equipment" ? `+${item.level || 0}` : `x${item.quantity || 1}`;

  return `
    <div class="bag-item" onclick="selectBagItem('${item.id}', '${currentTab}')">
      ${img}
      <b>${item.name} ${item.type === "equipment" ? levelText : ""}</b>
      <span>${item.type === "equipment" ? item.slot : levelText}</span>
    </div>
  `;
}

function detailHtml() {
  if (!selectedItem) {
    return `<h3>Chon vat pham</h3><p>Bam vao o ben trai de xem thong tin.</p>`;
  }

  if (selectedItem.type === "equipment") {
    const stoneLevel = getUpgradeStoneLevel(selectedItem.level || 0);
    const cost = getUpgradeCost(selectedItem.level || 0);

    return `
      <h3>${selectedItem.name} +${selectedItem.level || 0}</h3>
      ${selectedItem.img ? `<img class="detail-img" src="${selectedItem.img}">` : ""}
      <p>Loai: ${selectedItem.slot}</p>
      <p>HP: ${selectedItem.stats.hp || 0}</p>
      <p>ATK: ${selectedItem.stats.atk || 0}</p>
      <p>DEF: ${selectedItem.stats.def || 0}</p>
      <p>SPD: ${selectedItem.stats.spd || 0}</p>
      <p>Crit: ${Math.floor((selectedItem.stats.crit || 0) * 100)}%</p>
      <p>Nang cap can: Hon thach Lv.${stoneLevel} x${cost}</p>
      <button onclick="equipSelectedItem()">Mang</button>
      <button onclick="upgradeBagEquipment()">Nang cap</button>
      <button onclick="dropSelectedItem()">Vut</button>
    `;
  }

  return `
    <h3>${selectedItem.name}</h3>
    <p>So luong: ${selectedItem.quantity || 0}</p>
    <button onclick="useSelectedItem()">Su dung</button>
    <button onclick="dropSelectedItem()">Vut</button>
  `;
}

window.switchBagTab = function (tab) {
  currentTab = tab;
  selectedItem = null;
  renderInventory();
};

window.selectBagItem = function (id, tab) {
  if (tab === "equipment") {
    selectedItem = (playerCache.equipments || []).find(x => String(x.id) === String(id));
  } else {
    if (id === "ticket") {
      selectedItem = {
        id: "ticket",
        type: "item",
        itemType: "ticket",
        name: "Ve quay",
        quantity: playerCache.ticket || 0
      };
    } else {
      selectedItem = (playerCache.inventory || []).find(x => String(x.id) === String(id));
    }
  }

  renderInventory();
};

window.useSelectedItem = function () {
  if (!selectedItem) return;

  if (selectedItem.id === "ticket") {
    window.openGacha();
    return;
  }

  alert("Chuc nang su dung vat pham nay lam sau.");
};

window.equipSelectedItem = async function () {
  if (!selectedItem || selectedItem.type !== "equipment") return;

  const chars = playerCache.characters || [];

  if (chars.length === 0) {
    alert("Chua co nhan vat de mang do.");
    return;
  }

  alert("Hay vao man Nhan vat, bam vao o trang bi de mang do. Doan sau minh se noi tiep.");
};

window.upgradeBagEquipment = async function () {
  if (!selectedItem || selectedItem.type !== "equipment") return;

  const stoneLevel = getUpgradeStoneLevel(selectedItem.level || 0);
  const cost = getUpgradeCost(selectedItem.level || 0);

  const inventory = playerCache.inventory || [];
  const stone = inventory.find(x => x.type === "stone" && x.level === stoneLevel);

  if (!stone || stone.quantity < cost) {
    alert("Khong du Hon thach Lv." + stoneLevel);
    return;
  }

  stone.quantity -= cost;
  selectedItem.level = (selectedItem.level || 0) + 1;

  if (stone.quantity <= 0) {
    playerCache.inventory = inventory.filter(x => x.id !== stone.id);
  }

  await savePlayerData({
    equipments: playerCache.equipments,
    inventory: playerCache.inventory
  });

  renderInventory();
};

window.dropSelectedItem = async function () {
  if (!selectedItem) return;

  const ok = confirm("Ban co muon vut vat pham nay?");
  if (!ok) return;

  if (selectedItem.id === "ticket") {
    if ((playerCache.ticket || 0) <= 0) return;

    playerCache.ticket--;

    await savePlayerData({
      ticket: playerCache.ticket
    });

    updateTopbar(playerCache);
    selectedItem.quantity = playerCache.ticket;
    renderInventory();
    return;
  }

  if (selectedItem.type === "equipment") {
    playerCache.equipments = (playerCache.equipments || []).filter(x => x.id !== selectedItem.id);

    await savePlayerData({
      equipments: playerCache.equipments
    });

    selectedItem = null;
    renderInventory();
    return;
  }

  alert("Vut vat pham khac lam sau.");
};
