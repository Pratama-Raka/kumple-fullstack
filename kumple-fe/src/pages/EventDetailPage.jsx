import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CreateEventForm from "../components/CreateEventForm";
import ErrorState from "../components/ErrorState";
import EventDetail from "../components/EventDetail";
import LoadingState from "../components/LoadingState";
import { useEvents } from "../context/useEvents";

export default function EventDetailPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const {
    events,
    loading,
    error,
    reload,
    joinEvent,
    updateEvent,
    removeEvent,
  } = useEvents();
  const [editing, setEditing] = useState(false);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const event = events.find((item) => item.id === eventId);

  if (loading) {
    return (
      <main className="content-page">
        <LoadingState message="Memuat event..." />
      </main>
    );
  }

  if (error && !event) {
    return (
      <main className="content-page">
        <ErrorState message={error} onRetry={reload} />
      </main>
    );
  }

  if (!event)
    return (
      <main className="content-page">
        <p className="empty-state">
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
    setBusy(true);
    try {
      await removeEvent(event.id);
      navigate("/events");
    } catch (requestError) {
      setActionError(requestError.message);
      setBusy(false);
    }
  }

  async function handleJoin() {
    setBusy(true);
    try {
      await joinEvent(event.id);
      setActionError("");
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <EventDetail
      event={event}
      onJoin={handleJoin}
      onEdit={() => setEditing(true)}
      onDelete={handleDelete}
      actionError={actionError}
      busy={busy}
    />
  );
}
