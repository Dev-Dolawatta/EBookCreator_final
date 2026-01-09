import { Request, Response } from "express";
import { Book, BookStatus } from "../models/bookModel";
import cloudinary from "../config/cloudinary";
import { Role } from "../models/userModel";

// Extend Request to include user and file
interface AuthRequest extends Request {
    user?: any;
    file?: Express.Multer.File;
}

export const createBook = async (req: AuthRequest, res: Response) => {
    try {
        const { title, description, genre } = req.body;
        let coverImage = "";

        if (req.file) {
            const result: any = await new Promise((resolve, reject) => {
                const upload_stream = cloudinary.uploader.upload_stream(
                    { folder: "ebooks/covers" },
                    (error, result) => {
                        if (error) return reject(error);
                        resolve(result);
                    }
                );
                upload_stream.end(req.file?.buffer);
            });
            coverImage = result.secure_url;
        }

        const newBook = new Book({
            title,
            description,
            genre,
            coverImage,
            author: req.user.sub,
        });

        await newBook.save();
        res.status(201).json({ message: "Book created successfully", data: newBook });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getAllBooks = async (req: Request, res: Response) => {
    try {
        const books = await Book.find({ status: BookStatus.PUBLISHED }).populate("author", "firstName lastName");
        res.status(200).json({ data: books });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getMyBooks = async (req: AuthRequest, res: Response) => {
    try {
        const books = await Book.find({ author: req.user.sub });
        res.status(200).json({ data: books });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getBookById = async (req: Request, res: Response) => {
    try {
        const book = await Book.findById(req.params.id).populate("author", "firstName lastName");
        if (!book) return res.status(404).json({ message: "Book not found" });
        res.status(200).json({ data: book });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteBook = async (req: AuthRequest, res: Response) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) return res.status(404).json({ message: "Book not found" });

        if (book.author.toString() !== req.user.sub && !req.user.roles.includes(Role.ADMIN)) {
            return res.status(403).json({ message: "Not authorized to delete this book" });
        }

        await book.deleteOne();
        res.status(200).json({ message: "Book deleted successfully" });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
}
