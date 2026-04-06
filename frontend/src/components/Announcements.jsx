import React, { useEffect, useState } from "react";
import { createAnnouncement, getAnnouncements } from "../api";

export function Announcements({ isModerator, user, refreshToken, onDataChanged }) {
  const [announcements, setAnnouncements] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setError("");
    try {
      const payload = await getAnnouncements();
      setAnnouncements(payload.announcements);
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  useEffect(() => {
    load();
  }, [refreshToken]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await createAnnouncement({
        title,
        content,
        createdBy: user.email
      });
      setTitle("");
      setContent("");
      await load();
      onDataChanged?.();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid two-columns">
      {isModerator && (
        <section className="card">
          <h2>Post announcement</h2>
          <p className="muted">Share important updates with all ambassadors.</p>
          <form className="form" onSubmit={handleSubmit}>
            <label>
              Title
              <input value={title} onChange={(event) => setTitle(event.target.value)} required />
            </label>
            <label>
              Content
              <textarea
                rows={5}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                required
              />
            </label>
            <button className="primary-button" type="submit" disabled={submitting}>
              {submitting ? "Posting..." : "Post announcement"}
            </button>
          </form>
          {error && <p className="error-text">{error}</p>}
        </section>
      )}

      <section className="card">
        <h2>Announcements</h2>
        <p className="muted">Latest important information from moderators.</p>
        {error && <p className="error-text">{error}</p>}
        <div className="announcement-list">
          {announcements.map((announcement) => (
            <article className="announcement-item" key={announcement.id}>
              <h3>{announcement.title}</h3>
              <p>{announcement.content}</p>
              <span className="muted small">
                {new Date(announcement.createdAt).toLocaleString()} by {announcement.createdBy}
              </span>
            </article>
          ))}
          {announcements.length === 0 && (
            <div className="empty-state compact">
              <p>No announcements yet.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
