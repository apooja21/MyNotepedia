"use client";

import { MouseEvent, ReactNode, useEffect, useRef, useState } from "react";
import styles from "./Popover.module.css";

interface PopoverProps {
    label: string;
    trigger: ReactNode;
    children: (close: () => void) => ReactNode;
}

const keepFocus = (e: MouseEvent) => e.preventDefault();

export default function Popover({ label, trigger, children }: PopoverProps) {
    const [open, setOpen] = useState(false);
    const wrapRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;

        function handleMouseDown(e: globalThis.MouseEvent) {
            if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
        }
        function handleKeyDown(e: KeyboardEvent) {
            if (e.key === "Escape") setOpen(false);
        }

        document.addEventListener("mousedown", handleMouseDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleMouseDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    return (
        <div className={styles.wrap} ref={wrapRef}>
            <button
                type="button"
                className={`${styles.trigger} ${open ? styles.triggerOpen : ""}`}
                onMouseDown={keepFocus}
                onClick={() => setOpen((o) => !o)}
                aria-label={label}
                title={label}
                aria-haspopup="true"
                aria-expanded={open}
            >
                {trigger}
            </button>
            {open && (
                <div className={styles.panel} role="group" aria-label={label}>
                    {children(() => setOpen(false))}
                </div>
            )}
        </div>
    );
}