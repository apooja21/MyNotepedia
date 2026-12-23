"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import type { Editor, JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import TextAlign from "@tiptap/extension-text-align";
import Typography from "@tiptap/extension-typography";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { common, createLowlight } from "lowlight";
import { Color, FontFamily, FontSize, TextStyle } from "@tiptap/extension-text-style";
import { api } from "@/lib/api";
import type { PageBackground } from "@/lib/api";
import {
    BLOCK_STYLES,
    FONT_FAMILIES,
    FONT_SIZES,
    HIGHLIGHT_COLORS,
    TEXT_COLORS,
} from "@/lib/editorOptions";
import { BlockStyle, Direction, Media, NonEditable, VisualChars } from "@/lib/editorExtensions";
import { CHARACTER_GROUPS, EMOJI_GROUPS } from "@/lib/symbols";
import type { ParsedMedia } from "@/lib/media";
import ColorMenu from "./ColorMenu";
import { DateMenu, SymbolMenu } from "./InsertMenus";
import {
    CodeDialog,
    ImageDialog,
    LinkDialog,
    MediaDialog,
    SourceDialog,
} from "./EditorDialogs";
import ToolButton from "./ToolButton";
import styles from "./PageEditor.module.css";

type SaveStatus = "saved" | "dirty" | "saving" | "error";

const SAVE_DELAY_MS = 800;
const lowlight = createLowlight(common);

const STATUS_LABEL: Record<SaveStatus, string> = {
    saved: "Saved",
    dirty: "Unsaved changes",
    saving: "Saving…",
    error: "Couldn't save",
};

const BACKGROUND_CLASS: Record<PageBackground, string> = {
    blank: styles.bgBlank,
    lined: styles.bgLined,
    grid: styles.bgGrid,
    dotted: styles.bgDotted,
};

const LOCKABLE = ["paragraph", "heading", "blockquote", "bulletList", "orderedList", "codeBlock", "media"];

type Align = "left" | "center" | "right" | "justify";

type DialogState =
    | null
    | { name: "link"; url: string; newTab: boolean; needsText: boolean; hasLink: boolean }
    | { name: "image" }
    | { name: "media" }
    | { name: "source"; html: string }
    | { name: "code"; language: string; code: string; editing: boolean };

function AlignIcon({ type }: { type: Align }) {
    // Four lines whose lengths and position show the alignment
    const lines: Record<Align, [number, number][]> = {
        left: [[2, 14], [2, 9], [2, 14], [2, 6]],
        center: [[2, 14], [4.5, 11.5], [2, 14], [5, 11]],
        right: [[2, 14], [7, 14], [2, 14], [10, 14]],
        justify: [[2, 14], [2, 14], [2, 14], [2, 14]],
    };
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            {lines[type].map(([x1, x2], i) => (
                <line key={i} x1={x1} x2={x2} y1={3 + i * 3.3} y2={3 + i * 3.3} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            ))}
        </svg>
    );
}

function findCodeBlock(editor: Editor) {
    const { $from } = editor.state.selection;
    for (let depth = $from.depth; depth > 0; depth--) {
        const node = $from.node(depth);
        if (node.type.name === "codeBlock") {
            return {
                from: $from.before(depth),
                to: $from.after(depth),
                language: (node.attrs.language as string | null) ?? "plaintext",
                code: node.textContent,
            };
        }
    }
    return null;
}

interface PageEditorProps {
    notebookId: string;
    pageId: string;
    initialContent: JSONContent | null;
    background: PageBackground;
    onSave: (content: JSONContent) => Promise<void>;
}

