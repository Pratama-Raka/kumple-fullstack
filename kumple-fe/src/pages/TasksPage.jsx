import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { clearSession, getToken, getUser } from "../api/auth";
import { createTask, getTasks } from "../api/tasks";

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const token = getToken();
  const user = getUser();

  useEffect(() => {
    if (!token) return;
    getTasks()
      .then(setTasks)
      .catch((err) => setError(err.message));
  }, [token]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const task = await createTask({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
      });
      setTasks([...tasks, task]);
      setTitle("");
      setDescription("");
      setPriority("medium");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    clearSession();
    navigate("/login");
  };

  return (
    <main className="content-page">
      <h1 className="page-title page-title-short">Task Saya</h1>
      <p>
        Halo, {user?.name}.{" "}
        <button type="button" className="btn" onClick={handleLogout}>
          Log Out
        </button>
      </p>

      <form
        onSubmit={handleSubmit}
        className="form-card flex flex-col gap-6 p-6 md:p-10 mb-12"
      >
        <div className="field">
          <label htmlFor="task-title" className="field-label">
            Judul
          </label>
          <input
            id="task-title"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            minLength={3}
            maxLength={200}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="task-desc" className="field-label">
            Deskripsi
          </label>
          <textarea
            id="task-desc"
            className="input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
            rows={3}
          />
        </div>
        <div className="field">
          <label htmlFor="task-priority" className="field-label">
            Prioritas
          </label>
          <select
            id="task-priority"
            className="input"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <button type="submit" className="btn btn-red">
          Tambah Task
        </button>
        <p role="status" className="interaction-message">
          {error}
        </p>
      </form>

      <ul className="flex flex-col gap-4">
        {tasks.map((task) => (
          <li key={task.id} className="form-card p-6">
            <strong>{task.title}</strong> ({task.priority})
            {task.description && <p>{task.description}</p>}
          </li>
        ))}
        {tasks.length === 0 && <li>Belum ada task.</li>}
      </ul>
    </main>
  );
}
