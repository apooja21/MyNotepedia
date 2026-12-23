"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, Notebook } from "@/lib/api";
import NotebookCard from "@/components/NotebookCard";
import NotebookModal from "@/components/NotebookModal";
import styles from "./dashboard.module.css";

type ModalState = { mode: "create" } | { mode: "rename"; notebook: Notebook } | null;

export default function DashboardPage() {
    const { user, loading, logout } = useAuth();
    const router = useRouter();

    const [notebooks, setNotebooks] = useState<Notebook[]>([]);
    const [loadingNotebooks, setLoadingNotebooks] = useState(true);
    const [error, setError] = useState("");
    const [modal, setModal] = useState<ModalState>(null);

    useEffect(() => {
        if (!loading && !user) {
            router.replace("/login");
        }
    }, [user, loading, router]);

    useEffect(() => {
        if (!user) return;
        api.notebooks
            .list()
            .then((data) => setNotebooks(data.notebooks))
            .catch((err: Error) => setError(err.message))
            .finally(() => setLoadingNotebooks(false));
    }, [user]);

    const closeModal = useCallback(() => setModal(null), []);

    async function handleCreate(title: string, coverColor: string) {
        const data = await api.notebooks.create(title, coverColor);
        setNotebooks((prev) => [data.notebook, ...prev]);
        setModal(null);
    }

    async function handleRename(id: string, title: string, coverColor: string) {
        const data = await api.notebooks.update(id, { title, coverColor });
        setNotebooks((prev) => [data.notebook, ...prev.filter((n) => n.id !== id)]);
        setModal(null);
    }

    async function handleDelete(notebook: Notebook) {
        const confirmed = window.confirm(
            `Delete "${notebook.title}"? This also deletes its pages and can't be undone.`
        );
        if (!confirmed) return;

        try {
            await api.notebooks.remove(notebook.id);
            setNotebooks((prev) => prev.filter((n) => n.id !== notebook.id));
        } catch (err) {
            setError((err as Error).message);
        }
    }

    if (loading || !user) {
        return <div className={styles.loading}>Loading…</div>;
    }

    return (
        <div className={styles.wrap}>
            <header className={styles.header}>
                <div>
                    <span className={styles.eyebrow}>Dashboard</span>
                    <h1 className={styles.title}>Hi, {user.name.split(" ")[0]}</h1>
                </div>
                <div className={styles.headerActions}>
                    <button className={styles.primaryBtn} onClick={() => setModal({ mode: "create" })}>
                        New notebook
                    </button>
                    <button className={styles.logoutBtn} onClick={logout}>
                        Log out
                    </button>
                </div>
            </header>

            {error && <div className={styles.error}>{error}</div>}

            {loadingNotebooks ? (
                <p className={styles.status}>Loading your notebooks…</p>
            ) : notebooks.length === 0 ? (
                <div className={styles.empty}>
                    <h2 className={styles.emptyTitle}>No notebooks yet</h2>
                    <p className={styles.emptyText}>
                        Create your first notebook to start adding pages.
                    </p>
                    <button className={styles.primaryBtn} onClick={() => setModal({ mode: "create" })}>
                        Create a notebook
                    </button>
                </div>
            ) : (
                <section className={styles.grid} aria-label="Your notebooks">
                    {notebooks.map((notebook) => (
                        <NotebookCard
                            key={notebook.id}
                            notebook={notebook}
                            onEdit={(nb) => setModal({ mode: "rename", notebook: nb })}
                            onDelete={handleDelete}
                        />
                    ))}
                </section>
            )}

            {modal?.mode === "create" && (
                <NotebookModal mode="create" onSubmit={handleCreate} onClose={closeModal} />
            )}

            {modal?.mode === "rename" && (
                <NotebookModal
                    mode="rename"
                    initialTitle={modal.notebook.title}
                    initialColor={modal.notebook.coverColor}
                    onSubmit={(title, color) => handleRename(modal.notebook.id, title, color)}
                    onClose={closeModal}
                />
            )}
        </div>
    );
}