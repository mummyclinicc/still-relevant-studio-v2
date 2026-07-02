"use client";
import { useState } from "react";
import {
  FileText, PenTool, Zap, Type, Image, MousePointer,
  Camera, Video, Share2, Users, Briefcase,
  PlayCircle, Mail, Film, Monitor, BookOpen, Library, Archive,
  Settings, Menu, ChevronRight
} from "lucide-react";
import { useBrandVoice } from "@/context/BrandVoiceContext";
import ContentBrief from "@/components/tools/ContentBrief";
import ScriptWriter from "@/components/tools/ScriptWriter";
import HookGenerator from "@/components/tools/HookGenerator";
import TitleGenerator from "@/components/tools/TitleGenerator";
import ThumbnailBrief from "@/components/tools/ThumbnailBrief";
import CtaGenerator from "@/components/tools/CtaGenerator";
import InstagramCaption from "@/components/tools/InstagramCaption";
import TikTokCaption from "@/components/tools/TikTokCaption";
import FacebookCaption from "@/components/tools/FacebookCaption";
import CommunityPost from "@/components/tools/CommunityPost";
import LinkedInPost from "@/components/tools/LinkedInPost";
import YouTubeDescription from "@/components/tools/YouTubeDescription";
import EmailIdea from "@/components/tools/EmailIdea";
import ShortsScript from "@/components/tools/ShortsScript";
import Teleprompter from "@/components/tools/Teleprompter";
import DemoGuide from "@/components/tools/DemoGuide";
import PromptVault from "@/components/tools/PromptVault";
import DemoLibrary from "@/components/tools/DemoLibrary";
import PackHistory from "@/components/tools/PackHistory";
import BrandVoiceSettings from "@/components/tools/BrandVoiceSettings";

type ToolId =
  | 'content-brief' | 'script-writer' | 'hook-generator' | 'title-generator'
  | 'thumbnail-brief' | 'cta-generator'
  | 'instagram-caption' | 'tiktok-caption' | 'facebook-caption' | 'community-post' | 'linkedin-post'
  | 'youtube-description' | 'email-idea' | 'shorts-script'
  | 'teleprompter' | 'demo-guide'
  | 'prompt-vault' | 'demo-library' | 'pack-history'
  | 'brand-voice';

interface Tool {
  id: ToolId;
  label: string;
  icon: React.ComponentType<{ size?: number | string; className?: string }>;
  component: React.ComponentType;
}

const SECTIONS = [
  { label: 'GENERATE', tools: [
    { id: 'content-brief' as ToolId, label: 'Content Brief', icon: FileText, component: ContentBrief },
    { id: 'script-writer' as ToolId, label: 'Script Writer', icon: PenTool, component: ScriptWriter },
    { id: 'hook-generator' as ToolId, label: 'Hook Generator', icon: Zap, component: HookGenerator },
    { id: 'title-generator' as ToolId, label: 'Title Generator', icon: Type, component: TitleGenerator },
    { id: 'thumbnail-brief' as ToolId, label: 'Thumbnail Brief', icon: Image, component: ThumbnailBrief },
    { id: 'cta-generator' as ToolId, label: 'CTA Generator', icon: MousePointer, component: CtaGenerator },
  ]},
  { label: 'CREATE SOCIAL', tools: [
    { id: 'instagram-caption' as ToolId, label: 'Instagram Caption', icon: Camera, component: InstagramCaption },
    { id: 'tiktok-caption' as ToolId, label: 'TikTok Caption', icon: Video, component: TikTokCaption },
    { id: 'facebook-caption' as ToolId, label: 'Facebook Caption', icon: Share2, component: FacebookCaption },
    { id: 'community-post' as ToolId, label: 'Community Post', icon: Users, component: CommunityPost },
    { id: 'linkedin-post' as ToolId, label: 'LinkedIn Post', icon: Briefcase, component: LinkedInPost },
  ]},
  { label: 'REPURPOSE', tools: [
    { id: 'youtube-description' as ToolId, label: 'YouTube Description', icon: PlayCircle, component: YouTubeDescription },
    { id: 'email-idea' as ToolId, label: 'Email Idea', icon: Mail, component: EmailIdea },
    { id: 'shorts-script' as ToolId, label: 'Shorts Script', icon: Film, component: ShortsScript },
  ]},
  { label: 'RECORD', tools: [
    { id: 'teleprompter' as ToolId, label: 'Teleprompter', icon: Monitor, component: Teleprompter },
    { id: 'demo-guide' as ToolId, label: 'Demo Guide', icon: BookOpen, component: DemoGuide },
  ]},
  { label: 'LIBRARY', tools: [
    { id: 'prompt-vault' as ToolId, label: 'Prompt Vault', icon: Archive, component: PromptVault },
    { id: 'demo-library' as ToolId, label: 'Demo Library', icon: Library, component: DemoLibrary },
    { id: 'pack-history' as ToolId, label: 'Pack History', icon: FileText, component: PackHistory },
  ]},
];

