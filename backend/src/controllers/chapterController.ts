import { Request, Response } from "express";
import { Chapter } from "../models/chapterModel";
import { Book } from "../models/bookModel";

export const getChaptersByBookId = async (req: Request, res: Response) => {
    try {
        const chapters = await Chapter.find({ bookId: req.params.bookId }).sort({ order: 1 });
        res.status(200).json({ data: chapters });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
}

export const getChapterById = async (req: Request, res: Response) => {
    try {
        const chapter = await Chapter.findById(req.params.id);
        if (!chapter) return res.status(404).json({ message: "Chapter not found" });
        res.status(200).json({ data: chapter });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
}

export const createChapter = async (req: Request, res: Response) => {
    try {
        const { bookId, title, content, order } = req.body;

        // Check if book exists
        const book = await Book.findById(bookId);
        if (!book) return res.status(404).json({ message: "Book not found" });

        // Create chapter
        const newChapter = new Chapter({
            bookId,
            title,
            content,
            order,
        });

        await newChapter.save();
        res.status(201).json({ message: "Chapter created", data: newChapter });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const updateChapter = async (req: Request, res: Response) => {
    try {
        const { title, content, order } = req.body;
        const updateData: any = {};
        if (title !== undefined) updateData.title = title;
        if (content !== undefined) updateData.content = content;
        if (order !== undefined) updateData.order = order;

        const chapter = await Chapter.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        );

        if (!chapter) return res.status(404).json({ message: "Chapter not found" });

        res.status(200).json({ message: "Chapter updated", data: chapter });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
}

export const deleteChapter = async (req: Request, res: Response) => {
    try {
        const chapter = await Chapter.findByIdAndDelete(req.params.id);
        if (!chapter) return res.status(404).json({ message: "Chapter not found" });
        res.status(200).json({ message: "Chapter deleted" });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
}
