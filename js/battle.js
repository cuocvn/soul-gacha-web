export const characterData = [
  { id: 1, code: "top1", name: "Top 1", role: "Dau si", rarity: "R", icon: "ðŸ›¡ï¸", img: "./assets/img/characters/top1.jpg", hp: 360, mp: 80, atk: 45, def: 35, spd: 80, crit: 0.05 },
  { id: 2, code: "top2", name: "Top 2", role: "Dau si", rarity: "SR", icon: "ðŸ›¡ï¸", img: "./assets/img/characters/top2.jpg", hp: 420, mp: 90, atk: 55, def: 42, spd: 82, crit: 0.06 },

  { id: 6, code: "jung1", name: "Jung 1", role: "Sat thu", rarity: "R", icon: "ðŸ—¡ï¸", img: "./assets/img/characters/jung1.jpg", hp: 230, mp: 100, atk: 75, def: 18, spd: 125, crit: 0.18 },
  { id: 7, code: "jung2", name: "Jung 2", role: "Sat thu", rarity: "SR", icon: "ðŸ—¡ï¸", img: "./assets/img/characters/jung2.jpg", hp: 260, mp: 110, atk: 90, def: 22, spd: 135, crit: 0.22 },

  { id: 11, code: "mid1", name: "Mid 1", role: "Khong che", rarity: "R", icon: "â„ï¸", img: "./assets/img/characters/mid1.jpg", hp: 260, mp: 140, atk: 45, def: 22, spd: 105, crit: 0.07 },
  { id: 12, code: "mid2", name: "Mid 2", role: "Khong che", rarity: "SR", icon: "â„ï¸", img: "./assets/img/characters/mid2.jpg", hp: 290, mp: 160, atk: 55, def: 25, spd: 115, crit: 0.08 },

  { id: 16, code: "sp1", name: "SP 1", role: "Ho tro", rarity: "R", icon: "âœ¨", img: "./assets/img/characters/sp1.jpg", hp: 270, mp: 180, atk: 35, def: 20, spd: 115, crit: 0.04 },
  { id: 17, code: "sp2", name: "SP 2", role: "Ho tro", rarity: "SR", icon: "âœ¨", img: "./assets/img/characters/sp2.jpg", hp: 310, mp: 220, atk: 42, def: 25, spd: 125, crit: 0.05 }
];

export function calcDamage(attacker, defender, rate = 1) {
  let damage = attacker.atk * rate - defender.def * 0.5;
  let isCrit = false;

  if (Math.random() < attacker.crit) {
    damage *= 1.5;
    isCrit = true;
  }

  return {
    damage: Math.max(1, Math.floor(damage)),
    isCrit
  };
}
