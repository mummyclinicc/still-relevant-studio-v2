import { NextRequest, NextResponse } from "next/server";
import { voiceDNA } from "@/lib/brandVoice";

interface AIRequest {
  systemPrompt: string;
  userPrompt: string;
  apiKey: string;
  provider: 'claude' | 'openai' | 'gemini';
  model: string;
  maxTokens?: number;
}

async function callClaude(req: AIRequest): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': req.apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: req.model,
      max_tokens: req.maxTokens ?? 4096,
      system: req.systemPrompt,
      messages: [{ role: 'user', content: req.userPrompt }],
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { error?: { message?: string } };
    throw new Error(err?.error?.message ?? `Anthropic error ${res.status}`);
  }
  const data = await res.json() as { content?: Array<{ text?: string }> };
  return data.content?.[0]?.text ?? '';
}

async function callOpenAI(req: AIRequest): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${req.apiKey}`,
    },
    body: JSON.stringify({
      model: req.model,
      max_tokens: req.maxTokens ?? 4096,
      messages: [
        { role: 'system', content: req.systemPrompt },
        { role: 'user', content: req.userPrompt },
      ],
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { error?: { message?: string } };
    throw new Error(err?.error?.message ?? `OpenAI error ${res.status}`);
  }
  const data = await res.json() as { choices?: Array<{ message?: { content?: string } }> };
  return data.choices?.[0]?.message?.content ?? '';
}

async function callGemini(req: AIRequest): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${req.model}:generateContent?key=${req.apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: req.systemPrompt }] },
      contents: [{ parts: [{ text: req.userPrompt }] }],
      generationConfig: { maxOutputTokens: req.maxTokens ?? 4096 },
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { error?: { message?: string } };
    throw new Error(err?.error?.message ?? `Gemini error ${res.status}`);
  }
  const data = await res.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as AIRequest;
    const { provider, apiKey } = body;
    if (!apiKey) return NextResponse.json({ error: 'No API key provided. Add your API key in Brand Voice settings.' }, { status: 400 });

    // Voice DNA is the final layer applied to every AI call, after the
    // existing brand voice and tool-specific instructions.
    body.systemPrompt = `${body.systemPrompt}\n\n${voiceDNA}`;

    let result = '';
    if (provider === 'claude') result = await callClaude(body);
    else if (provider === 'openai') result = await callOpenAI(body);
    else if (provider === 'gemini') result = await callGemini(body);
    else throw new Error(`Unknown provider: ${provider}`);

    return NextResponse.json({ result });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
