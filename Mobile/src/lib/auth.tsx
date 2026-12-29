import * as SecureStore from "expo-secure-store";
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";
import type { Me } from "@/types";
import { api, ApiError, setOnExpired, setToken } from "./api";

const KEY = "mg_token";

type State =
  | { status: "loading" }
  | { status: "offline"; message: string }
  | { status: "signedOut" }
  | { status: "signedIn"; user: Me };

interface Auth {
  state: State;
  retry: () => void;
  signIn: (mode: "login" | "register", values: Record<string, string>) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: Me) => void;
}

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ status: "loading" });

  const clear = useCallback(async () => {
    setToken(null);
    setState({ status: "signedOut" });
    await SecureStore.deleteItemAsync(KEY);
  }, []);

  const restore = useCallback(async () => {
    try {
      const token = await SecureStore.getItemAsync(KEY);
      if (!token) return setState({ status: "signedOut" });
      setToken(token);
      const { user } = await api<{ user: Me }>("/api/users/me");
      setState({ status: "signedIn", user });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return void clear();
      // A network failure must not log the user out.
      setState({ status: "offline", message: (e as Error).message });
    }
  }, [clear]);

  useEffect(() => {
    setOnExpired(() => void clear());
    void restore();
  }, [clear, restore]);

  const value: Auth = {
    state,
    retry: () => {
      setState({ status: "loading" });
      void restore();
    },
    signIn: async (mode, values) => {
      const { user, token } = await api<{ user: Me; token: string }>(`/api/auth/${mode}`, "POST", values);
      setToken(token);
      await SecureStore.setItemAsync(KEY, token);
      setState({ status: "signedIn", user });
    },
    signOut: async () => {
      // Revoke on the server first; if that fails the user is told and stays signed in.
      await api("/api/auth/logout", "POST");
      await clear();
    },
    setUser: (user) => setState({ status: "signedIn", user }),
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const auth = use(AuthContext);
  if (!auth) throw new Error("useAuth needs AuthProvider");
  return auth;
}

/** For screens that are only reachable while signed in. Null for a moment during sign-out. */
export function useViewer() {
  const { state } = useAuth();
  return state.status === "signedIn" ? state.user : null;
}
