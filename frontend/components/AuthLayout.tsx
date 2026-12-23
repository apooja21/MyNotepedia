import { ReactNode } from "react";
import styles from "./AuthLayout.module.css";

interface AuthLayoutProps {
    eyebrow?: string;
    title: string;
    subtitle?: string;
    children: ReactNode;
}

export default function AuthLayout({ eyebrow, title, subtitle, children }: AuthLayoutProps) {
    return (
        <div className={styles.shell}>
            <div className={styles.brandPane}>
                <div className={styles.dotGrid} aria-hidden="true" />

                <div className={styles.brandContent}>
                    <div className={styles.wordmark}>Folio</div>
                    <p className={styles.tagline}>
                        One place for every notebook. Typed notes, sketches, and margin
                        scribbles — all synced, all yours.
                    </p>
                </div>

                <div className={styles.pageStack} aria-hidden="true">
                    <div className={`${styles.page} ${styles.page1}`} />
                    <div className={`${styles.page} ${styles.page2}`} />
                    <div className={`${styles.page} ${styles.page3}`} />
                    <div className={styles.ribbon} />
                </div>
            </div>

            <div className={styles.formPane}>
                <div className={styles.formCard}>
                    {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
                    <h1 className={styles.title}>{title}</h1>
                    {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
                    {children}
                </div>
            </div>
        </div>
    );
}