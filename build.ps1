@'
import { auth, db } from "./firebase-config.js";
import {
  doc,
  setDoc,
  deleteDoc,
  collection,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

let currentUid = null;
let heartbeatTimer = null;

function getMyPosition() {
  const player = document.getElementById("player");

  if (!player) {
    return { x: 180, y: 180 };
  }

  return {
    x: parseFloat(player.style.left) || 180,
    y: parseFloat(player.style.top) || 180
  };
}

async function updateMyOnlineData() {
  if (!currentUid) return;

  const pos = getMyPosition();

  await setDoc(doc(db, "onlinePlayers", currentUid), {
    uid: currentUid,
    name: auth.currentUser?.email || "Player",
    x: pos.x,
    y: pos.y,
    avatar: auth.currentUser?.photoURL || "",
    lastSeen: Date.now(),
    updatedAt: serverTimestamp()
  }, { merge: true });
}

function renderRemotePlayer(data) {
  if (!data || data.uid === currentUid) return;

  const lobby = document.getElementById("lobby");
  if (!lobby) return;

  let el = document.getElementById("remote_" + data.uid);

  if (!el) {
    el = document.createElement("div");
    el.id = "remote_" + data.uid;
    el.className = "remote-player";
    lobby.appendChild(el);
  }

  el.style.left = (data.x || 180) + "px";
  el.style.top = (data.y || 180) + "px";

  el.innerHTML = `
    <div class="remote-avatar">
      ${data.avatar
        ? `<img src="${data.avatar}">`
        : `<span>👤</span>`
      }
    </div>
    <div class="remote-name">${data.name || "Player"}</div>
  `;
}

function removeOldRemotePlayers(activeIds) {
  document.querySelectorAll(".remote-player").forEach(el => {
    const uid = el.id.replace("remote_", "");

    if (!activeIds.includes(uid)) {
      el.remove();
    }
  });
}

function listenOnlinePlayers() {
  const colRef = collection(db, "onlinePlayers");

  onSnapshot(colRef, snapshot => {
    const activeIds = [];
    const now = Date.now();

    snapshot.forEach(docSnap => {
      const data = docSnap.data();

      if (!data || data.uid === currentUid) return;

      const lastSeen = data.lastSeen || 0;

      if (now - lastSeen > 15000) {
        return;
      }

      activeIds.push(data.uid);
      renderRemotePlayer(data);
    });

    removeOldRemotePlayers(activeIds);
  });
}

function setupLeaveCleanup() {
  window.addEventListener("beforeunload", () => {
    if (!currentUid) return;

    deleteDoc(doc(db, "onlinePlayers", currentUid));
  });
}

onAuthStateChanged(auth, user => {
  if (!user) return;

  currentUid = user.uid;

  updateMyOnlineData();
  listenOnlinePlayers();
  setupLeaveCleanup();

  if (heartbeatTimer) clearInterval(heartbeatTimer);

  heartbeatTimer = setInterval(() => {
    updateMyOnlineData();
  }, 1200);
});
'@ | Set-Content js\multiplayer-lobby.js -Encoding UTF8

$index = Get-Content index.html -Raw

if ($index -notmatch "multiplayer-lobby.js") {
  $index = $index -replace '</body>', '  <script type="module" src="./js/multiplayer-lobby.js"></script>`n</body>'
  Set-Content index.html $index -Encoding UTF8
}

Add-Content css\ui.css @'

.remote-player {
  position: absolute;
  z-index: 30;
  transform: translate(-50%, -50%);
  pointer-events: none;
  text-align: center;
  transition: left 0.18s linear, top 0.18s linear;
}

.remote-avatar {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  overflow: hidden;
  background: rgba(255,255,255,0.9);
  border: 2px solid #7bd3ff;
  box-shadow: 0 6px 16px rgba(0,0,0,0.18);
  display: flex;
  align-items: center;
  justify-content: center;
}

.remote-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remote-name {
  margin-top: 3px;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(255,255,255,0.85);
  font-size: 11px;
  font-weight: 700;
  color: #123047;
  white-space: nowrap;
}
'@ -Encoding UTF8

Write-Host "Done multiplayer lobby." -ForegroundColor Green