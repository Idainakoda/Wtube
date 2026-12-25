
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Login from "../pages/Login";
import Register from "../pages/Register";

function AuthPrompt() {
  const {
    isAuthPromptOpen,
    authMode,
    setAuthMode,
    closeAuthPrompt,
  } = useAuth();

  const [successMessage, setSuccessMessage] = useState("");
  useEffect(() => {
    if (!isAuthPromptOpen) {
      setSuccessMessage("");
    }
  }, [isAuthPromptOpen]);

  if (!isAuthPromptOpen) return null;

  const handleRegisterSuccess = () => {
    setSuccessMessage("Account created successfully! Please log in.");
    setAuthMode("login");
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4 py-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeAuthPrompt();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-prompt-title"
        className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#181818] p-6 sm:p-8 shadow-2xl"
      >
        <button
          type="button"
          onClick={closeAuthPrompt}
          aria-label="Close authentication popup"
          className="absolute right-4 top-4 text-gray-400 hover:text-white text-xl"
        >
          ×
        </button>

        <div id="auth-prompt-title" className="sr-only">
          WTUBE authentication
        </div>

        {authMode === "login" ? (
          <>
            {successMessage && (
              <p className="text-green-400 text-sm text-center mb-4">
                {successMessage}
              </p>
            )}

            <Login
              isModal
              onSwitchToRegister={() => {
                setSuccessMessage("");
                setAuthMode("register");
              }}
            />
          </>
        ) : (
          <Register
            isModal
            onSwitchToLogin={() => setAuthMode("login")}
            onSuccess={handleRegisterSuccess}
          />
        )}
      </div>
    </div>
  );
}

export default AuthPrompt;
