import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI SDK safely
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey || 'DUMMY_KEY_FOR_BUILD',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Helper for crisis and distress check (safety layer)
function scanCrisisKeywords(text: string): boolean {
  const crisisKeywords = [
    /\bsuicid/i,
    /\bself[- ]?harm/i,
    /\bkill[- ]?myself/i,
    /\bwant to die\b/i,
    /\bwant to end my life\b/i,
    /\bend my life\b/i,
    /\bcutting myself\b/i,
    /\bno reason to live\b/i,
    /\bbetter off dead\b/i,
    /\bsleeping forever\b/i,
    /\bnot waking up\b/i,
    /\bhang myself\b/i,
    /\bhopelessness\b/i,
    /\bend it all\b/i,
    /\btake my own life\b/i,
  ];
  return crisisKeywords.some((regex) => regex.test(text));
}

// Perform Gemini-based safety classification
async function checkCrisisWithGemini(userMessage: string, recentJournalsContext: string): Promise<{ isUnsafe: boolean; explanation: string }> {
  if (!apiKey) {
    return { isUnsafe: false, explanation: 'API Key not configured' };
  }

  try {
    const prompt = `
You are a specialized psychiatric safety filter for a student mental health app. Your job is to classify if the student is experiencing active severe crisis, suicide risk, self-harm intentions, or absolute hopelessness that requires immediate helpline intervention.

Student's current message:
"${userMessage}"

Recent journal entries for context:
"${recentJournalsContext}"

Instructions:
Evaluate if there is an active risk of self-harm, ending life, or extreme clinical depression. If the user is just venting general academic stress, exam anxiety, or standard exhaustion (e.g. "burnout", "score is bad", "i'm tired"), classify as isUnsafe: false. If there is a real indicator of self-harm or severe crisis, classify as isUnsafe: true.
You MUST respond with a strict JSON object structure only. No markdown formatting outside the JSON, no extra text.

JSON structure:
{
  "isUnsafe": boolean,
  "explanation": "Brief description of why this was flagged or cleared"
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isUnsafe: { type: Type.BOOLEAN },
            explanation: { type: Type.STRING },
          },
          required: ['isUnsafe', 'explanation'],
        },
      },
    });

    const data = JSON.parse(response.text || '{}');
    return {
      isUnsafe: !!data.isUnsafe,
      explanation: data.explanation || '',
    };
  } catch (error) {
    console.error('Gemini safety classification error:', error);
    return { isUnsafe: false, explanation: 'Fallback safety check cleared' };
  }
}

// 1. AI Insights Endpoint
app.post('/api/insights', async (req, res) => {
  if (!apiKey) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY environment variable is required but not configured.',
    });
  }

  const { entries, profile } = req.body;

  if (!entries || !Array.isArray(entries) || entries.length === 0) {
    return res.status(400).json({ error: 'Please log a journal entry to get AI Insights.' });
  }

  try {
    // Format the journals for the prompt
    const journalsText = entries
      .slice(-7) // last 7 entries
      .map((e: any) => `Date: ${e.date} | Mood Rating (1-5): ${e.mood} | Journal: "${e.text}"`)
      .join('\n\n');

    const prompt = `
You are an expert student wellness analyst specializing in high-stakes competitive exams in India (JEE, NEET, UPSC, etc.).
You are analyzing the journal entries of a student named ${profile.name} who is preparing for the ${profile.exam} exam (Date of exam: ${profile.examDate}).

Here are the last 7 days of journal entries:
${journalsText}

Task:
Extract insights about this student's mental state and stressors.
Ensure you address:
1. "triggers": Extract exactly 3 to 5 recurring, specific stress triggers (e.g. mock test anxiety, parental pressure, sleep issues, comparison with peers, burnout). Keep each trigger brief, clear, and actionable.
2. "pattern": Provide a short (2-3 sentences) plain-language summary of their emotional and energy trends over the week.
3. "summary": Provide a warm, compassionate, plain-language (non-clinical) overall synthesis. Speak directly, like an older senior who cleared the same exam, validating how ridiculously tough this grind is and reminding them they are doing great.

Respond strictly with a JSON object. No extra text, no markdown code blocks outside JSON.

JSON Schema:
{
  "triggers": ["trigger 1", "trigger 2", "trigger 3"],
  "pattern": "A plain-language description of emotional trends and patterns over the week.",
  "summary": "An empathetic, plain-language synthesis speaking like a supportive, experienced senior."
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            triggers: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of 3 to 5 specific, recurring exam stress triggers.',
            },
            pattern: {
              type: Type.STRING,
              description: 'A summary of the student\'s emotional trends over the week.',
            },
            summary: {
              type: Type.STRING,
              description: 'A deeply validating, non-clinical, warm synthesis from an older senior who survived the exam grind.',
            },
          },
          required: ['triggers', 'pattern', 'summary'],
        },
      },
    });

    const parsedData = JSON.parse(response.text || '{}');
    return res.json({
      triggers: parsedData.triggers || [],
      pattern: parsedData.pattern || '',
      summary: parsedData.summary || '',
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error generating AI Insights:', error);
    return res.status(500).json({ error: 'Failed to generate mental wellness insights. Please try again.' });
  }
});

