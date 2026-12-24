import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const links = [
  ["/", "Beranda"],
  ["/games", "Katalog Game"],
  ["/events", "Event"],
  ["/about", "Tentang"],
];

const guestLinks = [
  ["/login", "Log In"],
  ["/register", "Register"],
];

export default function Header() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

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
              <li className="nav-user">
                {user.name}
                {user.role === "ADMIN" ? " (Admin)" : ""}
              </li>
              <li>
                <button
                  type="button"
                  className="nav-logout"
                  onClick={() => {
                    signOut();
                    navigate("/");
                  }}
                >
                  Log Out
                </button>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}
