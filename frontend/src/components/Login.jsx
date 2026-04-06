import React, { useState } from "react";

const translations = {
  en: {
    title: "SEB Ambassadors",
    subtitle: "Log in to your ambassador or moderator space",
    email: "Email",
    role: "Role",
    ambassador: "Ambassador",
    moderator: "Moderator",
    login: "Log in",
    language: "Language"
  },
  lt: {
    title: "SEB Ambasadoriai",
    subtitle: "Prisijunkite kaip ambasadorius arba moderatorius",
    email: "El. paštas",
    role: "Vaidmuo",
    ambassador: "Ambasadorius",
    moderator: "Moderatorius",
    login: "Prisijungti",
    language: "Kalba"
  }
};

export function Login({ onLogin, language, onLanguageChange }) {
  const t = translations[language] || translations.en;
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("ambassador");

  function handleSubmit(e) {
    e.preventDefault();
    onLogin({ email, role });
  }

  return (
    <div className="auth-layout">
      <section className="auth-hero">
        <p className="hero-kicker">SEB Ambassadors Connect</p>
        <h2>Post lessons, track impact, and manage ambassador teams in one place.</h2>
      </section>
      <div className="auth-card">
        <header className="auth-header">
          <div className="logo-circle">SEB</div>
          <div>
            <h1>{t.title}</h1>
            <p>{t.subtitle}</p>
          </div>
          <div className="language-switcher">
            <label>{t.language}</label>
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
            >
              <option value="en">EN</option>
              <option value="lt">LT</option>
            </select>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            {t.email}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>

          <label>
            {t.role}
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="ambassador">{t.ambassador}</option>
              <option value="moderator">{t.moderator}</option>
            </select>
          </label>

          <button type="submit" className="primary-button">
            {t.login}
          </button>
        </form>
      </div>
      <footer className="cookie-banner">
        <span>
          We use cookies to improve your experience. By using this site you agree
          to our cookie policy.
        </span>
        <button type="button" className="secondary-button">
          Accept
        </button>
      </footer>
    </div>
  );
}

