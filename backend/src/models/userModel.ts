import mongoose, { Schema, Document } from "mongoose";

export enum Role {
    ADMIN = "ADMIN",
    AUTHOR = "AUTHOR",
    READER = "READER",
}

export interface IUser extends Document {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    roles: Role[];
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<IUser>(
    {
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        roles: {
            type: [String],
            enum: Object.values(Role),
            default: [Role.READER],
        },
    },
    { timestamps: true }
);

export const User = mongoose.model<IUser>("User", userSchema);
