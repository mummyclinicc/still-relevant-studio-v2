"use client";
import { useState, useEffect } from "react";
import { Copy, Check, ChevronDown, ChevronUp, Search } from "lucide-react";

interface DemoItem {
  id: string;
  title: string;
  category: string;
  overview: string;
  steps: string[];
  tips: string[];
}

const TEAL = '#0D5C6B';

const DEFAULT_DEMOS: DemoItem[] = [
  { id: '1', title: 'Set up a ChatGPT account', category: 'Getting Started', overview: 'Walk viewers through creating their first ChatGPT account on a desktop browser.', steps: ['Go to chatgpt.com in your browser', 'Click "Sign up" — top right corner', 'Enter your email address and click Continue', 'Create a password or sign in with Google', 'Verify your email — check your inbox', 'Complete the short onboarding questions', 'You will land on the main chat screen — ready to start'], tips: ['Use a personal email, not a work one', 'The free plan is plenty for beginners', 'Show the difference between the chat bar and the sidebar'] },
  { id: '2', title: 'Set up a Claude account', category: 'Getting Started', overview: 'Show viewers how to create a free Claude account on claude.ai.', steps: ['Go to claude.ai in your browser', 'Click "Sign up"', 'Enter your email or sign in with Google', 'Verify your email address', 'Choose your plan — free is fine to start', 'You will see the main conversation interface', 'Show how to start a new conversation'], tips: ['Highlight that Claude is different to ChatGPT — both are useful', 'Show the Projects feature for power users', 'Mention that responses can be longer and more nuanced'] },
  { id: '3', title: 'Download the ChatGPT app on iPhone', category: 'Mobile AI', overview: 'Help viewers find and install the official ChatGPT app from the App Store.', steps: ['Open the App Store on iPhone', 'Tap the Search icon at the bottom', 'Type "ChatGPT" and tap Search', 'Look for the official OpenAI app — black and white icon', 'Tap "Get" and authenticate with Face ID or passcode', 'Wait for it to download and install', 'Open the app and sign in with your existing account'], tips: ['Warn about copycat apps — look for "OpenAI" as the developer', 'Show it is free to download', 'Log in rather than creating a new account if they already have one'] },
  { id: '4', title: 'Record a voice memo on iPhone', category: 'iPhone Tools', overview: 'Show how to use the built-in Voice Memos app to record a note or idea.', steps: ['Swipe down from top right to open Control Centre', 'Or find Voice Memos in your apps folder', 'Open Voice Memos', 'Tap the large red record button at the bottom', 'Speak clearly into the phone — hold it naturally', 'Tap the red square to stop recording', 'The memo is saved automatically — tap to rename it'], tips: ['Hold the phone about 20-30cm from your mouth', 'Find a quiet space — background noise reduces quality', 'Show how memos are automatically synced to iCloud'] },
  { id: '5', title: 'Copy a Voice Memo transcript on iPhone', category: 'iPhone Tools', overview: 'Show how iOS automatically transcribes voice memos and how to copy the text.', steps: ['Open Voice Memos', 'Tap on any saved recording', 'Tap the three-dot menu (ellipsis) at top right', 'Look for "View Transcript" — available on iOS 17+', 'The transcript appears below the waveform', 'Press and hold on the text to select', 'Drag handles to select all, then tap Copy'], tips: ['This only works on iOS 17 or later — check Settings > General > About', 'Accuracy is excellent for clear speech', 'Once copied, paste directly into ChatGPT or Claude'] },
  { id: '6', title: 'Upload a file to ChatGPT', category: 'AI Features', overview: 'Demonstrate how to attach a document or image to a ChatGPT conversation.', steps: ['Open ChatGPT on desktop or mobile', 'Start a new conversation', 'Look for the paperclip or attachment icon next to the chat bar', 'Tap or click it and choose your file', 'Select a PDF, Word doc, or image from your device', 'Wait for it to upload — a preview will appear', 'Type your question about the file and press Send'], tips: ['Works best with PDFs, Word docs, and images', 'Ask it to summarise, pull out key points, or explain jargon', 'ChatGPT Plus allows larger files — free plan has limits'] },
  { id: '7', title: 'Use ChatGPT Voice Mode on iPhone', category: 'Mobile AI', overview: 'Show how to have a spoken conversation with ChatGPT using the voice feature.', steps: ['Open the ChatGPT app on your iPhone', 'Tap the headphone or waveform icon — bottom right of chat bar', 'Grant microphone permission if asked', 'Wait for the animated circle to appear — this means it is listening', 'Speak your question clearly', 'ChatGPT will respond in a natural voice', 'Tap the X to end the voice session'], tips: ['Works best with headphones in a quiet space', 'Great for when your hands are busy', 'You can interrupt it by speaking — it will stop and listen'] },
  { id: '8', title: 'Set up a Claude Project', category: 'AI Features', overview: 'Show how to create a Project in Claude to keep related conversations together.', steps: ['Open claude.ai on desktop', 'Look for "Projects" in the left sidebar', 'Click "Create Project"', 'Give it a name — e.g. "My Business Content"', 'Optionally add instructions — what Claude should always know', 'Start a new conversation inside the project', 'All chats in this project share the same context'], tips: ['Great for recurring tasks like content creation or work projects', 'Add instructions like your name, job role, and preferences', 'The AI remembers your preferences across all chats in the project'] },
  { id: '9', title: 'Screen record on iPhone', category: 'iPhone Tools', overview: 'Show how to start and stop a screen recording on iPhone.', steps: ['Go to Settings > Control Centre', 'Add "Screen Recording" if not already there', 'Swipe down from top right to open Control Centre', 'Tap the screen record button — a filled circle icon', 'A 3-second countdown appears', 'Your screen is now recording — a red dot shows in the status bar', 'Swipe down and tap the red dot (or status bar) to stop'], tips: ['Close unnecessary apps before starting', 'The recording saves automatically to Photos', 'To record with audio, press and hold the record button and toggle on microphone'] },
  { id: '10', title: 'Share a file from iPhone to AI', category: 'iPhone Tools', overview: 'Show how to share a document or photo from iPhone directly to an AI app.', steps: ['Find your file in Photos, Files, or any app', 'Tap the Share button (box with arrow pointing up)', 'Scroll through the share sheet to find ChatGPT or Claude', 'If not visible, tap "More" and look for it', 'Tap the app to open the file there', 'The file appears ready to discuss', 'Type your question about it'], tips: ['Install the AI app first — it must be on your phone', 'Works with photos, screenshots, and PDFs', 'PDFs from your email can be shared this way too'] },
  { id: '11', title: 'Scan a document on iPhone', category: 'iPhone Tools', overview: 'Show how to use the iPhone camera to scan a physical document into a PDF.', steps: ['Open the Notes app', 'Create a new note or open an existing one', 'Tap the camera icon above the keyboard', 'Choose "Scan Documents"', 'Hold the phone over the document — it auto-detects the edges', 'Tap the shutter button or wait for auto-capture', 'Tap Save — the scan is added to your note as a PDF'], tips: ['Good lighting makes a big difference — use natural light', 'You can scan multiple pages in one go', 'Share the scanned PDF straight to ChatGPT for analysis'] },
  { id: '12', title: 'Send a photo to AI for analysis', category: 'Mobile AI', overview: 'Show how to take a photo and ask an AI to describe, explain, or analyse it.', steps: ['Open ChatGPT or Claude on your iPhone', 'Start a new conversation', 'Tap the attachment icon or the camera icon in the chat bar', 'Choose "Take Photo" or "Photo Library"', 'Select or take your photo', 'Type your question — e.g. "What is in this image?" or "Can you read the text on this label?"', 'Tap Send and wait for the response'], tips: ['Works brilliantly for reading labels, menus, or handwriting', 'Try it on a photo of a form you need to understand', 'Hold the phone steady for a clear, in-focus image'] },
  { id: '13', title: 'Navigate the Files app on iPhone', category: 'iPhone Tools', overview: 'Help viewers find and open documents in the iPhone Files app.', steps: ['Tap the Files app icon — a blue folder', 'You will see Recents and Browse at the bottom', 'Tap Browse to see all your storage locations', 'Tap "On My iPhone" for locally saved files', 'Tap "iCloud Drive" for cloud files', 'Navigate into folders by tapping them', 'Tap any file to open it — or press and hold for options'], tips: ['Files from email attachments save here', 'You can connect Google Drive or Dropbox in the app too', 'Long-press a file to share it directly to an AI app'] },
  { id: '14', title: 'Access Google Drive on iPhone', category: 'iPhone Tools', overview: 'Show how to open and use Google Drive on an iPhone.', steps: ['Download the Google Drive app from the App Store if needed', 'Open Google Drive', 'Sign in with your Google account', 'Tap "My Drive" to see your files', 'Tap any file to open it in a preview', 'To share to AI — tap the three dots next to the file', 'Choose "Open In" then select your AI app'], tips: ['Sharing directly to ChatGPT or Claude is the fastest workflow', 'Starred files show in the "Starred" tab for quick access', 'You can upload photos from your Camera Roll directly to Drive here'] },
  { id: '15', title: 'Navigate iPhone Settings for AI apps', category: 'Getting Started', overview: 'Show viewers how to find and adjust key settings for AI apps on iPhone.', steps: ['Open the Settings app — the grey gear icon', 'Scroll down to find your AI app (ChatGPT, Claude, etc.)', 'Tap the app name to see its specific settings', 'Check Notifications — turn on if you want alerts', 'Check Microphone — must be ON for voice features', 'Check Photos — allow if you want to share images', 'Go back and check Privacy > Microphone to confirm access'], tips: ['Always check microphone permission if voice mode is not working', 'Photo access is needed to share images to the AI', 'Notifications are optional but useful for reminders'] },
];

