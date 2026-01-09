import express from "express";
import { createBook, getAllBooks, getMyBooks, getBookById, deleteBook } from "../controllers/bookController";
import { authenticate } from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/authorizeRoles";
import { upload } from "../middleware/upload";
import { Role } from "../models/userModel";

const router = express.Router();

router.post("/", authenticate, authorizeRoles(Role.AUTHOR, Role.ADMIN), upload.single("coverImage"), createBook);
router.get("/", getAllBooks); // Public: View published books
router.get("/my-books", authenticate, authorizeRoles(Role.AUTHOR, Role.ADMIN), getMyBooks);
router.get("/:id", getBookById);
router.delete("/:id", authenticate, authorizeRoles(Role.AUTHOR, Role.ADMIN), deleteBook);

export default router;
