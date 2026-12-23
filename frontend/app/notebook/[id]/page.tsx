"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, Notebook, Page, PageBackground } from "@/lib/api";
import { PAGE_BACKGROUNDS } from "@/lib/backgrounds";
import PageThumbnail from "@/components/PageThumbnail";
import styles from "./notebook.module.css";

export default function NotebookPage() {
    const { id } = useParams<{ id: string }>();
    const { user, loading } = useAuth();
    const router = useRouter();

    const [notebook, setNotebook] = useState<Notebook | null>(null);
    const [pages, setPages] = useState<Page[]>([]);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState("");
    const [background, setBackground] = useState<PageBackground>("lined");
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!loading && !user) {
            router.replace("/login");
        }
    }, [user, loading, router]);

    useEffect(() => {
        if (!user) return;
        api.notebooks
            .get(id)
            .then((data) => {
                setNotebook(data.notebook);
                setPages(data.pages);
            })
            .catch((err: Error) => setError(err.message))
            .finally(() => setFetching(false));
    }, [user, id]);

    async function handleAdd() {
        setBusy(true);
        setError("");
        try {
            const data = await api.pages.add(id, background);
            setPages((prev) => [...prev, data.page]);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setBusy(false);
        }
    }

    async function handleMove(pageId: string, direction: -1 | 1) {
        const index = pages.findIndex((p) => p.id === pageId);
        const target = index + direction;
        if (index < 0 || target < 0 || target >= pages.length) return;

        const previous = pages;
        const next = [...pages];
        [next[index], next[target]] = [next[target], next[index]];

        setPages(next); // update right away, undo if the server says no
        setBusy(true);
        setError("");
        try {
            await api.pages.reorder(id, next.map((p) => p.id));
        } catch (err) {
            setPages(previous);
            setError((err as Error).message);
        } finally {
            setBusy(false);
        }
    }

    async function handleDelete(page: Page) {
        const number = pages.findIndex((p) => p.id === page.id) + 1;
        if (!window.confirm(`Delete page ${number}? This can't be undone.`)) return;

        setBusy(true);
        setError("");
        try {
            await api.pages.remove(id, page.id);
            setPages((prev) => prev.filter((p) => p.id !== page.id));
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setBusy(false);
        }
    }

    if (loading || !user || fetching) {
        return <div className={styles.loading}>Loading…</div>;
    }

    if (!notebook) {
        return (
            <div className={styles.wrap}>
                <Link href="/dashboard" className={styles.back}>
                    ← All notebooks
                </Link>
                <div className={styles.error}>{error || "Notebook not found"}</div>
            </div>
        );
    }

    return (
        <div className={styles.wrap}>
            <Link href="/dashboard" className={styles.back}>
                ← All notebooks
            </Link>

            <header className={styles.header}>
                <div className={styles.titleRow}>
                    <span className={styles.chip} style={{ background: notebook.coverColor }} />
                    <div>
                        <h1 className={styles.title}>{notebook.title}</h1>
                        <p className={styles.meta}>
                            {pages.length} {pages.length === 1 ? "page" : "pages"}
                        </p>
                    </div>
                </div>
            </header>

            <div className={styles.toolbar}>
                <span className={styles.toolbarLabel}>New page template</span>
                <div className={styles.segmented} role="group" aria-label="Page template">
                    {PAGE_BACKGROUNDS.map((b) => (
                        <button
                            key={b.value}
                            type="button"
                            className={`${styles.segBtn} ${background === b.value ? styles.segActive : ""}`}
                            onClick={() => setBackground(b.value)}
                            aria-pressed={background === b.value}
                        >
                            {b.name}
                        </button>
                    ))}
                </div>
                <button className={styles.primaryBtn} onClick={handleAdd} disabled={busy}>
                    Add page
                </button>
            </div>

            {error && <div className={styles.error}>{error}</div>}

            {pages.length === 0 ? (
                <div className={styles.empty}>
                    <h2 className={styles.emptyTitle}>This notebook is empty</h2>
                    <p className={styles.emptyText}>
                        Choose a template above and add your first page.
                    </p>
                </div>
            ) : (
                <ul className={styles.grid} aria-label="Pages">
                    {pages.map((page, index) => (
                        <PageThumbnail
                            key={page.id}
                            notebookId={id}
                            page={page}
                            number={index + 1}
                            isFirst={index === 0}
                            isLast={index === pages.length - 1}
                            disabled={busy}
                            onMove={handleMove}
                            onDelete={handleDelete}
                        />
                    ))}
                </ul>
            )}
        </div>
    );
}