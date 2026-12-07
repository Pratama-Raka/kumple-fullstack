import { useState, useEffect } from "react";
import GameCard from "../components/GameCard";
import { getGames } from "../api/games";

export default function GamesPage() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [requestVersion, setRequestVersion] = useState(0);
  const [players, setPlayers] = useState("");

  useEffect(() => {
    if (!submittedSearch) {
      return undefined;
    }

    let active = true;
    getGames(submittedSearch)
      .then((results) => {
        if (!active) return;
        if (!Array.isArray(results)) {
          throw new Error("Respons API game tidak valid.");
        }
        setGames(results);
        setError(null);
      })
      .catch((requestError) => {
        if (!active) return;
        setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [requestVersion, submittedSearch]);

  const handleSearch = (event) => {
    event.preventDefault();
    const query = search.trim();

    if (!query) {
      setSubmittedSearch("");
      setGames([]);
      setLoading(false);
      setError(null);
      return;
    }

    setGames([]);
    setLoading(true);
    setError(null);
    setSubmittedSearch(query);
    setRequestVersion((version) => version + 1);
  };

  const filteredGames = games.filter((game) => {
    const playersMatch =
      !players ||
      (players === "2"
        ? game.minPlayers <= 2 && game.maxPlayers >= 2
        : players === "3-4"
          ? game.minPlayers <= 4 && game.maxPlayers >= 3
          : game.maxPlayers >= 5);
    return playersMatch;
  });

  return (
    <main>
      <h1 className="page-title">Katalog Game</h1>

      {error && (
        <div className="empty-state" role="alert" style={{ marginTop: "24px" }}>
          <p
            style={{
              marginBottom: "16px",
              color: "var(--red)",
              fontSize: "20px",
            }}
          >
            {error}
          </p>
          <button
            className="btn btn-yellow"
            onClick={() => {
              setLoading(true);
              setError(null);
              setRequestVersion((version) => version + 1);
            }}
            disabled={loading || !submittedSearch}
          >
            Coba Lagi Sekarang
          </button>
        </div>
      )}
      <form
        className="filter-form flex flex-wrap items-end justify-center gap-4 px-0 py-0 max-[1000px]:justify-start max-[760px]:items-stretch max-[760px]:gap-3"
        onSubmit={handleSearch}
      >
        <div className="field field-search">
          <label className="field-label" htmlFor="game-search">
            Cari game
          </label>
          <input
            className="input"
            id="game-search"
            type="search"
            placeholder="Contoh: Catan"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <button
          className="btn btn-yellow"
          type="submit"
          disabled={loading}
        >
          Cari game
        </button>
        <div className="field">
          <label className="field-label" htmlFor="game-players">
            Jumlah pemain
          </label>
          <select
            className="input"
            id="game-players"
            value={players}
            onChange={(event) => setPlayers(event.target.value)}
          >
            <option value="">Semua</option>
            <option value="2">2 pemain</option>
            <option value="3-4">3-4 pemain</option>
            <option value="5+">5+ pemain</option>
          </select>
        </div>
      </form>

      <section className="game-list grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {filteredGames.length > 0
          ? filteredGames.map((game) => (
              <GameCard key={game.id} game={game} />
            ))
          : !loading &&
            !error && (
              <p className="empty-state">
                {submittedSearch
                  ? `Tidak ada hasil untuk "${submittedSearch}". Coba nama game lain.`
                  : "Cari berdasarkan nama game untuk melihat katalog."}
              </p>
            )}
      </section>

      {loading && (
        <p
          className="empty-state"
          style={{ marginTop: "20px", marginBottom: "40px" }}
        >
          Mensinkronisasikan data...
        </p>
      )}
    </main>
  );
}
