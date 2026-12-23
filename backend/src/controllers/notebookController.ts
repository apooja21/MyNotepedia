import Page, { IPage } from "../models/Page";
import { serializePage } from "./pageController";
import { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import Notebook, { INotebook, COVER_COLORS } from "../models/Notebook";
import Asset from "../models/Asset";

function serialize(nb: INotebook) {
    return {
        id: nb._id.toString(),
        title: nb.title,
        coverColor: nb.coverColor,
        pageCount: nb.pageOrder.length,
        createdAt: nb.createdAt,
        updatedAt: nb.updatedAt,
    };
}

function isCoverColor(value: unknown): value is string {
    return typeof value === "string" && (COVER_COLORS as readonly string[]).includes(value);
}

// GET /api/notebooks
export async function listNotebooks(req: Request, res: Response): Promise<void> {
    try {
        const notebooks = await Notebook.find({ userId: req.user!._id }).sort({ updatedAt: -1 });
        res.status(200).json({ notebooks: notebooks.map(serialize) });
    } catch (err) {
        console.error("List notebooks error:", err);
        res.status(500).json({ message: "Could not load your notebooks" });
    }
}

// POST /api/notebooks
export async function createNotebook(req: Request, res: Response): Promise<void> {
    try {
        const { title, coverColor } = req.body as { title?: unknown; coverColor?: unknown };

        if (typeof title !== "string" || !title.trim()) {
            res.status(400).json({ message: "Give your notebook a title" });
            return;
        }
        if (title.trim().length > 80) {
            res.status(400).json({ message: "Title must be 80 characters or fewer" });
            return;
        }
        if (coverColor !== undefined && !isCoverColor(coverColor)) {
            res.status(400).json({ message: "Pick one of the available cover colors" });
            return;
        }

        const notebook = await Notebook.create({
            userId: req.user!._id,
            title: title.trim(),
            ...(coverColor !== undefined && { coverColor }),
        });

        res.status(201).json({ notebook: serialize(notebook) });
    } catch (err) {
        console.error("Create notebook error:", err);
        res.status(500).json({ message: "Could not create the notebook" });
    }
}

// GET /api/notebooks/:id
export async function getNotebook(req: Request, res: Response): Promise<void> {
    try {
        const id = String(req.params.id);
        if (!isValidObjectId(id)) {
            res.status(404).json({ message: "Notebook not found" });
            return;
        }

        const notebook = await Notebook.findOne({ _id: id, userId: req.user!._id });
        if (!notebook) {
            res.status(404).json({ message: "Notebook not found" });
            return;
        }

        // Only the light fields: drawings and text are loaded per page later
        const pages = await Page.find({ _id: { $in: notebook.pageOrder } }).select(
            "background updatedAt"
        );
        const byId = new Map<string, IPage>(
            pages.map((p) => [p._id.toString(), p] as [string, IPage])
        );
        const ordered = notebook.pageOrder
            .map((pageId) => byId.get(pageId.toString()))
            .filter((p): p is IPage => p !== undefined);

        res.status(200).json({
            notebook: serialize(notebook),
            pages: ordered.map(serializePage),
        });
    } catch (err) {
        console.error("Get notebook error:", err);
        res.status(500).json({ message: "Could not load the notebook" });
    }
}

// PATCH /api/notebooks/:id
export async function updateNotebook(req: Request, res: Response): Promise<void> {
    try {
        const id = String(req.params.id);
        if (!isValidObjectId(id)) {
            res.status(404).json({ message: "Notebook not found" });
            return;
        }

        const { title, coverColor } = req.body as { title?: unknown; coverColor?: unknown };
        const updates: Partial<Pick<INotebook, "title" | "coverColor">> = {};

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                res.status(400).json({ message: "Title can't be empty" });
                return;
            }
            if (title.trim().length > 80) {
                res.status(400).json({ message: "Title must be 80 characters or fewer" });
                return;
            }
            updates.title = title.trim();
        }

        if (coverColor !== undefined) {
            if (!isCoverColor(coverColor)) {
                res.status(400).json({ message: "Pick one of the available cover colors" });
                return;
            }
            updates.coverColor = coverColor;
        }

        if (Object.keys(updates).length === 0) {
            res.status(400).json({ message: "Nothing to update" });
            return;
        }

        const notebook = await Notebook.findOneAndUpdate(
            { _id: id, userId: req.user!._id },
            { $set: updates },
            { new: true }
        );

        if (!notebook) {
            res.status(404).json({ message: "Notebook not found" });
            return;
        }

        res.status(200).json({ notebook: serialize(notebook) });
    } catch (err) {
        console.error("Update notebook error:", err);
        res.status(500).json({ message: "Could not update the notebook" });
    }
}

// DELETE /api/notebooks/:id
export async function deleteNotebook(req: Request, res: Response): Promise<void> {
    try {
        const id = String(req.params.id);
        if (!isValidObjectId(id)) {
            res.status(404).json({ message: "Notebook not found" });
            return;
        }

        const notebook = await Notebook.findOneAndDelete({ _id: id, userId: req.user!._id });

        if (!notebook) {
            res.status(404).json({ message: "Notebook not found" });
            return;
        }

        await Page.deleteMany({ notebookId: notebook._id });
        await Asset.deleteMany({ notebookId: notebook._id });
        res.status(200).json({ message: "Notebook deleted" });
    } catch (err) {
        console.error("Delete notebook error:", err);
        res.status(500).json({ message: "Could not delete the notebook" });
    }
}