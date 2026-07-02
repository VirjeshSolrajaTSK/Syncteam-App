import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAebNRwui6s4wXO0mCWpMIc8S8aKJ2SrRg",
  authDomain: "jiraclone-418be.firebaseapp.com",
  projectId: "jiraclone-418be",
  storageBucket: "jiraclone-418be.firebasestorage.app",
  messagingSenderId: "664494802700",
  appId: "1:664494802700:web:9368f6193083e0be6aeb29",
  measurementId: "G-MJPGR4ZFEE"
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
