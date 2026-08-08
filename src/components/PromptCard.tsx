import React, { useState } from 'react';
import { Copy, Check, Crown, Lock, Play, Sparkles } from 'lucide-react';
import { PromptItem, User } from '../types';

interface PromptCardProps {
  prompt: PromptItem;
  user: User | null;
  onCopy: (promptText: string, id: string) => void;
  onCardClick: (prompt: PromptItem) => void;
  onOpenPricing: () => void;
}

export const PromptCard: React.FC<PromptCardProps> = ({
  prompt,
  user,
  onCopy,
  onCardClick,
  onOpenPricing,
}) => {
  const [copied, setCopied] = useState(false);

  const isLocked = prompt.isPremium && user?.role !== 'premium' && user?.role !== 'admin';

  const handleCopyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLocked) {
      onOpenPricing();
      return;
    }
    onCopy(prompt.prompt, prompt.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      onClick={() => onCardClick(prompt)}
      className="group relative flex flex-col rounded-[22px] overflow-hidden bg-[#5A473F] border border-[#8A7468]/30 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:border-[#E7E1D3]/40 cursor-pointer soft-shadow"
      id={`prompt-card-${prompt.id}`}
    >
      {/* Media Container */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#443832]">
        <img
          src={prompt.mediaUrl}
          alt={prompt.title}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
            isLocked ? 'filter blur-md scale-105 opacity-60' : ''
          }`}
        />

        {/* Video Type Badge */}
        {prompt.mediaType === 'video' && !isLocked && (
          <div className="absolute top-3 left-3 bg-[#443832]/80 backdrop-blur-md px-2.5 py-1 rounded-full text-xs text-[#E7E1D3] font-medium flex items-center gap-1.5 border border-[#8A7468]/40">
            <Play className="w-3.5 h-3.5 fill-[#E7E1D3]" />
            <span>Video</span>
          </div>
        )}

        {/* Premium Gold Crown Badge */}
        {prompt.isPremium && (
          <div className="absolute top-3 right-3 bg-[#C9A24B] text-[#443832] p-2 rounded-full font-bold shadow-lg flex items-center justify-center gold-glow">
            <Crown className="w-4 h-4 fill-[#443832]" />
          </div>
        )}

        {/* Locked Overlay for Free Users on Premium Content */}
        {isLocked && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#443832]/70 backdrop-blur-md p-4 text-center">
            <div className="w-12 h-12 rounded-full bg-[#C9A24B]/20 border border-[#C9A24B] flex items-center justify-center text-[#C9A24B] mb-2 gold-glow">
              <Lock className="w-6 h-6" />
            </div>
            <p className="text-xs font-bold text-[#E7E1D3] uppercase tracking-wider">
              Premium Prompt
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenPricing();
              }}
              className="mt-3 px-4 py-1.5 rounded-full bg-[#C9A24B] text-[#443832] font-bold text-xs hover:bg-[#E6C36E] transition-all cursor-pointer shadow-md"
            >
              Obuna Boshlash (Upgrade)
            </button>
          </div>
        )}

        {/* Bottom Fade-Out Gradient Overlay */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#443832] via-[#443832]/80 to-transparent pointer-events-none" />

        {/* Text & Content Overlay on Card */}
        <div className="absolute bottom-0 inset-x-0 p-4 flex flex-col gap-2 z-10">
          {/* Title */}
          <h3 className="font-extrabold text-sm sm:text-base text-[#E7E1D3] line-clamp-1 group-hover:text-white transition-colors">
            {prompt.title}
          </h3>

          {/* Truncated English Prompt Text */}
          <p className="text-xs text-[#E7E1D3]/80 line-clamp-2 leading-snug font-sans italic">
            "{prompt.prompt}"
          </p>

          {/* Action Row */}
          <div className="flex items-center justify-between pt-2 border-t border-[#8A7468]/30 mt-1">
            <span className="text-[11px] font-medium text-[#E7E1D3]/50 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#C9A24B]" />
              {prompt.copiesCount} copies
            </span>

            {/* Copy Button */}
            <button
              onClick={handleCopyClick}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-300 cursor-pointer active:scale-95 ${
                copied
                  ? 'bg-[#8FA383] text-[#443832] shadow-[0_0_12px_rgba(143,163,131,0.6)]'
                  : 'bg-[#E7E1D3] text-[#443832] hover:bg-white hover:shadow-md'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>✓ Nusxalandi</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
