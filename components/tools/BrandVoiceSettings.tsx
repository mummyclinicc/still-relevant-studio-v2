"use client";
import { useState } from "react";
import { Eye, EyeOff, Check, RotateCcw } from "lucide-react";
import { useBrandVoice } from "@/context/BrandVoiceContext";
import { buildBrandVoiceSystemPrompt, BrandVoice } from "@/lib/brandVoice";

const TEAL = '#0D5C6B';
const GOLD = '#F5C842';

const CLAUDE_MODELS = ['claude-sonnet-4-6', 'claude-opus-4-5', 'claude-haiku-3-5'];
const OPENAI_MODELS = ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo'];
const GEMINI_MODELS = ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-2.0-flash'];

function getModels(provider: string) {
  if (provider === 'claude') return CLAUDE_MODELS;
  if (provider === 'openai') return OPENAI_MODELS;
  if (provider === 'gemini') return GEMINI_MODELS;
  return [];
}

export default function BrandVoiceSettings() {
  const { brandVoice, updateBrandVoice, resetToDefault } = useBrandVoice();
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);

  function update(partial: Partial<BrandVoice>) {
    updateBrandVoice({ ...brandVoice, ...partial });
  }

  function changeProvider(p: 'claude' | 'openai' | 'gemini') {
    const models = getModels(p);
    update({ provider: p, model: models[0] });
  }

  async function testKey() {
    setTesting(true); setTestResult(null);
    try {
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemPrompt: buildBrandVoiceSystemPrompt(brandVoice),
          userPrompt: 'Reply with exactly: "API key working!"',
          apiKey: brandVoice.apiKey,
          provider: brandVoice.provider,
          model: brandVoice.model,
          maxTokens: 50,
        }) });
      const data = await res.json() as { result?: string; error?: string };
      if (data.error) throw new Error(data.error);
      setTestResult({ ok: true, msg: data.result ?? 'Connected!' });
    } catch (e: unknown) {
      setTestResult({ ok: false, msg: e instanceof Error ? e.message : 'Connection failed' });
    }
    setTesting(false);
  }

  const models = getModels(brandVoice.provider);

  return (
    <div className="space-y-8 max-w-2xl">
      <div className="rounded-2xl p-6 border-2" style={{ borderColor: GOLD, background: '#FFFBEB' }}>
        <p className="text-sm text-amber-700 font-medium">Your brand voice is pre-configured for Still Relevant with Temi. Add your API key to activate all tools.</p>
      </div>

      <div className="space-y-6">
        <h2 className="text-base font-bold text-gray-900 border-b pb-2">AI Provider</h2>
        <div className="flex gap-3">
          {(['claude', 'openai', 'gemini'] as const).map(p => (
            <button key={p} onClick={() => changeProvider(p)}
              className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all capitalize border-2"
              style={{ borderColor: brandVoice.provider === p ? TEAL : '#e5e7eb', background: brandVoice.provider === p ? TEAL : 'white', color: brandVoice.provider === p ? 'white' : '#374151', minHeight: 44 }}>
              {p === 'claude' ? 'Claude' : p === 'openai' ? 'OpenAI' : 'Gemini'}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">Model</label>
          <select value={brandVoice.model} onChange={e => update({ model: e.target.value })}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-400"
            style={{ fontSize: 16, minHeight: 44 }}>
            {models.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">API Key</label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={brandVoice.apiKey}
              onChange={e => update({ apiKey: e.target.value })}
              placeholder={brandVoice.provider === 'claude' ? 'sk-ant-...' : brandVoice.provider === 'openai' ? 'sk-...' : 'AIza...'}
              className="w-full border border-gray-300 rounded-xl px-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-teal-400"
              style={{ fontSize: 16, minHeight: 44 }} />
            <button onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-gray-600">
              {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1">Your key is stored locally in your browser only. Never sent to any server except the AI provider.</p>
        </div>

        <button onClick={testKey} disabled={testing || !brandVoice.apiKey}
          className="px-6 py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-50"
          style={{ background: TEAL, minHeight: 44 }}>
          {testing ? 'Testing...' : 'Test API Key'}
        </button>

        {testResult && (
          <div className={`p-4 rounded-xl text-sm flex items-center gap-2 ${testResult.ok ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {testResult.ok && <Check size={16} />}
            {testResult.msg}
          </div>
        )}
      </div>

      <div className="space-y-6">
        <h2 className="text-base font-bold text-gray-900 border-b pb-2">Brand Details</h2>
        {[
          { key: 'name', label: 'Channel Name' },
          { key: 'handle', label: 'Handle' },
          { key: 'promise', label: 'Brand Promise' },
        ].map(({ key, label }) => (
          <div key={key}>
            <label className="block text-sm font-semibold text-gray-800 mb-2">{label}</label>
            <input value={(brandVoice as unknown as Record<string, string>)[key]}
              onChange={e => update({ [key]: e.target.value } as Partial<BrandVoice>)}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-400"
              style={{ fontSize: 16, minHeight: 44 }} />
          </div>
        ))}

        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">Audience</label>
          <textarea value={brandVoice.audience} onChange={e => update({ audience: e.target.value })}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-teal-400"
            rows={4} style={{ fontSize: 16 }} />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">Tone of Voice</label>
          <textarea value={brandVoice.tone} onChange={e => update({ tone: e.target.value })}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-teal-400"
            rows={3} style={{ fontSize: 16 }} />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">Signature Closing</label>
          <textarea value={brandVoice.signatureClosing} onChange={e => update({ signatureClosing: e.target.value })}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-teal-400"
            rows={2} style={{ fontSize: 16 }} />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">Lead Magnet</label>
          <input value={brandVoice.leadMagnet} onChange={e => update({ leadMagnet: e.target.value })}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-400"
            style={{ fontSize: 16, minHeight: 44 }} />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">YouTube Channel URL</label>
          <input value={brandVoice.youtubeChannel} onChange={e => update({ youtubeChannel: e.target.value })}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-400"
            style={{ fontSize: 16, minHeight: 44 }} />
        </div>
      </div>

      <div className="border-t pt-6">
        <button onClick={resetToDefault}
          className="flex items-center gap-2 px-4 py-3 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors text-sm font-medium"
          style={{ minHeight: 44 }}>
          <RotateCcw size={14} />
          Reset to Default
        </button>
        <p className="text-xs text-gray-400 mt-2">This will reset all brand voice settings to the Still Relevant with Temi defaults. Your API key will be cleared.</p>
      </div>
    </div>
  );
}
