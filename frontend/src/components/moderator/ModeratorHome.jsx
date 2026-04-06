import React, { useEffect, useState } from "react";
import { getModeratorOverview } from "../../api";

export function ModeratorHome({ refreshToken }) {
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setError("");
      try {
        const payload = await getModeratorOverview();
        setOverview(payload);
      } catch (loadError) {
        setError(loadError.message);
      }
    }
    load();
  }, [refreshToken]);

  return (
    <div className="grid two-columns">
      <section className="card">
        <h2>Moderation snapshot</h2>
        <p className="muted">
          Live overview of ambassadors, approved lessons and current top performer.
        </p>
        {error && <p className="error-text">{error}</p>}
        <div className="profile-stats">
          <div>
            <span className="stat-label">Pending lessons</span>
            <span className="stat-value">{overview?.pendingLessons ?? 0}</span>
          </div>
          <div>
            <span className="stat-label">Approved lessons</span>
            <span className="stat-value">{overview?.approvedLessons ?? 0}</span>
          </div>
          <div>
            <span className="stat-label">Ambassadors</span>
            <span className="stat-value">{overview?.totalAmbassadors ?? 0}</span>
          </div>
          <div>
            <span className="stat-label">Bot ambassadors</span>
            <span className="stat-value">{overview?.botAmbassadors ?? 0}</span>
          </div>
        </div>
        <div className="empty-state">
          <p>
            Top ambassador:{" "}
            <strong>{overview?.topAmbassador?.fullName || "No ranking data"}</strong>
          </p>
        </div>
      </section>
      <section className="card">
        <h2>Moderator actions</h2>
        <p className="muted">
          Use the Ambassadors tab to update profiles, move teams, remove users, or add
          bot ambassadors.
        </p>
        <div className="empty-state">
          <p>Leaderboard and ambassador database update instantly after each change.</p>
        </div>
      </section>
    </div>
  );
}

