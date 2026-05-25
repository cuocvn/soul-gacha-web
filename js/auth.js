import { auth, db } from "./firebase-config.js";
import { updateTopbar } from "./ui.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import {
  doc,
  setDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

import { createDefaultPlayer } from "./player.js";

const authScreen = document.getElementById("authScreen");
const gameScreen = document.getElementById("gameScreen");

const email = document.getElementById("email");
const password = document.getElementById("password");
const authMsg = document.getElementById("authMsg");

const btnLogin = document.getElementById("btnLogin");
const btnRegister = document.getElementById("btnRegister");
const btnLogout = document.getElementById("btnLogout");

btnRegister.onclick = async () => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email.value, password.value);

    await setDoc(doc(db, "users", result.user.uid), {
      email: email.value,
      name: "Tan Thu",
      level: 1,
      exp: 0,
      gold: 1000,
      diamond: 500,
      ticket: 10,
      avatar: "player",
      team: [null, null, null, null, null, null],
      characters: [],
      inventory: [
        { id: 1, name: "Ve quay", quantity: 10, type: "ticket" }
      ],
      campaign: { chapter: 1, stage: 1 },
      completedStages: [],
      createdAt: new Date()
    });

    authMsg.innerText = "Dang ky thanh cong!";
  } catch (error) {
    authMsg.innerText = error.message;
  }
};

btnLogin.onclick = async () => {
  try {
    await signInWithEmailAndPassword(auth, email.value, password.value);
  } catch (error) {
    authMsg.innerText = error.message;
  }
};

btnLogout.onclick = async () => {
  const ok = confirm("Anh co chac muon dang xuat khong?");
  if (ok) await signOut(auth);
};

onAuthStateChanged(auth, async user => {
  if (user) {
    authScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    await createDefaultPlayer(user);

    const snap = await getDoc(doc(db, "users", user.uid));

    if (snap.exists()) {
      updateTopbar(snap.data());
    }
  } else {
    authScreen.classList.remove("hidden");
    gameScreen.classList.add("hidden");
  }
});
