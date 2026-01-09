import express from "express";
import { getChaptersByBookId, getChapterById, createChapter, updateChapter, deleteChapter } from "../controllers/chapterController";
import { authenticate } from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/authorizeRoles";
import { Role } from "../models/userModel";

const router = express.Router();

router.post("/", authenticate, authorizeRoles(Role.AUTHOR, Role.ADMIN), createChapter);
router.get("/book/:bookId", getChaptersByBookId);
router.get("/:id", getChapterById);
router.put("/:id", authenticate, authorizeRoles(Role.AUTHOR, Role.ADMIN), updateChapter);
router.delete("/:id", authenticate, authorizeRoles(Role.AUTHOR, Role.ADMIN), deleteChapter);

export default router;
