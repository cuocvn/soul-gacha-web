export function getSpriteFrameHtml(unit, className = "sprite-frame", state = "idle") {
  if (!unit) return `<div class="no-sprite">NO</div>`;

  if (unit.spriteSheet && unit.frameWidth && unit.frameHeight) {
    const anims = unit.animations || {};
    const anim = anims[state] || anims.idle || { row: 0, start: 0 };
    const row = anim.row || 0;
    const col = anim.start || 0;

    return `
      <div class="sprite-frame ${className}"
           data-state="${state}"
           style="
            --fw:${unit.frameWidth}px;
            --fh:${unit.frameHeight}px;
            width:${unit.frameWidth}px;
            height:${unit.frameHeight}px;
            background-image:url('${unit.spriteSheet}');
            background-size:${unit.frameWidth * 4}px ${unit.frameHeight * 2}px;
            background-position:${-col * unit.frameWidth}px ${-row * unit.frameHeight}px;
           ">
      </div>
    `;
  }

  if (unit.img) {
    return `<img class="${className}" src="${unit.img}" onerror="this.outerHTML='<div class=no-sprite>NO</div>'">`;
  }

  return `<div class="no-sprite">${unit.icon || "NO"}</div>`;
}

export function setSpriteElementState(rootEl, unit, state) {
  if (!rootEl || !unit || !unit.spriteSheet) return;

  const sprite = rootEl.querySelector(".sprite-frame");
  if (!sprite) return;

  const anims = unit.animations || {};
  const anim = anims[state] || anims.idle || { row: 0, start: 0 };

  const row = anim.row || 0;
  const col = anim.start || 0;

  sprite.style.backgroundPosition =
    `${-col * unit.frameWidth}px ${-row * unit.frameHeight}px`;

  sprite.dataset.state = state;
}
