
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function Login({ onSwitchToRegister, onSuccess, isModal = false }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      const credentials = identifier.includes("@")
        ? { email: identifier.trim(), password }
        : { username: identifier.trim(), password };

      await login(credentials);

      if (onSuccess) {
        onSuccess();
      } else if (!isModal) {
        navigate(location.state?.from?.pathname || "/", {
          replace: true,
        });
      }
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`w-full text-white ${isModal ? "" : "wtube-page mx-auto mt-[8vh] max-w-md rounded-[1.5rem] border border-white/10 bg-slate-900/75 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.38)] backdrop-blur-xl sm:p-8"}`}>
      <h2 className="text-2xl font-bold text-center mb-2">
        Welcome back
      </h2>

      <p className="text-gray-400 text-sm text-center mb-6">
        Sign in to continue to WTUBE
      </p>

      {location.state?.message && <p role="status" className="mb-4 text-center text-sm text-emerald-400">{location.state.message}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-identifier" className="block text-sm mb-2">
            Username or Email
          </label>

          <input
            id="login-identifier"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Enter username or email"
            autoComplete="username"
            required
            className="auth-input"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="block text-sm mb-2">
            Password
          </label>

          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            autoComplete="current-password"
            required
            className="auth-input"
          />
        </div>

        {error && (
          <p role="alert" className="text-red-400 text-sm">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="wtube-button w-full rounded-xl bg-gradient-to-r from-teal-300 via-cyan-300 to-sky-300 py-3 font-bold text-slate-950 shadow-[0_8px_28px_rgba(45,212,191,0.15)] hover:brightness-110 disabled:opacity-60"
        >
          {isSubmitting ? "Signing in..." : "Login"}
        </button>
      </form>

      <p className="text-gray-400 text-sm text-center mt-6">
        Don't have an account?{" "}
        {onSwitchToRegister ? (
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="text-red-400 hover:text-red-300"
          >
            Sign up
          </button>
        ) : (
          <Link to="/register" className="text-red-400">
            Sign up
          </Link>
        )}
      </p>
    </div>
  );
}

export default Login;
