import Link from "next/link";
import { Page, PageBackground } from "@/lib/api";
import styles from "./PageThumbnail.module.css";

const BACKGROUND_CLASS: Record<PageBackground, string> = {
    blank: styles.bgBlank,
    lined: styles.bgLined,
    grid: styles.bgGrid,
    dotted: styles.bgDotted,
};

interface PageThumbnailProps {
    notebookId: string;
    page: Page;
    number: number;
    isFirst: boolean;
    isLast: boolean;
    disabled: boolean;
    onMove: (pageId: string, direction: -1 | 1) => void;
    onDelete: (page: Page) => void;
}

export default function PageThumbnail({
    notebookId,
    page,
    number,
    isFirst,
    isLast,
    disabled,
    onMove,
    onDelete,
}: PageThumbnailProps) {
    return (
        <li className={styles.item}>
            <Link
                href={`/notebook/${notebookId}/page/${page.id}`}
                className={`${styles.sheet} ${BACKGROUND_CLASS[page.background]}`}
                aria-label={`Open page ${number}`}
            >
                <span className={styles.number}>{number}</span>
            </Link>

            <div className={styles.controls}>
                <div className={styles.moveGroup}>
                    <button
                        className={styles.iconBtn}
                        onClick={() => onMove(page.id, -1)}
                        disabled={disabled || isFirst}
                        aria-label={`Move page ${number} earlier`}
                    >
                        ←
                    </button>
                    <button
                        className={styles.iconBtn}
                        onClick={() => onMove(page.id, 1)}
                        disabled={disabled || isLast}
                        aria-label={`Move page ${number} later`}
                    >
                        →
                    </button>
                </div>
                <button
                    className={`${styles.iconBtn} ${styles.danger}`}
                    onClick={() => onDelete(page)}
                    disabled={disabled}
                    aria-label={`Delete page ${number}`}
                >
                    Delete
                </button>
            </div>
        </li>
    );
}