import React, { useState } from 'react';
import { X, Copy, Check, Share2, Crown, Sparkles, Tag, Play } from 'lucide-react';
import { PromptItem, User } from '../types';
import { Button } from './ui/button';

interface PromptModalProps {
  prompt: PromptItem | null;
  onClose: () => void;
  user: User | null;
  onCopy: (text: string, id: string) => void;
  onShare: (promptId: string) => void;
  onOpenPricing: () => void;
}

export const PromptModal: React.FC<PromptModalProps> = ({
  prompt,
  onClose,
  user,
  onCopy,
  onShare,
  onOpenPricing,
}) => {
  const [copied, setCopied] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [enhancedPrompt, setEnhancedPrompt] = useState<string | null>(null);

  if (!prompt) return null;

  const isLocked = prompt.isPremium && user?.role !== 'premium' && user?.role !== 'admin';

  const activePromptText = enhancedPrompt || prompt.prompt;

  const handleCopy = () => {
    if (isLocked) {
      onOpenPricing();
      return;
    }
    onCopy(activePromptText, prompt.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEnhanceWithGemini = async () => {
    try {
      setEnhancing(true);
      const response = await fetch('/api/gemini/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: prompt.title + ' - ' + prompt.prompt,
          style: 'Hyperrealistic Cinematic',
          mediaType: prompt.mediaType,
        }),
      });
      const data = await response.json();
      if (data.prompt) {
        setEnhancedPrompt(data.prompt);
      }
    } catch (e) {
      console.error('Enhance failed:', e);
    } finally {
      setEnhancing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#443832]/85 backdrop-blur-md transition-opacity animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative z-10 w-full max-w-3xl bg-[#5A473F] text-[#E7E1D3] rounded-[28px] border border-[#8A7468]/50 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Top Header */}
        <div className="p-4 sm:p-6 flex items-center justify-between border-b border-[#8A7468]/30">
          <div className="flex items-center gap-3">
            {prompt.isPremium && (
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9A24B] text-[#443832] font-bold text-xs gold-glow">
                <Crown className="w-4 h-4 fill-[#443832]" />
                <span>PREMIUM</span>
              </span>
            )}
            <h2 className="font-extrabold text-lg sm:text-xl text-[#E7E1D3]">
              {prompt.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#E7E1D3]/15 text-[#E7E1D3] transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-6 flex flex-col md:flex-row gap-6 max-h-[75vh] overflow-y-auto">
          {/* Media Preview Column */}
          <div className="w-full md:w-1/2 flex flex-col gap-3">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#443832] border border-[#8A7468]/30">
              <img
                src={prompt.mediaUrl}
                alt={prompt.title}
                className={`w-full h-full object-cover ${
                  isLocked ? 'filter blur-lg opacity-50' : ''
                }`}
              />
              {prompt.mediaType === 'video' && !isLocked && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <div className="w-14 h-14 rounded-full bg-[#E7E1D3]/90 text-[#443832] flex items-center justify-center shadow-2xl cursor-pointer hover:scale-110 transition-transform">
                    <Play className="w-7 h-7 fill-[#443832] ml-1" />
                  </div>
                </div>
              )}
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 pt-2">
              {prompt.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-[#443832]/60 text-xs font-medium text-[#E7E1D3]/80 border border-[#8A7468]/30 flex items-center gap-1"
                >
                  <Tag className="w-3 h-3 text-[#C9A24B]" />
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Prompt Details Column */}
          <div className="w-full md:w-1/2 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#E7E1D3]/60">
                  AI Prompt (100% English)
                </p>
                <button
                  onClick={handleEnhanceWithGemini}
                  disabled={enhancing}
                  className="text-xs font-semibold text-[#C9A24B] hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{enhancing ? 'AI Enhancing...' : 'Enhance with Gemini AI'}</span>
                </button>
              </div>

              {/* Prompt Text Box */}
              <div className="relative p-4 rounded-2xl bg-[#443832]/80 border border-[#8A7468]/40 font-mono text-sm leading-relaxed text-[#E7E1D3] select-all">
                {activePromptText}
                {enhancedPrompt && (
                  <span className="mt-2 block text-[11px] text-[#8FA383] font-sans font-semibold">
                    ✨ Enhanced by Gemini AI model
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 pt-4 border-t border-[#8A7468]/30">
              <Button
                onClick={handleCopy}
                variant={copied ? 'secondary' : 'default'}
                size="lg"
                className={`w-full font-bold text-base flex items-center justify-center gap-2 ${
                  copied ? 'bg-[#8FA383] text-[#443832]' : ''
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-5 h-5 stroke-[3]" />
                    <span>Nusxalandi! (Copied)</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-5 h-5" />
                    <span>Copy Prompt (Nusxalash)</span>
                  </>
                )}
              </Button>

              <div className="flex items-center gap-3">
                <Button
                  onClick={() => onShare(prompt.id)}
                  variant="outline"
                  size="default"
                  className="w-full flex items-center justify-center gap-2"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Ulashish (Share Link)</span>
                </Button>

                {prompt.isPremium && (
                  <Button
                    onClick={onOpenPricing}
                    variant="gold"
                    size="default"
                    className="w-full flex items-center justify-center gap-2"
                  >
                    <Crown className="w-4 h-4 fill-[#443832]" />
                    <span>Pricing</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
