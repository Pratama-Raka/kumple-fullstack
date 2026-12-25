export function formatEventDate(date, time) {
  if (typeof date !== "string" || typeof time !== "string") return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
    return "";
  }

  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  if (hour > 23 || minute > 59) return "";

  const parsed = new Date(year, month - 1, day, hour, minute);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return "";
  }

  const dateText = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);

  return `${dateText}, ${time.replace(":", ".")}`;
}

export function validateEventForm(values, options = {}) {
  const {
    title = "",
    venueName = "",
    date = "",
    time = "",
    capacity = "",
    selectedGames = [],
  } = values || {};
  const today = options.today ?? new Date().toISOString().slice(0, 10);
  const initialDate = options.initialDate;

  if (
    !title.trim() ||
    !venueName ||
    !date ||
    !time ||
    capacity === "" ||
    capacity === null ||
    capacity === undefined ||
    !Array.isArray(selectedGames) ||
    selectedGames.length === 0
  ) {
    return "Lengkapi semua detail dan pilih minimal satu game.";
  }

  const numericCapacity = Number(capacity);
  if (
    !Number.isInteger(numericCapacity) ||
    numericCapacity < 2 ||
    numericCapacity > 30
  ) {
    return "Jumlah slot harus antara 2 dan 30 peserta.";
  }

  if (date < today && date !== initialDate) {
    return "Pilih tanggal hari ini atau setelahnya.";
  }

  return "";
}

export function filterAndSortEvents(events, filters = {}) {
  if (!Array.isArray(events)) return [];
  const { venue = "", date = "", minDate = "", gameName = "" } = filters;

  return events
    .filter(
      (event) =>
        (!venue || event.venue === venue) &&
        (!date || event.date === date) &&
        (!minDate || event.date >= minDate) &&
        (!gameName || event.games?.includes(gameName)),
    )
    .sort((first, second) =>
      `${first.date}${first.time}`.localeCompare(
        `${second.date}${second.time}`,
      ),
    );
}