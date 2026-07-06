import { db } from "../firebase/config.js";
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { logActivity, ACTIVITY_TYPES } from "./activityService.js";

const TASKS_COLLECTION = "tasks";

export const TASK_STATUS = {
  TODO: "todo",
  IN_PROGRESS: "in_progress",
  IN_REVIEW: "in_review",
  COMPLETED: "completed"
};

export const TASK_STATUS_ORDER = [
  TASK_STATUS.TODO,
  TASK_STATUS.IN_PROGRESS,
  TASK_STATUS.IN_REVIEW,
  TASK_STATUS.COMPLETED
];

export const TASK_STATUS_LABELS = {
  [TASK_STATUS.TODO]: "To Do",
  [TASK_STATUS.IN_PROGRESS]: "In Progress",
  [TASK_STATUS.IN_REVIEW]: "In Review",
  [TASK_STATUS.COMPLETED]: "Completed"
};

export const ASSIGNABLE_ROLES = ["member", "supervisor", "manager"];

export const ROLE_LABELS = {
  member: "Member",
  supervisor: "Supervisor",
  manager: "Manager"
};

// Tasks written before the four-stage model used open/done.
const LEGACY_STATUS_MAP = {
  open: TASK_STATUS.TODO,
  done: TASK_STATUS.COMPLETED
};

function normalizeStatus(status) {
  return LEGACY_STATUS_MAP[status] || status;
}

function recordActivity(entry, user, profile) {
  return logActivity(entry, user, profile).catch((error) =>
    console.error("Failed to record activity:", error)
  );
}

export async function createTask({ title, description, assignedRole }, user, profile) {
  const cleanTitle = title.trim();
  const role = ASSIGNABLE_ROLES.includes(assignedRole) ? assignedRole : "member";

  const taskRef = await addDoc(collection(db, TASKS_COLLECTION), {
    title: cleanTitle,
    description: (description || "").trim(),
    status: TASK_STATUS.TODO,
    assignedRole: role,
    createdBy: user.uid,
    organizationId: profile.organizationId ?? null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    completedAt: null
  });

  await recordActivity(
    {
      type: ACTIVITY_TYPES.TASK_CREATED,
      taskId: taskRef.id,
      message: `Created task "${cleanTitle}" and assigned it to ${ROLE_LABELS[role]}`
    },
    user,
    profile
  );

  return taskRef;
}

export function subscribeToUserTasks(uid, onTasks, onError) {
  const tasksQuery = query(
    collection(db, TASKS_COLLECTION),
    where("createdBy", "==", uid)
  );

  return onSnapshot(
    tasksQuery,
    (snapshot) => {
      const tasks = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          status: normalizeStatus(data.status)
        };
      });
      // Sort client-side (newest first) to avoid needing a composite index.
      tasks.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER) -
          (a.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER)
      );
      onTasks(tasks);
    },
    (error) => {
      console.error("Tasks subscription failed:", error);
      if (onError) {
        onError(error);
      }
    }
  );
}

export async function updateTaskStatus(task, status, user, profile) {
  if (!TASK_STATUS_ORDER.includes(status) || status === task.status) {
    return;
  }

  await updateDoc(doc(db, TASKS_COLLECTION, task.id), {
    status,
    completedAt: status === TASK_STATUS.COMPLETED ? serverTimestamp() : null,
    updatedAt: serverTimestamp()
  });

  await recordActivity(
    {
      type: ACTIVITY_TYPES.TASK_STATUS_CHANGED,
      taskId: task.id,
      message: `Moved "${task.title}" to ${TASK_STATUS_LABELS[status]}`
    },
    user,
    profile
  );
}

export async function deleteTask(task, user, profile) {
  await deleteDoc(doc(db, TASKS_COLLECTION, task.id));

  await recordActivity(
    {
      type: ACTIVITY_TYPES.TASK_DELETED,
      taskId: task.id,
      message: `Deleted task "${task.title}"`
    },
    user,
    profile
  );
}
