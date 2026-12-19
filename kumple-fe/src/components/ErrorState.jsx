// Tampilan standar saat permintaan ke API gagal (kondisi error)
export default function ErrorState({ message, onRetry }) {
  return (
    <div className="empty-state state-box" role="alert">
      <p className="form-error">
        Gagal memuat data: {message || "terjadi kesalahan tak terduga."}
      </p>
      {onRetry && (
        <button
          type="button"
          className="btn btn-yellow"
          style={{ marginTop: "16px" }}
          onClick={onRetry}
        >
          Coba Lagi
        </button>
      )}
    </div>
  );
}
