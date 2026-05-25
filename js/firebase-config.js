import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBqqdc35WIe8wKmYquHuJYX5g8GNib26JA",
  authDomain: "start-in-test-mode-8dd81.firebaseapp.com",
  projectId: "start-in-test-mode-8dd81",
  storageBucket: "start-in-test-mode-8dd81.firebasestorage.app",
  messagingSenderId: "918411359851",
  appId: "1:918411359851:web:92f559453c24bc07d3e32e"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
