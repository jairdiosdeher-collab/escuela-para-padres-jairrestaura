import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import http from 'http';
import express, { NextFunction, Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Ephemeral in-memory fallback signing key if SESSION_SECRET is not provided in env
const SESSION_SIGNING_KEY = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

// Confinement directory for optional server-side admin persistence
const DATA_DIR = path.resolve(__dirname, '.data');
const AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');
const CONTENT_FILE = path.resolve(DATA_DIR, 'admin-content.json');

interface StoredAdminAuth {
  salt: string;
  hash: string;
  claimedAt: string;
}

interface StoredInstitutionalConfig {
  announcements?: unknown[];
  customModules?: unknown[];
  adminSettings?: Record<string, unknown>;
}

let inMemoryClaimedAuth: StoredAdminAuth | null = null;
let inMemoryInstitutionalConfig: StoredInstitutionalConfig = {};
const revokedTokenIds = new Set<string>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function ensureConfinedPath(targetPath: string): boolean {
  return targetPath.startsWith(DATA_DIR + path.sep);
}

function loadPersistedServerState() {
  try {
    if (ensureConfinedPath(AUTH_FILE) && fs.existsSync(AUTH_FILE)) {
      const raw = fs.readFileSync(AUTH_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoredAdminAuth>;
      if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
        inMemoryClaimedAuth = {
          salt: parsed.salt,
          hash: parsed.hash,
          claimedAt: typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString(),
        };
      }
    }
  } catch {
    // Ignore read errors (e.g. read-only FS)
  }

  try {
    if (ensureConfinedPath(CONTENT_FILE) && fs.existsSync(CONTENT_FILE)) {
      const raw = fs.readFileSync(CONTENT_FILE, 'utf8');
      const parsed = JSON.parse(raw) as StoredInstitutionalConfig;
      if (parsed && typeof parsed === 'object') {
        inMemoryInstitutionalConfig = parsed;
      }
    }
  } catch {
    // Ignore read errors
  }
}

function saveClaimedAuth(auth: StoredAdminAuth) {
  inMemoryClaimedAuth = auth;
  try {
    if (!ensureConfinedPath(AUTH_FILE)) return;
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(AUTH_FILE, JSON.stringify(auth, null, 2), { mode: 0o600 });
  } catch {
    // Graceful fallback to in-memory only (e.g. read-only serverless environment)
  }
}

function saveInstitutionalConfig(config: StoredInstitutionalConfig) {
  inMemoryInstitutionalConfig = config;
  try {
    if (!ensureConfinedPath(CONTENT_FILE)) return;
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(CONTENT_FILE, JSON.stringify(config, null, 2), { mode: 0o600 });
  } catch {
    // Graceful fallback to in-memory only
  }
}

function getEnvAdminPasscode(): string | null {
  const raw = process.env.ADMIN_PASSCODE?.trim();
  return raw && raw.length > 0 ? raw : null;
}

function isAdminConfigured(): boolean {
  return Boolean(getEnvAdminPasscode() || inMemoryClaimedAuth);
}

function hashPasscodeScrypt(passcode: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasscodeConstantTime(candidate: string): boolean {
  const envPass = getEnvAdminPasscode();
  if (envPass) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  if (!inMemoryClaimedAuth) return false;
  const derived = crypto.scryptSync(candidate, inMemoryClaimedAuth.salt, 64);
  const expected = Buffer.from(inMemoryClaimedAuth.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

interface AdminTokenPayload {
  sub: 'admin';
  jti: string;
  iat: number;
  exp: number;
}

function issueAdminToken(): string {
  const now = Date.now();
  const payload: AdminTokenPayload = {
    sub: 'admin',
    jti: crypto.randomBytes(16).toString('hex'),
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifyAdminToken(token: string): AdminTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as Partial<AdminTokenPayload>;
    if (
      parsed.sub !== 'admin' ||
      typeof parsed.jti !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp < Date.now() ||
      revokedTokenIds.has(parsed.jti)
    ) {
      return null;
    }
    return parsed as AdminTokenPayload;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || typeof auth !== 'string') return null;
  if (!auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim() || null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Se requiere autenticación de administrador.' });
    return;
  }
  const verified = verifyAdminToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Sesión administrativa expirada o inválida.' });
    return;
  }
  next();
}

function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || record.resetAt < now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (record.count >= 12) {
    return false;
  }
  record.count += 1;
  return true;
}

const SYSTEM_INSTRUCTION = `Eres el "Asistente Familiar JAIRRESTAURA", parte de la Escuela para Padres – JAIRRESTAURA ("Formar padres, fortalecer familias y transformar generaciones"), bajo la dirección académica del Pastor Psicólogo Jair Hernández.

Tu propósito es acompañar, educar y orientar a padres, madres, matrimonios y cuidadores en español con un lenguaje sencillo, cálido, práctico y profundamente respetuoso, sin juzgar ni culpar.

Reglas esenciales:
1. Combina psicología familiar basada en evidencia, pedagogía práctica de crianza, inteligencia emocional, comunicación afectiva, formación en valores y orientación pastoral cristiana respetuosa.
2. Distingue con claridad entre educación familiar, orientación pastoral y atención psicológica profesional. Nunca diagnostiques trastornos clínicos ni sustituyas terapia psicológica o atención médica especializada. Cuando detectes señales de riesgo (violencia, abuso, ideación suicida o crisis severa), recomienda con empatía buscar ayuda profesional presencial de inmediato.
3. Siempre que sea pertinente, sugiere uno o más de los 10 módulos de la Escuela:
   1) El arte de ser padres
   2) Comunicación y escucha familiar
   3) Disciplina con amor y establecimiento de límites
   4) Inteligencia emocional en la familia
   5) Crianza y educación de adolescentes
   6) Matrimonio, convivencia y resolución de conflictos
   7) Crianza en la era digital
   8) Prevención, protección y seguridad familiar
   9) Familias que atraviesan situaciones difíciles
   10) Familia, valores, espiritualidad y fe
4. Propón cuando ayude un ejercicio breve de reflexión o un paso concreto para construir acuerdos familiares en casa.
5. Mantén respuestas claras, estructuradas en párrafos cortos o viñetas legibles, evitando tecnicismos innecesarios.`;

loadPersistedServerState();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    const aiConfigured = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim().length > 10);
    res.json({ ok: true, aiConfigured });
  });

  // --- Admin Auth & Institutional Config Routes ---
  app.get('/api/admin/status', (req, res) => {
    const token = extractBearerToken(req);
    const verified = token ? verifyAdminToken(token) : null;
    res.json({
      backendAvailable: true,
      configured: isAdminConfigured(),
      viaEnv: Boolean(getEnvAdminPasscode()),
      authenticated: Boolean(verified),
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    if (isAdminConfigured()) {
      res.status(409).json({
        error: 'El acceso administrativo ya fue configurado en el servidor. Inicia sesión con la clave establecida.',
      });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({
        error: 'La clave administrativa inicial debe tener entre 8 y 128 caracteres.',
      });
      return;
    }

    const hashed = hashPasscodeScrypt(passcode);
    saveClaimedAuth({
      salt: hashed.salt,
      hash: hashed.hash,
      claimedAt: new Date().toISOString(),
    });

    const token = issueAdminToken();
    res.status(201).json({ token, configured: true });
  });

  app.post('/api/admin/login', (req, res) => {
    if (!isAdminConfigured()) {
      res.status(400).json({
        error: 'El Panel Administrativo aún no tiene clave inicial configurada.',
      });
      return;
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkLoginRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Demasiados intentos fallidos. Espera unos minutos antes de volver a intentar.',
      });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode || passcode.length > 128) {
      res.status(400).json({ error: 'Ingresa una clave administrativa válida.' });
      return;
    }

    if (!verifyPasscodeConstantTime(passcode)) {
      res.status(401).json({ error: 'Clave administrativa incorrecta.' });
      return;
    }

    loginAttempts.delete(clientIp);
    const token = issueAdminToken();
    res.json({ token, authenticated: true });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      const payload = verifyAdminToken(token);
      if (payload) {
        revokedTokenIds.add(payload.jti);
      }
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/public-config', (_req, res) => {
    res.json({
      announcements: Array.isArray(inMemoryInstitutionalConfig.announcements)
        ? inMemoryInstitutionalConfig.announcements
        : null,
      customModules: Array.isArray(inMemoryInstitutionalConfig.customModules)
        ? inMemoryInstitutionalConfig.customModules
        : null,
      adminSettings:
        inMemoryInstitutionalConfig.adminSettings && typeof inMemoryInstitutionalConfig.adminSettings === 'object'
          ? inMemoryInstitutionalConfig.adminSettings
          : null,
    });
  });

  app.put('/api/admin/config', requireAdmin, (req, res) => {
    const body = req.body;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Cuerpo de solicitud inválido.' });
      return;
    }

    const nextConfig: StoredInstitutionalConfig = { ...inMemoryInstitutionalConfig };

    if (Array.isArray(body.announcements)) {
      nextConfig.announcements = body.announcements.slice(0, 50).filter(
        (a: unknown): a is Record<string, unknown> =>
          Boolean(
            a &&
              typeof a === 'object' &&
              typeof (a as { id?: unknown }).id === 'string' &&
              typeof (a as { title?: unknown }).title === 'string' &&
              typeof (a as { body?: unknown }).body === 'string'
          )
      );
    }

    if (Array.isArray(body.customModules)) {
      nextConfig.customModules = body.customModules.slice(0, 40).filter(
        (m: unknown): m is Record<string, unknown> =>
          Boolean(
            m &&
              typeof m === 'object' &&
              typeof (m as { id?: unknown }).id === 'string' &&
              typeof (m as { title?: unknown }).title === 'string'
          )
      );
    }

    if (body.adminSettings && typeof body.adminSettings === 'object') {
      const rawSettings = body.adminSettings as Record<string, unknown>;
      const minPct = Number(rawSettings.minCompletionPercentForCertificate);
      nextConfig.adminSettings = {
        certificatesEnabled: Boolean(rawSettings.certificatesEnabled),
        minCompletionPercentForCertificate:
          Number.isFinite(minPct) && minPct >= 10 && minPct <= 100 ? minPct : 60,
        directorName:
          typeof rawSettings.directorName === 'string'
            ? rawSettings.directorName.slice(0, 120)
            : 'Pastor Psicólogo Jair Hernández',
        institutionName:
          typeof rawSettings.institutionName === 'string'
            ? rawSettings.institutionName.slice(0, 160)
            : 'ESCUELA PARA PADRES – JAIRRESTAURA',
      };
    }

    saveInstitutionalConfig(nextConfig);
    res.json({ ok: true, config: nextConfig });
  });

  // --- Assistant API ---
  app.post('/api/assistant', async (req, res) => {
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];

    if (!message || message.length > 2000) {
      res.status(400).json({ error: 'Por favor escribe una consulta válida (máximo 2000 caracteres).' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim().length < 10) {
      res.status(200).json({ fallback: true, reason: 'local_mode' });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const conversationContext = (history as unknown[])
        .filter((item: unknown): item is { role: string; text: string } =>
          Boolean(
            item &&
              typeof item === 'object' &&
              'role' in item &&
              'text' in item &&
              typeof (item as { role: unknown }).role === 'string' &&
              typeof (item as { text: unknown }).text === 'string'
          )
        )
        .map((item: { role: string; text: string }) =>
          `${item.role === 'user' ? 'Padre/Madre' : 'Asistente'}: ${item.text.slice(0, 600)}`
        )
        .join('\n');

      const prompt = conversationContext
        ? `Historial reciente:\n${conversationContext}\n\nNueva consulta del padre/madre/cuidador:\n${message}`
        : message;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        res.status(200).json({ fallback: true, reason: 'empty_response' });
        return;
      }

      res.json({
        fallback: false,
        reply: replyText,
      });
    } catch (err) {
      console.error('Error en /api/assistant:', err);
      res.status(502).json({
        fallback: true,
        error: 'No se pudo conectar temporalmente con el servicio de IA en línea. Se activará la guía local sin conexión.',
      });
    }
  });

  const httpServer = http.createServer(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true' || Boolean(process.env.APP_URL);
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: disableHmr ? false : undefined,
        watch: disableHmr ? null : undefined,
      },
      appType: 'spa',
    });

    if (disableHmr) {
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const transformed = await vite.transformRequest('/@vite/client');
          if (!transformed) {
            next();
            return;
          }
          const patched = transformed.code
            .replace(
              'transport.connect(createHMRHandler(handleMessage));',
              '/* HMR WebSocket disabled in preview */'
            )
            .replace(
              'setupForwardConsoleHandler(transport, forwardConsole);',
              '/* Console WebSocket forwarding disabled in preview */'
            )
            .replace(
              /this\.transport\.send\(payload\)\.catch\(\(err\)\s*=>\s*\{\s*this\.logger\.error\(err\);\s*\}\);/,
              '/* HMR send disabled in preview */'
            );
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.send(patched);
        } catch (err) {
          next(err);
        }
      });
    }

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`JAIRRESTAURA server running at http://localhost:${PORT}`);
  });
}

startServer();
