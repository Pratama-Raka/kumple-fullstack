import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AiEventDraft from "../components/AiEventDraft";
import CreateEventForm from "../components/CreateEventForm";
import { useEvents } from "../context/useEvents";

export default function CreateEventPage() {
  const { addEvent } = useEvents();
  const navigate = useNavigate();
  const [draft, setDraft] = useState({ version: 0, values: null });
  return (
    <main>
      <h1 className="page-title page-title-short">Buat Event Baru</h1>
      <AiEventDraft
        onDraft={(values) =>
          setDraft(({ version }) => ({ version: version + 1, values }))
        }
      />
      <CreateEventForm
        key={draft.version}
        draft={draft.values}
        onAddEvent={async (event) => {
          await addEvent(event);
          navigate("/events");
        }}
      />
    </main>
  );
}