export default function PageEditor({
    notebookId,
    pageId,
    initialContent,
    background,
    onSave,
}: PageEditorProps) {
    const [status, setStatus] = useState<SaveStatus>("saved");
    const [showBlocks, setShowBlocks] = useState(false);
    const [dialog, setDialog] = useState<DialogState>(null);

    // Autosave bookkeeping lives in refs so edits never trigger extra renders
    const latest = useRef<JSONContent | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const saving = useRef(false);
    const dirty = useRef(false);
    const onSaveRef = useRef(onSave);

    useEffect(() => {
        onSaveRef.current = onSave;
    }, [onSave]);

    const flush = useCallback(async () => {
        if (timer.current) {
            clearTimeout(timer.current);
            timer.current = null;
        }
        if (saving.current) return; // the running save loops again if more edits arrived

        while (dirty.current && latest.current) {
            dirty.current = false;
            saving.current = true;
            setStatus("saving");
            try {
                await onSaveRef.current(latest.current);
            } catch {
                dirty.current = true; // keep the edits so a retry can send them
                saving.current = false;
                setStatus("error");
                return;
            }
            saving.current = false;
        }
        setStatus("saved");
    }, []);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                codeBlock: false, // replaced by the syntax-highlighting version below
                link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
            }),
            CodeBlockLowlight.configure({ lowlight }),
            TextStyle, // base mark that font family, size, and color attach to
            FontFamily,
            FontSize,
            Color,
            Highlight.configure({ multicolor: true }),
            Subscript,
            Superscript,
            TextAlign.configure({ types: ["heading", "paragraph"] }),
            Image.configure({
                inline: true,
                allowBase64: false,
                resize: {
                    enabled: true,
                    directions: ["top-left", "top-right", "bottom-left", "bottom-right"],
                    minWidth: 48,
                    minHeight: 48,
                    alwaysPreserveAspectRatio: true,
                },
            }),
            Typography, // smart quotes, (c) to ©, -> to →, and similar
            Media,
            VisualChars,
            NonEditable,
            BlockStyle,
            Direction,
            Placeholder.configure({ placeholder: "Start writing…" }),
        ],
        content: initialContent ?? "",
        immediatelyRender: false, // required for Next.js server rendering
        editorProps: {
            attributes: {
                class: styles.prose,
                "aria-label": "Page text",
            },
            handleClick(_view, _pos, event) {
                // Ctrl or Cmd plus click opens a link
                if (event.ctrlKey || event.metaKey) {
                    const anchor = (event.target as HTMLElement).closest("a");
                    if (anchor?.href) {
                        window.open(anchor.href, "_blank", "noopener,noreferrer");
                        return true;
                    }
                }
                return false;
            },
        },
        onUpdate: ({ editor }) => {
            latest.current = editor.getJSON();
            dirty.current = true;
            if (!saving.current) setStatus("dirty");
            if (timer.current) clearTimeout(timer.current);
            timer.current = setTimeout(flush, SAVE_DELAY_MS);
        },
    });

    // Save anything still pending when leaving the page
    useEffect(() => {
        return () => {
            if (dirty.current) void flush();
        };
    }, [flush]);

    // Warn before closing the tab with unsaved work
    useEffect(() => {
        function handleBeforeUnload(e: BeforeUnloadEvent) {
            if (dirty.current || saving.current) {
                e.preventDefault();
                e.returnValue = "";
            }
        }
        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, []);

    const active = useEditorState({
        editor,
        selector: ({ editor }) => {
            const textStyle = editor?.getAttributes("textStyle") ?? {};
            const highlight = editor?.getAttributes("highlight") ?? {};
            const para = editor?.getAttributes("paragraph") ?? {};
            const heading = editor?.getAttributes("heading") ?? {};
            const align = (["left", "center", "right", "justify"] as Align[]).find((a) =>
                editor?.isActive({ textAlign: a })
            );
            return {
                bold: editor?.isActive("bold") ?? false,
                italic: editor?.isActive("italic") ?? false,
                underline: editor?.isActive("underline") ?? false,
                strike: editor?.isActive("strike") ?? false,
                sub: editor?.isActive("subscript") ?? false,
                sup: editor?.isActive("superscript") ?? false,
                code: editor?.isActive("code") ?? false,
                link: editor?.isActive("link") ?? false,
                h1: editor?.isActive("heading", { level: 1 }) ?? false,
                h2: editor?.isActive("heading", { level: 2 }) ?? false,
                bullet: editor?.isActive("bulletList") ?? false,
                ordered: editor?.isActive("orderedList") ?? false,
                quote: editor?.isActive("blockquote") ?? false,
                align: align ?? "left",
                dir: ((para.dir ?? heading.dir) as "ltr" | "rtl" | undefined) ?? null,
                blockStyle: ((para.blockStyle ?? heading.blockStyle) as string | undefined) ?? "",
                fontFamily: (textStyle.fontFamily as string | undefined) ?? "",
                fontSize: (textStyle.fontSize as string | undefined) ?? "",
                color: (textStyle.color as string | undefined) ?? null,
                highlight: (highlight.color as string | undefined) ?? null,
                visualChars: (editor?.storage.visualChars?.enabled as boolean | undefined) ?? false,
                locked: LOCKABLE.some((t) => editor?.isActive(t, { locked: true })),
                canUndo: editor?.can().undo() ?? false,
                canRedo: editor?.can().redo() ?? false,
            };
        },
    });

    // ----- Handlers -----

    function handleFontFamily(value: string) {
        const chain = editor?.chain().focus();
        if (!chain) return;
        if (value) chain.setFontFamily(value).run();
        else chain.unsetFontFamily().run();
    }

    function handleFontSize(value: string) {
        const chain = editor?.chain().focus();
        if (!chain) return;
        if (value) chain.setFontSize(value).run();
        else chain.unsetFontSize().run();
    }

    function insertText(text: string) {
        editor?.chain().focus().insertContent({ type: "text", text }).run();
    }

    function openLink() {
        if (!editor) return;
        const attrs = editor.getAttributes("link");
        setDialog({
            name: "link",
            url: (attrs.href as string | undefined) ?? "",
            newTab: attrs.target === "_blank",
            needsText: editor.state.selection.empty && !editor.isActive("link"),
            hasLink: editor.isActive("link"),
        });
    }

    function applyLink(href: string, text: string, newTab: boolean) {
        if (!editor) return;
        const attrs = { href, target: newTab ? "_blank" : null };
        if (editor.state.selection.empty && !editor.isActive("link")) {
            editor
                .chain()
                .focus()
                .insertContent({ type: "text", text: text || href, marks: [{ type: "link", attrs }] })
                .run();
        } else {
            editor.chain().focus().extendMarkRange("link").setLink(attrs).run();
        }
        setDialog(null);
    }

    function removeLink() {
        editor?.chain().focus().extendMarkRange("link").unsetLink().run();
        setDialog(null);
    }

    function insertImage(src: string, alt: string) {
        editor?.chain().focus().setImage({ src, alt: alt || undefined }).run();
        setDialog(null);
    }

    function insertMedia(media: ParsedMedia) {
        editor?.chain().focus().setMedia(media).run();
        setDialog(null);
    }

    function openSource() {
        if (!editor) return;
        setDialog({ name: "source", html: editor.getHTML() });
    }

    function applySource(html: string) {
        editor?.chain().focus().setContent(html, { emitUpdate: true }).run();
        setDialog(null);
    }

    function openCode() {
        if (!editor) return;
        const block = findCodeBlock(editor);
        setDialog({
            name: "code",
            language: block?.language ?? "javascript",
            code: block?.code ?? "",
            editing: block !== null,
        });
    }

    function applyCode(language: string, code: string) {
        if (!editor) return;
        const node = {
            type: "codeBlock",
            attrs: { language },
            content: code ? [{ type: "text", text: code }] : undefined,
        };
        const block = findCodeBlock(editor);
        if (block) {
            editor.chain().focus().insertContentAt({ from: block.from, to: block.to }, node).run();
        } else {
            editor.chain().focus().insertContent(node).run();
        }
        setDialog(null);
    }

    return (
        <div>
            <div className={styles.toolbar} role="toolbar" aria-label="Text formatting">
                <div className={styles.group}>
                    <select
                        className={styles.select}
                        value={active?.blockStyle ?? ""}
                        onChange={(e) => editor?.chain().focus().setBlockStyle(e.target.value || null).run()}
                        aria-label="Paragraph style"
                    >
                        <option value="">Normal</option>
                        {BLOCK_STYLES.map((s) => (
                            <option key={s.value} value={s.value}>
                                {s.name}
                            </option>
                        ))}
                    </select>
                    <select
                        className={styles.select}
                        value={active?.fontFamily ?? ""}
                        onChange={(e) => handleFontFamily(e.target.value)}
                        aria-label="Font"
                    >
                        <option value="">Default font</option>
                        {FONT_FAMILIES.map((f) => (
                            <option key={f.value} value={f.value}>
                                {f.name}
                            </option>
                        ))}
                    </select>
                    <select
                        className={`${styles.select} ${styles.selectNarrow}`}
                        value={active?.fontSize ?? ""}
                        onChange={(e) => handleFontSize(e.target.value)}
                        aria-label="Font size"
                    >
                        <option value="">Size</option>
                        {FONT_SIZES.map((s) => (
                            <option key={s.value} value={s.value}>
                                {s.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.group}>
                    <ToolButton label="Bold" active={active?.bold} onClick={() => editor?.chain().focus().toggleBold().run()}>
                        <strong>B</strong>
                    </ToolButton>
                    <ToolButton label="Italic" active={active?.italic} onClick={() => editor?.chain().focus().toggleItalic().run()}>
                        <em>I</em>
                    </ToolButton>
                    <ToolButton label="Underline" active={active?.underline} onClick={() => editor?.chain().focus().toggleUnderline().run()}>
                        <u>U</u>
                    </ToolButton>
                    <ToolButton label="Strikethrough" active={active?.strike} onClick={() => editor?.chain().focus().toggleStrike().run()}>
                        <s>S</s>
                    </ToolButton>
                    <ToolButton label="Subscript" active={active?.sub} onClick={() => editor?.chain().focus().toggleSubscript().run()}>
                        x<sub>2</sub>
                    </ToolButton>
                    <ToolButton label="Superscript" active={active?.sup} onClick={() => editor?.chain().focus().toggleSuperscript().run()}>
                        x<sup>2</sup>
                    </ToolButton>
                    <ToolButton label="Clear formatting" onClick={() => editor?.chain().focus().unsetAllMarks().clearNodes().run()}>
                        T<sub>x</sub>
                    </ToolButton>
                </div>

                <div className={styles.group}>
                    <ColorMenu
                        label="Text color"
                        trigger={
                            <span className={styles.colorGlyph}>
                                <span className={styles.colorLetter}>A</span>
                                <span
                                    className={styles.colorBar}
                                    style={{ background: active?.color ?? "var(--text-dark)" }}
                                />
                            </span>
                        }
                        colors={TEXT_COLORS}
                        current={active?.color ?? null}
                        resetLabel="Default color"
                        onPick={(color) => editor?.chain().focus().setColor(color).run()}
                        onReset={() => editor?.chain().focus().unsetColor().run()}
                    />
                    <ColorMenu
                        label="Highlight"
                        trigger={
                            <span
                                className={styles.highlightGlyph}
                                style={{ background: active?.highlight ?? "#fde68a" }}
                            >
                                A
                            </span>
                        }
                        colors={HIGHLIGHT_COLORS}
                        current={active?.highlight ?? null}
                        resetLabel="No highlight"
                        onPick={(color) => editor?.chain().focus().setHighlight({ color }).run()}
                        onReset={() => editor?.chain().focus().unsetHighlight().run()}
                    />
                </div>

                <div className={styles.group}>
                    {(["left", "center", "right", "justify"] as Align[]).map((a) => (
                        <ToolButton
                            key={a}
                            label={`Align ${a}`}
                            active={active?.align === a}
                            onClick={() => editor?.chain().focus().setTextAlign(a).run()}
                        >
                            <AlignIcon type={a} />
                        </ToolButton>
                    ))}
                </div>

                <div className={styles.group}>
                    <ToolButton
                        label="Left to right"
                        active={active?.dir === "ltr"}
                        onClick={() => editor?.chain().focus().setDirection(active?.dir === "ltr" ? null : "ltr").run()}
                    >
                        LTR
                    </ToolButton>
                    <ToolButton
                        label="Right to left"
                        active={active?.dir === "rtl"}
                        onClick={() => editor?.chain().focus().setDirection(active?.dir === "rtl" ? null : "rtl").run()}
                    >
                        RTL
                    </ToolButton>
                </div>

                <div className={styles.group}>
                    <ToolButton label="Heading" active={active?.h1} onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}>
                        H1
                    </ToolButton>
                    <ToolButton label="Subheading" active={active?.h2} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>
                        H2
                    </ToolButton>
                    <ToolButton label="Bulleted list" active={active?.bullet} onClick={() => editor?.chain().focus().toggleBulletList().run()}>
                        • List
                    </ToolButton>
                    <ToolButton label="Numbered list" active={active?.ordered} onClick={() => editor?.chain().focus().toggleOrderedList().run()}>
                        1. List
                    </ToolButton>
                    <ToolButton label="Quote" active={active?.quote} onClick={() => editor?.chain().focus().toggleBlockquote().run()}>
                        ❝
                    </ToolButton>
                    <ToolButton label="Inline code" active={active?.code} onClick={() => editor?.chain().focus().toggleCode().run()}>
                        {"<>"}
                    </ToolButton>
                </div>

                <div className={styles.group}>
                    <ToolButton label="Insert or edit link" active={active?.link} onClick={openLink}>
                        Link
                    </ToolButton>
                    <ToolButton label="Insert image" onClick={() => setDialog({ name: "image" })}>
                        Image
                    </ToolButton>
                    <ToolButton label="Insert media" onClick={() => setDialog({ name: "media" })}>
                        Media
                    </ToolButton>
                    <ToolButton label="Insert code sample" onClick={openCode}>
                        {"{ }"}
                    </ToolButton>
                    <ToolButton label="Edit source code" onClick={openSource}>
                        HTML
                    </ToolButton>
                </div>

                <div className={styles.group}>
                    <SymbolMenu label="Emoji" trigger="😊" groups={EMOJI_GROUPS} onPick={insertText} />
                    <SymbolMenu label="Special characters" trigger="Ω" groups={CHARACTER_GROUPS} onPick={insertText} />
                    <DateMenu onPick={insertText} />
                </div>

                <div className={styles.group}>
                    <ToolButton
                        label="Show invisible characters"
                        active={active?.visualChars}
                        onClick={() => editor?.chain().focus().toggleVisualChars().run()}
                    >
                        ¶
                    </ToolButton>
                    <ToolButton label="Show block outlines" active={showBlocks} onClick={() => setShowBlocks((v) => !v)}>
                        ▦
                    </ToolButton>
                    <ToolButton
                        label={active?.locked ? "Unlock block" : "Lock block (make non-editable)"}
                        active={active?.locked}
                        onClick={() => editor?.chain().focus().toggleLock().run()}
                    >
                        {active?.locked ? "🔒" : "🔓"}
                    </ToolButton>
                </div>

                <div className={styles.group}>
                    <ToolButton label="Undo" disabled={!active?.canUndo} onClick={() => editor?.chain().focus().undo().run()}>
                        Undo
                    </ToolButton>
                    <ToolButton label="Redo" disabled={!active?.canRedo} onClick={() => editor?.chain().focus().redo().run()}>
                        Redo
                    </ToolButton>
                </div>

                <div className={styles.status} role="status" aria-live="polite" data-state={status}>
                    {STATUS_LABEL[status]}
                    {status === "error" && (
                        <button type="button" className={styles.retry} onClick={() => void flush()}>
                            Retry
                        </button>
                    )}
                </div>
            </div>

            <div className={styles.sheet}>
                <div
                    className={`${styles.writing} ${BACKGROUND_CLASS[background]} ${showBlocks ? styles.showBlocks : ""}`}
                >
                    <EditorContent editor={editor} />
                </div>
            </div>

            {dialog?.name === "link" && (
                <LinkDialog
                    initialUrl={dialog.url}
                    initialNewTab={dialog.newTab}
                    needsText={dialog.needsText}
                    hasLink={dialog.hasLink}
                    onSubmit={applyLink}
                    onRemove={removeLink}
                    onClose={() => setDialog(null)}
                />
            )}
            {dialog?.name === "image" && (
                <ImageDialog
                    onUpload={(file) => api.assets.upload(notebookId, pageId, file)}
                    onInsert={insertImage}
                    onClose={() => setDialog(null)}
                />
            )}
            {dialog?.name === "media" && (
                <MediaDialog onInsert={insertMedia} onClose={() => setDialog(null)} />
            )}
            {dialog?.name === "source" && (
                <SourceDialog initialHtml={dialog.html} onApply={applySource} onClose={() => setDialog(null)} />
            )}
            {dialog?.name === "code" && (
                <CodeDialog
                    initialLanguage={dialog.language}
                    initialCode={dialog.code}
                    editing={dialog.editing}
                    onSubmit={applyCode}
                    onClose={() => setDialog(null)}
                />
            )}
        </div>
    );
}