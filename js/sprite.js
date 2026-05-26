export function getSpriteFrameHtml(unit, className = "sprite-frame", state = "idle") {
  if (!unit) {
    return `<div class="no-sprite">NO</div>`;
  }

  if (unit.img) {
    return `
      <img
        class="${className}"
        src="${unit.img}"
        onerror="this.outerHTML='<div class=no-sprite>NO</div>'"
      >
    `;
  }

  return `<div class="no-sprite">${unit.icon || "NO"}</div>`;
}

export function setSpriteElementState(rootEl, unit, state) {
  return;
}