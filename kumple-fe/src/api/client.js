const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(localStorage.getItem("token")
          ? { Authorization: `Bearer ${localStorage.getItem("token")}` }
          : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server. Pastikan backend berjalan.",
    );
  }
  const text = await response.text();
  let data = text;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
  }

  if (!response.ok) {
    const isAuthRequest =
      path.startsWith("/auth/login") || path.startsWith("/auth/register");
    if (
      response.status === 401 &&
      !isAuthRequest &&
      localStorage.getItem("token")
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth:expired"));
      throw new Error("Sesi berakhir, silakan log in lagi.");
    }
    const message = Array.isArray(data?.message)
      ? data.message.join(", ")
      : data?.message || `Permintaan gagal (${response.status})`;
    throw new Error(message);
  }

  return data;
}
