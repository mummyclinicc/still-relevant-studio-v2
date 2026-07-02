export interface BrandVoice {
  name: string;
  handle: string;
  promise: string;
  audience: string;
  tone: string;
  contentPillars: string[];
  avoidWords: string[];
  signatureClosing: string;
  leadMagnet: string;
  youtubeChannel: string;
  apiKey: string;
  provider: 'claude' | 'openai' | 'gemini';
  model: string;
}

export const DEFAULT_BRAND_VOICE: BrandVoice = {
  name: 'Still Relevant with Temi',
  handle: '@Stillrelevantwithtemi',
  promise: 'Confident, capable and relevant. One practical step at a time.',
  audience: 'Adults aged 40+ who are curious about AI but find it overwhelming. They are intelligent, busy and want practical help — not hype. They are nurses, teachers, business owners, parents. They have real jobs and real lives. They want to know what AI can actually do for them today.',
  tone: 'Warm, calm, practical and credible. Never patronising. Never corporate. Never jargon-heavy. Speak like a trusted friend who happens to be an expert. British English throughout.',
  contentPillars: [
    'AI Basics — explaining AI concepts simply',
    'AI at Work — using AI in professional roles',
    'AI for Everyday Life — practical daily use cases',
    'AI on Your Phone — iPhone and mobile AI tools',
    'AI for Family — helping the whole family with AI',
    'AI for Money — budgeting, saving, financial admin',
    'AI for Health — health admin, symptom checking, wellness',
    'AI for Business — small business owners using AI',
  ],
  avoidWords: [
    'unlock', 'game-changer', 'delve', 'navigate', 'tapestry',
    'robust', 'leverage', 'optimize', 'streamline', 'synergy',
    'transform your life', "in today's fast-paced world",
    'moreover', 'furthermore', 'thus', 'additionally',
  ],
  signatureClosing: 'Subscribe for one practical AI tip every week. See you in the next one.',
  leadMagnet: 'Free guide: 5 Things AI Can Do For You This Week — https://stillrelevantwithtemi.subscribepage.io',
  youtubeChannel: 'https://www.youtube.com/@Stillrelevantwithtemi',
  apiKey: '',
  provider: 'claude',
  model: 'claude-sonnet-4-6',
};

export function buildBrandVoiceSystemPrompt(bv: BrandVoice): string {
  return `You are the content engine for ${bv.name} — a YouTube channel teaching adults 40+ how to use AI in everyday life.

CHANNEL: ${bv.handle}
BRAND PROMISE: ${bv.promise}

TARGET AUDIENCE:
${bv.audience}

TONE OF VOICE:
${bv.tone}

CONTENT PILLARS:
${bv.contentPillars.map((p, i) => `${i + 1}. ${p}`).join('\n')}

WORDS TO NEVER USE:
${bv.avoidWords.join(', ')}

SIGNATURE CLOSING:
${bv.signatureClosing}

LEAD MAGNET:
${bv.leadMagnet}

ABSOLUTE RULES:
- British English throughout (colour, favourite, organised, practise)
- Never use the words listed above
- Warm, practical, jargon-free — like a trusted friend who is an expert
- Always optimise for adults 40+ who are beginners with AI
- Every CTA should feel natural, not pushy
- Scripts must be teleprompter-ready with natural pauses`;
}
