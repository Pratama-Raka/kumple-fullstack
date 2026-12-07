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
  const [error, setError] = useState("");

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
  }, []);

  async function addEvent(eventData) {
    try {
      const event = await createEventRequest(eventData);
      setEvents((currentEvents) => [...currentEvents, event]);
      setError("");
      return event;
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    }
  }

  async function updateEvent(id, eventData) {
    try {
      const updatedEvent = await updateEventRequest(id, eventData);
      setEvents((currentEvents) =>
        currentEvents.map((event) => (event.id === id ? updatedEvent : event)),
      );
      setError("");
      return updatedEvent;
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    }
  }

  async function removeEvent(id) {
    try {
      await deleteEventRequest(id);
      setEvents((currentEvents) =>
        currentEvents.filter((event) => event.id !== id),
      );
      setError("");
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    }
  }

  async function joinEvent(id) {
    try {
      const updatedEvent = await joinEventRequest(id);
      setEvents((currentEvents) =>
        currentEvents.map((event) => (event.id === id ? updatedEvent : event)),
      );
      setError("");
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    }
  }

  return (
    <EventContext.Provider
      value={{
        events,
        loading,
        error,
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
