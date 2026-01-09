import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User, Role } from "../models/userModel";
import { signAccessToken, signRefreshToken } from "../utils/tokens";

export const register = async (req: Request, res: Response) => {
    try {
        const { firstName, lastName, email, password, role } = req.body;

        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        // Note: In a real app, ADMIN registration might be restricted or require a special key
        const user = await User.create({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            roles: role ? [role] : [Role.READER],
        });

        res.status(201).json({
            message: "User registered successfully",
            data: { id: user._id, email: user.email, roles: user.roles },
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        // Check password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        // Generate tokens
        const accessToken = signAccessToken(user);
        const refreshToken = signRefreshToken(user);

        res.status(200).json({
            message: "Login successful",
            data: { accessToken, refreshToken, user: { id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email, roles: user.roles } },
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const refresh = async (req: Request, res: Response) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(400).json({ message: "Refresh Token is required" });
        }

        const payload = jwt.verify(refreshToken, process.env.REFRESH_SECRET!) as { sub: string };
        const user = await User.findById(payload.sub);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const newAccessToken = signAccessToken(user);

        res.status(200).json({ data: { accessToken: newAccessToken } });
    } catch (error) {
        res.status(401).json({ message: "Invalid refresh token" });
    }
};

export const getMe = async (req: Request, res: Response) => {
    // req.user will be set by the auth middleware
    try {
        const userId = (req as any).user.sub;
        const user = await User.findById(userId).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json({ data: user });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
}
