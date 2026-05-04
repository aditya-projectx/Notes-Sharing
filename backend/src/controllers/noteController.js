import Note from "../models/Note.js";

const detectFileType = (mimeType = "", originalName = "") => {
  const lowerMime = mimeType.toLowerCase();
  const lowerName = originalName.toLowerCase();

  if (lowerMime.includes("pdf") || lowerName.endsWith(".pdf")) {
    return "pdf";
  }

  if (lowerMime.startsWith("image/")) {
    return "image";
  }

  if (lowerMime.includes("text") || lowerName.endsWith(".txt")) {
    return "text";
  }

  if (lowerName.includes("assignment")) {
    return "assignment";
  }

  return "other";
};

export const createNote = async (req, res) => {
  try {
    const { title, description, uploadMode = "simple", textContent = "" } = req.body;
    const normalizedTextContent = textContent.trim();
    const normalizedTitle = uploadMode === "quick" ? "quick" : title?.trim();

    if (!normalizedTitle) {
      return res.status(400).json({ message: "Title is required." });
    }

    if (uploadMode === "simple" && !req.file && !normalizedTextContent) {
      return res
        .status(400)
        .json({ message: "Upload requires a file or text content." });
    }

    if (uploadMode === "quick" && !req.file && !normalizedTextContent) {
      return res
        .status(400)
        .json({ message: "Quick upload requires a file or text content." });
    }

    const note = await Note.create({
      uploader: req.user._id,
      title: normalizedTitle,
      description,
      uploadMode,
      textContent: normalizedTextContent,
      fileType: detectFileType(req.file?.mimetype, req.file?.originalname),
      fileName: req.file?.filename || "",
      originalName: req.file?.originalname || "",
      mimeType: req.file?.mimetype || "",
      fileUrl: req.file ? `/uploads/files/${req.file.filename}` : "",
      size: req.file?.size || 0
    });

    const populatedNote = await Note.findById(note._id).populate(
      "uploader",
      "fullName username email photoUrl"
    );

    return res.status(201).json(populatedNote);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getNotes = async (req, res) => {
  try {
    const q = req.query.q?.trim() || "";
    const notes = await Note.find(
      q
        ? {
            $or: [
              { title: { $regex: q, $options: "i" } },
              { description: { $regex: q, $options: "i" } },
              { textContent: { $regex: q, $options: "i" } },
              { originalName: { $regex: q, $options: "i" } }
            ]
          }
        : {}
    )
      .populate("uploader", "fullName username email photoUrl")
      .sort({ createdAt: -1 });

    return res.json(notes);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const toggleNoteLike = async (req, res) => {
  try {
    const note = await Note.findById(req.params.noteId).populate(
      "uploader",
      "fullName username email photoUrl"
    );

    if (!note) {
      return res.status(404).json({ message: "Note not found." });
    }

    const userId = String(req.user._id);
    const existingLikeIndex = note.likes.findIndex((id) => String(id) === userId);

    if (existingLikeIndex >= 0) {
      note.likes.splice(existingLikeIndex, 1);
    } else {
      note.likes.push(req.user._id);
    }

    await note.save();

    return res.json(note);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
