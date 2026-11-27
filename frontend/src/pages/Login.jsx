import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, LockKeyhole, Eye, EyeOff } from "lucide-react";
import API from "../services/api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", response.data.token);

      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-experience">
      <div className="login-card">

        {/* BRAND LOGO */}
        <div className="login-brand">
          <div className="login-brand-icon">₹</div>
          <h2>
            Expense<span>Flow</span>
          </h2>
        </div>

        {/* HEADING */}
        <div className="login-heading">
          <h1>Login to Your Account</h1>
          <p>Welcome back! Please login to continue.</p>
        </div>

        {error && (
          <div className="auth-error">{error}</div>
        )}

        {/* LOGIN FORM */}
        <form onSubmit={handleLogin}>

          <label>Email Address</label>

          <div className="login-input-wrapper">
            <Mail size={20} />
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Password</label>

          <div className="login-input-wrapper">
            <LockKeyhole size={20} />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              className="login-eye-button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff size={20} />
              ) : (
                <Eye size={20} />
              )}
            </button>
          </div>

          {/* REMEMBER ME */}
          <div className="login-options">
            <label className="remember-option">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me
            </label>
          </div>

          {/* LOGIN BUTTON */}
          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        {/* REGISTER LINK */}
        <div className="login-register-link">
          Don't have an account?
          <Link to="/register">Create Account</Link>
        </div>

        {/* SECURITY MESSAGE */}
        <div className="login-security">
          🔒 Your financial information stays protected.
        </div>

      </div>
    </div>
  );
}

export default Login;