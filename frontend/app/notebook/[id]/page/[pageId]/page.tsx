"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, PageDetail } from "@/lib/api";
import PageEditor from "@/components/PageEditor";
import styles from "./editor.module.css";

export default function EditorRoute() {
    const { id, pageId } = useParams<{ id: string; pageId: string }>();
    const { user, loading } = useAuth();
    const router = useRouter();

    const [detail, setDetail] = useState<PageDetail | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!loading && !user) {
            router.replace("/login");
        }
    }, [user, loading, router]);

    useEffect(() => {
        if (!user) return;
        let cancelled = false;

        api.pages
            .get(id, pageId)
            .then((data) => {
                if (cancelled) return;
                setDetail(data);
                setError("");
            })
            .catch((err: Error) => {
                if (!cancelled) setError(err.message);
            });

        return () => {
            cancelled = true;
        };
    }, [user, id, pageId]);

    // detail can still hold the previous page while the next one loads
    const ready = detail !== null && detail.page.id === pageId;

    if (loading || !user) {
        return <div className={styles.loading}>Loading…</div>;
    }

    if (!ready) {
        return error ? (
            <div className={styles.desk}>
                <div className={styles.topbar}>
                    <Link href={`/notebook/${id}`} className={styles.back}>
                        ← Back to notebook
                    </Link>
                </div>
                <div className={styles.error}>{error}</div>
            </div>
        ) : (
            <div className={styles.loading}>Loading…</div>
        );
    }

    const index = detail.pageIds.indexOf(detail.page.id);
    const prevId = index > 0 ? detail.pageIds[index - 1] : null;
    const nextId = index >= 0 && index < detail.pageIds.length - 1 ? detail.pageIds[index + 1] : null;

    return (
        <div className={styles.desk}>
            <header className={styles.topbar}>
                <Link href={`/notebook/${detail.notebook.id}`} className={styles.back}>
                    ← {detail.notebook.title}
                </Link>

                <nav className={styles.pager} aria-label="Page navigation">
                    {prevId ? (
                        <Link href={`/notebook/${detail.notebook.id}/page/${prevId}`} className={styles.pagerBtn}>
                            ← Previous
                        </Link>
                    ) : (
                        <span className={`${styles.pagerBtn} ${styles.pagerOff}`}>← Previous</span>
                    )}
                    <span className={styles.pagerLabel}>
                        Page {index + 1} of {detail.pageIds.length}
                    </span>
                    {nextId ? (
                        <Link href={`/notebook/${detail.notebook.id}/page/${nextId}`} className={styles.pagerBtn}>
                            Next →
                        </Link>
                    ) : (
                        <span className={`${styles.pagerBtn} ${styles.pagerOff}`}>Next →</span>
                    )}
                </nav>
            </header>

            <PageEditor
                key={detail.page.id}
                notebookId={detail.notebook.id}
                pageId={detail.page.id}
                initialContent={detail.page.textContent}
                background={detail.page.background}
                onSave={async (content) => {
                    await api.pages.saveText(detail.notebook.id, detail.page.id, content);
                }}
            />
        </div>
    );
}