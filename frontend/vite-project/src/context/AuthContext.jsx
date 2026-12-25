
import {
  createContext,
  useContext,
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

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isAuthPromptOpen, setIsAuthPromptOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  const pendingAction = useRef(null);

  // Restore an existing session
  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        try {
          const currentUser = await getCurrentUser();

          if (isMounted) setUser(currentUser);
        } catch (error) {
          if (error.status !== 401) {
            throw error;
          }

          await refreshAccessToken();

          const currentUser = await getCurrentUser();

          if (isMounted) setUser(currentUser);
        }
      } catch (error) {
        console.error("Session restoration failed:", error.message);

        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  // Login
  const login = async (credentials) => {
    const data = await loginApi(credentials);

    setUser(data.user);

    setIsAuthPromptOpen(false);

    const action = pendingAction.current;
    pendingAction.current = null;

    if (action) {
      try {
        await action();
      } catch (error) {
        console.error("Pending action failed:", error);
      }
    }

    return data;
  };

  // Register
  const register = async (formData) => {
    return await registerApi(formData);
  };

  // Logout
  const logout = async () => {
    try {
      await logoutApi();
    } finally {
      setUser(null);
      pendingAction.current = null;
    }
  };

  // Open authentication popup
  const openAuthPrompt = (mode = "login") => {
    setAuthMode(mode);
    setIsAuthPromptOpen(true);
  };

  const closeAuthPrompt = () => {
    setIsAuthPromptOpen(false);
    pendingAction.current = null;
  };

  // Check authentication before a restricted action
  const requireAuth = (action) => {
    if (user) {
      return action?.();
    }

    pendingAction.current = action || null;
    openAuthPrompt("login");

    return false;
  };

  const value = useMemo(
    () => ({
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
    }),
    [user, isLoading, isAuthPromptOpen, authMode]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
