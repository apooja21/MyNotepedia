import Link from "next/link";
import { Notebook } from "@/lib/api";
import styles from "./NotebookCard.module.css";

interface NotebookCardProps {
    notebook: Notebook;
    onEdit: (notebook: Notebook) => void;
    onDelete: (notebook: Notebook) => void;
}

export default function NotebookCard({ notebook, onEdit, onDelete }: NotebookCardProps) {
    const updated = new Date(notebook.updatedAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
    });

    return (
        <article className={styles.card}>
            <Link
                href={`/notebook/${notebook.id}`}
                className={styles.cover}
                style={{ background: notebook.coverColor }}
                aria-label={`Open ${notebook.title}`}
            >
                <h3 className={styles.coverTitle}>{notebook.title}</h3>
                <span className={styles.coverMeta}>
                    {notebook.pageCount} {notebook.pageCount === 1 ? "page" : "pages"}
                </span>
            </Link>

            <div className={styles.footer}>
                <span className={styles.updated}>Edited {updated}</span>
                <div className={styles.actions}>
                    <button className={styles.actionBtn} onClick={() => onEdit(notebook)}>
                        Edit
                    </button>
                    <button
                        className={`${styles.actionBtn} ${styles.danger}`}
                        onClick={() => onDelete(notebook)}
                    >
                        Delete
                    </button>
                </div>
            </div>
        </article>
    );
}