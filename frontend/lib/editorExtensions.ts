import { Extension, Node, mergeAttributes } from "@tiptap/core";
import { Node as PMNode } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { Step } from "@tiptap/pm/transform";
import { isAllowedEmbed, MediaKind } from "./media";

declare module "@tiptap/core" {
    interface Storage {
        visualChars: { enabled: boolean };
    }

    interface Commands<ReturnType> {
        media: {
            setMedia: (options: { kind: MediaKind; src: string }) => ReturnType;
        };
        visualChars: {
            toggleVisualChars: () => ReturnType;
        };
        nonEditable: {
            toggleLock: () => ReturnType;
        };
        blockStyle: {
            setBlockStyle: (style: string | null) => ReturnType;
        };
        direction: {
            setDirection: (dir: "ltr" | "rtl" | null) => ReturnType;
        };
    }
}

// ---------------------------------------------------------------------------
// Media: YouTube / Vimeo embeds and direct video or audio files
// ---------------------------------------------------------------------------

export const Media = Node.create({
    name: "media",
    group: "block",
    atom: true,
    draggable: true,

    addAttributes() {
        return {
            kind: {
                default: "embed",
                parseHTML: (el) => el.getAttribute("data-media-kind"),
                renderHTML: (attrs) => ({ "data-media-kind": attrs.kind }),
            },
            src: {
                default: null,
                parseHTML: (el) => el.getAttribute("data-src"),
                renderHTML: (attrs) => (attrs.src ? { "data-src": attrs.src } : {}),
            },
        };
    },

    parseHTML() {
        return [{ tag: "div[data-media-kind]" }];
    },

    renderHTML({ node, HTMLAttributes }) {
        const { kind, src } = node.attrs as { kind: string; src: string | null };
        const wrapper = mergeAttributes(HTMLAttributes, { contenteditable: "false" });

        if (!src || !/^https?:\/\//i.test(src)) return ["div", wrapper];

        if (kind === "video") {
            return ["div", wrapper, ["video", { src, controls: "true", preload: "metadata" }]];
        }
        if (kind === "audio") {
            return ["div", wrapper, ["audio", { src, controls: "true", preload: "metadata" }]];
        }
        if (kind === "embed" && isAllowedEmbed(src)) {
            return [
                "div",
                wrapper,
                [
                    "iframe",
                    {
                        src,
                        title: "Embedded video",
                        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture",
                        allowfullscreen: "true",
                        referrerpolicy: "strict-origin-when-cross-origin",
                        loading: "lazy",
                        sandbox: "allow-scripts allow-same-origin allow-presentation allow-popups",
                    },
                ],
            ];
        }
        return ["div", wrapper];
    },

    addCommands() {
        return {
            setMedia:
                (options) =>
                    ({ commands }) =>
                        commands.insertContent({ type: this.name, attrs: options }),
        };
    },
});

// ---------------------------------------------------------------------------
// Visual characters: show paragraph marks, spaces, non-breaking spaces, breaks
// ---------------------------------------------------------------------------

export const VisualChars = Extension.create({
    name: "visualChars",

    addStorage() {
        return { enabled: false };
    },

    addCommands() {
        return {
            toggleVisualChars:
                () =>
                    ({ tr }) => {
                        this.storage.enabled = !this.storage.enabled;
                        tr.setMeta("visualChars", true); // forces the view to redraw
                        return true;
                    },
        };
    },

    addProseMirrorPlugins() {
        const storage = this.storage as { enabled: boolean };
        let cachedDoc: PMNode | null = null;
        let cachedSet = DecorationSet.empty;

        return [
            new Plugin({
                key: new PluginKey("visualChars"),
                props: {
                    decorations(state) {
                        if (!storage.enabled) return null;
                        if (state.doc === cachedDoc) return cachedSet;

                        const decorations: Decoration[] = [];
                        state.doc.descendants((node, pos, parent) => {
                            if (node.isTextblock && node.type.name !== "codeBlock") {
                                decorations.push(Decoration.node(pos, pos + node.nodeSize, { class: "vc-par" }));
                            }
                            if (node.type.name === "hardBreak") {
                                decorations.push(Decoration.node(pos, pos + node.nodeSize, { class: "vc-br" }));
                            }
                            if (node.isText && node.text && parent?.type.name !== "codeBlock") {
                                for (let i = 0; i < node.text.length; i++) {
                                    const ch = node.text[i];
                                    if (ch === " " || ch === "\u00a0") {
                                        decorations.push(
                                            Decoration.inline(pos + i, pos + i + 1, {
                                                class: ch === " " ? "vc-space" : "vc-nbsp",
                                            })
                                        );
                                    }
                                }
                            }
                        });

                        cachedDoc = state.doc;
                        cachedSet = DecorationSet.create(state.doc, decorations);
                        return cachedSet;
                    },
                },
            }),
        ];
    },
});

// ---------------------------------------------------------------------------
// Non-editable blocks: lock a block so typing, deleting and formatting skip it
// ---------------------------------------------------------------------------

const LOCKABLE = [
    "paragraph",
    "heading",
    "blockquote",
    "bulletList",
    "orderedList",
    "codeBlock",
    "media",
];

export const NonEditable = Extension.create({
    name: "nonEditable",

    addGlobalAttributes() {
        return [
            {
                types: LOCKABLE,
                attributes: {
                    locked: {
                        default: false,
                        parseHTML: (el) => el.getAttribute("data-locked") === "true",
                        renderHTML: (attrs) => (attrs.locked ? { "data-locked": "true" } : {}),
                    },
                },
            },
        ];
    },

    addCommands() {
        return {
            toggleLock:
                () =>
                    ({ state, tr }) => {
                        const { from, to } = state.selection;
                        const upper = Math.max(to, from + 1);
                        const targets: { pos: number; node: PMNode }[] = [];

                        state.doc.forEach((node, offset) => {
                            if (!LOCKABLE.includes(node.type.name)) return;
                            if (offset + node.nodeSize > from && offset < upper) targets.push({ pos: offset, node });
                        });
                        if (targets.length === 0) return false;

                        const lock = !targets.every((t) => t.node.attrs.locked);
                        for (const { pos, node } of targets) {
                            tr.setNodeMarkup(pos, undefined, { ...node.attrs, locked: lock });
                        }
                        tr.setMeta("lockToggle", true);
                        return true;
                    },
        };
    },

    addProseMirrorPlugins() {
        return [
            new Plugin({
                key: new PluginKey("nonEditable"),
                filterTransaction(tr, state) {
                    if (!tr.docChanged) return true;
                    if (tr.getMeta("lockToggle") || tr.getMeta("history$")) return true;

                    let blocked = false;
                    const touchesLocked = (doc: PMNode, from: number, to: number) => {
                        doc.nodesBetween(from, to, (node) => {
                            if (node.attrs && node.attrs.locked) blocked = true;
                            return !blocked;
                        });
                    };

                    tr.steps.forEach((step: Step, index) => {
                        if (blocked) return;
                        const doc = index === 0 ? state.doc : tr.docs[index]; // document before this step
                        const s = step as unknown as { from?: number; to?: number; pos?: number };

                        if (typeof s.from === "number" && typeof s.to === "number") {
                            touchesLocked(doc, s.from, s.to);
                        } else if (typeof s.pos === "number") {
                            touchesLocked(doc, s.pos, s.pos + 1);
                        } else {
                            step.getMap().forEach((oldStart, oldEnd) => touchesLocked(doc, oldStart, oldEnd));
                        }
                    });

                    return !blocked;
                },
            }),
        ];
    },
});

// ---------------------------------------------------------------------------
// Block styles: named looks (Callout, Note, ...) defined in CSS
// ---------------------------------------------------------------------------

const STYLE_TYPES = ["paragraph", "heading", "blockquote"];

export const BlockStyle = Extension.create({
    name: "blockStyle",

    addGlobalAttributes() {
        return [
            {
                types: STYLE_TYPES,
                attributes: {
                    blockStyle: {
                        default: null,
                        parseHTML: (el) => el.getAttribute("data-block-style"),
                        renderHTML: (attrs) =>
                            attrs.blockStyle ? { "data-block-style": attrs.blockStyle } : {},
                    },
                },
            },
        ];
    },

    addCommands() {
        return {
            setBlockStyle:
                (style) =>
                    ({ commands }) =>
                        STYLE_TYPES.map((type) => commands.updateAttributes(type, { blockStyle: style })).some(
                            Boolean
                        ),
        };
    },
});

// ---------------------------------------------------------------------------
// Text direction: left-to-right or right-to-left per block
// ---------------------------------------------------------------------------

const DIRECTION_TYPES = ["paragraph", "heading", "blockquote", "bulletList", "orderedList"];

export const Direction = Extension.create({
    name: "direction",

    addGlobalAttributes() {
        return [
            {
                types: DIRECTION_TYPES,
                attributes: {
                    dir: {
                        default: null,
                        parseHTML: (el) => {
                            const value = el.getAttribute("dir");
                            return value === "ltr" || value === "rtl" ? value : null;
                        },
                        renderHTML: (attrs) => (attrs.dir ? { dir: attrs.dir } : {}),
                    },
                },
            },
        ];
    },

    addCommands() {
        return {
            setDirection:
                (dir) =>
                    ({ commands }) =>
                        DIRECTION_TYPES.map((type) => commands.updateAttributes(type, { dir })).some(Boolean),
        };
    },
});