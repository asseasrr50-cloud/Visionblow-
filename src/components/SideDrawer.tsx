import React from 'react';
import {
  X,
  Crown,
  User as UserIcon,
  ShieldCheck,
  Image as ImageIcon,
  Sparkles,
  Repeat,
  Clapperboard,
  Video,
  RefreshCw,
  FolderKanban,
  Sparkle,
} from 'lucide-react';
import { Category, User } from '../types';
import { Logo } from './Logo';

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  activeCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  onOpenPricing: () => void;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
  onOpenAIStudio: () => void;
  user: User | null;
}

export const SideDrawer: React.FC<SideDrawerProps> = ({
  isOpen,
  onClose,
  categories,
  activeCategoryId,
  onSelectCategory,
  onOpenPricing,
  onOpenAuth,
  onOpenAdmin,
  onOpenAIStudio,
  user,
}) => {
  if (!isOpen) return null;

  const getCategoryIcon = (slug: string) => {
    switch (slug) {
      case 'image-to-prompt':
        return <ImageIcon className="w-5 h-5" />;
      case 'prompt-to-image':
        return <Sparkles className="w-5 h-5 text-[#C9A24B]" />;
      case 'image-to-image':
        return <Repeat className="w-5 h-5" />;
      case 'video-to-prompt':
        return <Clapperboard className="w-5 h-5" />;
      case 'prompt-to-video':
        return <Video className="w-5 h-5 text-[#C9A24B]" />;
      case 'video-to-video':
        return <RefreshCw className="w-5 h-5" />;
      default:
        return <FolderKanban className="w-5 h-5" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#443832]/80 backdrop-blur-md transition-opacity animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Drawer content sliding from left */}
      <div className="relative z-10 w-full max-w-xs sm:max-w-sm bg-[#5A473F] text-[#E7E1D3] h-full shadow-2xl flex flex-col justify-between border-r border-[#8A7468]/40 animate-in slide-in-from-left duration-300">
        <div className="p-6 overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between pb-6 border-b border-[#8A7468]/30">
            <div onClick={onClose}>
              <Logo />
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-[#E7E1D3]/10 text-[#E7E1D3] transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Navigation Items */}
          <div className="mt-6 flex flex-col gap-1">
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[#E7E1D3]/50 mb-2">
              Kategoriyalar (Categories)
            </p>

            {/* All Prompts item */}
            <button
              onClick={() => {
                onSelectCategory(null);
                onClose();
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-medium text-sm transition-all duration-200 cursor-pointer ${
                activeCategoryId === null
                  ? 'bg-[#E7E1D3] text-[#443832] font-bold shadow-md'
                  : 'hover:bg-[#E7E1D3]/10 text-[#E7E1D3]'
              }`}
            >
              <Sparkle className="w-5 h-5" />
              <span>Barcha Promptlar (All Prompts)</span>
            </button>

            {/* Dynamic categories from state */}
            {categories
              .sort((a, b) => a.order - b.order)
              .map((cat) => {
                const isActive = activeCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      onSelectCategory(cat.id);
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl font-medium text-sm transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#E7E1D3] text-[#443832] font-bold shadow-md'
                        : 'hover:bg-[#E7E1D3]/10 text-[#E7E1D3]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {getCategoryIcon(cat.slug)}
                      <span>{cat.name}</span>
                    </div>
                  </button>
                );
              })}

            <div className="my-4 border-t border-[#8A7468]/40" />

            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[#E7E1D3]/50 mb-2">
              Sozlamalar va Obuna
            </p>

            {/* AI Studio trigger */}
            <button
              onClick={() => {
                onOpenAIStudio();
                onClose();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-medium text-sm text-[#E7E1D3] hover:bg-[#E7E1D3]/10 transition-colors cursor-pointer"
            >
              <Sparkles className="w-5 h-5 text-[#C9A24B]" />
              <span>AI Prompt & Audio Studio</span>
            </button>

            {/* Pricing / Crown */}
            <button
              onClick={() => {
                onOpenPricing();
                onClose();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold text-sm text-[#C9A24B] hover:bg-[#C9A24B]/15 transition-colors cursor-pointer"
            >
              <Crown className="w-5 h-5 fill-[#C9A24B]" />
              <span>Tariflar / Premium obuna</span>
            </button>

            {/* Account / Login */}
            <button
              onClick={() => {
                onOpenAuth();
                onClose();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-medium text-sm text-[#E7E1D3] hover:bg-[#E7E1D3]/10 transition-colors cursor-pointer"
            >
              <UserIcon className="w-5 h-5" />
              <span>{user ? `Profil (${user.name})` : 'Ro\'yxatdan o\'tish / Kirish'}</span>
            </button>

            {/* Admin panel if admin */}
            {user?.role === 'admin' && (
              <button
                onClick={() => {
                  onOpenAdmin();
                  onClose();
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm text-[#443832] bg-[#C9A24B] hover:bg-[#E6C36E] transition-all cursor-pointer shadow-lg mt-2"
              >
                <ShieldCheck className="w-5 h-5" />
                <span>Admin Panel</span>
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-[#8A7468]/30 text-xs text-[#E7E1D3]/50 flex flex-col gap-1">
          <p className="font-semibold text-[#E7E1D3]/80">Vision Blow Platform v2.0</p>
          <p>© 2026 Vision Blow. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};
