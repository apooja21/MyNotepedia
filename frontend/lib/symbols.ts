export interface SymbolGroup {
    name: string;
    items: string[];
}

const chars = (s: string) => Array.from(s.replace(/\s+/g, ""));
const words = (s: string) => s.trim().split(/\s+/);

export const EMOJI_GROUPS: SymbolGroup[] = [
    {
        name: "Smileys",
        items: words(
            "😀 😃 😄 😁 😆 😅 😂 🤣 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘 😋 😛 😜 🤪 🤔 🤨 😐 😑 😶 🙄 😏 😴 😌 😔 😪 🤤 😷 🤒 🤕 🤢 🥵 🥶 🥳 😎 🤓 🧐 😕 😟 🙁 😮 😲 😳 🥺 😢 😭 😱 😖 😞 😤 😡 😠 🤯"
        ),
    },
    {
        name: "People",
        items: words("👍 👎 👌 ✌️ 🤞 🤟 🤘 👈 👉 👆 👇 ☝️ ✋ 👋 🤝 👏 🙌 🙏 💪 ✍️ 👀 🧠 👶 🧑 👩 👨"),
    },
    {
        name: "Symbols",
        items: words(
            "❤️ 🧡 💛 💚 💙 💜 🖤 🤍 💔 💕 💖 💯 ✅ ❌ ❓ ❗ ⚠️ ⭐ 🌟 ✨ 🔥 💡 🎉 🎊 🏆 🎯 ➕ ➖ ➡️ ⬅️ ⬆️ ⬇️"
        ),
    },
    {
        name: "Nature",
        items: words(
            "🐶 🐱 🐭 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐸 🐵 🐔 🐧 🐦 🦉 🦋 🐝 🐢 🐙 🐬 🐳 🌱 🌿 🍀 🌸 🌻 🌲 🌍 🌙 ☀️ ⛅ 🌧️ ⛄ 🌈"
        ),
    },
    {
        name: "Food",
        items: words(
            "🍎 🍌 🍇 🍓 🍒 🍍 🥑 🍅 🥕 🌽 🍞 🧀 🍳 🥓 🍔 🍟 🍕 🌮 🍣 🍜 🍩 🍪 🎂 ☕ 🍵 🥤 🍺 🍷"
        ),
    },
    {
        name: "Objects",
        items: words(
            "📚 📖 📝 ✏️ 🖊️ 📎 📌 📅 ⏰ 💻 📱 🎧 📷 🔍 🔒 🔑 💼 🎓 🧪 🔬 📈 📊 ✈️ 🚗 🚲 🏠"
        ),
    },
];

export const CHARACTER_GROUPS: SymbolGroup[] = [
    { name: "Punctuation", items: chars("© ® ™ § ¶ † ‡ • … – — ‘ ’ “ ” « » ¿ ¡ ‰ ′ ″ ‹ ›") },
    { name: "Currency", items: chars("$ € £ ¥ ¢ ₹ ₩ ₽ ₺ ₿ ₪ ₫ ฿ ₴") },
    {
        name: "Math",
        items: chars("± × ÷ ≠ ≈ ≤ ≥ ∞ √ ∑ ∏ ∫ ∂ ∆ ∇ ∈ ∉ ∩ ∪ ⊂ ⊃ ∀ ∃ ¬ ∧ ∨ ° µ ² ³ ¹ ½ ¼ ¾ ‰"),
    },
    { name: "Arrows", items: chars("← → ↑ ↓ ↔ ↕ ⇐ ⇒ ⇑ ⇓ ⇔ ↩ ↪ ↵ ↺ ↻ ➜ ➤") },
    {
        name: "Greek",
        items: chars("α β γ δ ε ζ η θ ι κ λ μ ν ξ ο π ρ σ τ υ φ χ ψ ω Γ Δ Θ Λ Ξ Π Σ Φ Ψ Ω"),
    },
    {
        name: "Latin",
        items: chars("á à â ä ã å æ ç é è ê ë í ì î ï ñ ó ò ô ö õ ø œ ú ù û ü ý ÿ ß Á À Â Ä Å Æ Ç É È Ñ Ö Ø Ü"),
    },
    { name: "Shapes", items: chars("★ ☆ ✓ ✔ ✗ ✘ ♠ ♣ ♥ ♦ ☀ ☁ ☂ ☎ ✉ ✂ ♪ ♫ ■ □ ▲ ▼ ● ○ ◆ ◇") },
];