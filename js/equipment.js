export const EQUIP_SLOTS = [
  { key: "non", name: "Non", img: "./assets/img/equipment/non1.jpg" },
  { key: "ao", name: "Ao", img: "./assets/img/equipment/ao1.jpg" },
  { key: "quan", name: "Quan", img: "./assets/img/equipment/quan1.jpg" },
  { key: "giay", name: "Giay", img: "./assets/img/equipment/giay1.jpg" },
  { key: "trangsuc", name: "Trang suc", img: "./assets/img/equipment/trangsuc1.jpg" },
  { key: "vongtay", name: "Vong tay", img: "./assets/img/equipment/vongtay1.jpg" }
];

export function createStarterEquipments() {
  return [
    createEquipment("non"),
    createEquipment("ao"),
    createEquipment("quan"),
    createEquipment("giay"),
    createEquipment("trangsuc"),
    createEquipment("vongtay")
  ];
}

export function createEquipment(slot) {
  const data = EQUIP_SLOTS.find(x => x.key === slot);

  return {
    id: Date.now() + Math.floor(Math.random() * 999999),
    type: "equipment",
    slot: data.key,
    name: data.name,
    level: 0,
    img: data.img,
    stats: getBaseStats(data.key),
    locked: false
  };
}

function getBaseStats(slot) {
  if (slot === "non") return { hp: 50, atk: 10, def: 0, spd: 0, crit: 0 };
  if (slot === "ao") return { hp: 120, atk: 0, def: 15, spd: 0, crit: 0 };
  if (slot === "quan") return { hp: 100, atk: 0, def: 8, spd: 2, crit: 0 };
  if (slot === "giay") return { hp: 30, atk: 0, def: 0, spd: 8, crit: 0 };
  if (slot === "trangsuc") return { hp: 0, atk: 20, def: 0, spd: 0, crit: 0.04 };
  if (slot === "vongtay") return { hp: 20, atk: 12, def: 8, spd: 0, crit: 0 };
  return { hp: 0, atk: 0, def: 0, spd: 0, crit: 0 };
}

export function getUpgradeStoneLevel(equipLevel) {
  if (equipLevel < 4) return 1;
  if (equipLevel < 8) return 2;
  if (equipLevel < 12) return 3;
  if (equipLevel < 16) return 4;
  return 5;
}

export function getUpgradeCost(equipLevel) {
  return Math.max(1, Math.ceil((equipLevel + 1) / 2));
}

export function getEquipBonus(equip) {
  const plus = equip.level || 0;
  const rate = 1 + plus * 0.2;

  return {
    hp: Math.floor((equip.stats.hp || 0) * rate),
    atk: Math.floor((equip.stats.atk || 0) * rate),
    def: Math.floor((equip.stats.def || 0) * rate),
    spd: Math.floor((equip.stats.spd || 0) * rate),
    crit: Number(((equip.stats.crit || 0) * rate).toFixed(3))
  };
}

export function applyEquipStats(char) {
  const base = char.baseStats || {
    hp: char.hp,
    mp: char.mp,
    atk: char.atk,
    def: char.def,
    spd: char.spd,
    crit: char.crit
  };

  let bonus = { hp: 0, atk: 0, def: 0, spd: 0, crit: 0 };

  const equipped = char.equipped || {};

  Object.values(equipped).forEach(eq => {
    if (!eq) return;

    const b = getEquipBonus(eq);

    bonus.hp += b.hp;
    bonus.atk += b.atk;
    bonus.def += b.def;
    bonus.spd += b.spd;
    bonus.crit += b.crit;
  });

  char.baseStats = base;
  char.hp = base.hp + bonus.hp;
  char.mp = base.mp;
  char.atk = base.atk + bonus.atk;
  char.def = base.def + bonus.def;
  char.spd = base.spd + bonus.spd;
  char.crit = Number((base.crit + bonus.crit).toFixed(3));

  return char;
}
