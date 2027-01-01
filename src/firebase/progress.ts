
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
} from "firebase/firestore";

import { db } from "./config";
import type {
  StudyProgress,
  SubjectKey,
} from "../types/database";

function progressCollection(uid: string) {
  return collection(db, "users", uid, "progress");
}

export function subscribeToProgress(
  uid: string,
  callback: (items: StudyProgress[]) => void,
  onError?: (error: Error) => void
) {
  return onSnapshot(
    progressCollection(uid),
    (snapshot) => {
      callback(
        snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })) as StudyProgress[]
      );
    },
    (error) => onError?.(error)
  );
}

export async function updateLessonProgress(
  uid: string,
  lessonId: string,
  subjectId: SubjectKey,
  status: StudyProgress["status"]
) {
  const now = new Date().toISOString();

  const progress: StudyProgress = {
    id: lessonId,
    uid,
    subjectId,
    lessonId,
    status,
    updatedAt: now,
    ...(status === "completed"
      ? { completedAt: now }
      : {}),
  };

  await setDoc(
    doc(db, "users", uid, "progress", lessonId),
    progress
  );
}
