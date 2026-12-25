import { Link } from "react-router-dom";
import { formatEventDate } from "../utils";

export default function EventCard({ event, showSlotTile = true }) {
  const remaining = Math.max(event.capacity - event.filled, 0);
  const isFull = remaining === 0;

  return (
    <article className={`event-card pt-10 ${isFull ? "event-full" : ""}`}>
      {showSlotTile && !isFull && (
        <span
          className={`game-tile tile-${Math.min(remaining, 8)}`}
          title={`${remaining} slot tersisa`}
          aria-hidden="true"
        />
      )}
      <h2 className="event-title">
        <Link className="event-link" to={`/events/${event.id}`}>
          {event.title}
        </Link>
      </h2>
      <p className="event-venue">{event.venueName}</p>
      <p className="event-time">
        <time dateTime={`${event.date}T${event.time}`}>
          {formatEventDate(event.date, event.time)}
        </time>
      </p>
      <p className="event-slots">
        {isFull ? "Penuh - " : `${remaining} slot tersisa - `}
        {event.filled} dari {event.capacity} slot terisi
      </p>
      <span
        className="slot-bar"
        style={{
          "--filled": `${Math.min((event.filled / event.capacity) * 100, 100)}%`,
        }}
      />
      <p className="event-game-list">Game: {(event.games || []).join(", ")}</p>
    </article>
  );
}
