import { db } from "../firebase/config.js";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const DEFAULT_ROLE = "member";

export async function ensureUserProfile(user) {
  const userRef = doc(db, "users", user.uid);
  const snapshot = await getDoc(userRef);

  if (snapshot.exists()) {
    return snapshot.data();
  }

  const profile = {
    uid: user.uid,
    phone: user.phoneNumber || "",
    email: user.email || "",
    displayName: user.displayName || user.phoneNumber || "",
    role: DEFAULT_ROLE,
    organizationId: null,
    createdAt: serverTimestamp()
  };

  await setDoc(userRef, profile);
  return profile;
}

export async function getUserProfile(uid) {
  const userRef = doc(db, "users", uid);
  const snapshot = await getDoc(userRef);
  return snapshot.exists() ? snapshot.data() : null;
}
