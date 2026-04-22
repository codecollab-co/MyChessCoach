import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User as FirebaseUser,
} from "firebase/auth";
import { auth, googleProvider } from "../config/firebase";
import api from "./api";

export async function signInWithGoogle(): Promise<FirebaseUser> {
  const result = await signInWithPopup(auth, googleProvider);
  const idToken = await result.user.getIdToken();

  // Register/sync user with our backend
  await api.post(
    "/auth/sync",
    {},
    {
      headers: { Authorization: `Bearer ${idToken}` },
    },
  );

  return result.user;
}

export async function logout(): Promise<void> {
  await signOut(auth);
  localStorage.removeItem("token");
}

export function onAuthChange(
  callback: (user: FirebaseUser | null) => void,
): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function getIdToken(): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken();
}
