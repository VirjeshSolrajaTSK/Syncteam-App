import {
  subscribeToUserTasks,
  TASK_STATUS,
  TASK_STATUS_ORDER,
  TASK_STATUS_LABELS
} from "../services/taskService.js";
import { escapeHtml } from "../services/format.js";

export function renderHomeScreen(container, context) {
  const { user, profile } = context;
  const name = escapeHtml(profile.displayName || profile.phone || "there");

  const statCards = TASK_STATUS_ORDER.map(
    (status) => `
      <div class="stat-card">
        <span class="stat-value" data-status="${status}">0</span>
        <span class="stat-label">${TASK_STATUS_LABELS[status]}</span>
      </div>
    `
  ).join("");

  const screen = document.createElement("div");
  screen.className = "home-screen";
  screen.innerHTML = `
    <h1 class="home-welcome">Welcome ${name}</h1>
    <div class="home-stats">${statCards}</div>
    <p class="home-message" id="home-message">You have no tasks yet.</p>
  `;
  container.appendChild(screen);

  const messageEl = screen.querySelector("#home-message");

  const unsubscribe = subscribeToUserTasks(user.uid, (tasks) => {
    const counts = {};
    TASK_STATUS_ORDER.forEach((status) => {
      counts[status] = 0;
    });
    tasks.forEach((task) => {
      if (counts[task.status] !== undefined) {
        counts[task.status] += 1;
      }
    });

    TASK_STATUS_ORDER.forEach((status) => {
      screen.querySelector(`[data-status="${status}"]`).textContent = String(counts[status]);
    });

    const activeCount = tasks.length - counts[TASK_STATUS.COMPLETED];
    if (tasks.length === 0) {
      messageEl.textContent = "You have no tasks yet.";
    } else if (activeCount === 0) {
      messageEl.textContent = "All caught up. Nice work!";
    } else {
      messageEl.textContent = `You have ${activeCount} active task${activeCount === 1 ? "" : "s"}.`;
    }
  });

  return function destroyHomeScreen() {
    unsubscribe();
  };
}
