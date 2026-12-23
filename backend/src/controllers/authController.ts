import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User";

const COOKIE_NAME = "token";

function signToken(userId: string): string {
    return jwt.sign({ userId }, process.env.JWT_SECRET as string, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    } as jwt.SignOptions);
}

function setAuthCookie(res: Response, token: string): void {
    const isProd = process.env.NODE_ENV === "production";

    res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/",
    });
}

export async function signup(req: Request, res: Response): Promise<Response> {
    try {
        const { name, email, password } = req.body as {
            name?: string;
            email?: string;
            password?: string;
        };

        if (!name || !email || !password) {
            return res.status(400).json({ message: "Name, email, and password are all required" });
        }

        if (password.length < 8) {
            return res.status(400).json({ message: "Password must be at least 8 characters" });
        }

        const existing = await User.findOne({ email: email.toLowerCase().trim() });
        if (existing) {
            return res.status(409).json({ message: "An account with that email already exists" });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({ name, email, passwordHash });

        const token = signToken(user._id.toString());
        setAuthCookie(res, token);

        return res.status(201).json({ user: user.toSafeObject() });
    } catch (err: any) {
        if (err.name === "ValidationError") {
            const firstError = Object.values(err.errors)[0] as { message: string };
            return res.status(400).json({ message: firstError?.message || "Invalid input" });
        }
        console.error("Signup error:", err);
        return res.status(500).json({ message: "Something went wrong creating your account" });
    }
}

export async function login(req: Request, res: Response): Promise<void> {
    try {
        const { email, password } = req.body as { email?: string; password?: string };

        if (!email || !password) {
            res.status(400).json({ message: "Email and password are required" });
            return;
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });

        if (!user) {
            res.status(401).json({ message: "Incorrect email or password" });
            return;
        }

        const validPassword = await user.comparePassword(password);
        if (!validPassword) {
            res.status(401).json({ message: "Incorrect email or password" });
            return;
        }

        const token = signToken(user._id.toString());
        setAuthCookie(res, token);

        res.status(200).json({ user: user.toSafeObject() });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ message: "Something went wrong logging you in" });
    }
}

export function logout(req: Request, res: Response): Response {
    res.clearCookie(COOKIE_NAME, { path: "/" });
    return res.status(200).json({ message: "Logged out" });
}

export async function me(req: Request, res: Response): Promise<Response> {
    return res.status(200).json({ user: req.user!.toSafeObject() });
}