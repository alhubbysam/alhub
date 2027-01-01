
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
  query,
  orderBy,
} from "firebase/firestore";

import { db } from "./config";

export interface StudyTask {
  id: string;
  text: string;
  done: boolean;
  createdAt: string;
}

function tasksCollection(uid: string) {
  return collection(db, "users", uid, "tasks");
}

export function subscribeToTasks(
  uid: string,
  callback: (tasks: StudyTask[]) => void,
  onError?: (error: Error) => void
) {
  const tasksQuery = query(
    tasksCollection(uid),
    orderBy("createdAt", "asc")
  );

  return onSnapshot(
    tasksQuery,
    (snapshot) => {
      callback(
        snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })) as StudyTask[]
      );
    },
    (error) => onError?.(error)
  );
}

export async function addStudyTask(
  uid: string,
  text: string
) {
  const cleanText = text.trim();

  if (!cleanText) {
    throw new Error("Task cannot be empty.");
  }

  await addDoc(tasksCollection(uid), {
    text: cleanText,
    done: false,
    createdAt: new Date().toISOString(),
  });
}

export async function toggleStudyTask(
  uid: string,
  taskId: string,
  done: boolean
) {
  await updateDoc(
    doc(db, "users", uid, "tasks", taskId),
    { done }
  );
}

export async function deleteStudyTask(
  uid: string,
  taskId: string
) {
  await deleteDoc(
    doc(db, "users", uid, "tasks", taskId)
  );
}