const SETTINGS_TOOL: Tool = { id: 'brand-voice', label: 'Brand Voice', icon: Settings, component: BrandVoiceSettings };
const TEAL = '#0D5C6B';
const GOLD = '#F5C842';

export default function Home() {
  const [activeTool, setActiveTool] = useState<ToolId>('content-brief');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { brandVoice } = useBrandVoice();

  const allTools = [...SECTIONS.flatMap(s => s.tools), SETTINGS_TOOL];
  const ActiveComponent = allTools.find(t => t.id === activeTool)?.component ?? ContentBrief;
  const activeLabel = allTools.find(t => t.id === activeTool)?.label ?? 'Content Brief';
  const brandActive = !!brandVoice.apiKey;

  function selectTool(id: ToolId) {
    setActiveTool(id);
    setSidebarOpen(false);
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full" style={{ background: TEAL }}>
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ background: GOLD, color: TEAL }}>SR</div>
          <div>
            <div className="text-white font-bold text-sm leading-tight">Still Relevant</div>
            <div className="text-white/60 text-xs">Studio</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto p-4 space-y-6">
        {SECTIONS.map(section => (
          <div key={section.label}>
            <div className="text-white/40 text-xs font-semibold tracking-widest mb-2 px-2">{section.label}</div>
            <div className="space-y-0.5">
              {section.tools.map(tool => {
                const active = activeTool === tool.id;
                return (
                  <button key={tool.id} onClick={() => selectTool(tool.id)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all"
                    style={{ background: active ? GOLD : 'transparent', color: active ? TEAL : 'rgba(255,255,255,0.85)' }}>
                    <tool.icon size={15} />
                    <span className="text-sm font-medium">{tool.label}</span>
                    {active && <ChevronRight size={12} className="ml-auto" />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <div className="border-t border-white/10 pt-4">
          <div className="text-white/40 text-xs font-semibold tracking-widest mb-2 px-2">SETTINGS</div>
          <button onClick={() => selectTool('brand-voice')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all"
            style={{ background: activeTool === 'brand-voice' ? GOLD : 'transparent', color: activeTool === 'brand-voice' ? TEAL : 'rgba(255,255,255,0.85)' }}>
            <Settings size={15} />
            <span className="text-sm font-medium">Brand Voice</span>
          </button>
        </div>
      </nav>
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-2 px-2">
          <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: brandActive ? '#22c55e' : '#f59e0b' }} />
          <span className="text-xs" style={{ color: brandActive ? '#86efac' : '#fcd34d' }}>
            {brandActive ? 'Brand voice active' : 'Set up Brand Voice'}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      <div className="hidden md:flex w-60 flex-col flex-shrink-0"><SidebarContent /></div>
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="w-64 flex-shrink-0"><SidebarContent /></div>
          <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center gap-4 px-4 md:px-8 py-4 border-b border-gray-100 flex-shrink-0">
          <button className="md:hidden p-2 rounded-lg hover:bg-gray-100" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
          <h1 className="text-lg font-semibold text-gray-900">{activeLabel}</h1>
          {activeTool === 'content-brief' && (
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#FEF3C7', color: '#92400E' }}>Headline Tool</span>
          )}
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-4 md:px-8 py-6"><ActiveComponent /></div>
        </div>
      </div>
    </div>
  );
}
