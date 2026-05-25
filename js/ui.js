export function updateTopbar(data) {
  if (!data) return;

  const gold = document.getElementById("gold");
  const diamond = document.getElementById("diamond");
  const ticket = document.getElementById("ticket");
  const playerLevel = document.getElementById("playerLevel");

  if (gold) gold.innerText = data.gold || 0;
  if (diamond) diamond.innerText = data.diamond || 0;
  if (ticket) ticket.innerText = data.ticket || 0;
  if (playerLevel) playerLevel.innerText = data.level || 1;

  updateLeaderAvatar(data);
}

export function getLeaderCharacter(data) {
  if (!data) return null;

  const team = data.team || [];
  const chars = data.characters || [];
  const leaderId = team[0];

  if (!leaderId) return null;

  return chars.find(c => c.id === leaderId) || null;
}

export function updateLeaderAvatar(data) {
  const leader = getLeaderCharacter(data);

  const avatar = document.getElementById("playerAvatar");
  const player = document.getElementById("player");

  const img = leader && leader.img ? leader.img : null;

  if (avatar) {
    avatar.innerHTML = img
      ? `<img class="top-avatar-img" src="${img}" onerror="this.style.display='none'">`
      : `<div class="top-avatar-empty">?</div>`;
  }

  if (player) {
    player.innerHTML = img
      ? `<img class="lobby-player-img" src="${img}" onerror="this.style.display='none'">`
      : `<div class="lobby-player-empty">?</div>`;
  }
}
