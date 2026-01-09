import mongoose, { Schema, Document } from "mongoose";

export interface IChapter extends Document {
    bookId: mongoose.Types.ObjectId;
    title: string;
    content: string; // Markdown or HTML
    order: number;
}

const chapterSchema = new Schema<IChapter>(
    {
        bookId: { type: Schema.Types.ObjectId, ref: "Book", required: true },
        title: { type: String, required: true },
        content: { type: String, default: "" },
        order: { type: Number, required: true },
    },
    { timestamps: true }
);

export const Chapter = mongoose.model<IChapter>("Chapter", chapterSchema);
