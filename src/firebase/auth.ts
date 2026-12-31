
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  EmailAuthProvider,
  linkWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  updateProfile,
  type User,
} from "firebase/auth";

import { auth } from "./config";

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account",
});

export {
  onAuthStateChanged,
  updateProfile,
};

export type { User };

export async function registerWithEmail(
  email: string,
  password: string
) {
  const credential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  await sendEmailVerification(credential.user);

  return credential;
}

export async function loginWithEmail(
  email: string,
  password: string
) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function loginWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

// Link an email/password credential to the currently signed-in account.
export async function linkEmailPasswordToCurrentUser(
  email: string,
  password: string
) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in before linking an email account.");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const currentEmail = user.email?.trim().toLowerCase();

  if (!currentEmail || normalizedEmail !== currentEmail) {
    throw new Error(
      "The email address must match your signed-in Google account."
    );
  }

  const credential = EmailAuthProvider.credential(
    normalizedEmail,
    password
  );

  return linkWithCredential(user, credential);
}

export async function resendVerificationEmail() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("No authenticated user.");
  }

  if (user.emailVerified) {
    return;
  }

  await sendEmailVerification(user);
}

export async function refreshAuthUser() {
  const user = auth.currentUser;

  if (!user) {
    return null;
  }

  await user.reload();

  return auth.currentUser;
}

export async function resetPassword(email: string) {
  return sendPasswordResetEmail(auth, email);
}

export async function logoutUser() {
  return signOut(auth);
}
