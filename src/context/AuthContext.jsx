import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getCurrentUser, login as apiLogin, register as apiRegister, verifyEmail as apiVerifyEmail, resendCode as apiResendCode, logout as apiLogout } from "../api/auth";
import { clearCsrfToken, fetchCsrfToken, setCsrfToken } from "../utilities/api";
const AuthContext = createContext(null);
function isAllowedForApp(user, appMode) {
  if (!user) return false;
  if (appMode === "site" && user.role === "admin") return false;
  return true;
}
export function AuthProvider({
  children,
  appMode = "site"
}) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const checkSession = useCallback(async () => {
    try {
      const res = await getCurrentUser();
      const currentUser = res.data.user ?? null;
      if (currentUser && isAllowedForApp(currentUser, appMode)) {
        setUser(currentUser);
        await fetchCsrfToken();
      } else {
        setUser(currentUser && appMode === "admin" ? currentUser : null);
        clearCsrfToken();
      }
    } catch {
      clearCsrfToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [appMode]);
  useEffect(() => {
    checkSession();
  }, [checkSession]);
  useEffect(() => {
    function onLogoutEvent() {
      clearCsrfToken();
      setUser(null);
    }
    window.addEventListener("auth:logout", onLogoutEvent);
    return () => window.removeEventListener("auth:logout", onLogoutEvent);
  }, []);
  const login = useCallback(async (username, password, options = {}) => {
    setError(null);
    const mode = options.appMode || appMode;
    try {
      const res = await apiLogin({
        username,
        password,
        appMode: mode
      });
      const nextUser = res.data.user;
      if (mode === "site" && nextUser?.role === "admin") {
        await apiLogout().catch(() => {});
        clearCsrfToken();
        setUser(null);
        return {
          ok: false,
          message: "Неверный логин или пароль"
        };
      }
      setCsrfToken(res.data.csrfToken);
      setUser(nextUser);
      return {
        ok: true,
        user: nextUser
      };
    } catch (err) {
      const error = err.response?.data?.error;
      const msg = error?.message || "Ошибка входа";
      const code = error?.details?.code || null;
      setError(msg);
      return {
        ok: false,
        message: msg,
        code
      };
    }
  }, [appMode]);
  const register = useCallback(async (username, fullName, email) => {
    setError(null);
    try {
      const res = await apiRegister({
        username,
        fullName,
        email
      });
      return {
        ok: true,
        requestId: res.data.requestId,
        email: res.data.email
      };
    } catch (err) {
      const msg = err.response?.data?.error?.message || "Ошибка регистрации";
      const details = err.response?.data?.error?.details;
      setError(msg);
      return {
        ok: false,
        message: msg,
        details
      };
    }
  }, []);
  const verifyEmail = useCallback(async (requestId, code) => {
    setError(null);
    try {
      await apiVerifyEmail({
        requestId,
        code
      });
      return {
        ok: true
      };
    } catch (err) {
      const msg = err.response?.data?.error?.message || "Ошибка подтверждения";
      setError(msg);
      return {
        ok: false,
        message: msg
      };
    }
  }, []);
  const resendCode = useCallback(async requestId => {
    setError(null);
    try {
      await apiResendCode({
        requestId
      });
      return {
        ok: true
      };
    } catch (err) {
      const msg = err.response?.data?.error?.message || "Ошибка повторной отправки";
      setError(msg);
      return {
        ok: false,
        message: msg
      };
    }
  }, []);
  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } catch {
      setUser(null);
    }
    clearCsrfToken();
    setUser(null);
  }, []);
  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    role: user?.role ?? null,
    isAdmin: user?.role === "admin",
    isGuard: user?.role === "ГБР",
    isEmployee: user?.role === "Охрана",
    login,
    register,
    verifyEmail,
    resendCode,
    logout,
    setError
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}