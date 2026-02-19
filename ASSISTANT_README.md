# Project Assistant – Run Instructions

The Project Assistant is an AI chatbot that answers **only** project and user-perspective questions (what features do, why they exist, how users interact, user flows). It does **not** answer technical, code, API, database, or implementation questions.

---

## What You Need

- **Node.js** (same version as the rest of the project)
- **OpenAI API key** (for embeddings and chat)

---

## 1. Environment

In the frontend project root (`my-life-my-story/my-life-my-story/`):

1. Copy `.env.example` to `.env.local` if you do not already have one.
2. Add your OpenAI API key:

```env
OPENAI_API_KEY=sk-your-openai-api-key
```

Keep this key secret; it is only used on the server (API route and scripts).

---

## 2. Generate User-Only Documentation

From the frontend project root:

```bash
npm run assistant:docs
```

- Reads `PROJECT_DOCUMENTATION.md` from the repo root (one level up from `my-life-my-story`).
- Writes **user-only** markdown to `content/user-features.md` (what/why/how users use features, step-by-step; no code or technical details).

You only need to re-run this when the project or high-level features change.

---

## 3. Create Embeddings (RAG)

From the same directory:

```bash
npm run assistant:embed
```

- Reads `content/user-features.md`.
- Chunks the text and calls the OpenAI Embeddings API (`text-embedding-3-small`).
- Saves chunks and embeddings to `content/embeddings.json`.

Requires `OPENAI_API_KEY` in `.env` or `.env.local`. Re-run after updating `user-features.md`.

---

## 4. One-Time Setup (Docs + Embeddings)

To do both steps in one go:

```bash
npm run assistant:setup
```

---

## 5. Run the App and Use the Assistant

1. Start the frontend:

```bash
npm run dev
```

2. Log in and open **Project Assistant** from the sidebar (Dashboard → Project Assistant), or go to `/assistant`.
  
3. Ask questions such as:
   - “What does the vault do?”
   - “How do trusted contacts get access?”
   - “What happens when a legacy creator publishes a memorial?”

4. If you ask technical questions (code, API, database, tokens, etc.), the assistant will reply:  
   **“This assistant only explains how the project works from a user perspective.”**

---

## Files Involved

| Item | Purpose |
|------|--------|
| `scripts/generate-user-docs.js` | Builds user-only docs from project structure and `PROJECT_DOCUMENTATION.md`. |
| `scripts/embed-docs.js` | Chunks docs, creates embeddings, saves `content/embeddings.json`. |
| `content/user-features.md` | Generated user-only documentation (no code/API/DB). |
| `content/embeddings.json` | Chunks and vectors for RAG (similarity &gt; 0.75). |
| `app/api/chat/route.ts` | Chat API: rejects technical questions, uses RAG for user-perspective answers. |
| `app/components/assistant/ProjectAssistantChat.tsx` | React chat UI. |
| `app/(dashboard)/assistant/page.tsx` | Assistant page. |

---

## Troubleshooting

- **“Project documentation has not been set up yet”**  
  Run `npm run assistant:docs` then `npm run assistant:embed` so that `content/embeddings.json` exists.

- **“OPENAI_API_KEY is not set”**  
  Add `OPENAI_API_KEY` to `.env` or `.env.local` in the frontend project root and restart the dev server.

- **“I could not find enough relevant information”**  
  The question did not match any chunk with similarity &gt; 0.75. Rephrase or ask about features, user flows, or how users use the platform.

- **Technical questions get the standard refusal message**  
  By design; the assistant only answers project and user-perspective questions.
