import { auth } from "../firebase/config.js";
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

let recaptchaVerifier = null;
let pendingConfirmation = null;

export function persistSession() {
  return setPersistence(auth, browserLocalPersistence);
}

export function observeAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}

export function mountRecaptcha(containerId) {
  if (recaptchaVerifier) {
    return recaptchaVerifier;
  }
  recaptchaVerifier = new RecaptchaVerifier(auth, containerId, { size: "normal" });
  return recaptchaVerifier;
}

export function unmountRecaptcha() {
  if (recaptchaVerifier) {
    recaptchaVerifier.clear();
    recaptchaVerifier = null;
  }
}

export async function requestOtp(phoneNumber, containerId) {
  const verifier = mountRecaptcha(containerId);
  pendingConfirmation = await signInWithPhoneNumber(auth, phoneNumber, verifier);
}

export async function confirmOtp(code) {
  if (!pendingConfirmation) {
    throw new Error("No verification code was requested for this session.");
  }
  const credential = await pendingConfirmation.confirm(code);
  pendingConfirmation = null;
  return credential.user;
}

export function cancelOtpRequest() {
  pendingConfirmation = null;
  unmountRecaptcha();
}

export function signOutUser() {
  unmountRecaptcha();
  return signOut(auth);
}
