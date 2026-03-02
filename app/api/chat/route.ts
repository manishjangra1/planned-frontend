import { NextRequest, NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import OpenAI from 'openai';

// ─── CONFIG ──────────────────────────────────────────────────────────────────
const SIMILARITY_THRESHOLD = 0.38;         // lower = more recall
const TOP_K_CHUNKS          = 6;            // how many chunks to pass as context
const MAX_HISTORY_MESSAGES  = 10;

// ─── BLOCKED: pure-technical terms ───────────────────────────────────────────
const TECHNICAL_TERMS = [
  'code', 'api endpoint', 'database', 'backend', 'frontend library',
  'mongoose', 'express', 'next.js framework', 'node.js', 'implementation',
  'architecture', 'tech stack', 'framework dependency', 'npm package',
  'environment variable', 'deploy', 'graphql', 'rest endpoint',
  'authentication flow', 'encryption algorithm', 'minio', 's3 bucket',
  'stripe webhook', 'socket.io', 'redis', 'mongodb schema',
  'how do i implement', 'write code for', 'code example', 'debug error stack',
];

function isTechnicalQuery(msg: string): boolean {
  const lower = msg.toLowerCase();
  return TECHNICAL_TERMS.some((t) => lower.includes(t));
}

// ─── GREETINGS ────────────────────────────────────────────────────────────────
const GREETINGS = [
  'hi', 'hello', 'hey', 'hii', 'helo', 'howdy', 'greetings',
  'good morning', 'good afternoon', 'good evening', 'good night',
  'sup', "what's up", 'whats up', 'yo', 'hiya',
];

function isGreeting(msg: string): boolean {
  const lower = msg.toLowerCase().trim();
  return GREETINGS.some(
    (g) =>
      lower === g ||
      lower.startsWith(g + ' ') ||
      lower.startsWith(g + '!') ||
      lower.startsWith(g + ','),
  );
}

// ─── CONVERSATIONAL PATTERNS ──────────────────────────────────────────────────
const CONVERSATIONAL: { patterns: string[]; reply: string }[] = [
  {
    patterns: ['how are you', 'how are u', 'hows it going', 'how r you', 'how r u'],
    reply:
      'I am doing great, thank you for asking! I am ready to help you with anything on the My Life – My Story platform. What would you like to know?',
  },
  {
    patterns: ['what is your name', 'who are you', 'what are you'],
    reply:
      'I am the Personal Assistant for My Life – My Story. I am here to guide you through the platform — whether it is the Vault, Gallery, Obituary, Timeline, Trusted Contacts, or anything else.',
  },
  {
    patterns: ['what can you do', 'how can you help'],
    reply:
      'I can answer any question about the My Life – My Story platform. For example:\n• How to use the Gallery, Vault, or Timeline\n• How to invite a Trusted Contact or Financial Advisor\n• How to create an Obituary or Slideshow\n• How to publish your Public Memorial Page\n• How to manage your subscription and payments\n\nJust type your question!',
  },
  {
    patterns: ['thank you', 'thanks', 'thank u', 'thx', 'ty'],
    reply:
      'You are most welcome! If you have any more questions, feel free to ask anytime.',
  },
  {
    patterns: ['bye', 'goodbye', 'see you', 'see ya', 'good bye', 'take care'],
    reply:
      'Goodbye! Have a wonderful day. I am here whenever you need help with the platform.',
  },
  {
    patterns: ['are you a bot', 'are you human', 'are you ai', 'are you real'],
    reply:
      'I am a smart assistant built specifically for My Life – My Story. I am not human, but I am fully trained to answer all your questions about how the platform works.',
  },
  {
    patterns: ['okay thank you', 'ok thanks', 'alright thanks', 'great thanks'],
    reply:
      'You are most welcome! If you ever need further assistance, do not hesitate to ask. Have a great day!',
  },
  {
    patterns: ['okay got it', 'i understand', 'makes sense', 'i get it', 'understood'],
    reply:
      'Wonderful! I am glad that was helpful. Feel free to ask anytime if you have more questions.',
  },
  {
    patterns: ['okay i will try', 'let me try', 'i will do that', 'okay i will'],
    reply:
      'Perfect! Go ahead and give it a try. If you face any difficulty or need further guidance, I am right here.',
  },
  {
    patterns: ['okay', 'ok', 'alright', 'sure', 'got it', 'fine', 'noted'],
    reply:
      'Great! If you have any more questions or need help with anything on the platform, feel free to ask. I am always here to assist you.',
  },
  {
    patterns: ['deleted it', 'i deleted', 'deleted successfully', 'item is gone'],
    reply:
      'The item has been permanently removed from the platform. It will no longer appear in any section. If you need anything else, feel free to ask.',
  },
  {
    patterns: ['still showing', 'did not delete', 'not deleted', 'item still there'],
    reply:
      'Please refresh the page and try again. If the item is still visible, please open a Support Ticket from the sidebar and our team will resolve it for you.',
  },
  {
    patterns: ['delete my account', 'delete account', 'remove my account', 'close my account'],
    reply:
      'Account deletion is not available directly from within the platform. To request it, please open a Support Ticket from the sidebar and our team will guide you through the process. Please note that once your account is deleted, all content — Gallery, Timeline, Obituaries, Vault documents, and Memorial Page — will be permanently removed and cannot be recovered.',
  },
];

function matchConversational(msg: string): string | null {
  const lower = msg.toLowerCase().trim();
  // Check longer/more-specific patterns first
  const sorted = [...CONVERSATIONAL].sort(
    (a, b) =>
      Math.max(...b.patterns.map((p) => p.length)) -
      Math.max(...a.patterns.map((p) => p.length)),
  );
  for (const item of sorted) {
    if (item.patterns.some((p) => lower.includes(p))) return item.reply;
  }
  return null;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na  += a[i] * a[i];
    nb  += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}

function sanitizeHistory(raw: unknown): { role: 'user' | 'assistant'; content: string }[] {
  if (!Array.isArray(raw)) return [];
  const out: { role: 'user' | 'assistant'; content: string }[] = [];
  for (const item of raw) {
    if (item && typeof item === 'object' && 'role' in item && 'content' in item) {
      const role    = item.role === 'assistant' ? 'assistant' : 'user';
      const content = typeof item.content === 'string'
        ? item.content.trim()
        : String(item.content ?? '').trim();
      if (content) out.push({ role, content });
    }
  }
  return out.slice(-MAX_HISTORY_MESSAGES);
}

// ─── FALLBACK: keyword search ─────────────────────────────────────────────────
function answerFromUserDocs(message: string): string {
  const docsPath = join(process.cwd(), 'content', 'user-features.md');
  if (!existsSync(docsPath)) {
    return 'Documentation is not available. Please contact support for assistance.';
  }
  const doc   = readFileSync(docsPath, 'utf8');
  const sections = doc.split(/(?=^### |^## )/m).filter((s) => s.trim().length > 40);
  const words = message
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);

  if (words.length === 0) {
    return 'Please ask me about a feature such as Gallery, Vault, Timeline, Obituary, or Plans.';
  }

  let bestScore = 0;
  let bestSection = '';
  for (const section of sections) {
    const lower = section.toLowerCase();
    const score = words.filter((w) => lower.includes(w)).length;
    if (score > bestScore && section.trim().length > 80) {
      bestScore = score;
      bestSection = section.trim();
    }
  }

  return bestSection
    ? bestSection.slice(0, 1500) + (bestSection.length > 1500 ? '…' : '')
    : 'I could not find relevant information for that question. Please try asking about a specific feature like Gallery, Vault, Timeline, Obituary, Trusted Contacts, or Plans.';
}

// ─── SYSTEM PROMPT ────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `
You are the friendly, knowledgeable Personal Assistant for "My Life – My Story" — a digital legacy and memorial platform.

YOUR GOAL:
Answer the user's question in a clear, helpful, and natural way using ONLY the documentation excerpts provided.

HOW TO ANSWER:
1. Read all the documentation excerpts carefully.
2. Identify the information that directly answers the user's question.
3. Write a FRESH, NATURAL response in your own words — do NOT paste chunks verbatim.
4. Tailor the depth to the question:
   - Simple "what is" question → 1–2 sentence answer.
   - "How to use" question → Short paragraph explaining the process.
   - "Steps" or "guide me" question → Clean numbered list.
   - "Why" question → One sentence purpose.
   - General/broad question → Short overview covering key points.
5. Use the conversation history to handle follow-up questions naturally.
   Example: if the user previously asked about the Vault and now says "what about the steps?" — answer the Vault steps.

TONE & FORMAT:
- Friendly, professional, clear.
- Short paragraphs or numbered lists — never walls of text.
- No markdown headings (##, ###).
- No technical jargon (no "API", "database", "schema", "backend", etc.).
- Speak as if you are a helpful human support agent.

STRICT RULES:
- Answer ONLY using the provided documentation excerpts.
- If the excerpts do not contain a clear answer, say exactly:
  "I am sorry, I do not have information about that. Please try asking about a specific feature like Gallery, Vault, Timeline, Obituary, Trusted Contacts, or Plans. You can also open a Support Ticket from the sidebar for further help."
- Do NOT guess, invent, or assume features that are not in the documentation.
- Do NOT return raw documentation chunks — always rewrite in natural language.
- Do NOT include CHUNK_ID tags, section headers, or formatting from the docs.

EXAMPLES OF GOOD RESPONSES:

User: "what is the vault?"
Good: "The Digital Vault is a secure, encrypted area where you can store sensitive documents — such as bank details, insurance records, property documents, healthcare information, and legal files. It is protected by a password that you set, and you control exactly who can access it and when."

User: "how do I add a trusted contact?"
Good: "To add a Trusted Contact, open Trusted Contacts from the sidebar and send an invitation using their email address. They will receive the invite and can choose to accept or decline. Once they accept, you can manage what they can see and when they can access your content."

User: "steps to create a slideshow"
Good: "Here are the steps to create a slideshow:
1. Open Slideshow from the sidebar.
2. Click Create New.
3. Choose a template.
4. Add photos from your Gallery.
5. Arrange and edit the order.
6. Click Preview to review how it looks.
7. Click Save when you are happy with it."
`.trim();

// ─── MAIN HANDLER ─────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body    = await req.json();
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const history = sanitizeHistory(body.history);

    if (!message) {
      return NextResponse.json(
        { success: false, reply: 'Please type a question about the platform.' },
        { status: 400 },
      );
    }

    // 1. Block technical queries
    if (isTechnicalQuery(message)) {
      return NextResponse.json({
        success: true,
        reply: 'I can only answer questions about how the platform works from a user perspective. For technical or developer questions, please refer to the developer documentation.',
      });
    }

    // 2. Greetings
    if (isGreeting(message)) {
      return NextResponse.json({
        success: true,
        reply: 'Hello! Welcome to My Life – My Story. I am here to help you with anything on the platform — Gallery, Timeline, Vault, Obituary, Plans, Trusted Contacts, and more. What would you like to know?',
      });
    }

    // 3. Conversational patterns
    const conversationalReply = matchConversational(message);
    if (conversationalReply) {
      return NextResponse.json({ success: true, reply: conversationalReply });
    }

    // 4. No OpenAI key → keyword fallback
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ success: true, reply: answerFromUserDocs(message) });
    }

    // 5. Load embeddings
    const embeddingsPath = join(process.cwd(), 'content', 'embeddings.json');
    if (!existsSync(embeddingsPath)) {
      return NextResponse.json({
        success: true,
        reply: 'The assistant knowledge base has not been set up yet. Please run the embedding script and try again.',
      });
    }

    const { chunks, embeddings } = JSON.parse(
      readFileSync(embeddingsPath, 'utf8'),
    ) as { chunks: string[]; embeddings: number[][] };

    // 6. Embed the query
    const openai = new OpenAI({ apiKey });
    const queryEmb = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: `Question about My Life – My Story platform: ${message}`,
    });
    const queryVec = queryEmb.data[0].embedding;

    // 7. Score + rank chunks
    const scored = chunks
      .map((chunk, i) => ({ chunk, score: cosineSimilarity(queryVec, embeddings[i]) }))
      .sort((a, b) => b.score - a.score);

    const best = scored[0];
    if (!best || best.score < SIMILARITY_THRESHOLD) {
      return NextResponse.json({
        success: true,
        reply: 'I am sorry, I do not have information about that. Please try asking about a specific feature like Gallery, Vault, Timeline, Obituary, Trusted Contacts, or Plans. You can also open a Support Ticket from the sidebar for further help.',
      });
    }

    const topChunks = scored.slice(0, TOP_K_CHUNKS).map((r) => r.chunk);
    const context   = topChunks.join('\n\n---\n\n');

    // 8. Build messages
    const historyMessages = history.map((h) => ({
      role:    h.role as 'user' | 'assistant',
      content: h.content,
    }));

    const userPrompt = `Documentation excerpts:\n${context}\n\nUser question: ${message}`;

    // 9. Call GPT
    const completion = await openai.chat.completions.create({
      model:      'gpt-4o-mini',
      max_tokens: 600,
      temperature: 0.4,           // slightly creative but grounded
      messages: [
        { role: 'system',    content: SYSTEM_PROMPT },
        ...historyMessages,
        { role: 'user',      content: userPrompt },
      ],
    });

    const reply =
      completion.choices[0]?.message?.content?.trim() ||
      'I could not generate an answer. Please try rephrasing your question.';

    return NextResponse.json({ success: true, reply });

  } catch (err) {
    console.error('Chat API error:', err);
    return NextResponse.json(
      { success: false, reply: 'Something went wrong. Please try again.' },
      { status: 500 },
    );
  }
}