/* async function fetchGoogleCalendarEvents() {
  const storage = localStorage.getItem("token") ? localStorage : sessionStorage;
  const token = storage.getItem("token");

  if (!token) {
    throw new Error("User not authenticated");
  }

  const res = await fetch("http://localhost:5057/api/auth/google/events", {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (res.status === 400) {
    const startRes = await fetch("http://localhost:5057/api/auth/google/start", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!startRes.ok) {
      throw new Error("Failed to get Google OAuth URL");
    }

    const { authUrl } = await startRes.json();
    window.location.href = authUrl;
    return null;
  }

  if (!res.ok) {
    throw new Error(`Failed to fetch events: ${res.status} ${res.statusText}`);
  }

  const events = await res.json();
  return events;
}

async function createGoogleCalendarEvent(eventData) {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  if (!token) throw new Error("User not authenticated");

  const response = await fetch("http://localhost:5057/api/auth/google/events", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(eventData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to create event");
  }

  return await response.json();
}

async function deleteGoogleCalendarEvent(eventId) {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  if (!token) throw new Error("User not authenticated");

  const response = await fetch(`http://localhost:5057/api/auth/google/events/${encodeURIComponent(eventId)}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to delete event");
  }

  return true;
}

async function updateGoogleCalendarEvent(eventId, updateData) {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  if (!token) throw new Error("User not authenticated");

  const response = await fetch(`http://localhost:5057/api/auth/google/events/${encodeURIComponent(eventId)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updateData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to update event");
  }

  const updatedEvent = await response.json();
  return updatedEvent;
}

export default {
    fetchGoogleCalendarEvents,
    createGoogleCalendarEvent,
    updateGoogleCalendarEvent,
    deleteGoogleCalendarEvent
}

*/
