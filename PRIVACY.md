# EngLint privacy policy

_Last updated: December 15, 2026_

EngLint is a writing assistant for Chrome that runs on an AI provider and API key you choose. It has no servers of its own and its developer never receives your text, your key or any data about how you use it.

## What EngLint handles

**Text you write.** When EngLint is on for a site, it reads the text in the field you are typing in (a text box, a rich editor or a Google Doc) so it can check it.

- Spelling and grammar checks by Harper run inside your browser. That text never leaves your computer.
- AI checks, rewrites, chat, review and citation search send the text being checked, with a little surrounding context, to the AI provider you configured (for example Anthropic for Claude, or OpenAI). Nothing is sent until you add a provider. The provider handles that text under its own privacy policy.

**Your API key.** The key you enter is stored in the extension's local storage on your computer. It is used only by EngLint's background service worker, sent only to the provider address you saved it for, and never exposed to web pages or content scripts.

**Settings and history.** Your settings, personal dictionary, style rules, optional style profile, spending totals, chat history and a short-lived cache of check results are stored locally in your browser. They are not synced or uploaded anywhere.

## What EngLint does not do

- No analytics, telemetry, tracking or advertising.
- No sale or transfer of your data to anyone, and no use of it for any purpose unrelated to checking your writing.
- No reading of password fields.
- No collection of browsing history. EngLint looks only at the field you are writing in.

## Your control

- Turn EngLint off for any site from its toolbar popup.
- Remove your key or switch providers at any time in Settings.
- Uninstalling EngLint deletes everything it stored.

## Third-party providers

When you use AI features, your text is processed by the provider you chose, such as [Anthropic](https://www.anthropic.com/legal/privacy), [OpenAI](https://openai.com/policies/privacy-policy), [Google](https://policies.google.com/privacy), [OpenRouter](https://openrouter.ai/privacy) or [Groq](https://groq.com/privacy-policy). Local providers like Ollama and LM Studio run on your own computer.

## Contact

Questions or concerns: open an issue at <https://github.com/3xyy/EngLint/issues>.
