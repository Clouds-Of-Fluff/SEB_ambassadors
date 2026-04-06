import React, { useCallback, useEffect, useState } from "react";
import { AmbassadorHome } from "./ambassador/AmbassadorHome";
import { ModeratorHome } from "./moderator/ModeratorHome";
import { Settings } from "./settings/Settings";
import { AmbassadorsTab } from "./moderator/AmbassadorsTab";
import { Leaderboard } from "./Leaderboard";
import { ensureAmbassador } from "../api";
import { Announcements } from "./Announcements";

export function Dashboard({ user, language, onLanguageChange }) {
  const [tab, setTab] = useState("home");
  const [refreshToken, setRefreshToken] = useState(0);

  const isModerator = user.role === "moderator";
  const triggerRefresh = useCallback(() => {
    setRefreshToken((value) => value + 1);
  }, []);

  useEffect(() => {
    if (!isModerator) {
      ensureAmbassador({ email: user.email, fullName: user.email.split("@")[0] })
        .then(() => triggerRefresh())
        .catch(() => null);
    }
  }, [isModerator, user.email, triggerRefresh]);

  return (
    <div className="app-page">
      <header className="top-header">
        <div className="top-brand">
          <div className="logo-circle">SEB</div>
          <div>
            <h1>SEB Ambassadors Connect</h1>
            <p>{isModerator ? "Moderator workspace" : "Ambassador workspace"}</p>
          </div>
        </div>
      </header>
      <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo-circle">SEB</div>
          <div>
            <h2>Ambassadors</h2>
            <p className="sidebar-role">{isModerator ? "Moderator" : "Ambassador"}</p>
          </div>
        </div>
        <nav className="sidebar-nav">
          <button
            className={tab === "home" ? "nav-item active" : "nav-item"}
            onClick={() => setTab("home")}
          >
            {isModerator ? "Moderation" : "My profile"}
          </button>
          {!isModerator && (
            <button
              className={tab === "post-lesson" ? "nav-item active" : "nav-item"}
              onClick={() => setTab("post-lesson")}
            >
              Post a lesson
            </button>
          )}
          <button
            className={tab === "leaderboard" ? "nav-item active" : "nav-item"}
            onClick={() => setTab("leaderboard")}
          >
            Leaderboard
          </button>
          {isModerator && (
            <button
              className={tab === "ambassadors" ? "nav-item active" : "nav-item"}
              onClick={() => setTab("ambassadors")}
            >
              Ambassadors
            </button>
          )}
          <button
            className={tab === "announcements" ? "nav-item active" : "nav-item"}
            onClick={() => setTab("announcements")}
          >
            Announcements
          </button>
          <button
            className={tab === "settings" ? "nav-item active" : "nav-item"}
            onClick={() => setTab("settings")}
          >
            Settings
          </button>
        </nav>
      </aside>
      <main className="main-content">
        {tab === "home" && (
          isModerator ? (
            <ModeratorHome refreshToken={refreshToken} onDataChanged={triggerRefresh} />
          ) : (
            <AmbassadorHome
              user={user}
              refreshToken={refreshToken}
              onLessonSubmitted={triggerRefresh}
              view="profile"
            />
          )
        )}
        {tab === "post-lesson" && !isModerator && (
          <AmbassadorHome
            user={user}
            refreshToken={refreshToken}
            onLessonSubmitted={triggerRefresh}
            view="lesson"
          />
        )}
        {tab === "leaderboard" && (
          <Leaderboard refreshToken={refreshToken} />
        )}
        {tab === "ambassadors" && isModerator && (
          <AmbassadorsTab onDataChanged={triggerRefresh} />
        )}
        {tab === "announcements" && (
          <Announcements
            isModerator={isModerator}
            user={user}
            refreshToken={refreshToken}
            onDataChanged={triggerRefresh}
          />
        )}
        {tab === "settings" && (
          <Settings language={language} onLanguageChange={onLanguageChange} />
        )}
      </main>
      </div>
    </div>
  );
}

