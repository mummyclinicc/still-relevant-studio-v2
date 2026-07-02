"use client";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { BrandVoice, DEFAULT_BRAND_VOICE } from "@/lib/brandVoice";

interface BrandVoiceContextType {
  brandVoice: BrandVoice;
  updateBrandVoice: (bv: BrandVoice) => void;
  resetToDefault: () => void;
}

const BrandVoiceContext = createContext<BrandVoiceContextType>({
  brandVoice: DEFAULT_BRAND_VOICE,
  updateBrandVoice: () => {},
  resetToDefault: () => {},
});

export function BrandVoiceProvider({ children }: { children: ReactNode }) {
  const [brandVoice, setBrandVoice] = useState<BrandVoice>(DEFAULT_BRAND_VOICE);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('sr-brand-voice');
      if (stored) setBrandVoice({ ...DEFAULT_BRAND_VOICE, ...JSON.parse(stored) });
    } catch {}
  }, []);

  function updateBrandVoice(bv: BrandVoice) {
    setBrandVoice(bv);
    localStorage.setItem('sr-brand-voice', JSON.stringify(bv));
  }

  function resetToDefault() {
    setBrandVoice(DEFAULT_BRAND_VOICE);
    localStorage.removeItem('sr-brand-voice');
  }

  return (
    <BrandVoiceContext.Provider value={{ brandVoice, updateBrandVoice, resetToDefault }}>
      {children}
    </BrandVoiceContext.Provider>
  );
}

export function useBrandVoice() { return useContext(BrandVoiceContext); }
