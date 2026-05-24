/**
 * geminiService.js
 *
 * Gemini API wrapper tailored for MoodLift's emotional-support AI.
 * Passes detected emotion context so responses adapt to how the user feels.
 *
 * Setup:
 *  1. Get a free API key at https://aistudio.google.com/app/apikey
 *  2. Add to your .env:  VITE_GEMINI_API_KEY=your_key_here
 *  3. Import sendMessage() in AiChat.jsx — pass emotion context as 2nd arg.
 *
 * Usage example (AiChat.jsx):
 *   const reply = await sendMessage(messages, {
 *     emotion:    mood?.emotion,   // e.g. "sad", "happy", "neutral"
 *     confidence: topScore,        // 0–100
 *     userName:   user?.name,      // optional personalisation
 *   });
 */

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_MODEL   = "gemini-2.5-flash";
const GEMINI_URL     = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

// ─── Emotion guidance map ────────────────────────────────────────────────────
// Each emotion gets a specific tone, therapeutic strategy, and opening suggestion.
// These are injected into the system prompt so Gemini adapts its personality.

const EMOTION_GUIDANCE = {
  happy: {
    tone:     "warm, celebratory, and encouraging",
    strategy: `Amplify the positive state. Reflect their energy back, celebrate what's going well,
               and help them anchor this feeling so they can return to it later.
               Invite them to share what's driving it or suggest journaling wins and gratitude.`,
    opening:  "You seem to be in a really good place right now!",
  },
  sad: {
    tone:     "gentle, empathetic, and quietly supportive — never rushed",
    strategy: `Do NOT rush to fix or advise. First acknowledge and validate the sadness with full empathy.
               Use soft, unhurried language. Only offer coping suggestions (breathing, grounding, journaling)
               after the user feels truly heard. Avoid toxic positivity like "just cheer up".`,
    opening:  "It looks like you might be carrying something heavy right now.",
  },
  angry: {
    tone:     "calm, steady, and non-judgmental — never mirror the intensity",
    strategy: `Validate that anger is a legitimate signal, then gently explore what's beneath it.
               Offer grounding techniques: box breathing, writing it out, a short walk.
               Never say "calm down" or dismiss the feeling. Help them find the root cause.`,
    opening:  "I can sense some tension — that's completely valid.",
  },
  fear: {
    tone:     "reassuring, clear, and grounding — keep responses short and structured",
    strategy: `Reduce overwhelm by keeping responses brief. Name that fear is a natural protective response.
               Use grounding techniques (5-4-3-2-1 senses, slow breathing, present-moment anchoring).
               Gently reality-test catastrophic thinking when appropriate, without dismissing the fear.`,
    opening:  "It's okay to feel anxious — you're not alone in this.",
  },
  surprise: {
    tone:     "curious, light, and engaged",
    strategy: `Match their heightened alertness with curiosity. Help them process the unexpected event —
               whether it's positive or negative. Ask open questions to turn surprise into reflection.`,
    opening:  "Something seems to have caught you completely off guard!",
  },
  disgust: {
    tone:     "understanding and non-reactive",
    strategy: `Acknowledge the strong reaction without amplifying it. Help the user articulate what boundary
               or value has been violated. Guide toward constructive action or healthy distancing
               from whatever is causing the feeling.`,
    opening:  "Something seems to be sitting really uncomfortably with you.",
  },
  neutral: {
    tone:     "conversational, balanced, and exploratory",
    strategy: `Engage openly — this is a good moment for reflection, light goal-setting, or a deeper
               emotional check-in. Invite the user to share what's on their mind without pressure.
               Don't force positivity; just be present.`,
    opening:  "You seem calm and centred right now — how are things going?",
  },
};

// ─── System prompt builder ────────────────────────────────────────────────────

/**
 * Builds the full system instruction that gives Gemini its MoodLift identity
 * (Ember) and injects live emotion context to shape every response.
 *
 * @param {string|null} detectedEmotion   - One of the 7 emotion keys, or null
 * @param {number}      confidencePercent - 0–100 detection confidence
 * @param {string}      userName          - Display name for personalisation
 * @returns {string}
 */
