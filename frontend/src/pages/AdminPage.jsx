import { useEffect, useMemo, useState } from "react";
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
  const [userSearch, setUserSearch] = useState("");
  const [noteSearch, setNoteSearch] = useState("");

  const normalize = (value) => String(value || "").toLowerCase();

  const filteredUsers = useMemo(() => {
    const query = normalize(userSearch).trim();

    if (!query) {
      return data.users;
    }

    return data.users.filter((user) =>
      [
        user.fullName,
        user.username,
        user.email,
        user.role,
        user.createdAt ? formatDate(user.createdAt) : ""
      ]
        .map(normalize)
        .some((field) => field.includes(query))
    );
  }, [data.users, userSearch]);

  const filteredNotes = useMemo(() => {
    const query = normalize(noteSearch).trim();

    if (!query) {
      return data.notes;
    }

    return data.notes.filter((note) =>
      [
        note.title,
        note.description,
        note.fileType,
        note.uploader?.fullName,
        note.uploader?.username,
        note.uploader?.email,
        note.createdAt ? formatDate(note.createdAt) : ""
      ]
        .map(normalize)
        .some((field) => field.includes(query))
    );
  }, [data.notes, noteSearch]);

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
        <article className="stat-card">
          <span>Matching users</span>
          <strong>{filteredUsers.length}</strong>
        </article>
        <article className="stat-card">
          <span>Matching items</span>
          <strong>{filteredNotes.length}</strong>
        </article>
      </section>

      {status ? <p className="status-text admin-status">{status}</p> : null}

      <div className="dashboard-grid admin-grid">
        <section className="panel admin-panel">
          <div className="panel-heading admin-panel-heading">
            <div>
              <h2>Users</h2>
              <p className="section-copy">{filteredUsers.length} of {data.users.length} records</p>
            </div>
            <div className="admin-search">
              <label htmlFor="admin-user-search">Search users</label>
              <input
                id="admin-user-search"
                type="search"
                placeholder="Name, username, email, role..."
                value={userSearch}
                onChange={(event) => setUserSearch(event.target.value)}
              />
            </div>
          </div>
          <div className="admin-list">
            {filteredUsers.length ? filteredUsers.map((user) => (
              <article className="admin-card" key={user._id}>
                <div className="admin-card-content">
                  <strong>{user.fullName}</strong>
                  <div className="admin-meta-row">
                    <span>@{user.username}</span>
                    <span>{user.email}</span>
                    <span>{user.role}</span>
                  </div>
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
            )) : (
              <div className="empty-state">
                No users match your search.
              </div>
            )}
          </div>
        </section>

        <section className="panel admin-panel">
          <div className="panel-heading admin-panel-heading">
            <div>
              <h2>Published items</h2>
              <p className="section-copy">{filteredNotes.length} of {data.notes.length} records</p>
            </div>
            <div className="admin-search">
              <label htmlFor="admin-note-search">Search notes</label>
              <input
                id="admin-note-search"
                type="search"
                placeholder="Title, description, type, uploader..."
                value={noteSearch}
                onChange={(event) => setNoteSearch(event.target.value)}
              />
            </div>
          </div>
          <div className="admin-list">
            {filteredNotes.length ? filteredNotes.map((note) => (
              <article className="admin-card" key={note._id}>
                <div className="admin-card-content">
                  <strong>{note.title}</strong>
                  <p>{note.description || "No description"}</p>
                  <div className="admin-meta-row">
                    <span>{note.fileType}</span>
                    <span>@{note.uploader?.username || "unknown"}</span>
                    <span>{note.uploader?.email || "No email"}</span>
                  </div>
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
            )) : (
              <div className="empty-state">
                No published items match your search.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminPage;
