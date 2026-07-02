"use client";
import { useState, useEffect } from "react";
import { Copy, Check, ChevronDown, ChevronUp } from "lucide-react";
import { useBrandVoice } from "@/context/BrandVoiceContext";
import { buildBrandVoiceSystemPrompt } from "@/lib/brandVoice";
import { usePersistedOutput } from "@/hooks/usePersistedOutput";

const TEAL = '#0D5C6B';
const GOLD = '#F5C842';
const LOADING_MESSAGES = ["Writing your content...", "Injecting your brand voice...", "Crafting something brilliant...", "Almost there..."];

interface PackData {
  contentStrategy?: { audience?: string; objective?: string; platformRecommendations?: string[]; seriesSuggestion?: string; playlistSuggestion?: string };
  titles?: { youtube?: string[]; shorts?: string[] };
  hooks?: string[];
  script?: string;
  demoPlan?: string;
  recordingChecklist?: string[];
  voiceover?: string;
  onScreenText?: string;
  thumbnail?: { headline?: string; concept?: string; emotion?: string };
  cta?: string;
  youtubeDescription?: string;
  socialCaptions?: { instagram?: string; tiktok?: string; facebook?: string; communityPost?: string; emailIdea?: string; linkedin?: string };
  hashtags?: { youtube?: string[]; instagram?: string[]; tiktok?: string[] };
  followUpContent?: { part2?: string; part3?: string; longForm?: string; newsletter?: string };
}

function CopyBtn({ text, id, copied, onCopy }: { text: string; id: string; copied: string | null; onCopy: (t: string, id: string) => void }) {
  return (
    <button onClick={() => onCopy(text, id)} style={{ minHeight: 36, background: copied === id ? '#dcfce7' : '#f3f4f6', color: copied === id ? '#166534' : '#374151' }}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex-shrink-0">
      {copied === id ? <Check size={12} /> : <Copy size={12} />}
      {copied === id ? 'Copied' : 'Copy'}
    </button>
  );
}

function Card({ title, id, children, copyText, copied, onCopy, defaultOpen = false }: { title: string; id: string; children: React.ReactNode; copyText: string; copied: string | null; onCopy: (t: string, id: string) => void; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button onClick={() => setOpen(!open)} style={{ minHeight: 48 }}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors">
        <span className="font-semibold text-sm text-gray-800">{title}</span>
        <div className="flex items-center gap-2">
          <CopyBtn text={copyText} id={id} copied={copied} onCopy={onCopy} />
          {open ? <ChevronUp size={16} className="text-gray-500" /> : <ChevronDown size={16} className="text-gray-500" />}
        </div>
      </button>
      {open && <div className="p-4">{children}</div>}
    </div>
  );
}

