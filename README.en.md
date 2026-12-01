# Style Card · dsh-writing-style

[中文](README.md)

Teach DeepSeek Harness (DSH) to write like you. It learns from text you wrote yourself, and learns one more thing each time you edit an AI draft. Everything is stored as plain files on your machine.

![Demo: the draft opens on the right; edit it, comment on it, confirm what was learned](docs/images/demo.gif)

## How to use it

Nothing to set up. Ask DSH to write something for you and the draft opens in a panel on the right. Edit it there into what you would send. It starts learning from that first edit.

To make it learn faster, open "Style Card" in the sidebar and click "Find automatically".

![First open](docs/images/en-first-open.png)

### Find automatically

One click and it goes looking. A few seconds later you get a short list that is already selected; you only untick what you do not want.

- Finding files costs nothing: the plugin itself looks in Documents, Desktop, your Obsidian vaults and Apple Notes, reading `.md`, `.txt` and Word files. Code repositories, templates, readme files, and cloud files not yet downloaded to this machine are skipped.
- It narrows things down for you: it takes a spread of old and new pieces from every place (up to 120), and sends the opening of each to the model you already use, at its lowest reasoning effort.
- You look at a dozen or so: up to 18 pieces that read most like you are pre-selected, drawn from every source. Each piece says exactly where it came from (Desktop, Documents, which vault, which Notes folder). Hover a row for a preview; move into it and scroll to read the whole piece. The rest are folded into one line you can expand.
- Not happy with the set? Click "Another batch".

![Picked results](docs/images/en-find-results.png)

If nothing suitable is found, click "Import manually" and paste.

## What it does

**1. Build a card from your own writing.** Find it automatically, or paste posts, emails and messages you wrote. Text that does not look like yours (forwards, quotes, AI-written text) is not imported by default.

**2. The model reads the card when it writes for you.** Ask "draft a post for me" in any session and the model loads your card first. It does not load it for coding or research. No new session, no folder switch.

**3. Editing is teaching.** When it finishes writing, the draft opens in a panel beside the chat. The panel holds only the draft, without the preamble or the notes around it. You can mix two ways of editing:

- Edit the text directly, as you would in a document.
- Select a passage, click "Comment", say what should change, then click "Revise from comments". It changes only what you pointed at, and you can undo it.

![Editing in the side panel: change the text, or select and comment](docs/images/en-edit.png)

When it reads right, click "Copy & remember":

- The final text goes to your clipboard, so you can send it right away.
- It compares the draft and your final text sentence by sentence and looks at every change. However many kinds of change you made, that is how many rules it proposes. There is no cap. Changes to facts (dates, numbers, names) do not become rules.
- The panel groups rules by change: the sentence before and after on top, the rules learned from it below. Your comments are its first-hand evidence for why you changed something.
- All proposed rules start selected. Untick the ones you do not want and click "Add to card" once. If you do not, nothing is saved.
- Rules the card already has are not proposed again; the existing rule records one more occurrence, and the card page shows how many times it has come up.

![After copying: what changed and what was learned](docs/images/en-candidates.png)

If you close the panel, every reply still has an "Edit" button underneath to open it again.

## Every rule is visible and reversible

The "Style Card" page in the sidebar lists every rule with its before/after sentences. You can edit, delete and restore rules.

When a new rule contradicts an old one, the newer one wins. The old rule is marked inactive, records what replaced it, and can be restored. Other rules are never rewritten, compressed or capped.

![Card page](docs/images/en-cards.png)

You can keep several cards (for example "Chinese posts" and "English work email"). The model picks one by each card's "when to use" line, or you pin one next to the input box. With a single card, nothing is added to the input box.

## Where the data lives

```
$DSH_HOME/style-cards/          # ~/.dsh/style-cards/ by default
├── index.json                  # card directory
├── selections.json             # card pinned per session
├── trash/                      # deleted cards are moved here, not erased
└── cards/<card id>/
    ├── card.md                 # human-readable view
    ├── rules.jsonl             # rules (source of truth)
    ├── samples.jsonl           # your own writing
    ├── edits.jsonl             # draft/final pairs
    ├── pending.jsonl           # rules waiting for your confirmation
    └── events.jsonl            # local usage log
```

- The plugin uploads nothing and has no server.
- It uses the model you already selected in DSH. No extra API key, no embedding model, no vector store.
- When the model writes for you, the card's rules and samples are sent to that model as context, the same path as text you paste into a chat.

## Install

Requires DeepSeek Harness `0.2.2-rc.1` or a later 0.2.x.

```bash
dsh plugin --profile web add github:wousp112/dsh-writing-style
```

Restart DSH afterwards.

The full flow runs on DSH web `0.2.2-rc.1`. On `0.2.2-rc.5`, loading, automatic finding, import and page actions are verified. On the desktop app `0.2.2-rc.1`, the editing flow works end to end: the card is read while drafting, the draft opens in the right panel, you edit it, the final text is copied, rules are learned and added to the card. Restart DSH after updating the plugin.

## Compared with ChatGPT "Writing Style"

| | ChatGPT Writing Style | Style Card |
|---|---|---|
| What it learned | Not visible, not editable | Plain-text rules with before/after sentences; delete and restore |
| Other people's text mixed in | No filtering step | Forwards, quotes and AI-written text are flagged before import |
| Learning from your edits | No | Each edit proposes rules; you confirm |
| Sources | Cloud office connectors | Paste or local files |

## Current limits

- The UI follows the browser language: Chinese or English. The prompts used to extract rules are written in Chinese.
- Automatic finding covers local Documents, Desktop, Obsidian, Apple Notes and a folder you name. Notion, mail and cloud sources are not built.
- Automatic finding has only been tested on macOS. Apple Notes is macOS only.
- The labelled "Edit" button appears only under replies where the model loaded a card. Other replies offer a pencil icon in the action row.
- Measurements are in [docs/EVAL_LOG.md](docs/EVAL_LOG.md) (Chinese). Sample sizes are small and style quality has not been blind-rated.

## Development

```bash
npm install --legacy-peer-deps   # skip host-provided @deepseek-ai/* packages
npm test                         # rebuilds the UI into lib/client.js, then runs the unit tests
```

Use a separate `DSH_HOME` for development, not your daily `~/.dsh`. Link install: `dsh plugin --profile web add <path to this repo>`. Note: removing a link install with `dsh plugin remove` makes pnpm delete this repo's `node_modules`; reinstall to recover.

## License

MIT
