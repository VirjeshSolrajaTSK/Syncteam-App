export function renderTasksScreen(container) {
  const screen = document.createElement("div");
  screen.className = "empty-state";
  screen.innerHTML = `
    <i data-lucide="clipboard-list" class="empty-state-icon"></i>
    <h2 class="empty-state-title">No tasks yet</h2>
    <p class="empty-state-subtitle">Tasks you create will show up here.</p>
  `;
  container.appendChild(screen);
}
