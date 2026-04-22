import { useEffect } from "react";
import { onAuthChange } from "../../services/auth";
import { useUserStore } from "../../stores/userStore";
import api from "../../services/api";

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { setUser, setLoading } = useUserStore();

  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const { data } = await api.get("/auth/me");
          setUser({
            id: data.id,
            firebaseUid: firebaseUser.uid,
            email: firebaseUser.email || "",
            displayName: firebaseUser.displayName || "",
            avatarUrl: firebaseUser.photoURL || "",
          });
        } catch {
          // User exists in Firebase but not synced to backend yet
          try {
            await api.post("/auth/sync");
            const { data } = await api.get("/auth/me");
            setUser({
              id: data.id,
              firebaseUid: firebaseUser.uid,
              email: firebaseUser.email || "",
              displayName: firebaseUser.displayName || "",
              avatarUrl: firebaseUser.photoURL || "",
            });
          } catch {
            setUser(null);
          }
        }
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, [setUser, setLoading]);

  return <>{children}</>;
}
