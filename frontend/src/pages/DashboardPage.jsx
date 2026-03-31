import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";
import NoteCard from "../components/NoteCard";
import { useAuth } from "../context/AuthContext";

const initialUploadForm = {
  uploadMode: "simple",
  title: "",
  description: "",
  textContent: "",
  file: null
};

const getAssetUrl = (fileUrl) =>
  fileUrl ? `${import.meta.env.VITE_SERVER_URL || "http://localhost:5000"}${fileUrl}` : "";

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "U";

const DashboardPage = () => {
  const { user, logout, setUser } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [query, setQuery] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [uploadModalMode, setUploadModalMode] = useState(null);
  const [profileMessage, setProfileMessage] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [leaderboard, setLeaderboard] = useState([]);
  const [userQuery, setUserQuery] = useState("");
  const [userResults, setUserResults] = useState([]);
  const [uploadForm, setUploadForm] = useState(initialUploadForm);
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || "",
    username: user?.username || "",
    bio: user?.bio || "",
    photo: null
  });

  useEffect(() => {
    fetchNotes();
    fetchLeaderboard();
  }, []);

  useEffect(() => {
    setProfileForm({
      fullName: user?.fullName || "",
      username: user?.username || "",
      bio: user?.bio || "",
      photo: null
    });
  }, [user]);

  const fetchNotes = async (search = "") => {
    const { data } = await api.get(`/notes${search ? `?q=${encodeURIComponent(search)}` : ""}`);
    setNotes(data);
  };

  const fetchLeaderboard = async () => {
    const { data } = await api.get("/users/leaderboard");
    setLeaderboard(data);
  };

  const searchUsers = async () => {
    const { data } = await api.get(`/users/search?q=${encodeURIComponent(userQuery)}`);
    setUserResults(data);
  };

  const openUploadModal = (mode) => {
    setUploadMessage("");
    setUploadForm(
      mode === "quick"
        ? {
            uploadMode: "quick",
            title: "quick",
            description: "",
            textContent: "",
            file: null
          }
        : initialUploadForm
    );
    setUploadModalMode(mode);
  };

  const handleUpload = async (event) => {
    event.preventDefault();
    setUploadMessage("");

    try {
      const formData = new FormData();
      formData.append("uploadMode", uploadForm.uploadMode);
      formData.append("title", uploadForm.uploadMode === "quick" ? "quick" : uploadForm.title);
      formData.append("description", uploadForm.description);
      formData.append("textContent", uploadForm.textContent);
      if (uploadForm.file) {
        formData.append("file", uploadForm.file);
      }

      const { data } = await api.post("/notes", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setNotes((current) => [data, ...current]);
      setUploadForm(initialUploadForm);
      setUploadMessage("Upload added successfully.");
      setUploadModalMode(null);
      fetchLeaderboard();
    } catch (error) {
      setUploadMessage(error.response?.data?.message || "Upload failed.");
    }
  };

  const handleToggleLike = async (noteId) => {
    const { data } = await api.post(`/notes/${noteId}/like`);
    setNotes((current) => current.map((note) => (note._id === noteId ? data : note)));
    fetchLeaderboard();
  };

  const toggleFollow = async (targetId) => {
    await api.post(`/users/${targetId}/follow`);
    const refreshed = await api.get("/auth/me");
    setUser(refreshed.data);
    searchUsers();
    fetchLeaderboard();
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    setProfileMessage("");

    try {
      const formData = new FormData();
      formData.append("fullName", profileForm.fullName);
      formData.append("username", profileForm.username);
      formData.append("bio", profileForm.bio);
      if (profileForm.photo) {
        formData.append("photo", profileForm.photo);
      }

      const { data } = await api.put("/users/me", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setUser(data);
      setProfileForm((current) => ({ ...current, photo: null }));
      setProfileMessage("Profile updated successfully.");
    } catch (error) {
      setProfileMessage(error.response?.data?.message || "Profile update failed.");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="app-shell dashboard-shell">
      <header className="topbar dashboard-topbar">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Welcome {user?.fullName || user?.username}</h1>
          <p className="topbar-subtext">All Notes</p>
        </div>
        <div className="topbar-actions">
          <button className="secondary-btn" type="button" onClick={() => openUploadModal("simple")}>
            Upload
          </button>
          <button className="secondary-btn" type="button" onClick={() => openUploadModal("quick")}>
            Quick Upload
          </button>
          <button className="secondary-btn" type="button" onClick={() => setProfileOpen(true)}>
            Profile
          </button>
          {user?.role === "admin" ? (
            <Link className="secondary-btn" to="/admin">
              Admin
            </Link>
          ) : null}
          <Link className="secondary-btn" to="/messages">
            Messages
          </Link>
          <button className="secondary-btn" type="button" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <div className="dashboard-layout">
        <section className="panel notes-panel notes-panel-wide">
          <div className="panel-heading notes-panel-header">
            <div>
              <h2>Shared notes</h2>
              <p className="section-copy">Search and browse every uploaded note from one wide view.</p>
            </div>
            <div className="search-row notes-search-row">
              <input
                placeholder="Search files, titles, descriptions, or quick text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button className="secondary-btn" type="button" onClick={() => fetchNotes(query)}>
                Search
              </button>
            </div>
          </div>

          <div className="notes-grid notes-grid-wide">
            {notes.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                currentUserId={user?._id}
                onToggleLike={handleToggleLike}
              />
            ))}
          </div>
        </section>

        <aside className="dashboard-aside">
          <section className="panel side-panel">
            <div className="panel-heading panel-heading-stack">
              <div>
                <h2>Top 5 leaderboard</h2>
                <p className="section-copy">Users with the most liked notes right now.</p>
              </div>
            </div>

            <div className="user-list compact-user-list">
              {leaderboard.map((person, index) => (
                <div className="user-card leaderboard-card" key={person._id}>
                  <div className="user-card-main">
                    <span className="leader-rank">#{index + 1}</span>
                    {person.photoUrl ? (
                      <img
                        className="avatar avatar-md"
                        src={getAssetUrl(person.photoUrl)}
                        alt={person.fullName}
                      />
                    ) : (
                      <div className="avatar avatar-md avatar-fallback">
                        {getInitials(person.fullName)}
                      </div>
                    )}
                    <div>
                      <strong>{person.fullName}</strong>
                      <p>@{person.username}</p>
                    </div>
                  </div>
                  <div className="leaderboard-meta">
                    <span>{person.totalLikes} likes</span>
                    <span>{person.totalPosts} posts</span>
                    <span>{person.followersCount} followers</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="panel side-panel">
            <div className="panel-heading panel-heading-stack">
              <div>
                <h2>Search users</h2>
                <p className="section-copy">Find people, follow them, or start chatting.</p>
              </div>
            </div>

            <div className="search-row compact-search">
              <input
                placeholder="Search by name, username, or email"
                value={userQuery}
                onChange={(event) => setUserQuery(event.target.value)}
              />
              <button className="secondary-btn" type="button" onClick={searchUsers}>
                Search
              </button>
            </div>

            <div className="user-list compact-user-list">
              {userResults.map((person) => {
                const isFollowing = user?.following?.includes(person._id);
                return (
                  <div className="user-card user-card-compact" key={person._id}>
                    <div className="user-card-main">
                      {person.photoUrl ? (
                        <img
                          className="avatar avatar-md"
                          src={getAssetUrl(person.photoUrl)}
                          alt={person.fullName}
                        />
                      ) : (
                        <div className="avatar avatar-md avatar-fallback">
                          {getInitials(person.fullName)}
                        </div>
                      )}
                      <div>
                        <strong>{person.fullName}</strong>
                        <p>@{person.username}</p>
                      </div>
                    </div>
                    <div className="action-row action-row-stack">
                      <button
                        className="secondary-btn"
                        type="button"
                        onClick={() => navigate(`/messages?user=${person._id}`)}
                      >
                        Chat
                      </button>
                      <button
                        className="secondary-btn"
                        type="button"
                        onClick={() => toggleFollow(person._id)}
                      >
                        {isFollowing ? "Unfollow" : "Follow"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </aside>
      </div>

      {profileOpen ? (
        <div className="modal-overlay" role="presentation" onClick={() => setProfileOpen(false)}>
          <section
            className="panel profile-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Edit profile"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="panel-heading">
              <div>
                <h2>Your profile</h2>
                <p className="section-copy">Edit your details and photo here.</p>
              </div>
              <button className="secondary-btn" type="button" onClick={() => setProfileOpen(false)}>
                Close
              </button>
            </div>

            <div className="profile-hero">
              {user?.photoUrl ? (
                <img
                  className="avatar avatar-xl"
                  src={getAssetUrl(user.photoUrl)}
                  alt={user.fullName}
                />
              ) : (
                <div className="avatar avatar-xl avatar-fallback">{getInitials(user?.fullName)}</div>
              )}
              <div>
                <strong>{user?.fullName}</strong>
                <p>@{user?.username}</p>
                <p>{user?.email}</p>
              </div>
            </div>

            <form className="upload-form compact-form" onSubmit={handleProfileSave}>
              <input
                placeholder="Full name"
                value={profileForm.fullName}
                onChange={(event) =>
                  setProfileForm((current) => ({ ...current, fullName: event.target.value }))
                }
                required
              />
              <input
                placeholder="Username"
                value={profileForm.username}
                onChange={(event) =>
                  setProfileForm((current) => ({ ...current, username: event.target.value }))
                }
                required
              />
              <textarea
                placeholder="Short bio"
                value={profileForm.bio}
                onChange={(event) =>
                  setProfileForm((current) => ({ ...current, bio: event.target.value }))
                }
              />
              <input
                type="file"
                accept="image/*"
                onChange={(event) =>
                  setProfileForm((current) => ({
                    ...current,
                    photo: event.target.files?.[0] || null
                  }))
                }
              />
              <button className="primary-btn" type="submit" disabled={savingProfile}>
                {savingProfile ? "Saving..." : "Save profile"}
              </button>
              {profileMessage ? <p className="status-text">{profileMessage}</p> : null}
            </form>
          </section>
        </div>
      ) : null}

      {uploadModalMode ? (
        <div className="modal-overlay" role="presentation" onClick={() => setUploadModalMode(null)}>
          <section
            className="panel profile-modal"
            role="dialog"
            aria-modal="true"
            aria-label={uploadModalMode === "quick" ? "Quick upload" : "Upload note"}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="panel-heading">
              <div>
                <h2>{uploadModalMode === "quick" ? "Quick upload" : "Upload note"}</h2>
                <p className="section-copy">
                  {uploadModalMode === "quick"
                    ? 'Title is fixed to "quick" and you can post text or a file directly.'
                    : "Add a title, description, and then upload a file or text."}
                </p>
              </div>
              <button className="secondary-btn" type="button" onClick={() => setUploadModalMode(null)}>
                Close
              </button>
            </div>

            <form className="upload-form compact-form" onSubmit={handleUpload}>
              {uploadModalMode === "quick" ? (
                <input value="quick" disabled />
              ) : (
                <input
                  placeholder="Title"
                  value={uploadForm.title}
                  onChange={(event) =>
                    setUploadForm((current) => ({ ...current, title: event.target.value }))
                  }
                  required
                />
              )}
              {uploadModalMode === "quick" ? null : (
                <textarea
                  placeholder="Description"
                  value={uploadForm.description}
                  onChange={(event) =>
                    setUploadForm((current) => ({ ...current, description: event.target.value }))
                  }
                />
              )}
              <textarea
                placeholder={
                  uploadModalMode === "quick" ? "Write quick text here" : "Add text content here"
                }
                value={uploadForm.textContent}
                onChange={(event) =>
                  setUploadForm((current) => ({ ...current, textContent: event.target.value }))
                }
              />
              <input
                type="file"
                accept="image/*,.pdf,.txt,.doc,.docx"
                onChange={(event) =>
                  setUploadForm((current) => ({
                    ...current,
                    file: event.target.files?.[0] || null
                  }))
                }
              />
              <button className="primary-btn" type="submit">
                {uploadModalMode === "quick" ? "Post quick upload" : "Publish upload"}
              </button>
              {uploadMessage ? <p className="status-text">{uploadMessage}</p> : null}
            </form>
          </section>
        </div>
      ) : null}
    </div>
  );
};

export default DashboardPage;
