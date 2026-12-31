
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
} from "firebase/firestore";

import type { User } from "firebase/auth";

import { db, auth } from "./config";

import type {
  StudentProfile,
  LanguagePreference,
} from "../types/database";

export async function createStudentProfile(
  uid: string,
  displayName: string,
  email: string,
  language: LanguagePreference = "si-en"
): Promise<StudentProfile> {
  const user = auth.currentUser;

  if (!user || user.uid !== uid) {
    throw new Error("Authenticated user does not match profile UID.");
  }

  const now = new Date().toISOString();

  const profile: StudentProfile = {
    uid,
    displayName,
    email,
    role: "student",
    language,

    provider: user.providerData
      .map((item) => item.providerId)
      .join(", ") || "password",

    emailVerified: user.emailVerified,

    createdAt: user.metadata.creationTime
      ? new Date(user.metadata.creationTime).toISOString()
      : now,

    lastSignInAt: user.metadata.lastSignInTime
      ? new Date(user.metadata.lastSignInTime).toISOString()
      : now,

    ...(user.photoURL ? { photoURL: user.photoURL } : {}),
  };

  await setDoc(doc(db, "users", uid), profile);

  return profile;
}

export async function getStudentProfile(
  uid: string
): Promise<StudentProfile | null> {
  const profileRef = doc(db, "users", uid);
  const profileSnapshot = await getDoc(profileRef);

  if (!profileSnapshot.exists()) {
    return null;
  }

  return profileSnapshot.data() as StudentProfile;
}

// Synchronize authentication details without overwriting student settings.
export async function syncStudentProfile(
  user: User,
  language: LanguagePreference = "si-en"
): Promise<StudentProfile> {
  const existingProfile = await getStudentProfile(user.uid);

  const now = new Date().toISOString();

  const displayName =
    user.displayName ||
    existingProfile?.displayName ||
    user.email?.split("@")[0] ||
    "Student";

  const updates = {
    displayName,
    email: user.email ?? existingProfile?.email ?? "",
    provider: user.providerData
      .map((item) => item.providerId)
      .join(", ") || "password",
    emailVerified: user.emailVerified,
    lastSignInAt: user.metadata.lastSignInTime
      ? new Date(user.metadata.lastSignInTime).toISOString()
      : now,
    updatedAt: now,
    ...(user.photoURL ? { photoURL: user.photoURL } : {}),
  };

  if (existingProfile) {
    await setDoc(
      doc(db, "users", user.uid),
      updates,
      { merge: true }
    );

    return {
      ...existingProfile,
      ...updates,
    };
  }

  return createStudentProfile(
    user.uid,
    displayName,
    user.email ?? "",
    language
  );
}

export async function updateStudentProfile(
  uid: string,
  updates: Partial<
    Pick<
      StudentProfile,
      "displayName" | "language" | "photoURL" | "academicYear"
    >
  >
) {
  await updateDoc(doc(db, "users", uid), {
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}
