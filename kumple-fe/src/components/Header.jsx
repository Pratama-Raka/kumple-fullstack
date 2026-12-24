import { useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const links = [
  ["/", "Beranda"],
  ["/games", "Katalog Game"],
  ["/events", "Event"],
  ["/about", "Tentang"],
];

// Tamu hanya melihat satu menu "Masuk". Opsi daftar ada di halaman masuk.
const guestLinks = [["/login", "Masuk"]];

export default function Header() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const logoutDialogRef = useRef(null);
  const userInitials = user?.name
    ?.trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  function confirmSignOut() {
    logoutDialogRef.current?.close();
    signOut();
    navigate("/");
  }

  return (
    <header>
      <nav className="flex-row flex-wrap">
        <Link to="/" className="logo">
          Kumple
        </Link>
        <input type="checkbox" id="menu-toggle" className="peer sr-only" />
        <label htmlFor="menu-toggle" className="nav-toggle md:hidden">
          Menu
        </label>
        <ul className="nav-links hidden w-full flex-col gap-3 mt-3 peer-checked:flex md:mt-0 md:flex md:w-auto md:flex-row md:gap-6">
          {[...links, ...(user ? [] : guestLinks)].map(([to, label]) => (
            <li key={to}>
              <NavLink to={to} end={to === "/"}>
                {label}
              </NavLink>
            </li>
          ))}
          {user && (
            <>
              <li>
                <button
                  type="button"
                  className="nav-logout"
                  onClick={() => logoutDialogRef.current?.showModal()}
                >
                  Keluar
                </button>
              </li>
              <li className="nav-user">
                <span
                  className="nav-avatar"
                  role="img"
                  aria-label={`Profil ${user.name}`}
                  title={user.name}
                >
                  {userInitials || "?"}
                </span>
              </li>
            </>
          )}
        </ul>
      </nav>
      <dialog
        ref={logoutDialogRef}
        className="logout-dialog"
        aria-labelledby="logout-dialog-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            logoutDialogRef.current?.close();
          }
        }}
      >
        <h2 id="logout-dialog-title">Keluar dari Kumple?</h2>
        <p>Kamu yakin ingin keluar dari akunmu?</p>
        <div className="logout-dialog-actions">
          <button
            type="button"
            className="logout-cancel"
            autoFocus
            onClick={() => logoutDialogRef.current?.close()}
          >
            Batal
          </button>
          <button
            type="button"
            className="logout-confirm"
            onClick={confirmSignOut}
          >
            Ya, keluar
          </button>
        </div>
      </dialog>
    </header>
  );
}
