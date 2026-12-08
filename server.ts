import 'dotenv/config';
import http from 'http';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    const aiConfigured = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim().length > 10);
    res.json({ ok: true, aiConfigured });
  });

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
          Boolean(item && typeof item === 'object' && 'role' in item && 'text' in item)
        )
        .map((item: { role: string; text: string }) =>
          `${item.role === 'user' ? 'Padre/Madre' : 'Asistente'}: ${String(item.text).slice(0, 600)}`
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
        watch: disableHmr ? null : undefined,
      },
      appType: 'spa',
    });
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
