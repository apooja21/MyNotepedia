import { MouseEvent, ReactNode } from "react";
import styles from "./PageEditor.module.css";

interface ToolButtonProps {
    label: string;
    onClick: () => void;
    active?: boolean;
    disabled?: boolean;
    children: ReactNode;
}

// Pressing a toolbar button must not steal focus from the text
const keepFocus = (e: MouseEvent) => e.preventDefault();

export default function ToolButton({ label, onClick, active, disabled, children }: ToolButtonProps) {
    return (
        <button
            type="button"
            className={`${styles.tool} ${active ? styles.toolActive : ""}`}
            onMouseDown={keepFocus}
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            title={label}
            aria-pressed={active === undefined ? undefined : active}
        >
            {children}
        </button>
    );
}