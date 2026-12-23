import { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import Asset from "../models/Asset";
import Notebook from "../models/Notebook";
import Page from "../models/Page";

const MAX_ASSETS_PER_PAGE = 50;

// The browser tells us what a file is, but we check the file's first bytes instead,
// so a renamed script can never be stored as an "image".
export function sniffImageType(buf: Buffer): string | null {
    if (
        buf.length >= 8 &&
        buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    ) {
        return "image/png";
    }
    if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
        return "image/jpeg";
    }
    if (buf.length >= 6) {
        const head = buf.toString("ascii", 0, 6);
        if (head === "GIF87a" || head === "GIF89a") return "image/gif";
    }
    if (buf.length >= 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
        return "image/webp";
    }
    return null;
}

// POST /api/assets?notebookId=...&pageId=...   (body is the raw image)
export async function uploadAsset(req: Request, res: Response): Promise<void> {
    try {
        const notebookId = String(req.query.notebookId ?? "");
        const pageId = String(req.query.pageId ?? "");
        if (!isValidObjectId(notebookId) || !isValidObjectId(pageId)) {
            res.status(400).json({ message: "Missing notebook or page" });
            return;
        }

        const body: unknown = req.body;
        if (!Buffer.isBuffer(body) || body.length === 0) {
            res.status(415).json({ message: "Only PNG, JPEG, GIF, or WebP images are supported" });
            return;
        }

        const contentType = sniffImageType(body);
        if (!contentType) {
            res.status(415).json({ message: "Only PNG, JPEG, GIF, or WebP images are supported" });
            return;
        }

        const notebook = await Notebook.findOne({ _id: notebookId, userId: req.user!._id });
        if (!notebook) {
            res.status(404).json({ message: "Notebook not found" });
            return;
        }
        const page = await Page.findOne({ _id: pageId, notebookId: notebook._id });
        if (!page) {
            res.status(404).json({ message: "Page not found" });
            return;
        }

        const count = await Asset.countDocuments({ pageId: page._id });
        if (count >= MAX_ASSETS_PER_PAGE) {
            res.status(400).json({ message: `A page can hold up to ${MAX_ASSETS_PER_PAGE} images` });
            return;
        }

        const asset = await Asset.create({
            userId: req.user!._id,
            notebookId: notebook._id,
            pageId: page._id,
            contentType,
            size: body.length,
            data: body,
        });

        res.status(201).json({ id: asset._id.toString() });
    } catch (err) {
        console.error("Upload asset error:", err);
        res.status(500).json({ message: "Could not upload the image" });
    }
}

// GET /api/assets/:id
export async function getAsset(req: Request, res: Response): Promise<void> {
    try {
        const id = String(req.params.id);
        if (!isValidObjectId(id)) {
            res.status(404).json({ message: "Image not found" });
            return;
        }

        const asset = await Asset.findOne({ _id: id, userId: req.user!._id });
        if (!asset) {
            res.status(404).json({ message: "Image not found" });
            return;
        }

        res.set({
            "Content-Type": asset.contentType,
            "Content-Length": String(asset.data.length),
            "Cache-Control": "private, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
        });
        res.status(200).send(asset.data);
    } catch (err) {
        console.error("Get asset error:", err);
        res.status(500).json({ message: "Could not load the image" });
    }
}