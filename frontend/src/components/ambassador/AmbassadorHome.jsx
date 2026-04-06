import React, { useEffect, useMemo, useState } from "react";
import { LessonPostForm } from "./LessonPostForm";
import { getAmbassadors, getLeaderboard } from "../../api";

export function AmbassadorHome({ user, refreshToken, onLessonSubmitted, view = "profile" }) {
  const [ambassadors, setAmbassadors] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    async function load() {
      const [ambassadorsPayload, leaderboardPayload] = await Promise.all([
        getAmbassadors(),
        getLeaderboard()
      ]);
      setAmbassadors(ambassadorsPayload.ambassadors);
      setLeaderboard(leaderboardPayload.ambassadors);
    }
    load().catch(() => {
      setAmbassadors([]);
      setLeaderboard([]);
    });
  }, [refreshToken]);

  const ambassador = useMemo(() => {
    return ambassadors.find(
      (item) => item.email.toLowerCase() === String(user.email).toLowerCase()
    );
  }, [ambassadors, user.email]);

  const rankingRow = useMemo(() => {
    if (!ambassador) {
      return null;
    }
    return leaderboard.find((row) => row.id === ambassador.id) || null;
  }, [leaderboard, ambassador]);

  return (
    view === "lesson" ? (
      <section className="card">
        <h2>Post a lesson</h2>
        <p className="muted">
          After each lesson, submit the details for moderator approval.
        </p>
        <LessonPostForm
          ambassadorId={ambassador?.id}
          onSubmitted={onLessonSubmitted}
        />
      </section>
    ) : (
      <section className="card">
        <h2>My profile</h2>
        <p className="muted">
          Summary of your lessons, ratings and team position.
        </p>
        <div className="profile-stats">
          <div>
            <span className="stat-label">Lessons conducted</span>
            <span className="stat-value">{rankingRow?.lessonCount ?? 0}</span>
          </div>
          <div>
            <span className="stat-label">Meters earned</span>
            <span className="stat-value">{rankingRow?.meters ?? 0}m</span>
          </div>
          <div>
            <span className="stat-label">Team</span>
            <span className="stat-value">{ambassador?.team || "Not assigned"}</span>
          </div>
          <div>
            <span className="stat-label">Leaderboard place</span>
            <span className="stat-value">
              {rankingRow ? `#${rankingRow.rank}` : "-"}
            </span>
          </div>
        </div>
      </section>
    )
  );
}

