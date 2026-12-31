
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { User } from "firebase/auth";

import { auth } from "../firebase/config";

import {
  onAuthStateChanged,
  registerWithEmail,
  loginWithEmail,
  loginWithGoogle as signInWithGoogle,
  linkEmailPasswordToCurrentUser,
  logoutUser,
  updateProfile,
} from "../firebase/auth";

import {
  createStudentProfile,
  syncStudentProfile,
} from "../firebase/profiles";

import type {
  StudentProfile,
  LanguagePreference,
} from "../types/database";

interface AuthContextType {
  user: User | null;
  profile: StudentProfile | null;
  loading: boolean;

  register: (
    displayName: string,
    email: string,
    password: string,
    language?: LanguagePreference
  ) => Promise<void>;

  login: (email: string, password: string) => Promise<void>;

  loginWithGoogle: (
    language?: LanguagePreference
  ) => Promise<void>;

  linkEmailPassword: (
    email: string,
    password: string
  ) => Promise<void>;

  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);

  async function refreshProfile() {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      setProfile(null);
      return;
    }

    const updatedProfile = await syncStudentProfile(currentUser);
    setProfile(updatedProfile);
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser: User | null) => {
        setLoading(true);
        setUser(firebaseUser);

        try {
          if (firebaseUser) {
            const studentProfile =
              await syncStudentProfile(firebaseUser);

            setProfile(studentProfile);
          } else {
            setProfile(null);
          }
        } catch (error) {
          console.error("Profile loading failed:", error);
          setProfile(null);
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        console.error("Firebase authentication error:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  async function register(
    displayName: string,
    email: string,
    password: string,
    language: LanguagePreference = "si-en"
  ) {
    const credential = await registerWithEmail(email, password);

    await updateProfile(credential.user, {
      displayName,
    });

    const studentProfile = await createStudentProfile(
      credential.user.uid,
      displayName,
      credential.user.email ?? email,
      language
    );

    setUser(credential.user);
    setProfile(studentProfile);
  }

  async function login(email: string, password: string) {
    const credential = await loginWithEmail(email, password);

    setUser(credential.user);

    const studentProfile = await syncStudentProfile(
      credential.user
    );

    setProfile(studentProfile);
  }

  async function loginWithGoogle(
    language: LanguagePreference = "si-en"
  ) {
    const credential = await signInWithGoogle();
    const googleUser = credential.user;

    setUser(googleUser);

    const studentProfile = await syncStudentProfile(
      googleUser,
      language
    );

    setProfile(studentProfile);
  }

  async function linkEmailPassword(
    email: string,
    password: string
  ) {
    const credential = await linkEmailPasswordToCurrentUser(
      email,
      password
    );

    await credential.user.reload();

    const refreshedUser = auth.currentUser;

    if (!refreshedUser) {
      throw new Error("Unable to refresh the authenticated user.");
    }

    setUser(refreshedUser);

    const studentProfile = await syncStudentProfile(
      refreshedUser
    );

    setProfile(studentProfile);
  }

  async function logout() {
    await logoutUser();
    setUser(null);
    setProfile(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        register,
        login,
        loginWithGoogle,
        linkEmailPassword,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside an AuthProvider"
    );
  }

  return context;
}
