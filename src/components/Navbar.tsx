import React from 'react';
import { Menu, Crown, Share2, User as UserIcon, Sparkles, LogOut, ShieldCheck } from 'lucide-react';
import { Logo } from './Logo';
import { User } from '../types';
import { Button } from './ui/button';

interface NavbarProps {
  onOpenDrawer: () => void;
  onOpenAuth: () => void;
  onOpenPricing: () => void;
  onOpenAIStudio: () => void;
  onSelectHome: () => void;
  onShareLink: () => void;
  user: User | null;
  onLogout: () => void;
  onOpenAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenDrawer,
  onOpenAuth,
  onOpenPricing,
  onOpenAIStudio,
  onSelectHome,
  onShareLink,
  user,
  onLogout,
  onOpenAdmin,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full glass-nav px-4 lg:px-8 py-3 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left Section: Hamburger + Vision Blow Logo */}
        <div className="flex items-center gap-3 md:gap-4">
          <button
            onClick={onOpenDrawer}
            className="p-2.5 rounded-full hover:bg-[#E7E1D3]/15 text-[#E7E1D3] transition-colors cursor-pointer active:scale-95"
            aria-label="Open menu"
            id="nav-hamburger-btn"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div onClick={onSelectHome} className="cursor-pointer" id="nav-logo">
            <Logo />
          </div>
        </div>

        {/* Right Section: AI Studio, Auth, Crown, Share */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* AI Prompt Generator Button */}
          <Button
            onClick={onOpenAIStudio}
            variant="secondary"
            size="sm"
            className="hidden sm:inline-flex items-center gap-2 border-[#E7E1D3]/30 bg-[#6F5A50]/60 hover:bg-[#6F5A50]"
            id="nav-ai-studio-btn"
          >
            <Sparkles className="w-4 h-4 text-[#C9A24B]" />
            <span>AI Studio</span>
          </Button>

          {/* Share Button */}
          <button
            onClick={onShareLink}
            className="p-2.5 rounded-full hover:bg-[#E7E1D3]/15 text-[#E7E1D3] transition-all duration-200 cursor-pointer active:scale-95"
            title="Share page link"
            id="nav-share-btn"
          >
            <Share2 className="w-5 h-5" />
          </button>

          {/* Premium Crown Button */}
          <button
            onClick={onOpenPricing}
            className="p-2.5 rounded-full bg-[#C9A24B]/15 hover:bg-[#C9A24B]/30 text-[#C9A24B] border border-[#C9A24B]/40 transition-all duration-200 cursor-pointer active:scale-95 hover:shadow-[0_0_15px_rgba(201,162,75,0.4)]"
            title="View Premium Pricing"
            id="nav-crown-btn"
          >
            <Crown className="w-5 h-5 fill-[#C9A24B]" />
          </button>

          {/* User Auth state */}
          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-[#8A7468]/40">
              {user.role === 'admin' && (
                <Button
                  onClick={onOpenAdmin}
                  variant="gold"
                  size="sm"
                  className="hidden md:inline-flex items-center gap-1.5 text-xs py-1"
                  id="nav-admin-btn"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin</span>
                </Button>
              )}

              <div className="relative group">
                <button
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#5A473F] border border-[#8A7468]/50 text-[#E7E1D3] hover:bg-[#6F5A50] transition-all cursor-pointer"
                  id="nav-user-menu"
                >
                  <div className="w-7 h-7 rounded-full bg-[#E7E1D3] text-[#443832] flex items-center justify-center font-bold text-xs uppercase">
                    {user.name.slice(0, 2)}
                  </div>
                  <span className="hidden md:inline-block text-xs font-semibold max-w-[100px] truncate">
                    {user.name}
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${
                    user.role === 'admin' 
                      ? 'bg-[#C9A24B] text-[#443832]' 
                      : user.role === 'premium'
                      ? 'bg-[#8FA383] text-[#443832]'
                      : 'bg-[#8A7468]/40 text-[#E7E1D3]'
                  }`}>
                    {user.role}
                  </span>
                </button>

                {/* Dropdown Menu */}
                <div className="absolute right-0 top-full mt-2 w-48 py-2 rounded-2xl glass-panel shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="px-4 py-2 border-b border-[#8A7468]/30">
                    <p className="text-xs text-[#E7E1D3]/60">Logged in as</p>
                    <p className="text-xs font-bold text-[#E7E1D3] truncate">{user.email}</p>
                  </div>
                  {user.role === 'admin' && (
                    <button
                      onClick={onOpenAdmin}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-[#C9A24B] hover:bg-[#E7E1D3]/10 flex items-center gap-2 cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Admin Control Panel
                    </button>
                  )}
                  <button
                    onClick={onLogout}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-[#B36B4A] hover:bg-[#B36B4A]/10 flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Button
              onClick={onOpenAuth}
              variant="default"
              size="sm"
              className="px-5 font-bold shadow-md"
              id="nav-login-btn"
            >
              <UserIcon className="w-4 h-4" />
              <span>Ro'yxatdan o'tish / Kirish</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};
