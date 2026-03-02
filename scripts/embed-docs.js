/**
 * generate-embeddings.js
 * -----------------------
 * Reads user-features.md, splits it into clean chunks by CHUNK_ID sections,
 * generates OpenAI embeddings, and saves to content/embeddings.json
 *
 * Run: node scripts/generate-embeddings.js
 * Requires OPENAI_API_KEY in .env or .env.local
 */

const fs   = require('fs');
const path = require('path');

// Load .env files
try { require('dotenv').config({ path: path.resolve(__dirname, '../.env') }); } catch (_) {}
try { require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') }); } catch (_) {}

const CONTENT_DIR  = path.resolve(__dirname, '..', 'content');
const INPUT_FILE   = path.join(CONTENT_DIR, 'user-features.md');
const OUTPUT_FILE  = path.join(CONTENT_DIR, 'embeddings.json');
const EMBED_MODEL  = 'text-embedding-3-small';
const BATCH_SIZE   = 20;

// ─── CHUNKING ─────────────────────────────────────────────────────────────────
/**
 * Split the markdown into chunks by CHUNK_ID comment tags.
 * Each chunk keeps its heading and body together.
 * Returns an array of { id, text } objects.
 */
function chunkByChunkId(markdown) {
  // Split on lines that contain CHUNK_ID
  const parts = markdown.split(/(?=<!--\s*CHUNK_ID:)/);
  const chunks = [];

  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed || !trimmed.includes('CHUNK_ID:')) continue;

    // Extract CHUNK_ID
    const idMatch = trimmed.match(/CHUNK_ID:\s*([^\s>-]+)/);
    const id = idMatch ? idMatch[1].trim() : `chunk_${chunks.length}`;

    // Remove the HTML comment line itself
    const body = trimmed
      .replace(/<!--.*?-->/gs, '')
      .replace(/^---+$/gm, '')
      .trim();

    if (body.length > 30) {
      chunks.push({ id, text: body });
    }
  }

  return chunks;
}

// ─── EMBEDDINGS ───────────────────────────────────────────────────────────────
async function generateEmbeddings(texts) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'OPENAI_API_KEY is not set. Add it to .env or .env.local and try again.'
    );
  }

  const OpenAI  = (await import('openai')).default;
  const openai  = new OpenAI({ apiKey });
  const results = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    console.log(
      `  Embedding batch ${Math.floor(i / BATCH_SIZE) + 1} / ${Math.ceil(texts.length / BATCH_SIZE)} (${batch.length} chunks)...`
    );

    const res = await openai.embeddings.create({
      model: EMBED_MODEL,
      input: batch,
    });

    for (const item of res.data) {
      results.push(item.embedding);
    }
  }

  return results;
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log('\n🚀 Starting embedding generation...\n');

  // Check input file exists
  if (!fs.existsSync(INPUT_FILE)) {
    console.error(`❌ Input file not found: ${INPUT_FILE}`);
    console.error('   Make sure user-features.md is in the content/ folder.');
    process.exit(1);
  }

  // Read and chunk the markdown
  const markdown = fs.readFileSync(INPUT_FILE, 'utf8');
  const chunks   = chunkByChunkId(markdown);

  console.log(`✅ Found ${chunks.length} chunks in user-features.md`);

  if (chunks.length === 0) {
    console.error('❌ No chunks found. Make sure your markdown has <!-- CHUNK_ID: ... --> tags.');
    process.exit(1);
  }

  // Log chunk summary
  chunks.forEach((c, i) => {
    console.log(`   [${i + 1}] ${c.id} (${c.text.length} chars)`);
  });
  console.log('');

  // Generate embeddings
  console.log('🔄 Generating embeddings...\n');
  const texts      = chunks.map((c) => c.text);
  const embeddings = await generateEmbeddings(texts);

  // Save output
  if (!fs.existsSync(CONTENT_DIR)) {
    fs.mkdirSync(CONTENT_DIR, { recursive: true });
  }

  const payload = {
    generated_at : new Date().toISOString(),
    model        : EMBED_MODEL,
    total_chunks : chunks.length,
    chunks       : texts,          // plain text chunks for context injection
    chunk_ids    : chunks.map((c) => c.id),
    embeddings,
  };

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(payload), 'utf8');

  console.log(`\n✅ Done! Saved ${chunks.length} embeddings to: ${OUTPUT_FILE}`);
  console.log('   Your chatbot knowledge base is ready.\n');
}

main().catch((err) => {
  console.error('\n❌ Error:', err.message || err);
  process.exit(1);
});