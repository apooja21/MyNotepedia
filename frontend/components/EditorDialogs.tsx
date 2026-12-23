"use client";

import { FormEvent, useState } from "react";
import { CODE_LANGUAGES } from "@/lib/editorOptions";
import { isHttpUrl, normalizeLinkUrl, parseMediaUrl } from "@/lib/media";
import type { ParsedMedia } from "@/lib/media";
import Dialog from "./Dialog";
import styles from "./Dialog.module.css";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];

// ---------------------------------------------------------------------------
// Link
// ---------------------------------------------------------------------------

interface LinkDialogProps {
    initialUrl: string;
    initialNewTab: boolean;
    needsText: boolean; // nothing selected, so we need text to show
    hasLink: boolean;
    onSubmit: (url: string, text: string, newTab: boolean) => void;
    onRemove: () => void;
    onClose: () => void;
}

export function LinkDialog({
    initialUrl,
    initialNewTab,
    needsText,
    hasLink,
    onSubmit,
    onRemove,
    onClose,
}: LinkDialogProps) {
    const [url, setUrl] = useState(initialUrl);
    const [text, setText] = useState("");
    const [newTab, setNewTab] = useState(initialNewTab);
    const [error, setError] = useState("");

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        const href = normalizeLinkUrl(url);
        if (!href) {
            setError("Enter a web address (like example.com), an email, or a tel: link");
            return;
        }
        onSubmit(href, text.trim(), newTab);
    }

    return (
        <Dialog title={hasLink ? "Edit link" : "Insert link"} onClose={onClose}>
            <form className={styles.form} onSubmit={handleSubmit}>
                {error && <div className={styles.error}>{error}</div>}

                <div className={styles.field}>
                    <label className={styles.label} htmlFor="link-url">
                        Web address
                    </label>
                    <input
                        id="link-url"
                        data-autofocus
                        className={styles.input}
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="example.com"
                    />
                </div>

                {needsText && (
                    <div className={styles.field}>
                        <label className={styles.label} htmlFor="link-text">
                            Text to show
                        </label>
                        <input
                            id="link-text"
                            className={styles.input}
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Optional. The address is used if empty"
                        />
                    </div>
                )}

                <label className={styles.checkRow}>
                    <input type="checkbox" checked={newTab} onChange={(e) => setNewTab(e.target.checked)} />
                    Open in a new tab
                </label>

                <p className={styles.hint}>Hold Ctrl (or Cmd on Mac) and click a link in the page to open it.</p>

                <div className={styles.actions}>
                    {hasLink && (
                        <button type="button" className={`${styles.danger} ${styles.spacer}`} onClick={onRemove}>
                            Remove link
                        </button>
                    )}
                    <button type="button" className={styles.cancel} onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className={styles.submit}>
                        {hasLink ? "Save link" : "Insert link"}
                    </button>
                </div>
            </form>
        </Dialog>
    );
}

// ---------------------------------------------------------------------------
// Image
// ---------------------------------------------------------------------------

interface ImageDialogProps {
    onUpload: (file: File) => Promise<string>;
    onInsert: (src: string, alt: string) => void;
    onClose: () => void;
}

export function ImageDialog({ onUpload, onInsert, onClose }: ImageDialogProps) {
    const [tab, setTab] = useState<"upload" | "url">("upload");
    const [file, setFile] = useState<File | null>(null);
    const [url, setUrl] = useState("");
    const [alt, setAlt] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError("");

        if (tab === "url") {
            if (!isHttpUrl(url.trim())) {
                setError("Enter a full image address starting with https://");
                return;
            }
            onInsert(url.trim(), alt.trim());
            return;
        }

        if (!file) {
            setError("Choose an image first");
            return;
        }
        if (!IMAGE_TYPES.includes(file.type)) {
            setError("Use a PNG, JPEG, GIF, or WebP image");
            return;
        }
        if (file.size > MAX_IMAGE_BYTES) {
            setError("That image is over 8 MB. Try a smaller one.");
            return;
        }

        setBusy(true);
        try {
            const src = await onUpload(file);
            onInsert(src, alt.trim());
        } catch (err) {
            setError((err as Error).message);
            setBusy(false);
        }
    }

    return (
        <Dialog title="Insert image" onClose={onClose}>
            <form className={styles.form} onSubmit={handleSubmit}>
                {error && <div className={styles.error}>{error}</div>}

                <div className={styles.tabs} role="tablist">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === "upload"}
                        className={`${styles.tab} ${tab === "upload" ? styles.tabActive : ""}`}
                        onClick={() => setTab("upload")}
                    >
                        Upload
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === "url"}
                        className={`${styles.tab} ${tab === "url" ? styles.tabActive : ""}`}
                        onClick={() => setTab("url")}
                    >
                        From a link
                    </button>
                </div>

                {tab === "upload" ? (
                    <div className={styles.field}>
                        <label className={styles.label} htmlFor="image-file">
                            Image file
                        </label>
                        <input
                            id="image-file"
                            data-autofocus
                            type="file"
                            accept={IMAGE_TYPES.join(",")}
                            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                        />
                        <p className={styles.hint}>PNG, JPEG, GIF, or WebP, up to 8 MB.</p>
                    </div>
                ) : (
                    <div className={styles.field}>
                        <label className={styles.label} htmlFor="image-url">
                            Image address
                        </label>
                        <input
                            id="image-url"
                            data-autofocus
                            className={styles.input}
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="https://example.com/photo.jpg"
                        />
                    </div>
                )}

                <div className={styles.field}>
                    <label className={styles.label} htmlFor="image-alt">
                        Description (for screen readers)
                    </label>
                    <input
                        id="image-alt"
                        className={styles.input}
                        value={alt}
                        onChange={(e) => setAlt(e.target.value)}
                        placeholder="Optional"
                    />
                </div>

                <p className={styles.hint}>After inserting, click an image and drag a corner to resize it.</p>

                <div className={styles.actions}>
                    <button type="button" className={styles.cancel} onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className={styles.submit} disabled={busy}>
                        {busy ? "Uploading…" : "Insert image"}
                    </button>
                </div>
            </form>
        </Dialog>
    );
}

