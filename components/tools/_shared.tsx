"use client";
import { useState, useEffect, ReactNode } from "react";
import { Copy, Check, Loader2 } from "lucide-react";
import { useBrandVoice } from "@/context/BrandVoiceContext";
import { buildBrandVoiceSystemPrompt } from "@/lib/brandVoice";

export const TEAL = "#0D5C6B";
export const GOLD = "#F5C842";

const LOADING_MESSAGES = [
  "Writing your content...",
  "Injecting brand voice...",
  "Crafting something brilliant...",
  "Almost there...",
];

export function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }
  return (
    <button
      onClick={copy}
      className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
      style={{ color: copied ? "#16a34a" : "#6b7280", minHeight: 32 }}
    >
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

export function OutputBox({ children, copyText }: { children: ReactNode; copyText: string }) {
  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b border-gray-100">
        <span className="text-xs font-medium text-gray-500">Output</span>
        <CopyBtn text={copyText} />
      </div>
      <div className="p-4 bg-white">{children}</div>
    </div>
  );
}

interface UseTool {
  result: string;
  loading: boolean;
  error: string;
  msgIdx: number;
  generate: (userPrompt: string, toolName?: string, topic?: string) => Promise<void>;
}

export function useTool(): UseTool {
  const { brandVoice } = useBrandVoice();
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    if (!loading) return;
    const id = setInterval(() => setMsgIdx((i) => (i + 1) % LOADING_MESSAGES.length), 3000);
    return () => clearInterval(id);
  }, [loading]);

  async function generate(userPrompt: string, toolName = "Tool", topic = "") {
    if (!brandVoice.apiKey) {
      setError("No API key found. Please add your API key in Brand Voice settings.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemPrompt: buildBrandVoiceSystemPrompt(brandVoice),
          userPrompt,
          apiKey: brandVoice.apiKey,
          provider: brandVoice.provider,
          model: brandVoice.model,
          maxTokens: 2048,
        }),
      });
      const json = await res.json() as { result?: string; error?: string };
      if (!res.ok) throw new Error(json.error || "Request failed");
      setResult(json.result ?? "");
      // Save to vault
      if (topic) {
        try {
          const existing = JSON.parse(localStorage.getItem("sr-prompt-vault") || "[]");
          const entry = { id: Date.now().toString(), tool: toolName, topic, savedAt: new Date().toISOString() };
          localStorage.setItem("sr-prompt-vault", JSON.stringify([entry, ...existing].slice(0, 200)));
        } catch {}
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return { result, loading, error, msgIdx, generate };
}

export function LoadingMsg({ msgIdx }: { msgIdx: number }) {
  return (
    <div className="flex items-center gap-3 py-6 text-gray-500">
      <Loader2 size={18} className="animate-spin" style={{ color: TEAL }} />
      <span className="text-sm">{LOADING_MESSAGES[msgIdx]}</span>
    </div>
  );
}

export function ErrorMsg({ error }: { error: string }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
      {error}
    </div>
  );
}

export function GenerateBtn({
  onClick,
  loading,
  disabled,
  label,
}: {
  onClick: () => void;
  loading: boolean;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={loading || disabled}
      className="px-6 py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-50"
      style={{ background: TEAL, color: "white", minHeight: 44 }}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <Loader2 size={16} className="animate-spin" />
          Generating...
        </span>
      ) : (
        label
      )}
    </button>
  );
}

export function ToolInput({
  label,
  value,
  onChange,
  placeholder,
  rows = 2,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-semibold text-gray-700">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 resize-none"
        style={{ fontSize: 16 }}
      />
    </div>
  );
}
