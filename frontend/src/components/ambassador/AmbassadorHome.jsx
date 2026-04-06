import React, { useEffect, useMemo, useState } from "react";
import { LessonPostForm } from "./LessonPostForm";
import { getAmbassadors, getLeaderboard, getLessons } from "../../api";

export function AmbassadorHome({ user, refreshToken, onLessonSubmitted, view = "profile" }) {
  const [ambassadors, setAmbassadors] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [lessons, setLessons] = useState([]);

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
      setLessons([]);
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

  useEffect(() => {
    if (!ambassador?.id) {
      return;
    }
    getLessons({ ambassadorId: ambassador.id })
      .then((payload) => setLessons(payload.lessons))
      .catch(() => setLessons([]));
  }, [ambassador?.id, refreshToken]);

  if (view === "lesson") {
    return (
      <section className="card">
        <h2>Post a lesson</h2>
        <p className="muted">
          After each lesson, submit the details for moderator approval.
        </p>
        <LessonPostForm ambassadorId={ambassador?.id} onSubmitted={onLessonSubmitted} />
      </section>
    );
  }

  return (
    <div className="grid two-columns">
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
            <span className="stat-value">{rankingRow ? `#${rankingRow.rank}` : "-"}</span>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>My lessons</h2>
        <p className="muted">All posted lessons and current status.</p>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Theme</th>
                <th>Students</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {lessons.map((lesson) => (
                <tr key={lesson.id}>
                  <td>{lesson.date}</td>
                  <td>{lesson.theme}</td>
                  <td>{lesson.studentCount}</td>
                  <td>
                    <span className={`status-pill ${lesson.status}`}>{lesson.status}</span>
                  </td>
                </tr>
              ))}
              {lessons.length === 0 && (
                <tr>
                  <td colSpan={4}>
                    <div className="empty-state compact">
                      <p>No lessons posted yet.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

