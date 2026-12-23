export const FONT_FAMILIES = [
    { value: "'Inter', system-ui, sans-serif", name: "Inter" },
    { value: "'Fraunces', Georgia, serif", name: "Fraunces" },
    { value: "'Caveat', 'Comic Sans MS', cursive", name: "Caveat" },
    { value: "'JetBrains Mono', Consolas, monospace", name: "JetBrains Mono" },
];

export const FONT_SIZES = [12, 14, 16, 18, 20, 24, 28, 32, 36].map((n) => ({
    value: `${n}px`,
    name: String(n),
}));

export const TEXT_COLORS = [
    { value: "#1c1b26", name: "Ink" },
    { value: "#6b6b78", name: "Gray" },
    { value: "#c0392b", name: "Red" },
    { value: "#d9730d", name: "Orange" },
    { value: "#1f8a70", name: "Green" },
    { value: "#2563eb", name: "Blue" },
    { value: "#3730e0", name: "Indigo" },
    { value: "#6b3fa0", name: "Purple" },
];

export const HIGHLIGHT_COLORS = [
    { value: "#fde68a", name: "Yellow" },
    { value: "#bbf7d0", name: "Green" },
    { value: "#bfdbfe", name: "Blue" },
    { value: "#fbcfe8", name: "Pink" },
    { value: "#fed7aa", name: "Orange" },
    { value: "#e9d5ff", name: "Purple" },
];

// Each value needs a matching [data-block-style="..."] rule in PageEditor.module.css.
// To add a style: add a line here and a rule there.
export const BLOCK_STYLES = [
    { value: "callout", name: "Callout" },
    { value: "note", name: "Note" },
    { value: "warning", name: "Warning" },
    { value: "success", name: "Success" },
    { value: "pullquote", name: "Pull quote" },
];

export const CODE_LANGUAGES = [
    { value: "plaintext", name: "Plain text" },
    { value: "javascript", name: "JavaScript" },
    { value: "typescript", name: "TypeScript" },
    { value: "python", name: "Python" },
    { value: "java", name: "Java" },
    { value: "csharp", name: "C#" },
    { value: "cpp", name: "C++" },
    { value: "c", name: "C" },
    { value: "go", name: "Go" },
    { value: "rust", name: "Rust" },
    { value: "php", name: "PHP" },
    { value: "ruby", name: "Ruby" },
    { value: "swift", name: "Swift" },
    { value: "kotlin", name: "Kotlin" },
    { value: "sql", name: "SQL" },
    { value: "bash", name: "Bash" },
    { value: "json", name: "JSON" },
    { value: "xml", name: "HTML / XML" },
    { value: "css", name: "CSS" },
    { value: "yaml", name: "YAML" },
    { value: "markdown", name: "Markdown" },
];