import { describe, expect, it } from "vitest";
import {
  filterAndSortEvents,
  formatEventDate,
  validateEventForm,
} from "./utils";

describe("formatEventDate", () => {
  it("memformat tanggal dan waktu valid ke format Indonesia", () => {
    const date = "2026-10-24";
    const time = "19:00";

    const result = formatEventDate(date, time);

    expect(result).toBe("Sabtu, 24 Oktober 2026, 19.00");
  });

  it("tetap mempertahankan nol di depan pada jam dan menit", () => {
    const date = "2026-11-07";
    const time = "09:05";

    const result = formatEventDate(date, time);

    expect(result).toBe("Sabtu, 7 November 2026, 09.05");
  });

  it("mengembalikan string kosong untuk tanggal kalender tidak valid", () => {
    const date = "2026-02-31";
    const time = "19:00";

    const result = formatEventDate(date, time);

    expect(result).toBe("");
  });

  it("mengembalikan string kosong untuk input kosong atau jam tidak valid", () => {
    const emptyDate = "";
    const invalidTime = "25:00";

    const emptyResult = formatEventDate(emptyDate, "19:00");
    const invalidTimeResult = formatEventDate("2026-10-24", invalidTime);

    expect(emptyResult).toBe("");
    expect(invalidTimeResult).toBe("");
  });
});

describe("validateEventForm", () => {
  const validValues = {
    title: "Malam Catan",
    venueName: "Kopi Session, Dago",
    date: "2026-12-30",
    time: "19:00",
    capacity: "8",
    selectedGames: ["Catan"],
  };

  it("mengembalikan string kosong jika seluruh data valid", () => {
    const options = { today: "2026-12-24" };

    const result = validateEventForm(validValues, options);

    expect(result).toBe("");
  });

  it("menolak judul yang hanya berisi spasi", () => {
    const values = { ...validValues, title: "   " };
    const options = { today: "2026-12-24" };

    const result = validateEventForm(values, options);

    expect(result).toBe("Lengkapi semua detail dan pilih minimal satu game.");
  });

  it("menolak kapasitas di luar rentang atau bukan bilangan bulat", () => {
    const tooSmall = { ...validValues, capacity: "1" };
    const decimal = { ...validValues, capacity: "4.5" };
    const options = { today: "2026-12-24" };

    const smallResult = validateEventForm(tooSmall, options);
    const decimalResult = validateEventForm(decimal, options);

    expect(smallResult).toBe("Jumlah slot harus antara 2 dan 30 peserta.");
    expect(decimalResult).toBe("Jumlah slot harus antara 2 dan 30 peserta.");
  });

  it("menolak tanggal masa lalu kecuali sama dengan initialDate", () => {
    const pastValues = { ...validValues, date: "2026-12-20" };

    const createResult = validateEventForm(pastValues, { today: "2026-12-24" });
    const editResult = validateEventForm(pastValues, {
      today: "2026-12-24",
      initialDate: "2026-12-20",
    });

    expect(createResult).toBe("Pilih tanggal hari ini atau setelahnya.");
    expect(editResult).toBe("");
  });
});

describe("filterAndSortEvents", () => {
  const sampleEvents = [
    {
      id: "b",
      venue: "kopi-session",
      date: "2026-11-07",
      time: "16:00",
      games: ["Codenames"],
    },
    {
      id: "a",
      venue: "kopi-session",
      date: "2026-10-24",
      time: "19:00",
      games: ["Catan", "Ticket to Ride"],
    },
    {
      id: "c",
      venue: "board-brew",
      date: "2026-10-31",
      time: "18:30",
      games: ["Codenames", "Sushi Go!"],
    },
  ];

  it("memfilter venue dan mengurutkan secara kronologis tanpa mutasi", () => {
    const originalIds = sampleEvents.map((event) => event.id);

    const result = filterAndSortEvents(sampleEvents, {
      venue: "kopi-session",
    });

    expect(result.map((event) => event.id)).toEqual(["a", "b"]);
    expect(sampleEvents.map((event) => event.id)).toEqual(originalIds);
  });

  it("memfilter berdasarkan gameName dan minDate", () => {
    const filters = { gameName: "Codenames", minDate: "2026-10-30" };

    const result = filterAndSortEvents(sampleEvents, filters);

    expect(result.map((event) => event.id)).toEqual(["c", "b"]);
  });

  it("mengembalikan array kosong jika tidak ada hasil atau input bukan array", () => {
    const noMatch = filterAndSortEvents(sampleEvents, { venue: "tidak-ada" });
    const invalidInput = filterAndSortEvents(null, { venue: "kopi-session" });

    expect(noMatch).toEqual([]);
    expect(invalidInput).toEqual([]);
  });
});
