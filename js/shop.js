import { getPlayerData, savePlayerData } from "./player.js";
import { updateTopbar } from "./ui.js";

window.openShop = async function () {
  const player = await getPlayerData();

  if (!player) {
    alert("Chua dang nhap!");
    return;
  }

  document.getElementById("modal").classList.remove("hidden");
  document.getElementById("modalTitle").innerText = "Shop";

  document.getElementById("modalContent").innerHTML = `
    <div class="shop-box">
      <h2>Shop vat pham</h2>

      <div class="shop-card">
        <h3>Ve quay test</h3>
        <p>Nhan mien phi 10 ve quay de test game.</p>
        <button onclick="claimFreeTicket()">Nhan 10 ve</button>
      </div>

      <div class="shop-card">
        <h3>Goi vang test</h3>
        <p>Nhan mien phi 5000 vang.</p>
        <button onclick="claimFreeGold()">Nhan vang</button>
      </div>

      <div class="shop-card">
        <h3>Goi kim cuong test</h3>
        <p>Nhan mien phi 1000 kim cuong.</p>
        <button onclick="claimFreeDiamond()">Nhan KC</button>
      </div>
    </div>
  `;
};

window.claimFreeTicket = async function () {
  const player = await getPlayerData();

  if (!player) {
    alert("Chua dang nhap!");
    return;
  }

  const newTicket = (player.ticket || 0) + 10;

  await savePlayerData({
    ticket: newTicket
  });

  updateTopbar({
    ...player,
    ticket: newTicket
  });

  alert("Da nhan 10 ve quay!");
  window.openShop();
};

window.claimFreeGold = async function () {
  const player = await getPlayerData();

  if (!player) {
    alert("Chua dang nhap!");
    return;
  }

  const newGold = (player.gold || 0) + 5000;

  await savePlayerData({
    gold: newGold
  });

  updateTopbar({
    ...player,
    gold: newGold
  });

  alert("Da nhan 5000 vang!");
  window.openShop();
};

window.claimFreeDiamond = async function () {
  const player = await getPlayerData();

  if (!player) {
    alert("Chua dang nhap!");
    return;
  }

  const newDiamond = (player.diamond || 0) + 1000;

  await savePlayerData({
    diamond: newDiamond
  });

  updateTopbar({
    ...player,
    diamond: newDiamond
  });

  alert("Da nhan 1000 kim cuong!");
  window.openShop();
};