export default function DemoLibrary() {
  const [demos, setDemos] = useState<DemoItem[]>([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('sr-demo-library');
    if (stored === null) {
      localStorage.setItem('sr-demo-library', JSON.stringify(DEFAULT_DEMOS));
      setDemos(DEFAULT_DEMOS);
    } else {
      setDemos(JSON.parse(stored));
    }
  }, []);

  const categories = ['All', ...Array.from(new Set(demos.map(d => d.category)))];

  const filtered = demos.filter(d => {
    const matchesSearch = d.title.toLowerCase().includes(search.toLowerCase()) || d.overview.toLowerCase().includes(search.toLowerCase());
    const matchesCat = activeCategory === 'All' || d.category === activeCategory;
    return matchesSearch && matchesCat;
  });

  function copyScript(demo: DemoItem) {
    const text = `${demo.title}\n\n${demo.overview}\n\nSTEPS:\n${demo.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\nFILMING TIPS:\n${demo.tips.map(t => `• ${t}`).join('\n')}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(demo.id);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search demos..."
          className="w-full border border-gray-300 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-400"
          style={{ fontSize: 16 }} />
      </div>

      <div className="flex gap-2 flex-wrap">
        {categories.map(cat => (
          <button key={cat} onClick={() => setActiveCategory(cat)}
            className="px-3 py-1.5 rounded-full text-sm font-medium transition-all"
            style={{ background: activeCategory === cat ? TEAL : '#f3f4f6', color: activeCategory === cat ? 'white' : '#374151', minHeight: 36 }}>
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map(demo => (
          <div key={demo.id} className="border border-gray-200 rounded-xl overflow-hidden">
            <button onClick={() => setExpanded(expanded === demo.id ? null : demo.id)}
              className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
              style={{ minHeight: 52 }}>
              <div>
                <span className="font-semibold text-sm text-gray-800">{demo.title}</span>
                <span className="ml-2 text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#EFF6FF', color: '#1E40AF' }}>{demo.category}</span>
              </div>
              {expanded === demo.id ? <ChevronUp size={16} className="text-gray-500 flex-shrink-0" /> : <ChevronDown size={16} className="text-gray-500 flex-shrink-0" />}
            </button>
            {expanded === demo.id && (
              <div className="p-4 space-y-4">
                <p className="text-sm text-gray-600">{demo.overview}</p>
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Steps</p>
                  <ol className="space-y-1.5">
                    {demo.steps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <span className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold text-white mt-0.5" style={{ background: TEAL }}>{i + 1}</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Filming Tips</p>
                  <ul className="space-y-1">
                    {demo.tips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600"><span className="mt-0.5">•</span>{tip}</li>
                    ))}
                  </ul>
                </div>
                <button onClick={() => copyScript(demo)}
                  style={{ minHeight: 36, background: copied === demo.id ? '#dcfce7' : TEAL, color: copied === demo.id ? '#166534' : 'white' }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all">
                  {copied === demo.id ? <Check size={14} /> : <Copy size={14} />}
                  {copied === demo.id ? 'Copied' : 'Copy Script'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
