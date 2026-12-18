import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { customerLogin, customerRegister, getMe, logout as apiLogout } from "../api/auth";
import type { CustomerUser, LoginInput, RegisterInput } from "../types/auth";
import { AuthContext } from "./AuthContext";

// Remembers who is logged in. The login itself lives in a cookie that the browser keeps for us:
// we never store a token ourselves (handbook, Chapter 20: never localStorage for a login token).
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setUser(await getMe());
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(
    async (input: LoginInput) => {
      await customerLogin(input);
      await refresh();
    },
    [refresh],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      await customerRegister(input);
      await refresh();
    },
    [refresh],
  );

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refresh }),
    [user, loading, login, register, logout, refresh],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