// ---------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------

interface MediaDialogProps {
    onInsert: (media: ParsedMedia) => void;
    onClose: () => void;
}

const MEDIA_LABEL = {
    embed: "Video embed recognized",
    video: "Video file recognized",
    audio: "Audio file recognized",
};

export function MediaDialog({ onInsert, onClose }: MediaDialogProps) {
    const [url, setUrl] = useState("");
    const parsed = url.trim() ? parseMediaUrl(url) : null;

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (parsed) onInsert(parsed);
    }

    return (
        <Dialog title="Insert media" onClose={onClose}>
            <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.field}>
                    <label className={styles.label} htmlFor="media-url">
                        Link
                    </label>
                    <input
                        id="media-url"
                        data-autofocus
                        className={styles.input}
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=…"
                    />
                </div>

                {url.trim() &&
                    (parsed ? (
                        <p className={`${styles.hint} ${styles.hintOk}`}>{MEDIA_LABEL[parsed.kind]}</p>
                    ) : (
                        <p className={styles.hint}>
                            Not recognized yet. Paste a YouTube or Vimeo link, or a direct link to an .mp4, .webm,
                            .mp3, .wav, or .ogg file.
                        </p>
                    ))}

                <div className={styles.actions}>
                    <button type="button" className={styles.cancel} onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className={styles.submit} disabled={!parsed}>
                        Insert media
                    </button>
                </div>
            </form>
        </Dialog>
    );
}

// ---------------------------------------------------------------------------
// Source code (HTML)
// ---------------------------------------------------------------------------

interface SourceDialogProps {
    initialHtml: string;
    onApply: (html: string) => void;
    onClose: () => void;
}

export function SourceDialog({ initialHtml, onApply, onClose }: SourceDialogProps) {
    const [html, setHtml] = useState(initialHtml);

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        onApply(html);
    }

    return (
        <Dialog title="Source code" onClose={onClose} wide>
            <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.field}>
                    <label className={styles.label} htmlFor="source-html">
                        Page HTML
                    </label>
                    <textarea
                        id="source-html"
                        data-autofocus
                        className={styles.textarea}
                        value={html}
                        onChange={(e) => setHtml(e.target.value)}
                        spellCheck={false}
                    />
                </div>
                <p className={styles.hint}>
                    Scripts, frames, and tags the editor doesn&rsquo;t support are removed when you apply.
                </p>
                <div className={styles.actions}>
                    <button type="button" className={styles.cancel} onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className={styles.submit}>
                        Apply
                    </button>
                </div>
            </form>
        </Dialog>
    );
}

// ---------------------------------------------------------------------------
// Code sample
// ---------------------------------------------------------------------------

interface CodeDialogProps {
    initialLanguage: string;
    initialCode: string;
    editing: boolean;
    onSubmit: (language: string, code: string) => void;
    onClose: () => void;
}

export function CodeDialog({
    initialLanguage,
    initialCode,
    editing,
    onSubmit,
    onClose,
}: CodeDialogProps) {
    const [language, setLanguage] = useState(initialLanguage);
    const [code, setCode] = useState(initialCode);

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        onSubmit(language, code);
    }

    return (
        <Dialog title={editing ? "Edit code sample" : "Insert code sample"} onClose={onClose} wide>
            <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.field}>
                    <label className={styles.label} htmlFor="code-language">
                        Language
                    </label>
                    <select
                        id="code-language"
                        className={styles.select}
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                    >
                        {CODE_LANGUAGES.map((l) => (
                            <option key={l.value} value={l.value}>
                                {l.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.field}>
                    <label className={styles.label} htmlFor="code-text">
                        Code
                    </label>
                    <textarea
                        id="code-text"
                        data-autofocus
                        className={styles.textarea}
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        spellCheck={false}
                    />
                </div>

                <div className={styles.actions}>
                    <button type="button" className={styles.cancel} onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className={styles.submit}>
                        {editing ? "Save" : "Insert"}
                    </button>
                </div>
            </form>
        </Dialog>
    );
}