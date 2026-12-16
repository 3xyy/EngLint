# Chrome Web Store submission: EngLint

Everything the Developer Dashboard asks for, in the order it asks. Build the package with `npm run zip`
(→ `.output-store/englint-<version>-chrome-web-store.zip`) and the images with `node scripts/store-assets.mjs`.

---

## Package

Upload `.output-store/englint-1.0.0-chrome-web-store.zip`.

After the item exists, copy its 32-letter ID (it's in the dashboard URL) into `store-extension-id.txt`
at the repo root and run `npm run zip` again before the next upload. The Google Docs integration hands
that ID to Docs.

## Store listing tab

**Title** (from the manifest): EngLint

**Summary** (from the manifest, 129/132 chars):
Grammar and style checks as you type, with rewrites, chat and essay review. Runs on your own Claude or OpenAI-compatible API key.

**Description:**

```
EngLint is a writing assistant that checks grammar, clarity and style as you type, everywhere you write: Google Docs, Gmail, rich editors and plain text boxes. It runs on your own AI key, so there's no subscription and your writing goes only to the provider you choose.

LIVE CHECKS
• Spelling, grammar and punctuation, plus clarity, word choice and tone suggestions.
• Every card names the kind of change ("Clarity · Cut wordiness") and shows the edit inside your sentence. One click to accept.
• Instant local checks: Harper runs inside your browser and flags common mistakes in milliseconds, without that text leaving your computer.

REWRITE ANYTHING
• Highlight text for a compact bar: Improve, Shorten, Tone, My voice and more.
• Follow up in plain words ("make it punchier") right in the results.
• Right-click or press Ctrl+Shift+E for synonyms and rewrites.

FIT A WORD LIMIT
• Pick a target and EngLint suggests specific cuts, each with its word savings.
• Cuts that would change a fact are flagged, never pre-selected.

ESSAY REVIEW AND CHAT
• A side panel with document stats and tone, reactions from different readers, a grader that scores your draft against your own rubric, and a whole-text deep check.
• A citation finder backed by web search (on Claude).
• Chat about the text you're writing. Answers can propose edits you apply in one click.

WRITING MODES
• Essay mode leads with comments instead of rewriting your voice. Standard and Casual fit everyday writing.
• Each site remembers its mode.

LEARNS YOUR STYLE
• A personal dictionary, "stop suggesting this" rules per mode, and an optional style profile that keeps rewrites in your voice.

BRING YOUR OWN KEY
• Claude is the default, and EngLint is tuned and tested on it.
• OpenAI, Google Gemini, OpenRouter, Groq, Ollama, LM Studio and any OpenAI-compatible endpoint work too.
• You pay your provider directly for what you use, usually cents a day. A monthly spending limit, computed from real token usage, keeps costs in check.

PRIVATE BY DESIGN
• Your API key stays in the extension's background worker. Web pages never see it.
• Your text goes only to the provider you chose, only to check it.
• No telemetry, no analytics, no accounts. Settings stay on your computer.
• Password and payment fields are never read. Switch EngLint off for any site in one click.

GETTING STARTED
1. Install EngLint. Its settings page opens.
2. Pick a provider and paste your API key (for Claude: platform.claude.com → API keys).
3. Start typing anywhere.

EngLint is open source (MIT): https://github.com/3xyy/EngLint
```

**Category:** Productivity → Tools (or Education, if you prefer)

**Language:** English

**Graphic assets** (all in `store/`):
- Store icon: `public/icon/128.png`
- Screenshots (1280×800): `1-suggestions.png`, `2-rewrite.png`, `3-word-limit.png`, `4-side-panel.png`, `5-your-key.png`
- Small promo tile (440×280): `promo-small-440x280.png`
- Marquee promo tile (1400×560, optional): `promo-marquee-1400x560.png`

**Additional fields:**
- Homepage URL: https://github.com/3xyy/EngLint
- Support URL: https://github.com/3xyy/EngLint/issues

## Privacy practices tab

**Single purpose:**

```
EngLint helps people write better English: it checks the text they type in web pages for spelling, grammar, clarity and style, and offers rewrites and feedback on that text, using the AI provider and API key the user configures.
```

**Permission justifications** (paste each block into its box):

storage:
```
Saves the user's settings, personal dictionary, per-site on/off switches, spending totals and a short-lived cache of check results, all locally.
```

sidePanel:
```
EngLint's side panel lists the issues in the current text and hosts the rewrite tools, chat and essay review.
```

activeTab:
```
When the user opens the toolbar popup, EngLint reads the current tab's address to show and toggle its on/off switch and writing mode for that site.
```

contextMenus:
```
Adds "EngLint" items to the right-click menu on selected text, to rewrite it or find synonyms.
```

offscreen:
```
Runs the Harper spelling and grammar checker (bundled WebAssembly) in an offscreen document, so common mistakes are found locally without sending text anywhere.
```

Host permission (covers the content scripts too):
```
api.anthropic.com: sends the text being checked to Claude, the default AI provider, using the user's own API key.

Content scripts on all sites: EngLint underlines mistakes in the text field the user is typing in, on whatever site they write. It reads only the focused editable field (never password or payment fields), and the user can switch it off for any site.

Optional host permissions (https://*/*, http://localhost/*, http://127.0.0.1/*): requested at runtime only when the user picks another AI provider in Settings (for example OpenAI, Gemini, a custom endpoint, or Ollama on their own computer), and only for that provider's address.
```

**Remote code:** No, I am not using remote code. (All JavaScript and the Harper WebAssembly are in the package.)

**Data usage.** Check:
- **Authentication information** (the user's AI provider API key, stored locally and sent only to that provider)
- **Website content** (the text the user writes in a field, sent to the user's chosen AI provider to check it)
- **Personal communications** (email drafts and chat messages the user writes, which are checked the same way)

Leave everything else unchecked. Then certify all three:
- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL:** https://github.com/3xyy/EngLint/blob/main/PRIVACY.md

## Distribution tab

- Visibility: Public
- Regions: All regions
- Pricing: Free

## Test instructions (for the reviewer, optional)

```
EngLint needs an API key from the user's own AI provider for its AI features. Local spelling and grammar checks work without one: open any page with a text box (for example a Gmail draft, or https://www.w3schools.com/tags/tryit.asp?filename=tryhtml_textarea), type "I has a apple", and underlines appear. To test the AI features, open EngLint's settings, choose "Ollama" (no key needed, if Ollama is installed) or paste a Claude API key from platform.claude.com.
```
