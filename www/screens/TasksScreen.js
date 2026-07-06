import {
  createTask,
  updateTaskStatus,
  deleteTask,
  subscribeToUserTasks,
  TASK_STATUS,
  TASK_STATUS_ORDER,
  TASK_STATUS_LABELS,
  ASSIGNABLE_ROLES,
  ROLE_LABELS
} from "../services/taskService.js";
import { escapeHtml } from "../services/format.js";

function renderEmptyState() {
  return `
    <div class="empty-state tasks-empty">
      <i data-lucide="clipboard-list" class="empty-state-icon"></i>
      <h2 class="empty-state-title">No tasks yet</h2>
      <p class="empty-state-subtitle">Tasks you create will show up here.</p>
    </div>
  `;
}

function renderStatusOptions(currentStatus) {
  return TASK_STATUS_ORDER.map(
    (status) =>
      `<option value="${status}" ${status === currentStatus ? "selected" : ""}>${TASK_STATUS_LABELS[status]}</option>`
  ).join("");
}

function renderTaskItem(task) {
  const completed = task.status === TASK_STATUS.COMPLETED;
  return `
    <li class="task-item ${completed ? "task-item-completed" : ""}" data-task-id="${task.id}">
      <div class="task-body">
        <span class="task-title">${escapeHtml(task.title)}</span>
        ${task.description ? `<span class="task-description">${escapeHtml(task.description)}</span>` : ""}
        <span class="task-role-badge task-role-${task.assignedRole || "member"}">${ROLE_LABELS[task.assignedRole] || ROLE_LABELS.member}</span>
      </div>
      <div class="task-controls">
        <select class="task-status-select" data-action="status" aria-label="Task status">
          ${renderStatusOptions(task.status)}
        </select>
        <button type="button" class="task-delete" data-action="delete" aria-label="Delete task">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
    </li>
  `;
}

function renderTaskSections(tasks) {
  return TASK_STATUS_ORDER.map((status) => {
    const sectionTasks = tasks.filter((task) => task.status === status);
    if (!sectionTasks.length) {
      return "";
    }
    return `
      <h2 class="task-section-title">${TASK_STATUS_LABELS[status]}</h2>
      <ul class="task-list">${sectionTasks.map(renderTaskItem).join("")}</ul>
    `;
  }).join("");
}

function renderRoleOptions() {
  return ASSIGNABLE_ROLES.map(
    (role) => `<option value="${role}">${ROLE_LABELS[role]}</option>`
  ).join("");
}

export function renderTasksScreen(container, context) {
  const { user, profile } = context;

  const screen = document.createElement("div");
  screen.className = "tasks-screen";
  container.appendChild(screen);

  let tasks = [];
  let view = "list";

  function refreshIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  function renderListView() {
    screen.innerHTML = `
      <h1 class="tasks-title">Tasks</h1>
      <div class="tasks-content">
        ${tasks.length ? renderTaskSections(tasks) : renderEmptyState()}
      </div>
      <button type="button" class="fab" id="add-task-btn" aria-label="Add task">
        <i data-lucide="plus"></i>
      </button>
    `;
    refreshIcons();
  }

  function renderCreateView() {
    screen.innerHTML = `
      <h1 class="tasks-title">New Task</h1>
      <form class="task-form" id="task-form" novalidate>
        <div class="form-group">
          <label class="form-label" for="task-title-input">Title</label>
          <input type="text" class="form-input" id="task-title-input" placeholder="What needs to be done?" maxlength="200" autocomplete="off" />
        </div>
        <div class="form-group">
          <label class="form-label" for="task-description-input">Description <span class="form-label-optional">(optional)</span></label>
          <textarea class="form-input task-form-textarea" id="task-description-input" placeholder="Add more details" maxlength="1000" rows="4"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label" for="task-role-input">Assign to</label>
          <select class="form-input" id="task-role-input">
            ${renderRoleOptions()}
          </select>
        </div>
        <p class="form-error" id="task-form-error"></p>
        <button type="submit" class="btn-primary btn-full" id="task-save-btn">Create Task</button>
        <button type="button" class="btn-secondary btn-full" id="task-cancel-btn">Cancel</button>
      </form>
    `;
    refreshIcons();
    screen.querySelector("#task-title-input").focus();
  }

  function rerender() {
    if (view === "list") {
      renderListView();
    } else {
      renderCreateView();
    }
  }

  async function handleCreate(form) {
    const titleInput = form.querySelector("#task-title-input");
    const descriptionInput = form.querySelector("#task-description-input");
    const roleInput = form.querySelector("#task-role-input");
    const errorEl = form.querySelector("#task-form-error");
    const saveBtn = form.querySelector("#task-save-btn");

    const title = titleInput.value.trim();
    if (!title) {
      errorEl.textContent = "Please enter a task title.";
      return;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = "Creating...";
    errorEl.textContent = "";

    try {
      await createTask(
        { title, description: descriptionInput.value, assignedRole: roleInput.value },
        user,
        profile
      );
      view = "list";
      rerender();
    } catch (error) {
      console.error("Failed to create task:", error);
      saveBtn.disabled = false;
      saveBtn.textContent = "Create Task";
      errorEl.textContent = "Could not create the task. Please try again.";
    }
  }

  screen.addEventListener("click", (event) => {
    if (event.target.closest("#add-task-btn")) {
      view = "create";
      rerender();
      return;
    }

    if (event.target.closest("#task-cancel-btn")) {
      view = "list";
      rerender();
      return;
    }

    const deleteBtn = event.target.closest('[data-action="delete"]');
    if (!deleteBtn) {
      return;
    }

    const taskId = deleteBtn.closest("[data-task-id]")?.dataset.taskId;
    const task = tasks.find((item) => item.id === taskId);
    if (task) {
      deleteTask(task, user, profile).catch((error) =>
        console.error("Failed to delete task:", error)
      );
    }
  });

  screen.addEventListener("change", (event) => {
    const select = event.target.closest('[data-action="status"]');
    if (!select) {
      return;
    }

    const taskId = select.closest("[data-task-id]")?.dataset.taskId;
    const task = tasks.find((item) => item.id === taskId);
    if (task) {
      updateTaskStatus(task, select.value, user, profile).catch((error) =>
        console.error("Failed to update task status:", error)
      );
    }
  });

  screen.addEventListener("submit", (event) => {
    event.preventDefault();
    if (event.target.id === "task-form") {
      handleCreate(event.target);
    }
  });

  const unsubscribe = subscribeToUserTasks(user.uid, (nextTasks) => {
    tasks = nextTasks;
    if (view === "list") {
      renderListView();
    }
  });

  renderListView();

  return function destroyTasksScreen() {
    unsubscribe();
  };
}
