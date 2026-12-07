import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CreateEventForm from "../components/CreateEventForm";
import EventDetail from "../components/EventDetail";
import { useEvents } from "../context/useEvents";

export default function EventDetailPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { events, loading, error, joinEvent, updateEvent, removeEvent } =
    useEvents();
  const [editing, setEditing] = useState(false);
  const [actionError, setActionError] = useState("");
  const event = events.find((item) => item.id === eventId);

  if (loading) {
    return (
      <main className="content-page">
        <p className="empty-state">Memuat event...</p>
      </main>
    );
  }

  if (!event)
    return (
      <main className="content-page">
        <p className="empty-state">
          {error && <span role="alert">{error}. </span>}
          Event tidak ditemukan. Kembali ke{" "}
          <Link to="/events">daftar event</Link>.
        </p>
      </main>
    );

  if (editing) {
    return (
      <main>
        <h1 className="page-title page-title-short">Edit Event</h1>
        <CreateEventForm
          initialEvent={event}
          onCancel={() => setEditing(false)}
          onAddEvent={async (eventData) => {
            await updateEvent(event.id, eventData);
            setEditing(false);
          }}
        />
      </main>
    );
  }

  async function handleDelete() {
    if (!window.confirm("Yakin ingin menghapus event ini?")) return;
    try {
      await removeEvent(event.id);
      navigate("/events");
    } catch (requestError) {
      setActionError(requestError.message);
    }
  }

  async function handleJoin() {
    try {
      await joinEvent(event.id);
      setActionError("");
    } catch (requestError) {
      setActionError(requestError.message);
    }
  }

  return (
    <EventDetail
      event={event}
      onJoin={handleJoin}
      onEdit={() => setEditing(true)}
      onDelete={handleDelete}
      actionError={actionError}
    />
  );
}
