import mongoose, { Schema, Document } from "mongoose";

export enum BookStatus {
    DRAFT = "DRAFT",
    PUBLISHED = "PUBLISHED",
}

export interface IBook extends Document {
    title: string;
    description: string;
    coverImage: string;
    author: mongoose.Types.ObjectId;
    genre: string;
    status: BookStatus;
    createdAt: Date;
    updatedAt: Date;
}

const bookSchema = new Schema<IBook>(
    {
        title: { type: String, required: true },
        description: { type: String, required: true },
        coverImage: { type: String, default: "" }, // URL from Cloudinary
        author: { type: Schema.Types.ObjectId, ref: "User", required: true },
        genre: { type: String, required: true },
        status: {
            type: String,
            enum: Object.values(BookStatus),
            default: BookStatus.DRAFT,
        },
    },
    { timestamps: true }
);

export const Book = mongoose.model<IBook>("Book", bookSchema);
