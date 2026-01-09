import jwt from "jsonwebtoken";
import { IUser } from "../models/userModel";
import dotenv from "dotenv";

dotenv.config();

export const signAccessToken = (user: IUser): string => {
    return jwt.sign(
        { sub: user._id, roles: user.roles },
        process.env.JWT_SECRET!,
        { expiresIn: "15m" } // Short-lived access token
    );
};

export const signRefreshToken = (user: IUser): string => {
    return jwt.sign(
        { sub: user._id },
        process.env.REFRESH_SECRET!,
        { expiresIn: "7d" } // Long-lived refresh token
    );
};
