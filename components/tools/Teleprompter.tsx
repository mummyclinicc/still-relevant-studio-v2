"use client";
import { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { usePersistedOutput } from "@/hooks/usePersistedOutput";

const TEAL = '#0D5C6B';
const GOLD = '#F5C842';

function renderScript(script: string, fontSize: number) {
  const lines = script.split('\n');
  return lines.map((line, idx) => {
    if (line.trim() === '[PAUSE]') {
      return <div key={idx} className="w-full my-4" style={{ borderTop: `3px solid ${GOLD}`, opacity: 0.7 }} />;
    }
    if (line.includes('[SHOW SCREEN]')) {
      const parts = line.split('[SHOW SCREEN]');
      return (
        <p key={idx} style={{ fontSize, lineHeight: 1.7 }}>
          {parts[0]}
          <span className="inline-block mx-2 px-3 py-1 rounded-full text-sm font-bold" style={{ background: GOLD, color: TEAL, fontSize: Math.max(14, fontSize * 0.55) }}>SHOW SCREEN</span>
          {parts[1]}
        </p>
      );
    }
    return <p key={idx} style={{ fontSize, lineHeight: 1.7 }} className={line.trim() === '' ? 'h-4' : ''}>{line}</p>;
  });
}

export default function Teleprompter() {
  const [script, persistScript] = usePersistedOutput('sr-output-teleprompter', '');
  const [fontSize, setFontSize] = useState(32);
  const [fullscreen, setFullscreen] = useState(false);
  const fullscreenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setFullscreen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (fullscreen) {
    return (
      <div ref={fullscreenRef} className="fixed inset-0 z-50 overflow-y-auto" style={{ background: TEAL }}>
        <div className="sticky top-0 z-10 flex items-center justify-between px-8 py-4" style={{ background: TEAL }}>
          <div className="flex items-center gap-3">
            <button onClick={() => setFontSize(f => Math.max(16, f - 4))}
              className="w-10 h-10 rounded-lg font-bold text-lg flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.15)', color: 'white' }}>A-</button>
            <button onClick={() => setFontSize(f => Math.min(72, f + 4))}
              className="w-10 h-10 rounded-lg font-bold text-lg flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.15)', color: 'white' }}>A+</button>
            <span className="text-white/50 text-sm">{fontSize}px</span>
          </div>
          <button onClick={() => setFullscreen(false)}
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.15)', color: 'white' }}>
            <X size={20} />
          </button>
        </div>
        <div className="px-12 py-8 max-w-5xl mx-auto text-white">
          {renderScript(script, fontSize)}
          <div className="h-screen" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">Paste your script here</label>
          <textarea value={script} onChange={e => persistScript(e.target.value)}
            placeholder="Paste your script here. Use [PAUSE] on its own line for pause markers, and [SHOW SCREEN] inline for screen recording cues."
            className="w-full border border-gray-300 rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-teal-400 font-mono"
            rows={12} style={{ fontSize: 14 }} />
        </div>
        <div className="flex items-center gap-4">
          <label className="text-sm font-semibold text-gray-800">Font size: {fontSize}px</label>
          <input type="range" min={16} max={72} step={2} value={fontSize} onChange={e => setFontSize(Number(e.target.value))}
            className="flex-1" />
        </div>
        <button onClick={() => setFullscreen(true)} disabled={!script.trim()}
          className="px-6 py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-50"
          style={{ background: TEAL, minHeight: 44 }}>
          Open Teleprompter
        </button>
      </div>

      {script && (
        <div className="rounded-xl p-6 border border-gray-200">
          <p className="text-xs text-gray-500 mb-4 font-semibold uppercase tracking-wide">Preview</p>
          <div className="space-y-1 text-gray-800" style={{ fontSize: Math.min(fontSize * 0.5, 18) }}>
            {renderScript(script, Math.min(fontSize * 0.5, 18))}
          </div>
        </div>
      )}
    </div>
  );
}
