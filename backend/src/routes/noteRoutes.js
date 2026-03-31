import express from "express";
import { createNote, getNotes, toggleNoteLike } from "../controllers/noteController.js";
import { protect } from "../middleware/authMiddleware.js";
import { upload } from "../utils/upload.js";

const router = express.Router();

router.get("/", protect, getNotes);
router.post("/", protect, upload.single("file"), createNote);
router.post("/:noteId/like", protect, toggleNoteLike);

export default router;
