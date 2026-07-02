import { persistSession, observeAuthState } from "./auth/authService.js";
import { ensureUserProfile } from "./services/userService.js";
import { renderLoginScreen } from "./screens/LoginScreen.js";
import { createAppShell } from "./components/AppShell.js";

const root = document.getElementById("app");
let unmountCurrent = null;

function mount(renderFn) {
  if (unmountCurrent) {
    unmountCurrent();
    unmountCurrent = null;
  }
  root.innerHTML = "";
  unmountCurrent = renderFn(root) || null;
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

async function handleAuthStateChange(user) {
  if (!user) {
    mount(renderLoginScreen);
    return;
  }

  try {
    const profile = await ensureUserProfile(user);
    mount((container) => createAppShell(container, { user, profile }));
  } catch (error) {
    console.error("Failed to load user profile:", error);
  }
}

persistSession()
  .catch((error) => console.error("Failed to enable session persistence:", error))
  .finally(() => {
    observeAuthState(handleAuthStateChange);
  });
