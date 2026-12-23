export type MediaKind = "embed" | "video" | "audio";

export interface ParsedMedia {
    kind: MediaKind;
    src: string;
}

// Only these hosts may be shown in an iframe
const EMBED_HOSTS = ["www.youtube-nocookie.com", "player.vimeo.com"];

export function isAllowedEmbed(src: string): boolean {
    try {
        const url = new URL(src);
        return url.protocol === "https:" && EMBED_HOSTS.includes(url.hostname);
    } catch {
        return false;
    }
}

export function isHttpUrl(value: string): boolean {
    try {
        const url = new URL(value);
        return url.protocol === "https:" || url.protocol === "http:";
    } catch {
        return false;
    }
}

/** Turns a pasted link into something we can safely embed, or null. */
export function parseMediaUrl(input: string): ParsedMedia | null {
    let url: URL;
    try {
        url = new URL(input.trim());
    } catch {
        return null;
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;

    const host = url.hostname.replace(/^www\./, "");
    const parts = url.pathname.split("/").filter(Boolean);

    // YouTube
    let youtubeId: string | null = null;
    if (host === "youtu.be") {
        youtubeId = parts[0] ?? null;
    } else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
        if (parts[0] === "watch") youtubeId = url.searchParams.get("v");
        else if (["embed", "shorts", "live", "v"].includes(parts[0] ?? "")) youtubeId = parts[1] ?? null;
    }
    if (youtubeId) {
        return /^[\w-]{11}$/.test(youtubeId)
            ? { kind: "embed", src: `https://www.youtube-nocookie.com/embed/${youtubeId}` }
            : null;
    }

    // Vimeo
    if (host === "vimeo.com" || host === "player.vimeo.com") {
        const id = [...parts].reverse().find((p) => /^\d+$/.test(p));
        return id ? { kind: "embed", src: `https://player.vimeo.com/video/${id}` } : null;
    }

    // Direct files
    const path = url.pathname.toLowerCase();
    if (/\.(mp4|webm|ogv)$/.test(path)) return { kind: "video", src: url.toString() };
    if (/\.(mp3|wav|ogg|oga|m4a|aac)$/.test(path)) return { kind: "audio", src: url.toString() };

    return null;
}

/** Cleans up what someone typed into a link box. Returns null if it isn't usable. */
export function normalizeLinkUrl(input: string): string | null {
    const value = input.trim();
    if (!value) return null;

    if (/^https?:\/\//i.test(value)) {
        return isHttpUrl(value) ? value : null;
    }
    if (/^(mailto|tel):\S+$/i.test(value)) return value;
    if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]{2,}$/.test(value)) return `mailto:${value}`;
    if (/^[^\s/:]+\.[^\s/:.]{2,}(\/\S*)?$/.test(value)) return `https://${value}`;
    return null;
}