// Tampilan standar saat data sedang diambil dari API (kondisi loading)
export default function LoadingState({ message = "Memuat data..." }) {
  return (
    <p className="empty-state state-box" role="status" aria-live="polite">
      {message}
    </p>
  );
}
