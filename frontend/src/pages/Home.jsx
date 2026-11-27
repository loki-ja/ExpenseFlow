import { Link } from "react-router-dom";
import { Mail, Phone, Globe } from "lucide-react";
import { SiInstagram, SiFacebook, SiX } from "react-icons/si";
import { useState } from "react";
import { Menu, X } from "lucide-react";


function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="home-page">

     <header className="home-navbar">

  {/* Logo */}
  <Link to="/" className="home-logo">
    <span className="home-logo-icon">₹</span>
    <span>Expense<span>Flow</span></span>
  </Link>

  {/* Desktop Navigation */}
  <nav className="home-nav-links">
    <a href="#home">Home</a>
    <a href="#features">Features</a>
    <a href="#about">About</a>
    <a href="#contact">Contact</a>
  </nav>

  {/* Desktop Buttons */}
  <div className="home-nav-buttons">
    <Link to="/login" className="home-login-btn">
      Login
    </Link>

    <Link to="/register" className="home-register-btn">
      Create Account
    </Link>
  </div>

  {/* Mobile Hamburger */}
  <button
    className="mobile-menu-toggle"
    onClick={() => setMenuOpen(!menuOpen)}
    aria-label="Toggle menu"
  >
    {menuOpen ? <X size={28} /> : <Menu size={28} />}
  </button>

  {/* Mobile Menu */}
  <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>

    <div className="mobile-menu-header">
      <Link to="/" className="home-logo" onClick={() => setMenuOpen(false)}>
        <span className="home-logo-icon">₹</span>
        <span>Expense<span>Flow</span></span>
      </Link>

      <button onClick={() => setMenuOpen(false)}>
        <X size={26} />
      </button>
    </div>

    <nav className="mobile-menu-links">
      <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
      <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
      <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
      <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
    </nav>

    <div className="mobile-menu-buttons">
      <Link to="/login" onClick={() => setMenuOpen(false)}>
        Login
      </Link>

      <Link to="/register" onClick={() => setMenuOpen(false)}>
        Create Account
      </Link>
    </div>

  </div>

</header>

      {/* Landing Page Content */}
      <section id="home" className="home-hero">

  <div className="hero-content">

    <div className="hero-badge">
      ✦ All your finances in one place
    </div>

    <h1>
      Unlock Financial <br />
      Clarity with <span>ExpenseFlow</span>
    </h1>

    <p>
      Take control of your money with smart expense tracking,
      budget planning and powerful financial insights.
      Build better financial habits starting today.
    </p>

    <div className="hero-buttons">
      <Link to="/register" className="hero-start-btn">
        Get Started →
      </Link>

    </div>

  </div>

  <div className="hero-visual">

    <div className="floating-card balance-card">
      <span>Total Balance</span>
      <h3>₹22,500.00</h3>
      <small>Available balance</small>
    </div>

    <div className="floating-card income-card">
      <span>Monthly Income</span>
      <h3>₹25,000</h3>
      <small>↗ Income overview</small>
    </div>

    <div className="floating-card expense-card">
      <span>Monthly Expenses</span>
      <h3>₹2,500</h3>
      <small>↘ Expense overview</small>
    </div>

    <div className="floating-card budget-card">
      <span>Monthly Budget</span>
      <h3>75% Used</h3>
      <div className="budget-progress">
        <div></div>
      </div>
      <small>Budget progress</small>
    </div>

    <div className="phone-mockup">
      <div className="phone-top"></div>
      <h3>ExpenseFlow</h3>
      <p>Your Financial Overview</p>

      <div className="phone-balance">
        <small>Total Balance</small>
        <h2>₹22,500</h2>
      </div>

      <div className="phone-stat">
        <span>Income</span>
        <strong>₹25,000</strong>
      </div>

      <div className="phone-stat">
        <span>Expenses</span>
        <strong>₹2,500</strong>
      </div>
    </div>

  </div>

