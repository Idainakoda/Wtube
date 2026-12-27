
import { useState, useEffect } from "react";
import { useAuth } from "../context/useAuth";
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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#05060a]/75 px-4 py-6 backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeAuthPrompt();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-prompt-title"
        className="wtube-page wtube-surface relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[1.6rem] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.55)] sm:p-8"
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
