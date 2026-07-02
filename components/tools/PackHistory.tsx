"use client";
import { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Trash2, Search } from "lucide-react";

interface PackEntry {
  id: string;
  topic: string;
  savedAt: string;
  data: Record<string, unknown>;
}

const TEAL = '#0D5C6B';

function renderValue(val: unknown): string {
  if (typeof val === 'string') return val;
  if (Array.isArray(val)) return val.map(v => (typeof v === 'string' ? v : JSON.stringify(v))).join('\n');
  if (typeof val === 'object' && val !== null) return Object.entries(val as Record<string, unknown>).map(([k, v]) => `${k}: ${renderValue(v)}`).join('\n');
  return String(val);
}

export default function PackHistory() {
  const [packs, setPacks] = useState<PackEntry[]>([]);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('sr-pack-history');
      if (stored) setPacks(JSON.parse(stored));
    } catch {}
  }, []);

  function deletePack(id: string) {
    const updated = packs.filter(p => p.id !== id);
    setPacks(updated);
    localStorage.setItem('sr-pack-history', JSON.stringify(updated));
  }

  const filtered = packs.filter(p => p.topic.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search packs by topic..."
          className="w-full border border-gray-300 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-400"
          style={{ fontSize: 16 }} />
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg font-medium mb-2">No packs saved yet</p>
          <p className="text-sm">Generate a Content Brief pack and it will appear here automatically.</p>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map(pack => (
          <div key={pack.id} className="border border-gray-200 rounded-xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 bg-gray-50">
              <button onClick={() => setExpanded(expanded === pack.id ? null : pack.id)}
                className="flex-1 flex items-center gap-3 text-left">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-gray-800 truncate">{pack.topic}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{new Date(pack.savedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                {expanded === pack.id ? <ChevronUp size={16} className="text-gray-500 flex-shrink-0" /> : <ChevronDown size={16} className="text-gray-500 flex-shrink-0" />}
              </button>
              <button onClick={() => deletePack(pack.id)}
                className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0">
                <Trash2 size={14} />
              </button>
            </div>

            {expanded === pack.id && (
              <div className="p-4 space-y-4">
                {Object.entries(pack.data).map(([key, val]) => (
                  <div key={key}>
                    <p className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: TEAL }}>
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </p>
                    <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans bg-gray-50 rounded-lg p-3">
                      {renderValue(val)}
                    </pre>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
