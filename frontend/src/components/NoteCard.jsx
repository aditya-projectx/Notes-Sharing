const formatDate = (value) =>
  new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  });

const getFileUrl = (fileUrl) =>
  fileUrl ? `${import.meta.env.VITE_SERVER_URL || "http://localhost:5000"}${fileUrl}` : "";

const getAvatarUrl = (photoUrl) => getFileUrl(photoUrl);

const NoteCard = ({ note, currentUserId, onToggleLike }) => {
  const likeCount = note.likes?.length || 0;
  const isLiked = note.likes?.some((id) => String(id) === String(currentUserId));

  return (
    <article className="note-card">
      <div className="note-top">
        <div>
          <p className="note-type">{note.uploadMode} upload</p>
          <h3>{note.title}</h3>
        </div>
        <span className="pill">{note.fileType}</span>
      </div>
      <p>{note.description || "No description provided."}</p>
      {note.textContent ? <pre className="note-text">{note.textContent}</pre> : null}
      {note.fileUrl ? (
        <a className="file-link" href={getFileUrl(note.fileUrl)} target="_blank" rel="noreferrer">
          Open {note.originalName || "file"}
        </a>
      ) : null}
      <div className="note-actions">
        <button
          className={`like-btn ${isLiked ? "liked" : ""}`}
          type="button"
          onClick={() => onToggleLike(note._id)}
        >
          {isLiked ? "Liked" : "Like"} {likeCount ? `(${likeCount})` : ""}
        </button>
      </div>
      <div className="note-meta">
        <span className="note-uploader">
          {note.uploader?.photoUrl ? (
            <img
              className="avatar avatar-xs"
              src={getAvatarUrl(note.uploader.photoUrl)}
              alt={note.uploader.fullName}
            />
          ) : (
            <span className="avatar avatar-xs avatar-fallback">
              {(note.uploader?.fullName || note.uploader?.username || "U").charAt(0).toUpperCase()}
            </span>
          )}
          <span>Posted by @{note.uploader?.username}</span>
        </span>
        <span>{formatDate(note.createdAt)}</span>
      </div>
    </article>
  );
};

export default NoteCard;
