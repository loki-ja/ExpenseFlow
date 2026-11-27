import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await API.post("/auth/register", {
        name,
        email,
        password,
      });

      setSuccess("Account created successfully! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-experience">
      <div className="register-shell">

        {/* LEFT VISUAL PANEL */}
        <div className="register-visual">

          <div className="visual-brand">
            <span className="brand-symbol">₹</span>
            <span>Expense<span>Flow</span></span>
          </div>

          <div className="visual-message">
            <span className="visual-label">WELCOME TO EXPENSEFLOW</span>

            <h1>
              Take control of your money.
              <br />
              <span>Build your future.</span>
            </h1>

            <p>
              Track your expenses, manage your budget and
              make smarter financial decisions every day.
            </p>
          </div>

          {/* FLOATING FINANCIAL CARDS */}
          <div className="visual-cards">

            <div className="visual-card balance-card">
              <span>Total Balance</span>
              <h2>₹22,500</h2>
              <small>↑ Your finances at a glance</small>
            </div>

            <div className="visual-card income-card">
              <span>Monthly Income</span>
              <h3>₹25,000</h3>
              <small>Income overview</small>
            </div>

            <div className="visual-card expense-card">
              <span>Monthly Expenses</span>
              <h3>₹2,500</h3>
              <small>Expense overview</small>
            </div>

          </div>

          <div className="visual-footer">
            YOUR MONEY. YOUR CONTROL. YOUR FUTURE.
          </div>

        </div>

        {/* RIGHT REGISTRATION PANEL */}
        <div className="register-form-panel">

          <div className="register-form-content">

            <span className="form-label">GET STARTED</span>

            <h2>Create New Account</h2>

            <p className="register-description">
              Join ExpenseFlow and start managing your
              personal finances smarter.
            </p>

            {error && (
              <div className="auth-error">{error}</div>
            )}

            {success && (
              <div className="auth-success">{success}</div>
            )}

            <form onSubmit={handleRegister}>

              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>Password</label>

              <div className="register-password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                {password.length > 0 && (
                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="register-submit"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>

            </form>

            <div className="register-login-link">
              Already have an account?
              <Link to="/login">Login Here</Link>
            </div>

            <div className="register-security">
              🔒 Your financial information stays protected.
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Register;