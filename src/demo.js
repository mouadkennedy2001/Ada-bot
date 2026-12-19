"use strict";

const ANSWERS = [
  {
    test: /^(مرحبا|السلام عليكم|سلام|salam|bonjour|salut|hello|hi|hey)\b/i,
    answer: "أهلاً! أنا آدا، مساعدك الذكي على Discord.\n\nHello! I'm Ada — ask me anything about code, Linux, or how to use this bot.\n\nBonjour ! Je suis Ada, votre assistante sur Discord.",
  },
  {
    test: /(command|أمر|أوامر|commande|كيفية الاستخدام)/i,
    answer: "Available commands:\n• `/ask question:...` — ask anything\n• `/reset` — clear your chat\n• `/history` — your chat stats\n• `/model` — choose an AI model\n• `/models` — list available models\n• `/summarize`, `/code`, `/translate`\n• `/help` — full list\n\nYou can also DM me directly.",
  },
  {
    test: /(gnome|linux|ديسكتوب|desktop|أوبونتو|ubuntu|yaru|adwaita)/i,
    answer: "GNOME is a desktop environment built around a clean Adwaita design language: rounded surfaces, a top bar, an Activities overview, a dock, and consistent GTK controls. Ubuntu uses a purple Yaru variant. This dashboard follows those ideas with a top panel, dock, window titlebar, switches and light/dark themes.",
  },
  {
    test: /(model|نموذج|modèle|openrouter|ai|ذكاء)/i,
    answer: "Ada routes requests through OpenRouter. The default free model is tried first, then other free models as fallbacks. Paid fallback is optional and disabled by default. Use `/models` to see the current list and `/model` to pick your preferred one.",
  },
  {
    test: /(code|كود|برمجة|programming|javascript|python|css|html)/i,
    answer: "Try `/code question:... language:JavaScript` for a runnable example with a short explanation, or just ask a question with `/ask`. Connect an OpenRouter API key to get real generated code — this demo answer is local only.",
  },
  {
    test: /(bot|بوت|discord|سيرفر|server)/i,
    answer: "Ada is a Discord bot built with discord.js v14. It answers slash commands in servers and direct messages, keeps a short per-user conversation history, and exposes a read-only public dashboard at /.",
  },
];

function demoAnswer(question) {
  const text = String(question || "").trim();
  const match = ANSWERS.find((item) => item.test.test(text));
  const body = match
    ? match.answer
    : "This is a local demo answer — no AI provider is connected. Add an OpenRouter API key (or run with real credentials) to get full answers.\n\nMeanwhile, try asking about commands, models, GNOME or coding.";
  return `${body}\n\n— *Ada AI · demo mode*`;
}

module.exports = { demoAnswer };