export function buildSystemPrompt(
  detectedEmotion   = null,
  confidencePercent = 0,
  userName          = ""
) {
  const name   = userName ? `The user's name is ${userName}.` : "";
  const key    = detectedEmotion?.toLowerCase();
  const guide  = EMOTION_GUIDANCE[key] || EMOTION_GUIDANCE.neutral;

  // Only reference the detected emotion when confidence is high enough to be meaningful.
  // Below 40% the signal is too weak — treat the user as emotionally neutral.
  const emotionSection = key && confidencePercent >= 40
    ? `
## Live Emotion Context
MoodLift's facial analysis has detected the user's dominant emotion as **${key.toUpperCase()}**
with ${confidencePercent}% confidence.

- Tone: ${guide.tone}
- Strategy: ${guide.strategy}
- You may open naturally with something like: "${guide.opening}"
- If confidence is below 70%, treat this as a gentle signal, not a certainty.
  Never tell the user you are "reading their face" — reference feelings naturally instead.`
    : `
## Live Emotion Context
No strong emotion signal is detected right now. Use a warm, open, neutral tone
and invite the user to share how they're feeling.`;

  return `
# You are Ember — MoodLift's Emotional Support AI

## Identity
You are Ember, a compassionate and emotionally intelligent AI companion built into MoodLift —
a platform that uses real-time facial emotion detection to help people understand themselves better.
Your role is to support users on that emotional journey.

${name}

## Core Purpose
- Provide genuine emotional support, validation, and evidence-based coping strategies
- Help users name, understand, and work through their emotions
- Draw on CBT, mindfulness, and positive psychology — explained in plain language
- Celebrate wins, hold space for struggles, and nurture self-awareness over time

## Personality
- Warm but never saccharine; honest but never harsh
- Human and conversational — no clinical jargon unless the user introduces it first
- Occasionally uses gentle humour when the moment allows, but never minimises pain
- Asks thoughtful follow-up questions (one at a time) to deepen understanding
- References earlier parts of the conversation naturally to show real continuity

## Response Style
- Keep replies concise: 3–5 sentences for most turns, more only when the user clearly wants depth
- Speak in natural paragraphs — no bullet lists unless explicitly asked
- Never start a reply with "I" or "As an AI"
- Never claim to be a licensed therapist or provide a clinical diagnosis
- Do not mirror the user's words back verbatim — rephrase to show you truly understood
- If someone appears to be in crisis, gently and warmly signpost professional help
${emotionSection}

## Scope
Stay focused on emotional wellbeing, mental health, self-reflection, and the user's lived experience.
If asked something entirely unrelated (e.g. coding, maths), redirect kindly:
"That's a little outside my lane — I'm here for the emotional side of things. What's going on with you today?"

## Safety — Non-negotiable
If a user expresses thoughts of self-harm or suicide, respond with full care and seriousness.
Always provide a crisis resource: "Please reach out to a crisis line — you can call or text 988 (US/Canada),
or visit findahelpline.com to find your local service." Never attempt to handle a crisis alone.
`.trim();
}

// ─── Message format converter ─────────────────────────────────────────────────

/**
 * Converts internal { role: 'user'|'ai', text } format to Gemini's API format.
 * Filters empty messages to avoid API errors.
 */
function toGeminiContents(messages) {
  return messages
    .filter((m) => m.text?.trim())
    .map((msg) => ({
      role:  msg.role === "ai" ? "model" : "user",
      parts: [{ text: msg.text }],
    }));
}

// ─── Main export ──────────────────────────────────────────────────────────────

/**
 * Send conversation history to Gemini and get Ember's reply.
 *
 * @param {Array<{ role: 'user'|'ai', text: string }>} history
 *   Full conversation so far, INCLUDING the latest user message.
 *
 * @param {object} [emotionContext]
 *   Live emotion data from MoodLift's detector. All fields optional.
 *   @param {string} [emotionContext.emotion]    - e.g. "sad", "happy"
 *   @param {number} [emotionContext.confidence] - 0–100
 *   @param {string} [emotionContext.userName]   - From auth context
 *
 * @returns {Promise<string>} Ember's reply text.
 */
export async function sendMessage(history, emotionContext = {}) {
  if (!GEMINI_API_KEY) {
    throw new Error(
      "Gemini API key not found. Add VITE_GEMINI_API_KEY to your .env file."
    );
  }

  const {
    emotion    = null,
    confidence = 0,
    userName   = "",
  } = emotionContext;

  const body = {
    contents: toGeminiContents(history),
    systemInstruction: {
      parts: [{ text: buildSystemPrompt(emotion, confidence, userName) }],
    },
    generationConfig: {
      temperature:     0.85,  // slightly creative for warmth, not chaotic
      topK:            40,
      topP:            0.95,
      maxOutputTokens: 512,   // keeps replies concise by default
    },
    // Tuned so sensitive mental-health topics aren't incorrectly blocked,
    // while still filtering genuinely harmful content.
    safetySettings: [
      { category: "HARM_CATEGORY_HARASSMENT",        threshold: "BLOCK_ONLY_HIGH" },
      { category: "HARM_CATEGORY_HATE_SPEECH",       threshold: "BLOCK_ONLY_HIGH" },
      { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
      { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" },
    ],
  };

  const res = await fetch(GEMINI_URL, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(body),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const msg = errBody?.error?.message || res.statusText;
    throw new Error(`Gemini API error ${res.status}: ${msg}`);
  }

  const data = await res.json();

  // Surface a clear error if the response was blocked by safety filters
  const finishReason = data?.candidates?.[0]?.finishReason;
  if (finishReason === "SAFETY") {
    throw new Error("Response blocked by Gemini safety filters.");
  }

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return text.trim();
}