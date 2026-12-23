"use client";

import { MouseEvent, ReactNode, useEffect, useRef, useState } from "react";
import styles from "./ColorMenu.module.css";

export interface ColorOption {
    value: string;
    name: string;
}

interface ColorMenuProps {
    label: string;
    trigger: ReactNode;
    colors: ColorOption[];
    current: string | null;
    resetLabel: string;
    onPick: (color: string) => void;
    onReset: () => void;
}

const HEX = /^#[0-9a-f]{6}$/i;

// Stops the editor from losing its selection when a button is pressed
const keepFocus = (e: MouseEvent) => e.preventDefault();

export default function ColorMenu({
    label,
    trigger,
    colors,
    current,
    resetLabel,
    onPick,
    onReset,
}: ColorMenuProps) {
    const [open, setOpen] = useState(false);
    const wrapRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;

        function handleMouseDown(e: globalThis.MouseEvent) {
            if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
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

    const customDefault = current && HEX.test(current) ? current : "#3730e0";

    return (
        <div className={styles.wrap} ref={wrapRef}>
            <button
                type="button"
                className={`${styles.trigger} ${open ? styles.triggerOpen : ""}`}
                onMouseDown={keepFocus}
                onClick={() => setOpen((o) => !o)}
                aria-label={label}
                aria-haspopup="true"
                aria-expanded={open}
            >
                {trigger}
            </button>

            {open && (
                <div className={styles.panel} role="group" aria-label={label}>
                    <div className={styles.swatches}>
                        {colors.map((c) => {
                            const isCurrent = current?.toLowerCase() === c.value.toLowerCase();
                            return (
                                <button
                                    key={c.value}
                                    type="button"
                                    className={`${styles.swatch} ${isCurrent ? styles.swatchActive : ""}`}
                                    style={{ background: c.value }}
                                    onMouseDown={keepFocus}
                                    onClick={() => {
                                        onPick(c.value);
                                        setOpen(false);
                                    }}
                                    aria-label={c.name}
                                    aria-pressed={isCurrent}
                                />
                            );
                        })}
                    </div>

                    <label className={styles.custom}>
                        <span>Custom</span>
                        <input
                            type="color"
                            defaultValue={customDefault}
                            onChange={(e) => onPick(e.target.value)}
                            aria-label={`${label}: custom color`}
                        />
                    </label>

                    <button
                        type="button"
                        className={styles.reset}
                        onMouseDown={keepFocus}
                        onClick={() => {
                            onReset();
                            setOpen(false);
                        }}
                    >
                        {resetLabel}
                    </button>
                </div>
            )}
        </div>
    );
}