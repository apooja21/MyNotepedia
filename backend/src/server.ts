import "dotenv/config";

import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./config/db";
import authRoutes from "./routes/authRoutes";
import notebookRoutes from "./routes/notebookRoutes";
import assetRoutes from "./routes/assetRoutes";

const app = express();

connectDB();

app.use(express.json({ limit: "5mb" }));
app.use(cookieParser());
app.use(
    cors({
        origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
        credentials: true,
    })
);

// All routes go here, above the 404 handler
app.use("/api/auth", authRoutes);
app.use("/api/notebooks", notebookRoutes);
app.use("/api/assets", assetRoutes);

app.get("/api/health", (req, res) => res.json({ ok: true }));

// 404 handler: must come after every route
app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

// Error handler: must be last
app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, _next: NextFunction) => {
    if (err.type === "entity.too.large") {
        res.status(413).json({ message: "That file or page is too large" });
        return;
    }
    console.error(err);
    res.status(err.status ?? 500).json({ message: "Something went wrong" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));