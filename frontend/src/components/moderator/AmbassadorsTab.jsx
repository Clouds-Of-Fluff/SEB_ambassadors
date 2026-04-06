import React, { useEffect, useMemo, useState } from "react";
import {
  createAmbassador,
  deleteAmbassador,
  getAmbassadors,
  getTeams,
  updateAmbassador
} from "../../api";

const emptyForm = {
  fullName: "",
  email: "",
  team: "",
  bio: "",
  school: "",
  city: ""
};

export function AmbassadorsTab({ onDataChanged }) {
  const [ambassadors, setAmbassadors] = useState([]);
  const [teams, setTeams] = useState([]);
  const [query, setQuery] = useState("");
  const [teamFilter, setTeamFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [ambassadorsPayload, teamsPayload] = await Promise.all([
        getAmbassadors(),
        getTeams()
      ]);
      setAmbassadors(ambassadorsPayload.ambassadors);
      setTeams(teamsPayload.teams);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return ambassadors.filter((ambassador) => {
      const searchTerm = query.trim().toLowerCase();
      const matchesSearch =
        !searchTerm ||
        ambassador.fullName.toLowerCase().includes(searchTerm) ||
        ambassador.email.toLowerCase().includes(searchTerm);
      const matchesTeam = teamFilter === "all" || ambassador.team === teamFilter;
      return matchesSearch && matchesTeam;
    });
  }, [ambassadors, query, teamFilter]);

  function startCreateBot() {
    setEditingId("new");
    setForm({
      ...emptyForm,
      fullName: "New Bot Ambassador",
      team: teams[0] || "Team Green"
    });
  }

  function startEdit(ambassador) {
    setEditingId(ambassador.id);
    setForm({
      fullName: ambassador.fullName,
      email: ambassador.email,
      team: ambassador.team,
      bio: ambassador.bio || "",
      school: ambassador.school || "",
      city: ambassador.city || ""
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function handleFormChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSave() {
    setError("");
    try {
      if (editingId === "new") {
        await createAmbassador({ ...form, isBot: true });
      } else {
        await updateAmbassador(editingId, form);
      }
      cancelEdit();
      await load();
      onDataChanged?.();
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm("Remove this ambassador profile?");
    if (!confirmed) {
      return;
    }

    setError("");
    try {
      await deleteAmbassador(id);
      await load();
      onDataChanged?.();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <section className="card">
      <div className="section-header">
        <div>
          <h2>Ambassadors database</h2>
          <p className="muted">
            Search, modify profile details, reassign teams or remove ambassadors.
          </p>
        </div>
        <button type="button" className="primary-button" onClick={startCreateBot}>
          Add bot ambassador
        </button>
      </div>

      <div className="toolbar">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or email"
        />
        <select
          value={teamFilter}
          onChange={(event) => setTeamFilter(event.target.value)}
        >
          <option value="all">All teams</option>
          {teams.map((team) => (
            <option key={team} value={team}>
              {team}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="error-text">{error}</p>}
      {loading ? (
        <div className="empty-state">
          <p>Loading ambassadors...</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Team</th>
                <th>Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ambassador) => (
                <tr key={ambassador.id}>
                  <td>{ambassador.fullName}</td>
                  <td>{ambassador.email}</td>
                  <td>{ambassador.team}</td>
                  <td>
                    <span className={ambassador.isBot ? "pill bot" : "pill human"}>
                      {ambassador.isBot ? "Bot" : "Human"}
                    </span>
                  </td>
                  <td className="actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => startEdit(ambassador)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="danger-button"
                      onClick={() => handleDelete(ambassador.id)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state compact">
                      <p>No ambassadors match your filters.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {editingId && (
        <div className="inline-editor">
          <h3>{editingId === "new" ? "Create bot ambassador" : "Edit ambassador"}</h3>
          <div className="form two-cols">
            <label>
              Full name
              <input name="fullName" value={form.fullName} onChange={handleFormChange} />
            </label>
            <label>
              Email
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleFormChange}
              />
            </label>
            <label>
              Team
              <select name="team" value={form.team} onChange={handleFormChange}>
                {teams.map((team) => (
                  <option key={team} value={team}>
                    {team}
                  </option>
                ))}
              </select>
            </label>
            <label>
              School
              <input name="school" value={form.school} onChange={handleFormChange} />
            </label>
            <label>
              City
              <input name="city" value={form.city} onChange={handleFormChange} />
            </label>
            <label className="full-width">
              Bio
              <textarea name="bio" rows={3} value={form.bio} onChange={handleFormChange} />
            </label>
          </div>
          <div className="editor-actions">
            <button type="button" className="primary-button" onClick={handleSave}>
              Save changes
            </button>
            <button type="button" className="secondary-button" onClick={cancelEdit}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
