import { useState } from "react";
import { draftEvent } from "../api/ai";

const FIELD_LABELS = {
  title: "nama event",
  description: "deskripsi",
  venue: "venue",
  date: "tanggal",
  time: "waktu",
  capacity: "jumlah slot",
  games: "game",
};

export default function AiEventDraft({ onDraft }) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [missing, setMissing] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMissing(null);
    try {
      const result = await draftEvent(prompt.trim());
      if (result.missing.length === Object.keys(FIELD_LABELS).length) {
        setError(
          "AI tidak menemukan detail event. Coba ceritakan lebih lengkap.",
        );
        return;
      }
      onDraft(result.draft);
      setMissing(result.missing);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-wrap mb-8">
      <form
        onSubmit={handleSubmit}
        className="form-card flex flex-col gap-4 p-6 md:p-10 max-[760px]:p-6"
      >
        <div className="field">
          <label htmlFor="aiPrompt" className="field-label">
            Ceritakan event-mu, AI bantu isi form
          </label>
          <textarea
            id="aiPrompt"
            rows="3"
            className="input"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Misal: Sabtu depan jam 4 sore main Catan di Dago, 4 orang"
            minLength={10}
            maxLength={500}
            required
          />
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {missing && (
          <p role="status">
            Draf sudah masuk ke form di bawah. Belum ada yang disimpan, jadi
            periksa dulu lalu tekan Buat Event.
            {missing.length > 0 &&
              ` Lengkapi: ${missing.map((key) => FIELD_LABELS[key]).join(", ")}.`}
          </p>
        )}

        <button
          type="submit"
          className="btn btn-yellow self-start m-0"
          disabled={loading}
        >
          {loading ? "Menyusun draf..." : "Buat draf"}
        </button>
      </form>
    </div>
  );
}
