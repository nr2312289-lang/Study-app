import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_TOOLS = new Set([
  'notes',
  'answer',
  'explainer',
  'doubt',
  'pdf-summary',
  'flashcards',
  'study-planner',
]);

const ALLOWED_LANGUAGES = new Set(['English', 'Hindi']);
const ALLOWED_LEVELS = new Set(['School', 'College', 'University']);
const ALLOWED_DIFFICULTIES = new Set(['Easy', 'Medium', 'Hard']);

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeText(val: unknown, maxLen = 12000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function extractErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 503,
      message: 'Gemini API key is missing or invalid. Configure GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'AI rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 502,
    message: raw || 'Unable to generate AI response right now. Please try again.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  // Health & backend configuration status (never exposes secrets)
  app.get('/api/health', (_req, res) => {
    const key = process.env.GEMINI_API_KEY?.trim();
    const geminiConfigured = Boolean(key && key !== 'MY_GEMINI_API_KEY');
    res.json({
      ok: true,
      geminiConfigured,
      firebaseConfigured: false,
      storageMode: 'local-browser',
    });
  });

  // Unified AI Study Tools endpoint (7 tools, English & Hindi)
  app.post('/api/ai/study-tool', async (req, res) => {
    try {
      const tool = sanitizeText(req.body?.tool, 40);
      const topic = sanitizeText(req.body?.topic, 2000);
      const subject = sanitizeText(req.body?.subject, 120) || 'General Studies';
      const rawLang = sanitizeText(req.body?.language, 20);
      const language = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'English';
      const rawLevel = sanitizeText(req.body?.level, 20);
      const level = ALLOWED_LEVELS.has(rawLevel) ? rawLevel : 'College';
      const contextText = sanitizeText(req.body?.contextText, 24000);
      const pdfBase64 = typeof req.body?.pdfBase64 === 'string' ? req.body.pdfBase64.trim() : '';
      const pdfName = sanitizeText(req.body?.pdfName, 160);
      const hoursPerDay = Number(req.body?.hoursPerDay) || 2;
      const examDate = sanitizeText(req.body?.examDate, 40);

      if (!ALLOWED_TOOLS.has(tool)) {
        res.status(400).json({ error: 'Unsupported AI study tool requested.' });
        return;
      }

      if (tool !== 'pdf-summary' && !topic && !contextText) {
        res.status(400).json({ error: 'Please enter a topic, question, or study prompt.' });
        return;
      }

      if (tool === 'pdf-summary' && !pdfBase64 && !contextText && !topic) {
        res.status(400).json({ error: 'Please upload a PDF file or paste document text to summarize.' });
        return;
      }

      const ai = getAiClient();
      const langDirective =
        language === 'Hindi'
          ? 'Respond strictly in clear, natural academic Hindi (Devanagari script), keeping essential scientific or technical terms in English brackets for clarity.'
          : 'Respond in clear, structured academic English.';

      // Structured JSON tool: Flashcards
      if (tool === 'flashcards') {
        const prompt = `Create 8 high-yield study flashcards for a ${level} student studying ${subject}.
Topic / Source Material: ${topic || contextText}
${contextText && topic ? `Additional Notes:\n${contextText}` : ''}
${langDirective}
Each flashcard must test a distinct concept, formula, definition, or application.`;

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'You are an expert academic flashcard designer. Produce concise, memorable active-recall flashcards.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                cards: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      front: { type: Type.STRING },
                      back: { type: Type.STRING },
                      hint: { type: Type.STRING },
                    },
                    required: ['front', 'back', 'hint'],
                  },
                },
              },
              required: ['title', 'cards'],
            },
          },
        });

        const parsed = JSON.parse((response.text ?? '{}').trim());
        res.json({
          tool,
          language,
          structured: parsed,
          content: '',
        });
        return;
      }

      // Structured JSON tool: Study Planner
      if (tool === 'study-planner') {
        const clampedHours = Math.min(Math.max(hoursPerDay, 1), 12);
        const prompt = `Build a realistic, structured 7-day study plan for a ${level} student.
Subject: ${subject}
Syllabus / Goals: ${topic}
Daily Study Time Available: ${clampedHours} hours/day
${examDate ? `Target Exam / Deadline Date: ${examDate}` : ''}
${contextText ? `Additional Constraints:\n${contextText}` : ''}
${langDirective}
Include specific daily topics, active practice tasks, and revision milestones.`;

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'You are an academic study coach. Create balanced, actionable study schedules using spaced repetition and active recall.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                goalTitle: { type: Type.STRING },
                summary: { type: Type.STRING },
                schedule: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      dayLabel: { type: Type.STRING },
                      focusTopic: { type: Type.STRING },
                      durationMinutes: { type: Type.INTEGER },
                      tasks: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      milestone: { type: Type.STRING },
                    },
                    required: ['dayLabel', 'focusTopic', 'durationMinutes', 'tasks', 'milestone'],
                  },
                },
              },
              required: ['goalTitle', 'summary', 'schedule'],
            },
          },
        });

        const parsed = JSON.parse((response.text ?? '{}').trim());
        res.json({
          tool,
          language,
          structured: parsed,
          content: '',
        });
        return;
      }

      // Multimodal PDF Summarizer
      if (tool === 'pdf-summary') {
        const promptText = `Analyze the attached study material${pdfName ? ` (${pdfName})` : ''} for a ${level} student in ${subject}.
${topic ? `Specific focus requested: ${topic}\n` : ''}${contextText ? `Text content:\n${contextText}\n` : ''}
${langDirective}

Organize your summary clearly with these markdown headings:
## Executive Overview
## Key Concepts & Definitions
## Important Formulas, Rules, or Dates
## Probable Exam Questions & Takeaways`;

        const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

        if (pdfBase64) {
          const cleanBase64 = pdfBase64.replace(/^data:application\/pdf;base64,/, '');
          if (cleanBase64.length > 12 * 1024 * 1024) {
            res.status(400).json({ error: 'PDF file is too large. Please upload a PDF under 8 MB.' });
            return;
          }
          parts.push({
            inlineData: {
              mimeType: 'application/pdf',
              data: cleanBase64,
            },
          });
        }
        parts.push({ text: promptText });

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: { parts },
          config: {
            systemInstruction:
              'You are an academic document summarizer. Extract accurate, exam-ready insights without inventing facts not present in the source.',
          },
        });

        res.json({
          tool,
          language,
          content: response.text ?? '',
        });
        return;
      }

      // Markdown text tools: notes, answer, explainer, doubt
      let systemInstruction = '';
      let userPrompt = '';

      if (tool === 'notes') {
        systemInstruction = `You are StudyMate AI, an academic note-taking specialist for ${level} students. Produce well-structured, comprehensive, exam-ready study notes using clean markdown headings, bullet points, formulas/examples, and a quick-revision recap.`;
        userPrompt = `Generate detailed study notes on "${topic}" for Subject: ${subject} (${level} level).
${contextText ? `Reference Context:\n${contextText}\n` : ''}
${langDirective}
Include:
## Core Overview
## Detailed Breakdown & Key Concepts
## Real-World / Worked Examples
## Common Exam Pitfalls & Quick Revision Checklist`;
      } else if (tool === 'answer') {
        systemInstruction = `You are an academic examiner and tutor for ${level} students. Write high-scoring, well-structured exam answers with clear introductions, key points, diagrams-in-text or derivations where relevant, and crisp conclusions.`;
        userPrompt = `Write a complete, exam-ready answer for this question in ${subject} (${level} level):
Question: ${topic}
${contextText ? `Rubric / Marks / Hints:\n${contextText}\n` : ''}
${langDirective}
Format with:
## Direct Answer / Thesis
## Step-by-Step Explanation
## Key Points for Full Marks
## Summary Conclusion`;
      } else if (tool === 'explainer') {
        systemInstruction = `You are a gifted educator who makes complex ${level}-level concepts intuitive using everyday analogies, first-principles intuition, and clear step-by-step reasoning.`;
        userPrompt = `Explain the topic "${topic}" (Subject: ${subject}, Level: ${level}) so it is effortless to understand.
${contextText ? `Specific sub-topic or difficulty:\n${contextText}\n` : ''}
${langDirective}
Include:
## Intuition & Everyday Analogy
## How It Works (Step-by-Step)
## Worked Example
## Test Yourself (2 Quick Check Questions with Answers)`;
      } else {
        // doubt
        systemInstruction = `You are a patient, step-by-step doubt-solving tutor for ${level} students. Diagnose misconceptions clearly and walk through every logical or mathematical step without skipping.`;
        userPrompt = `Solve this student doubt carefully in ${subject} (${level} level):
Doubt / Problem: ${topic}
${contextText ? `Student's current attempt or context:\n${contextText}\n` : ''}
${langDirective}
Structure your response as:
## What the Question Is Asking
## Step-by-Step Solution
## Why Mistakes Happen Here
## Final Answer & Takeaway`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPrompt,
        config: {
          systemInstruction,
        },
      });

      res.json({
        tool,
        language,
        content: response.text ?? '',
      });
    } catch (err) {
      const { status, message } = extractErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // AI Custom MCQ Generator endpoint
  app.post('/api/ai/generate-mcq', async (req, res) => {
    try {
      const subject = sanitizeText(req.body?.subject, 120) || 'Physics';
      const topic = sanitizeText(req.body?.topic, 300) || subject;
      const rawDiff = sanitizeText(req.body?.difficulty, 20);
      const difficulty = ALLOWED_DIFFICULTIES.has(rawDiff) ? rawDiff : 'Medium';
      const rawLang = sanitizeText(req.body?.language, 20);
      const language = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'English';
      const rawLevel = sanitizeText(req.body?.level, 20);
      const level = ALLOWED_LEVELS.has(rawLevel) ? rawLevel : 'College';
      const count = Math.min(Math.max(Number(req.body?.count) || 5, 3), 10);

      const ai = getAiClient();
      const langDirective =
        language === 'Hindi'
          ? 'Write all questions, 4 options, and explanations in clear academic Hindi (Devanagari script).'
          : 'Write all questions, 4 options, and explanations in clear academic English.';

      const prompt = `Generate ${count} ${difficulty}-difficulty multiple-choice questions for ${level} students on Subject: ${subject}, Topic: ${topic}.
${langDirective}
Each question must have exactly 4 distinct options, a valid correctIndex (0, 1, 2, or 3), and a concise explanation explaining why the correct option is right and why common distractors are wrong.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are an academic assessment author. Ensure unambiguous single-best-answer MCQs with accurate answer keys.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ['question', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: ['questions'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{"questions":[]}').trim());
      const sanitized = Array.isArray(parsed.questions)
        ? parsed.questions
            .filter(
              (q: { question?: unknown; options?: unknown; correctIndex?: unknown }) =>
                typeof q.question === 'string' &&
                Array.isArray(q.options) &&
                q.options.length === 4 &&
                typeof q.correctIndex === 'number' &&
                q.correctIndex >= 0 &&
                q.correctIndex <= 3
            )
            .map((q: { question: string; options: string[]; correctIndex: number; explanation?: string }, idx: number) => ({
              id: `ai-${Date.now()}-${idx}`,
              subject,
              difficulty,
              question: q.question,
              options: q.options,
              correctIndex: q.correctIndex,
              explanation: q.explanation || 'Review the core concept for this topic.',
            }))
        : [];

      if (sanitized.length === 0) {
        res.status(502).json({ error: 'AI returned an unexpected quiz format. Please try again.' });
        return;
      }

      res.json({ questions: sanitized });
    } catch (err) {
      const { status, message } = extractErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`StudyMate AI server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start StudyMate AI server:', err);
  process.exit(1);
});
