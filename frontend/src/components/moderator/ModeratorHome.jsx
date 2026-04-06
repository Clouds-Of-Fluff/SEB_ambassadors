import React, { useEffect, useState } from "react";
import {
  addCustomPoints,
  getAmbassadors,
  getFeedbacks,
  getLessons,
  getModeratorOverview,
  updateLessonStatus
} from "../../api";

export function ModeratorHome({ refreshToken, onDataChanged }) {
  const [overview, setOverview] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [ambassadors, setAmbassadors] = useState([]);
  const [selectedAmbassadorId, setSelectedAmbassadorId] = useState("");
  const [customPoints, setCustomPoints] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const [overviewPayload, lessonsPayload, feedbacksPayload, ambassadorsPayload] = await Promise.all([
        getModeratorOverview(),
        getLessons(),
        getFeedbacks(),
        getAmbassadors()
      ]);
      setOverview(overviewPayload);
      setLessons(lessonsPayload.lessons);
      setFeedbacks(feedbacksPayload.feedbacks);
      setAmbassadors(ambassadorsPayload.ambassadors);
      if (!selectedAmbassadorId && ambassadorsPayload.ambassadors.length > 0) {
        setSelectedAmbassadorId(ambassadorsPayload.ambassadors[0].id);
      }
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  useEffect(() => {
    load();
  }, [refreshToken]);

  async function setStatus(lessonId, status) {
    setError("");
    try {
      await updateLessonStatus(lessonId, status);
      await load();
      onDataChanged?.();
    } catch (statusError) {
      setError(statusError.message);
    }
  }

  async function applyCustomPoints(event) {
    event.preventDefault();
    if (!selectedAmbassadorId || !customPoints) {
      return;
    }
    setError("");
    try {
      await addCustomPoints(selectedAmbassadorId, Number(customPoints));
      setCustomPoints("");
      await load();
      onDataChanged?.();
    } catch (pointsError) {
      setError(pointsError.message);
    }
  }

  const pendingLessons = lessons.filter((lesson) => lesson.status === "pending");

  return (
    <div className="moderator-grid">
      <section className="card">
        <h2>Pending lessons</h2>
        <p className="muted">
          Review lessons and update status: approved, pending or rejected.
        </p>
        {error && <p className="error-text">{error}</p>}
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ambassador</th>
                <th>Date</th>
                <th>Theme</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingLessons.map((lesson) => (
                <tr key={lesson.id}>
                  <td>{lesson.ambassadorName}</td>
                  <td>{lesson.date}</td>
                  <td>{lesson.theme}</td>
                  <td>
                    <span className={`status-pill ${lesson.status}`}>{lesson.status}</span>
                  </td>
                  <td className="actions">
                    <button type="button" className="secondary-button" onClick={() => setStatus(lesson.id, "approved")}>
                      Approve
                    </button>
                    <button type="button" className="danger-button" onClick={() => setStatus(lesson.id, "rejected")}>
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
              {pendingLessons.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state compact">
                      <p>No pending lessons.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>All lessons</h2>
        <p className="muted">
          Total lessons: <strong>{overview?.allLessons ?? lessons.length}</strong>
        </p>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ambassador</th>
                <th>Theme</th>
                <th>Status</th>
                <th>Students</th>
              </tr>
            </thead>
            <tbody>
              {lessons.map((lesson) => (
                <tr key={lesson.id}>
                  <td>{lesson.ambassadorName}</td>
                  <td>{lesson.theme}</td>
                  <td>
                    <span className={`status-pill ${lesson.status}`}>{lesson.status}</span>
                  </td>
                  <td>{lesson.studentCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Review feedback</h2>
        <p className="muted">Anonymous student feedback submitted for ambassadors.</p>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ambassador</th>
                <th>Rating</th>
                <th>Comment</th>
              </tr>
            </thead>
            <tbody>
              {feedbacks.map((feedback) => (
                <tr key={feedback.id}>
                  <td>{feedback.ambassadorName}</td>
                  <td>{feedback.rating}/5</td>
                  <td>{feedback.comment}</td>
                </tr>
              ))}
              {feedbacks.length === 0 && (
                <tr>
                  <td colSpan={3}>
                    <div className="empty-state compact">
                      <p>No feedback records yet.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Add custom points</h2>
        <p className="muted">Award or deduct points for individual ambassadors.</p>
        <form className="form" onSubmit={applyCustomPoints}>
          <label>
            Ambassador
            <select
              value={selectedAmbassadorId}
              onChange={(event) => setSelectedAmbassadorId(event.target.value)}
            >
              {ambassadors.map((ambassador) => (
                <option key={ambassador.id} value={ambassador.id}>
                  {ambassador.fullName}
                </option>
              ))}
            </select>
          </label>
          <label>
            Points (+/-)
            <input
              type="number"
              value={customPoints}
              onChange={(event) => setCustomPoints(event.target.value)}
              placeholder="e.g. 250 or -100"
            />
          </label>
          <button type="submit" className="primary-button">
            Apply points
          </button>
        </form>
      </section>
    </div>
  );
}

