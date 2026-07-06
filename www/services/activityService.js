import { db } from "../firebase/config.js";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const ACTIVITIES_COLLECTION = "activities";

export const ACTIVITY_TYPES = {
  TASK_CREATED: "task_created",
  TASK_STATUS_CHANGED: "task_status_changed",
  TASK_DELETED: "task_deleted"
};

export function logActivity({ type, taskId, message }, user, profile) {
  return addDoc(collection(db, ACTIVITIES_COLLECTION), {
    type,
    taskId: taskId ?? null,
    message,
    createdBy: user.uid,
    organizationId: profile?.organizationId ?? null,
    createdAt: serverTimestamp()
  });
}

export function subscribeToUserActivities(uid, onActivities, onError) {
  const activitiesQuery = query(
    collection(db, ACTIVITIES_COLLECTION),
    where("createdBy", "==", uid)
  );

  return onSnapshot(
    activitiesQuery,
    (snapshot) => {
      const activities = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
      // Sort client-side (newest first) to avoid needing a composite index.
      activities.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER) -
          (a.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER)
      );
      onActivities(activities);
    },
    (error) => {
      console.error("Activities subscription failed:", error);
      if (onError) {
        onError(error);
      }
    }
  );
}
