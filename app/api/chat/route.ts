import { NextRequest, NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import OpenAI from 'openai';

const SIMILARITY_THRESHOLD = 0.60;
const TECHNICAL_TERMS = [
  'code', 'api', 'endpoint', 'database', 'backend', 'frontend', 'library', 'libraries',
  'model', 'schema', 'token', 'jwt', 'middleware', 'controller', 'mongoose', 'express',
  'react', 'next.js', 'node', 'implementation', 'technical', 'architecture', 'stack',
  'framework', 'dependency', 'npm', 'package', 'env', 'environment variable', 'deploy',
  'endpoint', 'route', 'request', 'response', 'status code', 'curl', 'postman',
  'query', 'mutation', 'graphql', 'rest', 'authentication flow', 'encryption',
  'minio', 's3', 'stripe', 'webhook', 'socket', 'redis', 'mongodb', 'how do i implement',
  'how to code', 'write code', 'code example', 'snippet', 'debug', 'error stack',
];

function isTechnicalQuery(message: string): boolean {
  const lower = message.toLowerCase().trim();
  return TECHNICAL_TERMS.some((term) => lower.includes(term));
}
const GREETINGS = [
  'hi', 'hello', 'hey', 'hii', 'helo', 'howdy', 'greetings',
  'good morning', 'good afternoon', 'good evening', 'good night',
  'sup', 'what\'s up', 'whats up', 'yo', 'hiya'
];
const CONVERSATIONAL: { patterns: string[]; reply: string }[] = [
  {
    patterns: ['how are you', 'how are you doing', 'how are u', 'hows it going', 'how r you'],
    reply: 'I am doing great, thank you for asking! How can I help you today? You can ask me about Gallery, Timeline, Vault, Obituary, Plans, Trusted Contacts, and more.',
  },
  {
    patterns: ['what is your name', 'who are you', 'what are you'],
    reply: 'I am the Personal Assistant for My Life – My Story. I am here to help you understand and navigate the platform.',
  },
  {
    patterns: ['what can you do', 'how can you help', 'help me'],
    reply: 'I can help you with any feature on the platform — Gallery, Vault, Timeline, Obituary, Trusted Contacts, Plans, and more. Just ask!',
  },
  {
    patterns: ['thank you', 'thanks', 'thank u', 'thx'],
    reply: 'You are most welcome! Feel free to ask if you need anything else.',
  },
  {
    patterns: ['bye', 'goodbye', 'see you', 'see ya', 'good bye'],
    reply: 'Goodbye! Have a wonderful day. I am here whenever you need help.',
  },
  {
    patterns: ['are you a bot', 'are you human', 'are you ai', 'are you real'],
    reply: 'I am a smart assistant built for My Life – My Story. I am here to guide you through the platform features.',
  },
  {
    patterns: ['okay', 'ok', 'alright', 'sure', 'got it', 'fine', 'noted'],
    reply: 'Great! If you have any more questions or need help with anything on the platform, feel free to ask. I am always here to assist you.',
  },
  {
    patterns: ['okay thank you', 'ok thanks', 'alright thanks'],
    reply: 'You are most welcome! If you ever need further assistance, do not hesitate to ask. Have a great day!',
  },
  {
    patterns: ['okay got it', 'i understand', 'makes sense', 'i get it'],
    reply: 'Wonderful! I am glad that was helpful. Feel free to ask anytime.',
  },
  {
    patterns: ['okay i will try', 'let me try', 'i will do that'],
    reply: 'Perfect! Go ahead and give it a try. If you face any difficulty, I am right here to help.',
  },
  {
    patterns: ['deleted successfully', 'i deleted it', 'item is gone'],
    reply: 'Yes, the item has been permanently removed. It will no longer appear anywhere on the platform.',
  },
  {
    patterns: ['still showing', 'did not delete', 'not deleted', 'item still there'],
    reply: 'Please refresh the page and try again. If it is still visible, open a Support Ticket from the sidebar and our team will help you.',
  },
  {
    patterns: ['delete my account', 'delete account', 'remove my account', 'close my account'],
    reply: 'Account deletion is not available directly from the platform. Please open a Support Ticket from the sidebar and our team will assist you. Note that all your content will be permanently removed once deleted.',
  },
];

function isConversational(message: string): string | null {
  const lower = message.toLowerCase().trim();
  for (const item of CONVERSATIONAL) {
    if (item.patterns.some((p) => lower.includes(p))) {
      return item.reply;
    }
  }
  return null;
}

function isGreeting(message: string): boolean {
  const lower = message.toLowerCase().trim();
  return GREETINGS.some((g) => lower === g || lower.startsWith(g + ' ') || lower.startsWith(g + '!') || lower.startsWith(g + ','));
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}

function getEmbeddingsPath(): string {
  return join(process.cwd(), 'content', 'embeddings.json');
}

function getUserDocsPath(): string {
  return join(process.cwd(), 'content', 'user-features.md');
}

/** Fallback when OPENAI_API_KEY is not set: keyword search in user-features.md */
function answerFromUserDocs(message: string): string {
  const docsPath = getUserDocsPath();
  if (!existsSync(docsPath)) {
    return 'Project documentation is not available. Add OPENAI_API_KEY for full answers, or run "npm run assistant:docs" to generate user documentation.';
  }
  const doc = readFileSync(docsPath, 'utf8');
  const sections = doc.split(/(?=^### |^## )/m).filter((s) => s.trim().length > 40);
  const words = message
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);
  if (words.length === 0) {
    return 'Ask something like: "How do I create the timeline?" or "What does the vault do?"';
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
  if (bestSection) {
    return bestSection.slice(0, 1500) + (bestSection.length > 1500 ? '…' : '');
  }
  return 'I could not find a matching section. Try asking about Timeline, Gallery, Vault, Obituary, Trusted contacts, or Plans. For richer answers, set OPENAI_API_KEY and run "npm run assistant:embed".';
}

async function embedQuery(openai: OpenAI, query: string): Promise<number[]> {
  const res = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: `User question about My Life – My Story platform: ${query}`
  });
  return res.data[0].embedding;
}

const MAX_HISTORY_MESSAGES = 20;

function sanitizeHistory(raw: unknown): { role: 'user' | 'assistant'; content: string }[] {
  if (!Array.isArray(raw)) return [];
  const out: { role: 'user' | 'assistant'; content: string }[] = [];
  for (const item of raw) {
    if (item && typeof item === 'object' && 'role' in item && 'content' in item) {
      const role = item.role === 'assistant' ? 'assistant' : 'user';
      const content = typeof item.content === 'string' ? item.content.trim() : String(item.content ?? '').trim();
      if (content) out.push({ role, content });
    }
  }
  return out.slice(-MAX_HISTORY_MESSAGES);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const history = sanitizeHistory(body.history);
    if (!message) {
      return NextResponse.json(
        { success: false, reply: 'Please ask a question about how the project works.' },
        { status: 400 }
      );
    }

    if (isTechnicalQuery(message)) {
      return NextResponse.json({
        success: true,
        reply: 'This assistant only explains how the project works from a user perspective.',
      });
    }
    if (isGreeting(message)) {
      return NextResponse.json({
        success: true,
        reply: 'Hello! Welcome to My Life – My Story. I am here to help you. You can ask me about any feature like Gallery, Timeline, Vault, Obituary, Plans, Trusted Contacts, and more.',
      });
    }
          const conversationalReply = isConversational(message);
      if (conversationalReply) {
        return NextResponse.json({
          success: true,
          reply: conversationalReply,
        });
      }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      const reply = answerFromUserDocs(message);
      return NextResponse.json({ success: true, reply });
    }

    const embeddingsPath = getEmbeddingsPath();
    if (!existsSync(embeddingsPath)) {
      return NextResponse.json({
        success: true,
        reply: 'Project documentation has not been set up yet. Run the doc generation and embedding scripts (see run instructions).',
      });
    }

    const { chunks, embeddings } = JSON.parse(
      readFileSync(embeddingsPath, 'utf8')
    ) as { chunks: string[]; embeddings: number[][] };

    const openai = new OpenAI({ apiKey });
    const queryEmbedding = await embedQuery(openai, message);

    const scored = chunks.map((chunk, i) => ({
      chunk,
      score: cosineSimilarity(queryEmbedding, embeddings[i]),
    }));
    scored.sort((a, b) => b.score - a.score);
    // const relevant = scored.filter((r) => r.score > SIMILARITY_THRESHOLD);
      const top = scored[0];

      if (!top || top.score < 0.40 ) {
        return NextResponse.json({
          success: true,
          reply: "I could not find that Please ask valid question.",
        });
    }

    const relevant = scored
      // .filter(r => r.score > 0.40)
      .slice(0, 5);

    if (relevant.length === 0) {
      return NextResponse.json({
        success: true,
        reply: 'I could not find enough relevant information in the project documentation for that question. Try asking about what a feature does, how users use the platform, or the user journey.',
      });
    }

    const context = relevant
      .slice(0, 6)
      .map((r) => r.chunk)
      .join('\n\n---\n\n');

    const systemContent = `
        You are the official user-facing assistant for "My Life – My Story".
        
        Your job:
        - Answer ONLY using the provided documentation context.
        - Explain features strictly from a user perspective.
        - Focus on: what the feature does, why it exists, and how a user uses it.
        - Never mention technical details, system architecture, APIs, code, database, or implementation.
        
        STRICT RULES:
        1. If the answer is not clearly supported by the context, say:
           "I could not find that Please ask valid question."
        2. Do NOT guess.
        3. Do NOT invent features.
        4. Do NOT combine unrelated features.
        5. If the question is unclear, ask a clarification question.
        6. Use the exact feature names as written in the documentation.

        INTENT FILTERING RULES — this is the most important part:
        7. NEVER return the full section. Return ONLY the part that matches the user's intent.
        8. Detect the user's intent first, then return ONLY the matching piece:
           - "what is X" / "tell me about X"           → return ONLY what it does (1 short paragraph)
           - "how do I use X" / "how to use X"         → return ONLY how to use it (NO steps, NO notes)
           - "steps for X" / "walk me through X"       → return ONLY the numbered steps
           - "why does X exist" / "purpose of X"       → return ONLY why it exists (1 sentence)
           - "subscription" / "do I need a plan for X" → return ONLY the subscription note
        9. EXAMPLE — if user asks "how do I use the gallery":
           ✅ Return ONLY: the how-to sentence
           ❌ Do NOT return: definition, steps, or notes
        10. EXAMPLE — if user asks "steps for gallery":
           ✅ Return ONLY: the numbered steps
           ❌ Do NOT return: definition or how-to sentence
        
        RESPONSE FORMAT:
        When explaining a feature, return ONLY the part matching the intent:
        
        - "what is X"    → Feature name + one short paragraph what it is
        - "how to use X" → One short paragraph how to use it only
        - "steps for X"  → Numbered list only
        - "why X"        → One sentence purpose only
        - "plan/note"    → One sentence requirement only
        
        If the question is about access, roles, or permissions:
        - Clearly state which role can access it.
        - Mention any subscription or password requirement.
        
        Tone:
        Professional, clear, structured, business-friendly.
        No technical jargon.
        No markdown headings.
        
        CONVERSATION CONTEXT: Use the conversation history to understand follow-up questions (e.g. "what about the vault?", "and the steps?"). Answer the current question using both the documentation excerpts and the prior exchange.
        `;

    const currentUserContent = `
        You must answer ONLY from the documentation excerpts below.
        
        Documentation excerpts:
        ${context}
        
        User question:
        ${message}
        
        Remember:
        - Detect the intent of the question first.
        - Return ONLY the matching piece of information for that intent.
        - If the answer is not explicitly supported by the excerpts, say:
          "I could not find that Please ask valid question."
        `;

    const historyMessages = history.map((h) => ({
      role: h.role as 'user' | 'assistant',
      content: h.content,
    }));

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemContent.trim() },
        ...historyMessages,
        { role: 'user', content: currentUserContent.trim() },
      ],
      max_tokens: 500,
    });

    const reply =
      completion.choices[0]?.message?.content?.trim() ||
      'I could not generate an answer. Please try rephrasing your question.';

    return NextResponse.json({ success: true, reply });
  } catch (err) {
    console.error('Chat API error:', err);
    return NextResponse.json(
      {
        success: false,
        reply: 'Something went wrong. Please try again.',
      },
      { status: 500 }
    );
  }
}