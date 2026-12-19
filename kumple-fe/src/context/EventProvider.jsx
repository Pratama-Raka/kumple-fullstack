import { useEffect, useState } from "react";
import {
  createEvent as createEventRequest,
  deleteEvent as deleteEventRequest,
  getEvents,
  joinEvent as joinEventRequest,
  updateEvent as updateEventRequest,
} from "../api/events";
import { EventContext } from "./EventContext";

export function EventProvider({ children }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  // error hanya untuk kegagalan memuat daftar event (kondisi error halaman).
  // Kegagalan create/update/delete/join ditangani oleh halaman pemanggilnya.
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    getEvents()
      .then((loadedEvents) => {
        if (active) setEvents(loadedEvents);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function reload() {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  }

  async function addEvent(eventData) {
    const event = await createEventRequest(eventData);
    setEvents((currentEvents) => [...currentEvents, event]);
    return event;
  }

  async function updateEvent(id, eventData) {
    const updatedEvent = await updateEventRequest(id, eventData);
    setEvents((currentEvents) =>
      currentEvents.map((event) => (event.id === id ? updatedEvent : event)),
    );
    return updatedEvent;
  }

  async function removeEvent(id) {
    await deleteEventRequest(id);
    setEvents((currentEvents) =>
      currentEvents.filter((event) => event.id !== id),
    );
  }

  async function joinEvent(id) {
    const updatedEvent = await joinEventRequest(id);
    setEvents((currentEvents) =>
      currentEvents.map((event) => (event.id === id ? updatedEvent : event)),
    );
  }

  return (
    <EventContext.Provider
      value={{
        events,
        loading,
        error,
        reload,
        addEvent,
        updateEvent,
        removeEvent,
        joinEvent,
      }}
    >
      {children}
    </EventContext.Provider>
  );
}
