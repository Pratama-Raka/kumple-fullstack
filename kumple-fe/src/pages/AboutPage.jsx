import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { login, register as registerUser } from "../api/auth";
import { useAuth } from "../context/useAuth";

export default function AuthPage({ isRegister = false }) {
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { user, signIn } = useAuth();
  const { pathname, state } = useLocation();
  const register = isRegister || pathname === "/register";

  // Sudah masuk: tidak perlu melihat halaman masuk atau daftar lagi
  if (user) return <Navigate to={state?.from?.pathname || "/"} replace />;

  return (
    <main className="content-page auth-page">
      <h1 className="page-title page-title-short">
        {register ? "Buat Akun Kumple" : "Masuk ke Kumple"}
      </h1>
      <section className="auth grid grid-cols-1 items-center gap-x-16 gap-y-8 max-[760px]:gap-6 md:grid-cols-[minmax(0,480px)_1fr]">
        <form
          className="form-card flex flex-col gap-6 p-8 max-[760px]:gap-5 max-[760px]:px-6 max-[760px]:pb-6 max-[760px]:pt-10"
          onSubmit={async (event) => {
            event.preventDefault();
            setSubmitting(true);
            setIsError(false);
            setMessage("");
            try {
              if (register) {
                await registerUser({ name, email, password });
                setMessage("Akun dibuat, silakan log in.");
                navigate("/login");
              } else {
                signIn(await login({ email, password }));
                navigate(state?.from?.pathname || "/", { replace: true });
              }
            } catch (error) {
              setIsError(true);
              setMessage(error.message);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          <span
            className={`game-tile ${register ? "tile-9" : "tile-1"}`}
            aria-hidden="true"
          />
          {register && (
            <div className="field">
              <label className="field-label" htmlFor="name">
                Nama lengkap
              </label>
              <input
                className="input"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}
          <div className="field">
            <label className="field-label" htmlFor="email">
              Email
            </label>
            <input
              className="input"
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="password">
              Kata sandi
            </label>
            <input
              className="input"
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={register ? 8 : undefined}
              required
            />
          </div>
          <button className="btn btn-red" type="submit" disabled={submitting}>
            {submitting ? "Memproses..." : register ? "Register" : "Masuk"}
          </button>
          <p
            role={isError ? "alert" : "status"}
            className={`interaction-message ${isError ? "form-error" : ""}`}
          >
            {message}
          </p>
        </form>
        <div
          className={`auth-art ${register ? "art-pieces" : "art-coins"}`}
          aria-hidden="true"
        />
        <p className="auth-switch col-span-full">
          {register ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
          <Link to={register ? "/login" : "/register"}>
            {register ? "Masuk di sini" : "Register di sini"}
          </Link>
        </p>
      </section>
    </main>
  );
}
