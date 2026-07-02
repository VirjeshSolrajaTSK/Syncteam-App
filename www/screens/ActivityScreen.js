export function renderActivityScreen(container) {
  const screen = document.createElement("div");
  screen.className = "empty-state";
  screen.innerHTML = `
    <i data-lucide="activity" class="empty-state-icon"></i>
    <h2 class="empty-state-title">No activity yet</h2>
    <p class="empty-state-subtitle">Activity from your workspace will show up here.</p>
  `;
  container.appendChild(screen);
}
