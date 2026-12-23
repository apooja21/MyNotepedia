import type { JSONContent } from "@tiptap/react";

export interface User {
    id: string;
    name: string;
    email: string;
    createdAt: string;
}

export interface Notebook {
    id: string;
    title: string;
    coverColor: string;
    pageCount: number;
    createdAt: string;
    updatedAt: string;
}

export type PageBackground = "blank" | "lined" | "grid" | "dotted";

export interface Page {
    id: string;
    background: PageBackground;
    updatedAt: string;
}

export interface PageDetail {
    page: Page & { textContent: JSONContent | null };
    notebook: { id: string; title: string; coverColor: string };
    pageIds: string[];
}

interface AuthResponse {
    user: User;
}

interface NotebookResponse {
    notebook: Notebook;
}

interface NotebooksResponse {
    notebooks: Notebook[];
}

interface NotebookDetailResponse {
    notebook: Notebook;
    pages: Page[];
}

interface PageResponse {
    page: Page;
}

interface MessageResponse {
    message: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const res = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
        credentials: "include",
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        throw new Error((data as MessageResponse).message || "Something went wrong. Please try again.");
    }

    return data as T;
}

export const api = {
    signup: (name: string, email: string, password: string) =>
        request<AuthResponse>("/auth/signup", {
            method: "POST",
            body: JSON.stringify({ name, email, password }),
        }),

    login: (email: string, password: string) =>
        request<AuthResponse>("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        }),

    logout: () => request<MessageResponse>("/auth/logout", { method: "POST" }),

    me: () => request<AuthResponse>("/auth/me", { method: "GET" }),

    notebooks: {
        list: () => request<NotebooksResponse>("/notebooks"),

        get: (id: string) => request<NotebookDetailResponse>(`/notebooks/${id}`),

        create: (title: string, coverColor: string) =>
            request<NotebookResponse>("/notebooks", {
                method: "POST",
                body: JSON.stringify({ title, coverColor }),
            }),

        update: (id: string, changes: { title?: string; coverColor?: string }) =>
            request<NotebookResponse>(`/notebooks/${id}`, {
                method: "PATCH",
                body: JSON.stringify(changes),
            }),

        remove: (id: string) =>
            request<MessageResponse>(`/notebooks/${id}`, { method: "DELETE" }),
    },

    assets: {
        /** Uploads an image and returns the address to use as its src. */
        upload: async (notebookId: string, pageId: string, file: File): Promise<string> => {
            const query = `notebookId=${encodeURIComponent(notebookId)}&pageId=${encodeURIComponent(pageId)}`;
            const res = await fetch(`${API_URL}/assets?${query}`, {
                method: "POST",
                headers: { "Content-Type": file.type || "application/octet-stream" },
                body: file,
                credentials: "include",
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error((data as MessageResponse).message || "The upload failed. Please try again.");
            }
            return `${API_URL}/assets/${(data as { id: string }).id}`;
        },
    },

    pages: {
        get: (notebookId: string, pageId: string) =>
            request<PageDetail>(`/notebooks/${notebookId}/pages/${pageId}`),

        saveText: (notebookId: string, pageId: string, textContent: JSONContent) =>
            request<{ updatedAt: string }>(`/notebooks/${notebookId}/pages/${pageId}`, {
                method: "PATCH",
                body: JSON.stringify({ textContent }),
            }),

        add: (notebookId: string, background: PageBackground) =>
            request<PageResponse>(`/notebooks/${notebookId}/pages`, {
                method: "POST",
                body: JSON.stringify({ background }),
            }),

        reorder: (notebookId: string, pageIds: string[]) =>
            request<{ pageIds: string[] }>(`/notebooks/${notebookId}/pages/reorder`, {
                method: "PATCH",
                body: JSON.stringify({ pageIds }),
            }),

        remove: (notebookId: string, pageId: string) =>
            request<MessageResponse>(`/notebooks/${notebookId}/pages/${pageId}`, {
                method: "DELETE",
            }),
    },
};