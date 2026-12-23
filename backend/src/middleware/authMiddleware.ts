import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User";

interface JwtPayload {
    userId: string;
}

async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
    const token = req.cookies?.token;

    if (!token) {
        res.status(401).json({ message: "Not authenticated" });
        return;
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload;
        const user = await User.findById(payload.userId);

        if (!user) {
            res.status(401).json({ message: "User no longer exists" });
            return;
        }

        req.user = user;
        next();
    } catch (err) {
        res.status(401).json({ message: "Invalid or expired session" });
    }
}

export default requireAuth;