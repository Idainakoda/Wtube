
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  loginUser as loginApi,
  registerUser as registerApi,
  logoutUser as logoutApi,
  getCurrentUser,
  refreshAccessToken,
} from "../api/authApi";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isAuthPromptOpen, setIsAuthPromptOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  const pendingAction = useRef(null);

  // Execute a queued action safely.
  const executePendingAction = useCallback(async () => {
    const action = pendingAction.current;

    if (!action) return;

    // Clear first to prevent accidental duplicate execution.
    pendingAction.current = null;

    try {
      await action();
    } catch (error) {
      console.error("Pending action failed:", error);
    }
  }, []);

  // Restore an existing session.
  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        let currentUser;

        try {
          currentUser = await getCurrentUser();
        } catch (error) {
          if (error.status !== 401) {
            throw error;
          }

          await refreshAccessToken();
          currentUser = await getCurrentUser();
        }

        if (isMounted) {
          setUser(currentUser);
        }
      } catch (error) {
        console.error("Session restoration failed:", error.message);

        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  // Handle an action requested while session restoration was running.
  useEffect(() => {
    if (isLoading || !pendingAction.current) return;

    if (user) {
      executePendingAction();
    } else {
      setAuthMode("login");
      setIsAuthPromptOpen(true);
    }
  }, [isLoading, user, executePendingAction]);

  // Login.
  const login = useCallback(async (credentials) => {
    const data = await loginApi(credentials);

    setUser(data.user);
    setIsAuthPromptOpen(false);

    await executePendingAction();

    return data;
  }, [executePendingAction]);

  // Register.
  const register = useCallback(async (formData) => {
    return await registerApi(formData);
  }, []);

  // Logout.
  const logout = useCallback(async () => {
    await logoutApi();

    setUser(null);
    setIsAuthPromptOpen(false);
    pendingAction.current = null;
  }, []);

  // Open authentication popup.
  const openAuthPrompt = useCallback((mode = "login") => {
    setAuthMode(mode);
    setIsAuthPromptOpen(true);
  }, []);

  // Close popup and cancel the queued action.
  const closeAuthPrompt = useCallback(() => {
    setIsAuthPromptOpen(false);
    pendingAction.current = null;
  }, []);

  // Require authentication before a restricted action.
  const requireAuth = useCallback((action) => {
    if (isLoading) {
      pendingAction.current = action || null;
      return false;
    }

    if (user) {
      return action?.();
    }

    pendingAction.current = action || null;

    setAuthMode("login");
    setIsAuthPromptOpen(true);

    return false;
  }, [isLoading, user]);

  const value = useMemo(() => ({
    user,
    isAuthenticated: Boolean(user),
    isLoading,

    login,
    register,
    logout,

    isAuthPromptOpen,
    authMode,
    setAuthMode,
    openAuthPrompt,
    closeAuthPrompt,
    requireAuth,
  }), [
    user,
    isLoading,
    login,
    register,
    logout,
    isAuthPromptOpen,
    authMode,
    openAuthPrompt,
    closeAuthPrompt,
    requireAuth,
  ]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};