import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";

const formatDate = (value) =>
  new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  });

const AdminPage = () => {
  const [data, setData] = useState({ counts: { users: 0, notes: 0 }, users: [], notes: [] });
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/overview");
      setData(response.data);
    } catch (error) {
      setStatus(error.response?.data?.message || "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const deleteUser = async (userId, name) => {
    const confirmed = window.confirm(
      `Delete user "${name}" and all their published items and messages?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/admin/users/${userId}`);
      setStatus("User removed successfully.");
      loadAdminData();
    } catch (error) {
      setStatus(error.response?.data?.message || "Failed to delete user.");
    }
  };

  const deleteNote = async (noteId, title) => {
    const confirmed = window.confirm(`Delete published item "${title}"?`);

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/admin/notes/${noteId}`);
      setStatus("Published item removed successfully.");
      loadAdminData();
    } catch (error) {
      setStatus(error.response?.data?.message || "Failed to delete published item.");
    }
  };

  if (loading) {
    return <div className="screen-center">Loading admin portal...</div>;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Admin Portal</p>
          <h1>Manage users and published items</h1>
        </div>
        <div className="topbar-actions">
          <Link className="secondary-btn" to="/">
            Dashboard
          </Link>
        </div>
      </header>

      <section className="stats-grid">
        <article className="stat-card">
          <span>Total users</span>
          <strong>{data.counts.users}</strong>
        </article>
        <article className="stat-card">
          <span>Total published items</span>
          <strong>{data.counts.notes}</strong>
        </article>
      </section>

      {status ? <p className="status-text admin-status">{status}</p> : null}

      <div className="dashboard-grid admin-grid">
        <section className="panel">
          <div className="panel-heading">
            <h2>All users</h2>
            <span>{data.users.length} records</span>
          </div>
          <div className="admin-list">
            {data.users.map((user) => (
              <article className="admin-card" key={user._id}>
                <div>
                  <strong>{user.fullName}</strong>
                  <p>@{user.username}</p>
                  <p>{user.email}</p>
                  <p>Role: {user.role}</p>
                  <p>Joined: {formatDate(user.createdAt)}</p>
                </div>
                <button
                  className="danger-btn"
                  type="button"
                  disabled={user.role === "admin"}
                  onClick={() => deleteUser(user._id, user.fullName)}
                >
                  {user.role === "admin" ? "Protected admin" : "Delete user"}
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h2>All published items</h2>
            <span>{data.notes.length} records</span>
          </div>
          <div className="admin-list">
            {data.notes.map((note) => (
              <article className="admin-card" key={note._id}>
                <div>
                  <strong>{note.title}</strong>
                  <p>{note.description || "No description"}</p>
                  <p>Type: {note.fileType}</p>
                  <p>Posted by: @{note.uploader?.username || "unknown"}</p>
                  <p>Created: {formatDate(note.createdAt)}</p>
                </div>
                <button
                  className="danger-btn"
                  type="button"
                  onClick={() => deleteNote(note._id, note.title)}
                >
                  Delete item
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminPage;
