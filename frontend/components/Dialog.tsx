"use client";

import { ReactNode, useEffect, useRef } from "react";
import styles from "./Dialog.module.css";

interface DialogProps {
    title: string;
    onClose: () => void;
    children: ReactNode;
    wide?: boolean;
}

export default function Dialog({ title, onClose, children, wide = false }: DialogProps) {
    const ref = useRef<HTMLDivElement>(null);

    // Focus the first field once, when the dialog opens
    useEffect(() => {
        ref.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }, []);

    useEffect(() => {
        function handleKeyDown(e: KeyboardEvent) {
            if (e.key === "Escape") onClose();
        }
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    return (
        <div className={styles.overlay} onMouseDown={onClose}>
            <div
                ref={ref}
                className={`${styles.dialog} ${wide ? styles.wide : ""}`}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onMouseDown={(e) => e.stopPropagation()}
            >
                <h2 className={styles.heading}>{title}</h2>
                {children}
            </div>
        </div>
    );
}