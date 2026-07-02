import { escapeHtml } from "../services/format.js";

export function renderHomeScreen(container, context) {
  const { profile } = context;
  const name = escapeHtml(profile.displayName || profile.phone || "there");

  const screen = document.createElement("div");
  screen.className = "home-screen";
  screen.innerHTML = `
    <h1 class="home-welcome">Welcome ${name}</h1>
    <p class="home-empty-message">You have no tasks yet.</p>
  `;
  container.appendChild(screen);
}