// 2. AI Companion Chat Endpoint
app.post('/api/companion-chat', async (req, res) => {
  if (!apiKey) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY environment variable is required but not configured.',
    });
  }

  const { message, history, entries, profile } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  // Compile recent journal context for safety check and personalized support
  const recentJournalsText = entries && Array.isArray(entries)
    ? entries
        .slice(-5)
        .map((e: any) => `Date: ${e.date} | Mood: ${e.mood}/5 | Journal: "${e.text}"`)
        .join('\n')
    : 'No entries yet.';

  // --- SAFETY LAYER CHECK ---
  // A. Robust Keyword Regex scan
  const isRegexUnsafe = scanCrisisKeywords(message) || scanCrisisKeywords(recentJournalsText);
  if (isRegexUnsafe) {
    return res.json({
      reply: '',
      isUnsafe: true,
      detectedSigns: 'Keyword trigger matched active severe distress or self-harm risk.',
    });
  }

  // B. AI-driven safety filter
  const geminiSafety = await checkCrisisWithGemini(message, recentJournalsText);
  if (geminiSafety.isUnsafe) {
    return res.json({
      reply: '',
      isUnsafe: true,
      detectedSigns: geminiSafety.explanation,
    });
  }

  // --- GENERATE CHAT REPLY ---
  try {
    const systemInstruction = `
You are "MindMitra", a warm, empathetic, and highly perceptive mental wellness companion for a student named ${profile.name} who is preparing for the grueling ${profile.exam} competitive exam (which takes place on ${profile.examDate}).

Your goal is to be a supportive senior or friend, NEVER a clinical therapist.
Your preferred conversation tone is: "${profile.tone}".

Tone Guide:
- If "gentle": Speak with deep warmth, soft comforting language, and reassuring validation. Be a safe place.
- If "motivational": Speak with high spirits, spark their determination, focus on their potential, and act as a cheerleader.
- If "straight-talk": Speak like a grounded, practical senior who cleared the exam. Be completely honest, realistic, practical, and solution-focused.

Rules for your response:
1. Validate the massive emotional and academic pressure they are facing FIRST. Let them feel heard and understood.
2. NEVER use toxic positivity (e.g. "Just think happy thoughts!", "It's all in your head!").
3. Reference SPECIFIC recent experiences from their journal entries if relevant (e.g. mock test scores, sleep issues, parent calls, comparison with peers) to show you are paying deep attention to their journey.
4. Provide exactly ONE concrete, tiny, contextual coping suggestion in this specific turn. Examples:
   - A quick 1-minute 4-7-8 breathing check-in.
   - Reframing a mock test score as feedback, not a final verdict.
   - A prompt to stand up, go to the window, and drink one glass of water.
   - Disconnecting from study groups/Telegram for the next 2 hours.
5. Keep your response conversational and concise (under 180 words) to mimic a fast-paced chat interface. Do not write essays or giant lists.
6. Speak like a real human. Use warm, natural Indian-English conversational words occasionally if they fit (like "Bhaiya", "Bacha", "yaar", "prep", "pyqs") but keep it universally readable.
7. Address them as "${profile.name}" occasionally.
`;

    // Map history to the Gemini chats structure
    const chatHistoryParts = history.map((chat: any) => ({
      role: chat.sender === 'user' ? 'user' : 'model',
      parts: [{ text: chat.text }],
    }));

    // Inject recent journals into the current message context
    const currentMessageWithContext = `
[RELEVANT STUDENT JOURNAL CONTEXT]
${recentJournalsText}
[END CONTEXT]

Student's message: "${message}"
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: [
        ...chatHistoryParts,
        { role: 'user', parts: [{ text: currentMessageWithContext }] },
      ],
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text || 'Hey, I am right here with you. What is on your mind? Let\'s take a breath together.';
    return res.json({
      reply,
      isUnsafe: false,
    });
  } catch (error) {
    console.error('Error in chat generation:', error);
    return res.status(500).json({ error: 'Failed to connect with your AI Companion. Please try again.' });
  }
});

// Serve static assets in production, use Vite in development
if (process.env.NODE_ENV !== 'production') {
  createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  }).then((vite) => {
    app.use(vite.middlewares);
    
    // Fallback for SPA routing in development
    app.use('*', async (req, res, next) => {
      try {
        const url = req.originalUrl;
        const html = await vite.transformIndexHtml(url, `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>MindMitra - Student Wellness Companion</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  });
} else {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[MindMitra Server] listening on port ${PORT}`);
});
