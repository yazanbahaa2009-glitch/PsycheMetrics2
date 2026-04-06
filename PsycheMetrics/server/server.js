require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const path = require('path');
const { z } = require('zod');
const Database = require('better-sqlite3');
const crypto = require('crypto');
const OpenAI = require('openai');

const app = express();
const PORT = process.env.PORT;

// 1. STRICT ENV VALIDATION
const requiredEnv = ['OPENAI_API_KEY', 'PORT', 'FRONTEND_URL'];
const missingEnv = requiredEnv.filter(key => !process.env[key]);
if (missingEnv.length > 0) {
  console.error('❌ CRITICAL: Missing env vars:', missingEnv.join(', '));
  process.exit(1);
}

// 2. DATABASE
const dbPath = path.join(__dirname, 'db.sqlite');
let db;
try {
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT, answers TEXT, traits TEXT, emotions TEXT, report TEXT,
      input_hash TEXT UNIQUE, created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  db.exec('CREATE INDEX IF NOT EXISTS idx_hash ON users_results(input_hash)');
} catch (e) { console.error('DB Error', e); process.exit(1); }

// 3. MIDDLEWARE
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(rateLimit({ windowMs: 60000, max: 20, message: { error: 'Too many requests' } }));
app.use(express.json({ limit: '10kb' }));
app.use(morgan('combined'));

// 4. VALIDATION
const analyzeSchema = z.object({
  userId: z.string().optional(),
  answers: z.array(z.object({
    questionId: z.union([z.number(), z.string()]),
    answer: z.string().min(1).max(2000)
  })).min(1)
});

// 5. AI SERVICE
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const cache = new Map();

const hashInput = (answers) => 
  crypto.createHash('sha256').update(JSON.stringify(answers)).update(process.env.CACHE_SECRET).digest('hex');

const performAnalysis = async (answers, lang) => {
  const hash = hashInput(answers);
  if (cache.has(hash)) return cache.get(hash);
  
  // Check DB Cache
  const cached = db.prepare('SELECT * FROM users_results WHERE input_hash = ?').get(hash);
  if (cached) {
    const res = { traits: JSON.parse(cached.traits), report: JSON.parse(cached.report) };
    cache.set(hash, res); return res;
  }

  const isAr = lang === 'ar';
  const sysPrompt = isAr 
    ? "أنت خبير نفسي. حلل النص وأخرج JSON فقط يحتوي على: traits (openness, conscientiousness, extraversion, agreeableness, neuroticism), summary, strengths, weaknesses, contradictions."
    : "You are a psychologist. Analyze text and output JSON only with: traits, summary, strengths, weaknesses, contradictions.";

  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages: [{ role: 'user', content: `${sysPrompt}\nInput: ${JSON.stringify(answers)}` }],
    response_format: { type: "json_object" },
    temperature: 0.3
  });

  let result;
  try { result = JSON.parse(completion.choices[0].message.content); } 
  catch (e) { result = { summary: "Error", traits: {} }; }

  // Save
  cache.set(hash, result);
  db.prepare(`INSERT OR REPLACE INTO users_results (input_hash, answers, traits, report) VALUES (?,?,?,?)`)
    .run(hash, JSON.stringify(answers), JSON.stringify(result.traits), JSON.stringify(result));
  
  return result;
};

// 6. ROUTES
app.get('/health', (req, res) => res.json({ status: 'OK' }));

app.post('/api/analyze', async (req, res, next) => {
  try {
    const { success, data, error } = analyzeSchema.safeParse(req.body);
    if (!success) return res.status(400).json({ error: error.errors });

    const lang = /[\u0600-\u06FF]/.test(data.answers[0].answer) ? 'ar' : 'en';
    const result = await performAnalysis(data.answers, lang);
    
    res.json({ success: true, detectedLanguage: lang, ...result });
  } catch (err) { next(err); }
});

app.get('/api/result/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM users_results WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json({ success: true, data: row });
});

// 7. ERROR HANDLER
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Server Error' : err.message });
});

const server = app.listen(PORT, () => console.log(`🚀 Server on ${PORT}`));
process.on('SIGTERM', () => { server.close(); db.close(); process.exit(0); });
