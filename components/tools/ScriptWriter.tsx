"use client";
import { useState, useEffect } from "react";
import { Copy, Check } from "lucide-react";
import { useBrandVoice } from "@/context/BrandVoiceContext";
import { buildBrandVoiceSystemPrompt } from "@/lib/brandVoice";

const TEAL = '#0D5C6B';
const LOADING_MESSAGES = ["Writing your script...", "Injecting your brand voice...", "Adding teleprompter markers...", "Almost there..."];

export default function ScriptWriter() {
  const { brandVoice } = useBrandVoice();
  const [topic, setTopic] = useState('');
  const [length, setLength] = useState('5');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');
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
    setLoading(true); setError(''); setResult('');
    const userPrompt = `Write a complete, teleprompter-ready YouTube script for this topic: "${topic}"

Target length: ${length} minutes of speaking time.

Structure the script with these exact sections:
## INTRO
(Hook + what the viewer will learn + who this is for)

## MAIN CONTENT
(Step-by-step teaching, broken into clear sections)

## OUTRO
(Summary + CTA + sign-off)

IMPORTANT FORMATTING RULES:
- Add [PAUSE] where the presenter should pause naturally
- Add [SHOW SCREEN] where a screen recording or demo should appear
- Write in natural, spoken British English — as if speaking to a friend
- Each sentence should be short and easy to read aloud
- Do NOT use bullet points — write in full sentences as they would be spoken
- Include the signature closing at the end`;

    try {
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemPrompt: buildBrandVoiceSystemPrompt(brandVoice), userPrompt, apiKey: brandVoice.apiKey, provider: brandVoice.provider, model: brandVoice.model, maxTokens: 6000 }) });
      const data = await res.json() as { result?: string; error?: string };
      if (data.error) throw new Error(data.error);
      setResult(data.result ?? '');
      const vk = 'sr-prompt-vault';
      const ev = JSON.parse(localStorage.getItem(vk) || '[]') as unknown[];
      localStorage.setItem(vk, JSON.stringify([{ id: Date.now().toString(), tool: 'Script Writer', topic, savedAt: new Date().toISOString() }, ...ev].slice(0, 200)));
    } catch (e: unknown) { setError(e instanceof Error ? e.message : 'Something went wrong'); }
    finally { setLoading(false); }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">What is your video about?</label>
          <textarea value={topic} onChange={e => setTopic(e.target.value)}
            placeholder="e.g. How to use ChatGPT Voice Mode on your iPhone"
            className="w-full border border-gray-300 rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-teal-400"
            rows={3} style={{ fontSize: 16 }} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">Target length</label>
          <select value={length} onChange={e => setLength(e.target.value)}
            className="border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-400"
            style={{ fontSize: 16, minHeight: 44 }}>
            <option value="3">3 minutes</option>
            <option value="5">5 minutes</option>
            <option value="8">8 minutes</option>
            <option value="10">10 minutes</option>
          </select>
        </div>
        <button onClick={generate} disabled={loading || !topic.trim()}
          className="px-6 py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-50"
          style={{ background: TEAL, minHeight: 44 }}>
          {loading ? 'Writing script...' : 'Write Script'}
        </button>
      </div>
      {loading && <div className="flex items-center gap-3 py-8 text-gray-500"><div className="w-5 h-5 border-2 border-gray-200 rounded-full animate-spin" style={{ borderTopColor: TEAL }} /><span className="text-sm">{LOADING_MESSAGES[msgIdx]}</span></div>}
      {error && <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"><p>{error}</p><button onClick={generate} className="mt-2 text-red-600 underline">Try again</button></div>}
      {result && (
        <div className="border border-gray-200 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold text-gray-800">Your Script</span>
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
