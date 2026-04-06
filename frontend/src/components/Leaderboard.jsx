import React, { useEffect, useState } from "react";
import { getLeaderboard } from "../api";

export function Leaderboard({ refreshToken }) {
  const [data, setData] = useState({ ambassadors: [], teams: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const payload = await getLeaderboard();
        setData(payload);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [refreshToken]);

  if (loading) {
    return (
      <div className="card">
        <h2>Leaderboard</h2>
        <p className="muted">Loading latest rankings...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <h2>Leaderboard</h2>
        <p className="error-text">{error}</p>
      </div>
    );
  }

  return (
    <div className="grid two-columns">
      <section className="card">
        <h2>Individual leaderboard</h2>
        <p className="muted">
          First lesson: 1000m, each additional lesson: 500m, plus media bonuses.
        </p>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Ambassador</th>
                <th>Team</th>
                <th>Lessons</th>
                <th>Meters</th>
              </tr>
            </thead>
            <tbody>
              {data.ambassadors.map((row) => (
                <tr key={row.id}>
                  <td>#{row.rank}</td>
                  <td>
                    <div className="name-cell">
                      <strong>{row.fullName}</strong>
                      <span className="muted small">{row.email}</span>
                    </div>
                  </td>
                  <td>{row.team}</td>
                  <td>{row.lessonCount}</td>
                  <td className="meters">{row.meters}m</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Team leaderboard</h2>
        <p className="muted">Total meters by team based on member lesson results.</p>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Team</th>
                <th>Members</th>
                <th>Meters</th>
              </tr>
            </thead>
            <tbody>
              {data.teams.map((team) => (
                <tr key={team.team}>
                  <td>#{team.rank}</td>
                  <td>{team.team}</td>
                  <td>{team.ambassadorCount}</td>
                  <td className="meters">{team.meters}m</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3>Meter breakdown</h3>
        {data.ambassadors.slice(0, 3).map((ambassador) => (
          <div key={ambassador.id} className="breakdown-card">
            <strong>{ambassador.fullName}</strong>
            <div className="pill-row">
              <span className="pill neutral">Lesson base {ambassador.breakdown.lessonBaseMeters}m</span>
              <span className="pill neutral">Photo +{ambassador.breakdown.photoBonus}m</span>
              <span className="pill neutral">Social +{ambassador.breakdown.socialBonus}m</span>
              <span className="pill neutral">Facebook +{ambassador.breakdown.facebookBonus}m</span>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
