"use client";

import { useEffect, useRef, useState, FormEvent } from "react";
import { COVER_COLORS } from "@/lib/covers";
import styles from "./NotebookModal.module.css";

interface NotebookModalProps {
    mode: "create" | "rename";
    initialTitle?: string;
    initialColor?: string;
    onSubmit: (title: string, coverColor: string) => Promise<void>;
    onClose: () => void;
}

export default function NotebookModal({
    mode,
    initialTitle = "",
    initialColor = COVER_COLORS[0].value,
    onSubmit,
    onClose,
}: NotebookModalProps) {
    const [title, setTitle] = useState(initialTitle);
    const [color, setColor] = useState(initialColor);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        inputRef.current?.focus();
        inputRef.current?.select();

        function onKeyDown(e: KeyboardEvent) {
            if (e.key === "Escape") onClose();
        }
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [onClose]);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!title.trim()) {
            setError("Give your notebook a title");
            return;
        }
        setError("");
        setSubmitting(true);
        try {
            await onSubmit(title.trim(), color);
        } catch (err) {
            setError((err as Error).message);
            setSubmitting(false);
        }
    }

    return (
        <div className={styles.overlay} onMouseDown={onClose}>
            <div
                className={styles.dialog}
                role="dialog"
                aria-modal="true"
                aria-labelledby="notebook-modal-title"
                onMouseDown={(e) => e.stopPropagation()}
            >
                <h2 id="notebook-modal-title" className={styles.heading}>
                    {mode === "create" ? "New notebook" : "Edit notebook"}
                </h2>

                <form onSubmit={handleSubmit} className={styles.form}>
                    {error && <div className={styles.error}>{error}</div>}

                    <div className={styles.field}>
                        <label htmlFor="notebook-title" className={styles.label}>
                            Title
                        </label>
                        <input
                            id="notebook-title"
                            ref={inputRef}
                            className={styles.input}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            maxLength={80}
                            placeholder="Biology 101"
                        />
                    </div>

                    <div className={styles.field}>
                        <span className={styles.label}>Cover</span>
                        <div className={styles.swatches}>
                            {COVER_COLORS.map((c) => (
                                <button
                                    key={c.value}
                                    type="button"
                                    className={`${styles.swatch} ${color === c.value ? styles.swatchActive : ""}`}
                                    style={{ background: c.value }}
                                    onClick={() => setColor(c.value)}
                                    aria-label={c.name}
                                    aria-pressed={color === c.value}
                                />
                            ))}
                        </div>
                    </div>

                    <div className={styles.actions}>
                        <button type="button" className={styles.cancel} onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className={styles.submit} disabled={submitting}>
                            {submitting ? "Saving…" : mode === "create" ? "Create notebook" : "Save changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}