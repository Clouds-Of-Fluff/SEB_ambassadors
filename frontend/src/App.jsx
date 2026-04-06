import React, { useState } from "react";
import { Dashboard } from "./components/Dashboard";
import { Login } from "./components/Login";

export function App() {
  const [user, setUser] = useState(null);
  const [language, setLanguage] = useState("en");

  if (!user) {
    return (
      <Login
        onLogin={setUser}
        language={language}
        onLanguageChange={setLanguage}
      />
    );
  }

  return (
    <Dashboard user={user} language={language} onLanguageChange={setLanguage} />
  );
}