export default function ContentBrief() {
  const { brandVoice } = useBrandVoice();
  const [topic, persistTopic] = usePersistedOutput('sr-output-content-brief-topic', '');
  const [pack, persistPack] = usePersistedOutput<PackData | null>('sr-output-content-brief', null);
  const [rawResult, persistRawResult] = usePersistedOutput('sr-output-content-brief-raw', '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState<string | null>(null);
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => setMsgIdx(i => (i + 1) % LOADING_MESSAGES.length), 3000);
    return () => clearInterval(interval);
  }, [loading]);

  function copyText(text: string, key: string) {
    navigator.clipboard.writeText(text).then(() => { setCopied(key); setTimeout(() => setCopied(null), 2000); });
  }

  async function generate() {
    if (!topic.trim()) return;
    setLoading(true); setError(''); persistPack(null); persistRawResult('');
    const userPrompt = `Generate a complete Production Pack for this topic: "${topic}"

Return ONLY valid JSON. No markdown, no explanation. The JSON must match this exact structure:
{
  "contentStrategy": { "audience": "", "objective": "", "platformRecommendations": [], "seriesSuggestion": "", "playlistSuggestion": "" },
  "titles": { "youtube": ["","","","",""], "shorts": ["","","","",""] },
  "hooks": ["","","","",""],
  "script": "",
  "demoPlan": "",
  "recordingChecklist": [],
  "voiceover": "",
  "onScreenText": "",
  "thumbnail": { "headline": "", "concept": "", "emotion": "" },
  "cta": "",
  "youtubeDescription": "",
  "socialCaptions": { "instagram": "", "tiktok": "", "facebook": "", "communityPost": "", "emailIdea": "", "linkedin": "" },
  "hashtags": { "youtube": [], "instagram": [], "tiktok": [] },
  "followUpContent": { "part2": "", "part3": "", "longForm": "", "newsletter": "" }
}
Rules: British English. Warm, practical. Script needs [PAUSE] and [SHOW SCREEN] markers. Optimised for adults 40+.`;

    try {
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemPrompt: buildBrandVoiceSystemPrompt(brandVoice), userPrompt, apiKey: brandVoice.apiKey, provider: brandVoice.provider, model: brandVoice.model, maxTokens: 8192 }) });
      const data = await res.json() as { result?: string; error?: string };
      if (data.error) throw new Error(data.error);
      const text = data.result ?? '';

      const vaultKey = 'sr-prompt-vault';
      const ev = JSON.parse(localStorage.getItem(vaultKey) || '[]') as unknown[];
      localStorage.setItem(vaultKey, JSON.stringify([{ id: Date.now().toString(), tool: 'Content Brief', topic, savedAt: new Date().toISOString() }, ...ev].slice(0, 200)));

      try {
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : text) as PackData;
        persistPack(parsed);
        const hk = 'sr-pack-history';
        const eh = JSON.parse(localStorage.getItem(hk) || '[]') as unknown[];
        localStorage.setItem(hk, JSON.stringify([{ id: Date.now().toString(), topic, savedAt: new Date().toISOString(), data: parsed }, ...eh].slice(0, 50)));
      } catch { persistRawResult(text); }
    } catch (e: unknown) { setError(e instanceof Error ? e.message : 'Something went wrong'); }
    finally { setLoading(false); }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl p-6 border-2" style={{ borderColor: GOLD, background: '#FFFBEB' }}>
        <p className="text-sm text-amber-700 font-medium mb-4">The complete content machine — one topic, 19 outputs</p>
        <label className="block text-sm font-semibold text-gray-800 mb-2">What do you want to teach today?</label>
        <textarea value={topic} onChange={e => persistTopic(e.target.value)}
          placeholder="e.g. How to use ChatGPT to summarise a long document on your phone"
          className="w-full border border-gray-300 rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-amber-400"
          rows={3} style={{ fontSize: 16 }} />
        <button onClick={generate} disabled={loading || !topic.trim()}
          className="mt-4 w-full py-4 rounded-xl font-bold text-base transition-all disabled:opacity-50"
          style={{ background: GOLD, color: TEAL, minHeight: 56 }}>
          {loading ? 'Generating...' : 'Generate Full Pack'}
        </button>
      </div>

      {loading && (
        <div className="flex items-center gap-3 py-8 text-gray-500">
          <div className="w-5 h-5 border-2 border-gray-200 rounded-full animate-spin" style={{ borderTopColor: TEAL }} />
          <span className="text-sm">{LOADING_MESSAGES[msgIdx]}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <p className="font-semibold mb-1">Error</p><p>{error}</p>
          <button onClick={generate} className="mt-2 text-red-600 underline">Try again</button>
        </div>
      )}

      {rawResult && (
        <Card title="Raw Output" id="raw" copyText={rawResult} copied={copied} onCopy={copyText} defaultOpen>
          <pre className="text-xs text-gray-700 whitespace-pre-wrap">{rawResult}</pre>
        </Card>
      )}

      {pack && (
        <div className="space-y-3">
          {pack.contentStrategy && (
            <Card title="1. Content Strategy" id="strategy" defaultOpen
              copyText={`Audience: ${pack.contentStrategy.audience}\nObjective: ${pack.contentStrategy.objective}\nPlatforms: ${pack.contentStrategy.platformRecommendations?.join(', ')}\nSeries: ${pack.contentStrategy.seriesSuggestion}\nPlaylist: ${pack.contentStrategy.playlistSuggestion}`}
              copied={copied} onCopy={copyText}>
              <div className="space-y-2 text-sm text-gray-700">
                <p><strong>Audience:</strong> {pack.contentStrategy.audience}</p>
                <p><strong>Objective:</strong> {pack.contentStrategy.objective}</p>
                <p><strong>Platforms:</strong> {pack.contentStrategy.platformRecommendations?.join(', ')}</p>
                <p><strong>Series:</strong> {pack.contentStrategy.seriesSuggestion}</p>
                <p><strong>Playlist:</strong> {pack.contentStrategy.playlistSuggestion}</p>
              </div>
            </Card>
          )}
          {pack.titles?.youtube && (
            <Card title="2. YouTube Titles" id="yt-titles" defaultOpen copyText={pack.titles.youtube.map((t, i) => `${i + 1}. ${t}`).join('\n')} copied={copied} onCopy={copyText}>
              <ol className="space-y-2">{pack.titles.youtube.map((t, i) => <li key={i} className="flex items-start gap-2 text-sm text-gray-700"><span className="font-bold text-gray-400 w-4 flex-shrink-0">{i + 1}.</span>{t}</li>)}</ol>
            </Card>
          )}
          {pack.titles?.shorts && (
            <Card title="3. Shorts Titles" id="shorts-titles" defaultOpen copyText={pack.titles.shorts.map((t, i) => `${i + 1}. ${t}`).join('\n')} copied={copied} onCopy={copyText}>
              <ol className="space-y-2">{pack.titles.shorts.map((t, i) => <li key={i} className="flex items-start gap-2 text-sm text-gray-700"><span className="font-bold text-gray-400 w-4 flex-shrink-0">{i + 1}.</span>{t}</li>)}</ol>
            </Card>
          )}
          {pack.hooks && (
            <Card title="4. Hooks" id="hooks" defaultOpen copyText={pack.hooks.map((h, i) => `${i + 1}. ${h}`).join('\n')} copied={copied} onCopy={copyText}>
              <ol className="space-y-2">{pack.hooks.map((h, i) => <li key={i} className="flex items-start gap-2 text-sm text-gray-700"><span className="font-bold text-gray-400 w-4 flex-shrink-0">{i + 1}.</span>{h}</li>)}</ol>
            </Card>
          )}
          {pack.script && <Card title="5. Script" id="script" copyText={pack.script} copied={copied} onCopy={copyText}><pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans">{pack.script}</pre></Card>}
          {pack.demoPlan && <Card title="6. Demo Plan" id="demo-plan" copyText={pack.demoPlan} copied={copied} onCopy={copyText}><pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans">{pack.demoPlan}</pre></Card>}
          {pack.recordingChecklist && (
            <Card title="7. Recording Checklist" id="checklist" copyText={pack.recordingChecklist.map(i => `• ${i}`).join('\n')} copied={copied} onCopy={copyText}>
              <ul className="space-y-1.5">{pack.recordingChecklist.map((item, i) => <li key={i} className="flex items-start gap-2 text-sm text-gray-700"><span className="mt-0.5">•</span>{item}</li>)}</ul>
            </Card>
          )}
          {pack.voiceover && <Card title="8. Voiceover" id="voiceover" copyText={pack.voiceover} copied={copied} onCopy={copyText}><p className="text-sm text-gray-700">{pack.voiceover}</p></Card>}
          {pack.onScreenText && <Card title="9. On-Screen Text" id="onscreen" copyText={pack.onScreenText} copied={copied} onCopy={copyText}><p className="text-sm text-gray-700">{pack.onScreenText}</p></Card>}
          {pack.thumbnail && (
            <Card title="10. Thumbnail" id="thumbnail" copyText={`Headline: ${pack.thumbnail.headline}\nConcept: ${pack.thumbnail.concept}\nEmotion: ${pack.thumbnail.emotion}`} copied={copied} onCopy={copyText}>
              <div className="space-y-2 text-sm text-gray-700">
                <p><strong>Headline:</strong> {pack.thumbnail.headline}</p>
                <p><strong>Concept:</strong> {pack.thumbnail.concept}</p>
                <p><strong>Emotion:</strong> {pack.thumbnail.emotion}</p>
              </div>
            </Card>
          )}
          {pack.cta && <Card title="11. CTA" id="cta" copyText={pack.cta} copied={copied} onCopy={copyText}><p className="text-sm text-gray-700">{pack.cta}</p></Card>}
          {pack.youtubeDescription && <Card title="12. YouTube Description" id="yt-desc" copyText={pack.youtubeDescription} copied={copied} onCopy={copyText}><pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans">{pack.youtubeDescription}</pre></Card>}
          {pack.socialCaptions?.instagram && <Card title="13. Instagram Caption" id="ig" copyText={pack.socialCaptions.instagram} copied={copied} onCopy={copyText}><p className="text-sm text-gray-700 whitespace-pre-wrap">{pack.socialCaptions.instagram}</p></Card>}
          {pack.socialCaptions?.tiktok && <Card title="14. TikTok Caption" id="tt" copyText={pack.socialCaptions.tiktok} copied={copied} onCopy={copyText}><p className="text-sm text-gray-700 whitespace-pre-wrap">{pack.socialCaptions.tiktok}</p></Card>}
          {pack.socialCaptions?.facebook && <Card title="15. Facebook Caption" id="fb" copyText={pack.socialCaptions.facebook} copied={copied} onCopy={copyText}><p className="text-sm text-gray-700 whitespace-pre-wrap">{pack.socialCaptions.facebook}</p></Card>}
          {pack.socialCaptions?.communityPost && <Card title="16. Community Post" id="community" copyText={pack.socialCaptions.communityPost} copied={copied} onCopy={copyText}><p className="text-sm text-gray-700 whitespace-pre-wrap">{pack.socialCaptions.communityPost}</p></Card>}
          {pack.socialCaptions?.emailIdea && <Card title="17. Email Idea" id="email-brief" copyText={pack.socialCaptions.emailIdea} copied={copied} onCopy={copyText}><p className="text-sm text-gray-700 whitespace-pre-wrap">{pack.socialCaptions.emailIdea}</p></Card>}
          {pack.hashtags && (
            <Card title="18. Hashtags" id="hashtags" copyText={`YouTube: ${pack.hashtags.youtube?.join(' ')}\nInstagram: ${pack.hashtags.instagram?.join(' ')}\nTikTok: ${pack.hashtags.tiktok?.join(' ')}`} copied={copied} onCopy={copyText}>
              <div className="space-y-2 text-sm text-gray-700">
                <p><strong>YouTube:</strong> {pack.hashtags.youtube?.join(' ')}</p>
                <p><strong>Instagram:</strong> {pack.hashtags.instagram?.join(' ')}</p>
                <p><strong>TikTok:</strong> {pack.hashtags.tiktok?.join(' ')}</p>
              </div>
            </Card>
          )}
          {pack.followUpContent && (
            <Card title="19. Follow-Up Content Ideas" id="followup" copyText={`Part 2: ${pack.followUpContent.part2}\nPart 3: ${pack.followUpContent.part3}\nLong Form: ${pack.followUpContent.longForm}\nNewsletter: ${pack.followUpContent.newsletter}`} copied={copied} onCopy={copyText}>
              <div className="space-y-2 text-sm text-gray-700">
                <p><strong>Part 2:</strong> {pack.followUpContent.part2}</p>
                <p><strong>Part 3:</strong> {pack.followUpContent.part3}</p>
                <p><strong>Long Form:</strong> {pack.followUpContent.longForm}</p>
                <p><strong>Newsletter:</strong> {pack.followUpContent.newsletter}</p>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

