import { Request, Response, NextFunction } from "express";
import { Role } from "../models/userModel";

export const authorizeRoles = (...allowedRoles: Role[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const userRoles = (req as any).user?.roles; // Assumes roles are attached to req.user by auth middleware

        if (!userRoles) {
            return res.status(403).json({ message: "Access denied: No roles found" });
        }

        // Check if user has at least one of the allowed roles
        // Note: In some systems, we might require ALL roles, but typically it's "one of"
        const hasPermission = userRoles.some((role: Role) => allowedRoles.includes(role));

        if (hasPermission) {
            next();
        } else {
            res.status(403).json({ message: "Forbidden: Insufficient permissions" });
        }
    };
};
