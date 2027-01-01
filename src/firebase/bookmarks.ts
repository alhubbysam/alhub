
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";

import { db } from "./config";
import type { SubjectKey } from "../types/database";

export interface StudentBookmark {
  id: string;
  lessonId: string;
  subjectId: SubjectKey;
  unitId: string;
  titleSi: string;
  titleEn: string;
  createdAt: string;
}

function bookmarkCollection(uid: string) {
  return collection(db, "users", uid, "bookmarks");
}

export function subscribeToBookmarks(
  uid: string,
  callback: (items: StudentBookmark[]) => void,
  onError?: (error: Error) => void
) {
  return onSnapshot(
    query(bookmarkCollection(uid), orderBy("createdAt", "desc")),
    (snapshot) => {
      callback(
        snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })) as StudentBookmark[]
      );
    },
    (error) => onError?.(error)
  );
}

export async function addBookmark(
  uid: string,
  bookmark: Omit<StudentBookmark, "id" | "createdAt">
) {
  await addDoc(bookmarkCollection(uid), {
    ...bookmark,
    createdAt: new Date().toISOString(),
  });
}

export async function removeBookmark(
  uid: string,
  bookmarkId: string
) {
  await deleteDoc(
    doc(db, "users", uid, "bookmarks", bookmarkId)
  );
}