</section>

      <section id="features" className="features-section">

  <div className="section-heading">
    <span>✦ WHAT WE OFFER</span>
    <h2>Everything You Need to Manage Your Money</h2>
    <p>
      Simple and powerful tools to help you take control
      of your personal finances.
    </p>
  </div>

  <div className="features-grid">

    <div className="feature-card">
      <div className="feature-icon">↗</div>
      <h3>Expense Tracking</h3>
      <p>Track your daily expenses and understand where your money goes.</p>
    </div>

    <div className="feature-card">
      <div className="feature-icon">₹</div>
      <h3>Income Management</h3>
      <p>Record your income and monitor your earnings in one place.</p>
    </div>

    <div className="feature-card">
      <div className="feature-icon">◷</div>
      <h3>Budget Planning</h3>
      <p>Create monthly budgets and keep your spending under control.</p>
    </div>

    <div className="feature-card">
      <div className="feature-icon">▥</div>
      <h3>Financial Analytics</h3>
      <p>Visualize your financial activities with helpful charts and insights.</p>
    </div>

  </div>

</section>

      <section id="about" className="about-section">

  <div className="about-content">

    <span className="about-label">✦ ABOUT EXPENSEFLOW</span>

    <h2>
      Your Money Deserves <span>Better Management</span>
    </h2>

    <p>
      ExpenseFlow is a personal finance management application
      designed to help you track income, manage daily expenses,
      create budgets and understand your financial habits.
      Our goal is to make money management simple, organized
      and accessible.
    </p>

    <div className="about-highlights">

      <div>
        <span>✓</span>
        Simple and Easy to Use
      </div>

      <div>
        <span>✓</span>
        Smart Financial Tracking
      </div>

      <div>
        <span>✓</span>
        Better Budget Control
      </div>

    </div>

  </div>

</section>

      <section id="contact" className="contact-section">

  <div className="contact-content">

    <span className="contact-label">✦ GET IN TOUCH</span>

    <h2>Let's Connect</h2>

    <p>
      Have questions or suggestions? We'd love to hear from you.
      Get in touch with the ExpenseFlow team.
    </p>


<div className="contact-panel">

  {/* LEFT COLUMN - EMAIL */}
  <div className="contact-column">
    <div className="contact-icon">
  <Mail size={28} />
</div>
    <h3>Email Address</h3>

    <div className="contact-detail">
      <span>General Enquiries</span>
      <a href="mailto:hello@example.com">hello@example.com</a>
    </div>

    <div className="contact-detail">
      <span>Customer Support</span>
      <a href="mailto:support@example.com">support@example.com</a>
    </div>
  </div>

  {/* CENTER COLUMN - PHONE */}
  <div className="contact-column">
    <div className="contact-icon">
  <Phone size={28} />
</div>
    <h3>Contact Us</h3>

    <div className="contact-detail">
      <span>Primary Contact</span>
      <a href="tel:+910000000001">+91 00000 00001</a>
    </div>

    <div className="contact-detail">
      <span>Customer Support</span>
      <a href="tel:+910000000002">+91 00000 00002</a>
    </div>
  </div>

  {/* RIGHT COLUMN - SOCIAL MEDIA */}
  <div className="contact-column">
    <div className="contact-icon">
  <Globe size={28} />
</div>
    <h3>Follow Us</h3>

   <div className="contact-detail social-detail">
  <a href="#" className="social-link">
    <SiInstagram className="brand-icon" size={22} />
    <span>@expenseflow</span>
  </a>
</div>

<div className="contact-detail social-detail">
  <a href="#" className="social-link">
   <SiFacebook className="brand-icon" size={22} />
    <span>ExpenseFlow Official</span>
  </a>
</div>

<div className="contact-detail social-detail">
  <a href="#" className="social-link">
    <SiX className="brand-icon" size={22} />
    <span>@expenseflow</span>
  </a>
</div>
  </div>

</div>

  </div>

</section>

    </div>
  );
}

export default Home;