import { signOutUser } from "../auth/authService.js";
import { escapeHtml } from "../services/format.js";

function displayValue(value) {
  return value ? escapeHtml(value) : "—";
}

export function renderProfileScreen(container, context) {
  const { profile } = context;

  const screen = document.createElement("div");
  screen.className = "profile-screen";
  screen.innerHTML = `
    <h1 class="profile-title">Profile</h1>
    <div class="profile-field">
      <span class="profile-field-label">Name</span>
      <span class="profile-field-value">${displayValue(profile.displayName)}</span>
    </div>
    <div class="profile-field">
      <span class="profile-field-label">Phone</span>
      <span class="profile-field-value">${displayValue(profile.phone)}</span>
    </div>
    <div class="profile-field">
      <span class="profile-field-label">Email</span>
      <span class="profile-field-value">${displayValue(profile.email)}</span>
    </div>
    <div class="profile-field">
      <span class="profile-field-label">Role</span>
      <span class="profile-field-value">${displayValue(profile.role)}</span>
    </div>
    <button type="button" class="btn-secondary btn-full profile-logout-btn" id="logout-btn">Logout</button>
  `;
  container.appendChild(screen);

  const logoutBtn = screen.querySelector("#logout-btn");
  logoutBtn.addEventListener("click", async () => {
    logoutBtn.disabled = true;
    logoutBtn.textContent = "Logging out...";
    try {
      await signOutUser();
    } catch (error) {
      logoutBtn.disabled = false;
      logoutBtn.textContent = "Logout";
      console.error("Sign out failed:", error);
    }
  });
}
