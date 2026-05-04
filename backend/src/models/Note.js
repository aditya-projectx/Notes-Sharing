import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    uploader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: ""
    },
    uploadMode: {
      type: String,
      enum: ["simple", "quick"],
      default: "simple"
    },
    fileType: {
      type: String,
      enum: ["pdf", "image", "assignment", "text", "other"],
      default: "other"
    },
    textContent: {
      type: String,
      default: ""
    },
    fileName: {
      type: String,
      default: ""
    },
    originalName: {
      type: String,
      default: ""
    },
    mimeType: {
      type: String,
      default: ""
    },
    fileUrl: {
      type: String,
      default: ""
    },
    size: {
      type: Number,
      default: 0
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ]
  },
  { timestamps: true }
);

const Note = mongoose.model("Note", noteSchema);

export default Note;
