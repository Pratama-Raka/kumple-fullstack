import { request } from "./client";

export function getEvents() {
  return request("/events");
}

export function createEvent(event) {
  return request("/events", {
    method: "POST",
    body: JSON.stringify(event),
  });
}

export function updateEvent(id, event) {
  return request(`/events/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(event),
  });
}

export function deleteEvent(id) {
  return request(`/events/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export function joinEvent(id) {
  return request(`/events/${encodeURIComponent(id)}/join`, { method: "POST" });
}
