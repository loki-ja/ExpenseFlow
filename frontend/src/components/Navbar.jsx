import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { UserRound, LogOut } from "lucide-react";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [accountOpen, setAccountOpen] = useState(false);

const handleLogout = () => {
  localStorage.removeItem("token");
  setAccountOpen(false);
  navigate("/");
};

  const isLoggedIn = Boolean(localStorage.getItem("token"));

const navLinks = isLoggedIn
  ? [
      { name: "Dashboard", path: "/", icon: "▦" },
      { name: "Transactions", path: "/transactions", icon: "↔" },
      { name: "Budgets", path: "/budgets", icon: "◫" },
      { name: "Savings Goals", path: "/savings-goals", icon: "◎" },
    ]
  : [
      { name: "Login", path: "/login", icon: "⇥" },
      { name: "Register", path: "/register", icon: "+" },
    ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">₹</div>
        <h2>Expense<span>Flow</span></h2>
      </div>

      <p className="sidebar-heading">MAIN MENU</p>

      <nav className="sidebar-nav">
        {navLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={
              location.pathname === link.path
                ? "sidebar-link active"
                : "sidebar-link"
            }
          >
            <span className="nav-icon">{link.icon}</span>
            <span>{link.name}</span>
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">

  <div
    className="account-profile"
    onClick={() => setAccountOpen(!accountOpen)}
  >
    <div className="profile-avatar">P</div>

    <div className="account-info">
      <h4>My Account</h4>
      <p>Personal Finance</p>
    </div>

    <span className="account-arrow">
      {accountOpen ? "▲" : "▼"}
    </span>
  </div>
{accountOpen && (
  <div className="account-dropdown">
    <button
      className="dropdown-account"
      onClick={() => {
  setAccountOpen(false);
  navigate("/account");
}}
    >
      <UserRound size={20} />
      <span>Account</span>
    </button>

    <button
      className="dropdown-logout"
      onClick={handleLogout}
    >
      <LogOut size={20} />
      <span>Logout</span>
    </button>
  </div>
)}

</div>

    </aside>
  );
}

export default Navbar;