/**
 * Chunks user-features.md and creates embeddings via OpenAI. Saves to content/embeddings.json.
 * Run after generate-user-docs.js. Requires OPENAI_API_KEY in .env or .env.local.
 */

const fs = require('fs');
const path = require('path');

try {
  require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
  require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });
} catch (_) {}

const CONTENT_DIR = path.resolve(__dirname, '..', 'content');
const INPUT_FILE = path.join(CONTENT_DIR, 'user-features.md');
const OUTPUT_FILE = path.join(CONTENT_DIR, 'embeddings.json');

const CHUNK_MAX_CHARS = 800;
const OVERLAP_CHARS = 100;

function chunkText(text) {
  const chunks = [];
  const sections = text.split(/\n---\n/).filter(s => s.includes('CHUNK_ID:'));
  for (const sec of sections) {
    const trimmed = sec.trim();
    if (trimmed.length <= CHUNK_MAX_CHARS) {
      if (trimmed.length > 50) chunks.push(trimmed);
    } else {
      let start = 0;
      while (start < trimmed.length) {
        let end = start + CHUNK_MAX_CHARS;
        if (end < trimmed.length) {
          const lastSpace = trimmed.lastIndexOf(' ', end);
          if (lastSpace > start) end = lastSpace;
        }
        const slice = trimmed.slice(start, end).trim();
        if (slice.length > 50) chunks.push(slice);
        start = end - OVERLAP_CHARS;
        if (start >= trimmed.length) break;
      }
    }
  }
  return chunks;
}

async function getEmbeddings(texts) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not set. Add it to .env or .env.local.');
  }
  const OpenAI = (await import('openai')).default;
  const openai = new OpenAI({ apiKey });
  const out = [];
  const BATCH = 20;
  for (let i = 0; i < texts.length; i += BATCH) {
    const batch = texts.slice(i, i + BATCH);
    const res = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: batch,
    });
    for (let j = 0; j < res.data.length; j++) {
      out.push(res.data[j].embedding);
    }
  }
  return out;
}

async function main() {
  if (!fs.existsSync(INPUT_FILE)) {
    console.error('Run generate-user-docs.js first to create', INPUT_FILE);
    process.exit(1);
  }
  const text = fs.readFileSync(INPUT_FILE, 'utf8');
  const chunks = chunkText(text);
  console.log('Chunks:', chunks.length);
  const embeddings = await getEmbeddings(chunks);
  const payload = { chunks, embeddings };
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(payload), 'utf8');
  console.log('Written:', OUTPUT_FILE);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
