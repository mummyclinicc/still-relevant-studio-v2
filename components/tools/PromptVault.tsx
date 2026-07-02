"use client";
import { useState, useEffect } from "react";
import { Copy, Check, Trash2, Search } from "lucide-react";

interface VaultEntry {
  id: string;
  tool: string;
  topic: string;
  savedAt: string;
}

const TOOL_COLORS: Record<string, string> = {
  'Content Brief': '#FEF3C7',
  'Script Writer': '#DBEAFE',
  'Hook Generator': '#FCE7F3',
  'Title Generator': '#D1FAE5',
  'Thumbnail Brief': '#EDE9FE',
  'CTA Generator': '#FEE2E2',
  'Instagram Caption': '#FDF4FF',
  'TikTok Caption': '#F0FDF4',
  'Facebook Caption': '#EFF6FF',
  'Community Post': '#FFF7ED',
  'LinkedIn Post': '#F0F9FF',
  'YouTube Description': '#FEF2F2',
  'Email Idea': '#F0FDF4',
  'Shorts Script': '#FDF2F8',
  'Demo Guide': '#F5F3FF',
};

export default function PromptVault() {
  const [entries, setEntries] = useState<VaultEntry[]>([]);
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('sr-prompt-vault');
      if (stored) setEntries(JSON.parse(stored));
    } catch {}
  }, []);

  function deleteEntry(id: string) {
    const updated = entries.filter(e => e.id !== id);
    setEntries(updated);
    localStorage.setItem('sr-prompt-vault', JSON.stringify(updated));
  }

  function copyTopic(entry: VaultEntry) {
    navigator.clipboard.writeText(entry.topic).then(() => {
      setCopied(entry.id);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  const filtered = entries.filter(e =>
    e.topic.toLowerCase().includes(search.toLowerCase()) ||
    e.tool.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search saved prompts..."
          className="w-full border border-gray-300 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-400"
          style={{ fontSize: 16 }} />
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg font-medium mb-2">No saved prompts yet</p>
          <p className="text-sm">Topics you generate content for will appear here automatically.</p>
        </div>
      )}

      <div className="space-y-2">
        {filtered.map(entry => (
          <div key={entry.id} className="border border-gray-200 rounded-xl p-4 flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: TOOL_COLORS[entry.tool] ?? '#f3f4f6', color: '#374151' }}>
                  {entry.tool}
                </span>
                <span className="text-xs text-gray-400">{new Date(entry.savedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
              <p className="text-sm text-gray-800 truncate">{entry.topic}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={() => copyTopic(entry)}
                style={{ minHeight: 36, background: copied === entry.id ? '#dcfce7' : '#f3f4f6', color: copied === entry.id ? '#166534' : '#374151' }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium">
                {copied === entry.id ? <Check size={12} /> : <Copy size={12} />}
                {copied === entry.id ? 'Copied' : 'Copy'}
              </button>
              <button onClick={() => deleteEntry(entry.id)}
                className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
