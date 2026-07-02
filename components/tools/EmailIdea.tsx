"use client";
import { useState, useEffect } from "react";
import { Copy, Check } from "lucide-react";
import { useBrandVoice } from "@/context/BrandVoiceContext";
import { buildBrandVoiceSystemPrompt } from "@/lib/brandVoice";
import { usePersistedOutput } from "@/hooks/usePersistedOutput";

const TEAL = '#0D5C6B';
const LOADING_MESSAGES = ["Writing your email...", "Injecting your brand voice...", "Crafting something brilliant...", "Almost there..."];

export default function EmailIdea() {
  const { brandVoice } = useBrandVoice();
  const [topic, persistTopic] = usePersistedOutput('sr-output-email-idea-topic', '');
  const [result, persistResult] = usePersistedOutput('sr-output-email-idea', '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [copied, setCopied] = useState(false);
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    if (!loading) return;
    const i = setInterval(() => setMsgIdx(n => (n + 1) % LOADING_MESSAGES.length), 3000);
    return () => clearInterval(i);
  }, [loading]);

  function copy() { navigator.clipboard.writeText(result).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }); }

  async function generate() {
    if (!topic.trim()) return;
    setLoading(true); setError(''); persistResult('');
    const userPrompt = `Write a newsletter email about: "${topic}"

Structure:
SUBJECT LINE 1: 
SUBJECT LINE 2: 
SUBJECT LINE 3: 

PREVIEW TEXT: (45-60 characters)

---

EMAIL BODY:

Hi [First Name],

[2-3 short paragraphs — warm, practical, like a letter from a trusted friend]

[CTA — link to the video or free guide]

[Sign-off]

Rules:
- British English
- 200-300 words for the body
- Conversational, not corporate
- One clear message, one clear action
- End with the signature closing`;

    try {
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemPrompt: buildBrandVoiceSystemPrompt(brandVoice), userPrompt, apiKey: brandVoice.apiKey, provider: brandVoice.provider, model: brandVoice.model }) });
      const data = await res.json() as { result?: string; error?: string };
      if (data.error) throw new Error(data.error);
      persistResult(data.result ?? '');
      const vk = 'sr-prompt-vault';
      const ev = JSON.parse(localStorage.getItem(vk) || '[]') as unknown[];
      localStorage.setItem(vk, JSON.stringify([{ id: Date.now().toString(), tool: 'Email Idea', topic, savedAt: new Date().toISOString() }, ...ev].slice(0, 200)));
    } catch (e: unknown) { setError(e instanceof Error ? e.message : 'Something went wrong'); }
    finally { setLoading(false); }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">What is your email about?</label>
          <textarea value={topic} onChange={e => persistTopic(e.target.value)}
            placeholder="e.g. Announcing my new video on using AI to help with medical appointments"
            className="w-full border border-gray-300 rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-teal-400"
            rows={3} style={{ fontSize: 16 }} />
        </div>
        <button onClick={generate} disabled={loading || !topic.trim()}
          className="px-6 py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-50"
          style={{ background: TEAL, minHeight: 44 }}>
          {loading ? 'Generating...' : 'Write Email'}
        </button>
      </div>
      {loading && <div className="flex items-center gap-3 py-8 text-gray-500"><div className="w-5 h-5 border-2 border-gray-200 rounded-full animate-spin" style={{ borderTopColor: TEAL }} /><span className="text-sm">{LOADING_MESSAGES[msgIdx]}</span></div>}
      {error && <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"><p>{error}</p><button onClick={generate} className="mt-2 text-red-600 underline">Try again</button></div>}
      {result && (
        <div className="border border-gray-200 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold text-gray-800">Email</span>
            <button onClick={copy} style={{ minHeight: 36, background: copied ? '#dcfce7' : '#f3f4f6', color: copied ? '#166534' : '#374151' }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium">
              {copied ? <Check size={12} /> : <Copy size={12} />}{copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans">{result}</pre>
        </div>
      )}
    </div>
  );
}

