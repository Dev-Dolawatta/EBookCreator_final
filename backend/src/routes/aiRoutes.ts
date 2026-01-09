import express from "express";
import { generateOutline, generateChapterContent } from "../controllers/aiController";
import { authenticate } from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/authorizeRoles";
import { Role } from "../models/userModel";

const router = express.Router();

router.post("/generate-outline", authenticate, authorizeRoles(Role.AUTHOR, Role.ADMIN), generateOutline);
router.post("/generate-content", authenticate, authorizeRoles(Role.AUTHOR, Role.ADMIN), generateChapterContent);

export default router;
