"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const pathname = usePathname();
  const [state, setState] = useState({ status: "loading", account: null });

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/tmdb/session", {
        cache: "no-store",
        credentials: "same-origin",
      });

      if (!response.ok) throw new Error("Session request failed.");

      const data = await response.json();

      setState(
        data?.authenticated
          ? { status: "authenticated", account: data.account ?? null }
          : { status: "anonymous", account: null }
      );
    } catch {
      setState({ status: "anonymous", account: null });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const login = useCallback(
    (returnTo) => {
      const target = returnTo || pathname || "/";
      window.location.assign(
        `/api/auth/tmdb/login?returnTo=${encodeURIComponent(target)}`
      );
    },
    [pathname]
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/tmdb/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } catch {
      // Clearing the server cookie is best-effort; still leave the UI signed out.
    }

    // Reload so every client cache (RTK Query, favorites context) resets.
    window.location.assign("/");
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      authenticated: state.status === "authenticated",
      login,
      logout,
      refresh: load,
    }),
    [state, login, logout, load]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
