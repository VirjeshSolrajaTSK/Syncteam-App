import { subscribeToUserActivities, ACTIVITY_TYPES } from "../services/activityService.js";
import { escapeHtml, formatRelativeTime } from "../services/format.js";

const ACTIVITY_ICONS = {
  [ACTIVITY_TYPES.TASK_CREATED]: "plus-circle",
  [ACTIVITY_TYPES.TASK_STATUS_CHANGED]: "arrow-right-circle",
  [ACTIVITY_TYPES.TASK_DELETED]: "trash-2"
};

function renderEmptyState() {
  return `
    <div class="empty-state activity-empty">
      <i data-lucide="activity" class="empty-state-icon"></i>
      <h2 class="empty-state-title">No activity yet</h2>
      <p class="empty-state-subtitle">Activity from your workspace will show up here.</p>
    </div>
  `;
}

function renderActivityItem(activity) {
  const icon = ACTIVITY_ICONS[activity.type] || "circle";
  return `
    <li class="activity-item">
      <span class="activity-icon">
        <i data-lucide="${icon}"></i>
      </span>
      <div class="activity-body">
        <p class="activity-message">${escapeHtml(activity.message)}</p>
        <span class="activity-time">${formatRelativeTime(activity.createdAt)}</span>
      </div>
    </li>
  `;
}

export function renderActivityScreen(container, context) {
  const { user } = context;

  const screen = document.createElement("div");
  screen.className = "activity-screen";
  container.appendChild(screen);

  function render(activities) {
    screen.innerHTML = `
      <h1 class="activity-title">Activity</h1>
      ${
        activities.length
          ? `<ul class="activity-list">${activities.map(renderActivityItem).join("")}</ul>`
          : renderEmptyState()
      }
    `;
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  render([]);

  const unsubscribe = subscribeToUserActivities(user.uid, render);

  return function destroyActivityScreen() {
    unsubscribe();
  };
}
