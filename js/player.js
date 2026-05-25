import { auth, db } from "./firebase-config.js";

import {
  doc,
  getDoc,
  setDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

export async function createDefaultPlayer(user) {
  const userRef = doc(db, "users", user.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    await setDoc(userRef, {
      email: user.email,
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
  }
}

export async function getPlayerData() {
  const user = auth.currentUser;

  if (!user) return null;

  const snap = await getDoc(doc(db, "users", user.uid));

  if (!snap.exists()) {
    await createDefaultPlayer(user);
    const newSnap = await getDoc(doc(db, "users", user.uid));
    return newSnap.data();
  }

  return snap.data();
}

export async function savePlayerData(data) {
  const user = auth.currentUser;

  if (!user) {
    alert("Chua dang nhap!");
    return;
  }

  await updateDoc(doc(db, "users", user.uid), data);
}
