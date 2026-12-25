import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getGame } from "../api/games";
import ErrorState from "../components/ErrorState";
import EventList from "../components/EventList";
import EventSummary from "../components/EventSummary";
import LoadingState from "../components/LoadingState";
import { useEvents } from "../context/useEvents";

export default function EventsPage() {
  const { events, loading, error, reload } = useEvents();
  const [searchParams] = useSearchParams();
  const [venue, setVenue] = useState("");
  const [date, setDate] = useState("");
  const selectedGameId = searchParams.get("game");
  const [gameLookup, setGameLookup] = useState(null);
  const [gameLookupAttempt, setGameLookupAttempt] = useState(0);

  useEffect(() => {
    if (!selectedGameId) return undefined;

    let active = true;
    getGame(selectedGameId)
      .then((game) => {
        if (active) {
          setGameLookup({ id: selectedGameId, attempt: gameLookupAttempt, game });
        }
      })
      .catch((requestError) => {
        if (active) {
          setGameLookup({
            id: selectedGameId,
            attempt: gameLookupAttempt,
            error: requestError.message,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [selectedGameId, gameLookupAttempt]);

  const gameLookupMatches =
    gameLookup?.id === selectedGameId &&
    gameLookup.attempt === gameLookupAttempt;
  const selectedGame =
    gameLookupMatches ? gameLookup.game : null;
  const gameLookupError =
    gameLookupMatches ? gameLookup.error : "";
  const gameLookupLoading =
    Boolean(selectedGameId) &&
    (!gameLookupMatches || (!selectedGame && !gameLookupError));
  const filteredEvents = events
    .filter(
      (event) =>
        (!venue || event.venue === venue) &&
        (!date || event.date === date) &&
        (!selectedGame || event.games?.includes(selectedGame.name)),
    )
    .sort((first, second) =>
      `${first.date}${first.time}`.localeCompare(
        `${second.date}${second.time}`,
      ),
    );

  return (
    <main className="events-page">
      <div className="page-head flex flex-wrap items-end justify-between gap-4 pt-10 pb-2 max-[760px]:pt-6">
        <h1 className="page-title page-title-short">Event Mendatang</h1>
        <Link to="/events/new" className="btn btn-yellow">
          Buat Event Baru
        </Link>
      </div>
      <form
        className="filter-form flex flex-wrap items-end justify-center gap-4 px-0 py-0 max-[1000px]:justify-start max-[760px]:items-stretch max-[760px]:gap-3"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="field">
          <label className="field-label" htmlFor="event-venue">
            Venue
          </label>
          <select
            className="input"
            id="event-venue"
            value={venue}
            onChange={(event) => setVenue(event.target.value)}
          >
            <option value="">Semua venue</option>
            <option value="kopi-session">Kopi Session, Dago</option>
            <option value="board-brew">Board &amp; Brew, Buah Batu</option>
          </select>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="event-date">
            Tanggal
          </label>
          <input
            className="input"
            type="date"
            id="event-date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
      </form>
      {loading || gameLookupLoading ? (
        <LoadingState message="Memuat event..." />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : gameLookupError ? (
        <ErrorState
          message={`Gagal memuat data game: ${gameLookupError}`}
          onRetry={() => setGameLookupAttempt((attempt) => attempt + 1)}
        />
      ) : (
        <>
          <EventSummary count={filteredEvents.length} />
          <EventList events={filteredEvents} />
        </>
      )}
    </main>
  );
}
