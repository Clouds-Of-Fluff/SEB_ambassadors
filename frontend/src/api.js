const API_BASE = "http://localhost:4000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });

  if (!response.ok) {
    let message = "Request failed";
    try {
      const payload = await response.json();
      message = payload.message || message;
    } catch (error) {
      message = `${response.status} ${response.statusText}`;
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function getTeams() {
  return request("/teams");
}

export function getAmbassadors() {
  return request("/ambassadors");
}

export function ensureAmbassador(payload) {
  return request("/ambassadors/ensure", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function createAmbassador(payload) {
  return request("/ambassadors", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function updateAmbassador(id, payload) {
  return request(`/ambassadors/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}

export function deleteAmbassador(id) {
  return request(`/ambassadors/${id}`, { method: "DELETE" });
}

export function createLesson(payload) {
  return request("/lessons", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function getLessons(params = {}) {
  const query = new URLSearchParams(params).toString();
  return request(`/lessons${query ? `?${query}` : ""}`);
}

export function updateLessonStatus(id, status) {
  return request(`/lessons/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status })
  });
}

export function getLeaderboard() {
  return request("/leaderboard");
}

export function getModeratorOverview() {
  return request("/moderator/overview");
}

export function getAnnouncements() {
  return request("/announcements");
}

export function createAnnouncement(payload) {
  return request("/announcements", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function getFeedbacks() {
  return request("/feedbacks");
}

export function addCustomPoints(ambassadorId, points) {
  return request(`/ambassadors/${ambassadorId}/custom-points`, {
    method: "POST",
    body: JSON.stringify({ points })
  });
}
