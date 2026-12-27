
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function Register({ onSwitchToLogin, onSuccess, isModal = false }) {
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
  });

  const [avatar, setAvatar] = useState(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      const data = new FormData();

      data.append("fullName", formData.fullName.trim());
      data.append("username", formData.username.trim());
      data.append("email", formData.email.trim());
      data.append("password", formData.password);

      if (avatar) {
        data.append("avatar", avatar);
      }

      await register(data);

      if (onSuccess) {
        onSuccess();
      } else if (!isModal) {
        navigate("/login", {
          replace: true,
          state: {
            message: "Account created successfully. Please log in.",
          },
        });
      }
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full text-white">
      <h2 className="text-2xl font-bold text-center mb-2">
        Create your account
      </h2>

      <p className="text-gray-400 text-sm text-center mb-6">
        Join the WTUBE community
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        {[
          { name: "fullName", label: "Full Name", type: "text" },
          { name: "username", label: "Username", type: "text" },
          { name: "email", label: "Email", type: "email" },
          { name: "password", label: "Password", type: "password" },
        ].map((field) => (
          <div key={field.name}>
            <label htmlFor={`register-${field.name}`} className="block text-sm mb-2">
              {field.label}
            </label>

            <input
              id={`register-${field.name}`}
              type={field.type}
              name={field.name}
              value={formData[field.name]}
              onChange={handleChange}
              required
              autoComplete={
                field.name === "password"
                  ? "new-password"
                  : field.name
              }
              placeholder={`Enter ${field.label.toLowerCase()}`}
              className="auth-input"
            />
          </div>
        ))}

        <div>
          <label htmlFor="register-avatar" className="block text-sm mb-2">
            Profile Picture (Optional)
          </label>

          <input
            id="register-avatar"
            type="file"
            accept="image/*"
            onChange={(e) => setAvatar(e.target.files?.[0] || null)}
            className="w-full text-sm text-gray-400 file:mr-3 file:rounded-lg file:border-0 file:bg-[#303030] file:px-3 file:py-2 file:text-white"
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
          className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg py-3 font-semibold"
        >
          {isSubmitting ? "Creating account..." : "Sign up"}
        </button>
      </form>

      <p className="text-gray-400 text-sm text-center mt-5">
        Already have an account?{" "}
        {onSwitchToLogin ? (
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="text-red-400 hover:text-red-300"
          >
            Login
          </button>
        ) : (
          <Link to="/login" className="text-red-400">
            Login
          </Link>
        )}
      </p>
    </div>
  );
}

export default Register;
