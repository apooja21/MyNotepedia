import { Request, Response } from "express";
import { isValidObjectId, Types } from "mongoose";
import Notebook from "../models/Notebook";
import Page, { IPage, PAGE_BACKGROUNDS, PageBackground } from "../models/Page";
import Asset from "../models/Asset";

const MAX_PAGES = 200;
const MAX_TEXT_BYTES = 1_000_000; // ~1 MB of text JSON per page

// Light version used in lists: no content
export function serializePage(page: IPage) {
    return {
        id: page._id.toString(),
        background: page.background,
        updatedAt: page.updatedAt,
    };
}

function isBackground(value: unknown): value is PageBackground {
    return typeof value === "string" && (PAGE_BACKGROUNDS as readonly string[]).includes(value);
}

function isTextDoc(value: unknown): value is { type: "doc" } {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value) &&
        (value as { type?: unknown }).type === "doc"
    );
}

// POST /api/notebooks/:id/pages
export async function addPage(req: Request, res: Response): Promise<void> {
    try {
        const notebookId = String(req.params.id);
        if (!isValidObjectId(notebookId)) {
            res.status(404).json({ message: "Notebook not found" });
            return;
        }

        const { background } = req.body as { background?: unknown };
        const chosen = background === undefined ? "blank" : background;
        if (!isBackground(chosen)) {
            res.status(400).json({ message: "Pick one of the available page templates" });
            return;
        }

        const notebook = await Notebook.findOne({ _id: notebookId, userId: req.user!._id });
        if (!notebook) {
            res.status(404).json({ message: "Notebook not found" });
            return;
        }

        if (notebook.pageOrder.length >= MAX_PAGES) {
            res.status(400).json({ message: `A notebook can have up to ${MAX_PAGES} pages` });
            return;
        }

        const page = await Page.create({
            notebookId: notebook._id,
            userId: req.user!._id,
            background: chosen,
        });

        await Notebook.updateOne({ _id: notebook._id }, { $push: { pageOrder: page._id } });

        res.status(201).json({ page: serializePage(page) });
    } catch (err) {
        console.error("Add page error:", err);
        res.status(500).json({ message: "Could not add the page" });
    }
}

// GET /api/notebooks/:id/pages/:pageId  (full content, for the editor)
export async function getPage(req: Request, res: Response): Promise<void> {
    try {
        const notebookId = String(req.params.id);
        const pageId = String(req.params.pageId);
        if (!isValidObjectId(notebookId) || !isValidObjectId(pageId)) {
            res.status(404).json({ message: "Page not found" });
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

        res.status(200).json({
            page: {
                ...serializePage(page),
                textContent: page.textContent ?? null,
            },
            notebook: {
                id: notebook._id.toString(),
                title: notebook.title,
                coverColor: notebook.coverColor,
            },
            pageIds: notebook.pageOrder.map((p) => p.toString()),
        });
    } catch (err) {
        console.error("Get page error:", err);
        res.status(500).json({ message: "Could not load the page" });
    }
}

// PATCH /api/notebooks/:id/pages/:pageId  (autosave)
export async function updatePage(req: Request, res: Response): Promise<void> {
    try {
        const notebookId = String(req.params.id);
        const pageId = String(req.params.pageId);
        if (!isValidObjectId(notebookId) || !isValidObjectId(pageId)) {
            res.status(404).json({ message: "Page not found" });
            return;
        }

        const { textContent } = req.body as { textContent?: unknown };

        if (!isTextDoc(textContent)) {
            res.status(400).json({ message: "Page text is not in a valid format" });
            return;
        }
        if (Buffer.byteLength(JSON.stringify(textContent), "utf8") > MAX_TEXT_BYTES) {
            res.status(413).json({ message: "This page has too much text. Move some to a new page." });
            return;
        }

        const notebook = await Notebook.findOne({ _id: notebookId, userId: req.user!._id });
        if (!notebook) {
            res.status(404).json({ message: "Notebook not found" });
            return;
        }

        const page = await Page.findOneAndUpdate(
            { _id: pageId, notebookId: notebook._id },
            { $set: { textContent } },
            { new: true }
        );
        if (!page) {
            res.status(404).json({ message: "Page not found" });
            return;
        }

        // Bump the notebook so the dashboard shows recently edited ones first
        await Notebook.updateOne({ _id: notebook._id }, { $set: { updatedAt: new Date() } });

        res.status(200).json({ updatedAt: page.updatedAt });
    } catch (err) {
        console.error("Update page error:", err);
        res.status(500).json({ message: "Could not save the page" });
    }
}

// PATCH /api/notebooks/:id/pages/reorder
export async function reorderPages(req: Request, res: Response): Promise<void> {
    try {
        const notebookId = String(req.params.id);
        if (!isValidObjectId(notebookId)) {
            res.status(404).json({ message: "Notebook not found" });
            return;
        }

        const { pageIds } = req.body as { pageIds?: unknown };
        if (!Array.isArray(pageIds) || !pageIds.every((p): p is string => typeof p === "string")) {
            res.status(400).json({ message: "pageIds must be a list of page ids" });
            return;
        }

        const notebook = await Notebook.findOne({ _id: notebookId, userId: req.user!._id });
        if (!notebook) {
            res.status(404).json({ message: "Notebook not found" });
            return;
        }

        // The new order must contain exactly the pages the notebook already has
        const current = notebook.pageOrder.map((p) => p.toString());
        const isSamePages =
            pageIds.length === current.length &&
            new Set(pageIds).size === pageIds.length &&
            pageIds.every((p) => current.includes(p));

        if (!isSamePages) {
            res.status(400).json({ message: "Your pages are out of date. Refresh and try again." });
            return;
        }

        await Notebook.updateOne(
            { _id: notebook._id },
            { $set: { pageOrder: pageIds.map((p) => new Types.ObjectId(p)) } }
        );

        res.status(200).json({ pageIds });
    } catch (err) {
        console.error("Reorder pages error:", err);
        res.status(500).json({ message: "Could not reorder the pages" });
    }
}

// DELETE /api/notebooks/:id/pages/:pageId
export async function deletePage(req: Request, res: Response): Promise<void> {
    try {
        const notebookId = String(req.params.id);
        const pageId = String(req.params.pageId);
        if (!isValidObjectId(notebookId) || !isValidObjectId(pageId)) {
            res.status(404).json({ message: "Page not found" });
            return;
        }

        const notebook = await Notebook.findOne({ _id: notebookId, userId: req.user!._id });
        if (!notebook) {
            res.status(404).json({ message: "Notebook not found" });
            return;
        }

        const page = await Page.findOneAndDelete({ _id: pageId, notebookId: notebook._id });
        if (!page) {
            res.status(404).json({ message: "Page not found" });
            return;
        }

        await Notebook.updateOne({ _id: notebook._id }, { $pull: { pageOrder: page._id } });
        await Asset.deleteMany({ pageId: page._id }); // the page's uploaded images go with it

        res.status(200).json({ message: "Page deleted" });
    } catch (err) {
        console.error("Delete page error:", err);
        res.status(500).json({ message: "Could not delete the page" });
    }
}