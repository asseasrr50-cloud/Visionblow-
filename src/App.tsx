import React, { useState, useEffect } from 'react';
import {
  Search,
  Sparkles,
  Filter,
  Crown,
  Grid,
  Check,
  Share2,
  Lock,
} from 'lucide-react';
import { store } from './lib/store';
import { AppState, PromptItem, User } from './types';
import { Navbar } from './components/Navbar';
import { SideDrawer } from './components/SideDrawer';
import { PromptCard } from './components/PromptCard';
import { PromptModal } from './components/PromptModal';
import { AuthModal } from './components/AuthModal';
import { PricingModal } from './components/PricingModal';
import { AdminPanel } from './components/AdminPanel';
import { AIPromptStudio } from './components/AIPromptStudio';
import { ToastContainer, ToastMessage } from './components/Toast';
import { Button } from './components/ui/button';

export default function App() {
  const [appState, setAppState] = useState<AppState>(store.getState());
  const [currentUser, setCurrentUser] = useState<User | null>(store.getCurrentUser());

  // UI Navigation state
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | 'free' | 'premium'>('all');

  // Modals state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAIStudioOpen, setIsAIStudioOpen] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState<PromptItem | null>(null);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const newToast: ToastMessage = {
      id: 'toast-' + Date.now() + '-' + Math.random(),
      text,
      type,
    };
    setToasts((prev) => [...prev, newToast]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Subscribe to store updates for real-time sync across tabs and views
  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setAppState({ ...store.getState() });
      setCurrentUser(store.getCurrentUser());
    });
    return () => unsubscribe();
  }, []);

  // Deep linking check on URL parameters (e.g. ?prompt=p-101 or ?category=cat-1)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const promptParam = params.get('prompt');
    const catParam = params.get('category');

    if (catParam) {
      setSelectedCategoryId(catParam);
    }

    if (promptParam) {
      const found = appState.prompts.find((p) => p.id === promptParam);
      if (found) {
        setSelectedPrompt(found);
      }
    }
  }, [appState.prompts]);

  // Auth Handlers
  const handleLogin = (email: string, pass: string) => {
    const res = store.login(email, pass);
    if (res.success && res.user) {
      addToast(`Xush kelibsiz, ${res.user.name}! (${res.user.role.toUpperCase()})`);
      if (res.user.role === 'admin') {
        setIsAdminOpen(true);
      }
    }
  };

  const handleRegister = (name: string, email: string) => {
    const u = store.register(name, email);
    addToast(`Xush kelibsiz, ${u.name}! Muvaffaqiyatli ro'yxatdan o'tdingiz.`);
  };

  const handleLogout = () => {
    store.logout();
    addToast('Tizimdan chiqdingiz', 'info');
  };

  // Copy Handler
  const handleCopyPrompt = (promptText: string, promptId?: string) => {
    navigator.clipboard.writeText(promptText);
    if (promptId) {
      store.incrementCopyCount(promptId);
    }
    addToast('Prompt clipboard\'ga nusxalandi! (Copied to clipboard)');
  };

  // Deep Link Share Handler
  const handleSharePage = (promptId?: string) => {
    const baseUrl = window.location.origin + window.location.pathname;
    let shareUrl = baseUrl;
    if (promptId) {
      shareUrl += `?prompt=${promptId}`;
    } else if (selectedCategoryId) {
      shareUrl += `?category=${selectedCategoryId}`;
    }

    navigator.clipboard.writeText(shareUrl);
    addToast('Noyob sahifa havolasi nusxalandi! (Link copied!)', 'info');
  };

  // Filtered Prompts calculation
  const activeCategory = appState.categories.find((c) => c.id === selectedCategoryId);

  const filteredPrompts = appState.prompts.filter((item) => {
    // Category filter
    if (selectedCategoryId && item.categoryId !== selectedCategoryId) {
      return false;
    }
    // Tier filter
    if (tierFilter === 'free' && item.isPremium) return false;
    if (tierFilter === 'premium' && !item.isPremium) return false;
    // Search query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchPrompt = item.prompt.toLowerCase().includes(q);
      const matchTags = item.tags.some((t) => t.toLowerCase().includes(q));
      return matchTitle || matchPrompt || matchTags;
    }
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#443832] text-[#E7E1D3] selection:bg-[#C9A24B] selection:text-[#443832]">
      {/* Top Sticky Navbar */}
      <Navbar
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenPricing={() => setIsPricingOpen(true)}
        onOpenAIStudio={() => setIsAIStudioOpen(true)}
        onSelectHome={() => setSelectedCategoryId(null)}
        onShareLink={() => handleSharePage()}
        user={currentUser}
        onLogout={handleLogout}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      {/* Side Drawer Off-Canvas Navigation */}
      <SideDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        categories={appState.categories}
        activeCategoryId={selectedCategoryId}
        onSelectCategory={(id) => setSelectedCategoryId(id)}
        onOpenPricing={() => setIsPricingOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenAIStudio={() => setIsAIStudioOpen(true)}
        user={currentUser}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-8 flex flex-col gap-8">
        {/* Banner Section */}
        <div className="relative rounded-[28px] overflow-hidden p-6 sm:p-10 bg-gradient-to-r from-[#6F5A50] via-[#5A473F] to-[#443832] border border-[#8A7468]/30 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-6 soft-shadow">
          <div className="flex flex-col gap-3 max-w-2xl text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E7E1D3]/15 text-[#E7E1D3] border border-[#E7E1D3]/20 text-xs font-bold uppercase tracking-wider w-max mx-auto lg:mx-0">
              <Sparkles className="w-3.5 h-3.5 text-[#C9A24B]" />
              <span>Vision Blow Prompt Library</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#E7E1D3] tracking-tight leading-tight">
              {activeCategory ? activeCategory.name : 'Rasm va Video uchun AI Promptlar Platformasi'}
            </h1>
            <p className="text-sm sm:text-base text-[#E7E1D3]/80 leading-relaxed">
              {activeCategory?.description ||
                "Midjourney, Stable Diffusion, Runway Gen-3 va Sora uchun tayyor, sinovdan o'tgan professional promptlar to'plami."}
            </p>
          </div>

          {/* AI Studio Trigger Banner Card */}
          <div className="w-full lg:w-auto shrink-0 p-5 rounded-2xl bg-[#443832]/60 border border-[#C9A24B]/40 flex flex-col gap-3 text-center lg:text-left gold-glow">
            <div className="flex items-center gap-2 justify-center lg:justify-start">
              <Sparkles className="w-5 h-5 text-[#C9A24B]" />
              <span className="font-extrabold text-sm text-[#E7E1D3]">Gemini AI Prompt Studio</span>
            </div>
            <p className="text-xs text-[#E7E1D3]/70 max-w-xs">
              Ovozingiz orqali yoki fikringizni yozib mukammal AI prompt yarating.
            </p>
            <Button
              onClick={() => setIsAIStudioOpen(true)}
              variant="gold"
              size="sm"
              className="font-bold w-full"
            >
              Studio'ni Boshlash
            </Button>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-[#5A473F] border border-[#8A7468]/30 shadow-lg">
          {/* Search Box */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#E7E1D3]/50" />
            <input
              type="text"
              placeholder="Prompt yoki mavzu bo'yicha qidirish..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-11 pl-11 pr-4 rounded-2xl bg-[#443832]/80 border border-[#8A7468]/40 text-sm text-[#E7E1D3] placeholder:text-[#E7E1D3]/40 focus:outline-none focus:border-[#E7E1D3] transition-all"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setTierFilter('all')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                tierFilter === 'all'
                  ? 'bg-[#E7E1D3] text-[#443832] shadow-md'
                  : 'bg-[#443832]/60 text-[#E7E1D3] hover:bg-[#6F5A50]'
              }`}
            >
              Barchasi ({appState.prompts.length})
            </button>
            <button
              onClick={() => setTierFilter('free')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                tierFilter === 'free'
                  ? 'bg-[#E7E1D3] text-[#443832] shadow-md'
                  : 'bg-[#443832]/60 text-[#E7E1D3] hover:bg-[#6F5A50]'
              }`}
            >
              Tekin (Free)
            </button>
            <button
              onClick={() => setTierFilter('premium')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                tierFilter === 'premium'
                  ? 'bg-[#C9A24B] text-[#443832] shadow-md gold-glow'
                  : 'bg-[#443832]/60 text-[#C9A24B] hover:bg-[#6F5A50]'
              }`}
            >
              <Crown className="w-3.5 h-3.5 fill-current" />
              <span>Premium</span>
            </button>
          </div>
        </div>

        {/* Categories Quick Chips Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setSelectedCategoryId(null)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap border ${
              selectedCategoryId === null
                ? 'bg-[#E7E1D3] text-[#443832] border-[#E7E1D3] shadow-md'
                : 'bg-[#5A473F]/60 text-[#E7E1D3]/80 border-[#8A7468]/30 hover:border-[#E7E1D3]/40'
            }`}
          >
            Barchasi (All)
          </button>
          {appState.categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategoryId(cat.id)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap border ${
                selectedCategoryId === cat.id
                  ? 'bg-[#E7E1D3] text-[#443832] border-[#E7E1D3] shadow-md'
                  : 'bg-[#5A473F]/60 text-[#E7E1D3]/80 border-[#8A7468]/30 hover:border-[#E7E1D3]/40'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Prompt Grid Section */}
        {filteredPrompts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredPrompts.map((prompt) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                user={currentUser}
                onCopy={handleCopyPrompt}
                onCardClick={(p) => setSelectedPrompt(p)}
                onOpenPricing={() => setIsPricingOpen(true)}
              />
            ))}
          </div>
        ) : (
          <div className="p-12 text-center rounded-[28px] bg-[#5A473F]/40 border border-[#8A7468]/30 flex flex-col items-center justify-center gap-3">
            <Search className="w-10 h-10 text-[#E7E1D3]/40" />
            <h3 className="font-extrabold text-lg text-[#E7E1D3]">Prompt topilmadi</h3>
            <p className="text-xs text-[#E7E1D3]/60 max-w-sm">
              Qidiruv so'rovi bo'yicha hech qanday prompt topilmadi. Qidiruvni tozalab qayta urinib ko'ring.
            </p>
            <Button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategoryId(null);
                setTierFilter('all');
              }}
              variant="outline"
              size="sm"
              className="mt-2"
            >
              Filtrlarni tozalash
            </Button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-[#8A7468]/30 bg-[#443832] py-8 px-4 lg:px-8 mt-12 text-xs text-[#E7E1D3]/60">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Vision Blow. Master AI Prompt Platform. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button onClick={() => setIsPricingOpen(true)} className="hover:text-[#E7E1D3] cursor-pointer">
              Tariflar (Pricing)
            </button>
            <a
              href={appState.settings.telegramAdminUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#C9A24B] cursor-pointer"
            >
              Telegram Support
            </a>
          </div>
        </div>
      </footer>

      {/* Modals & Popups */}
      <PromptModal
        prompt={selectedPrompt}
        onClose={() => setSelectedPrompt(null)}
        user={currentUser}
        onCopy={handleCopyPrompt}
        onShare={(id) => handleSharePage(id)}
        onOpenPricing={() => {
          setSelectedPrompt(null);
          setIsPricingOpen(true);
        }}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={handleLogin}
        onRegisterSuccess={handleRegister}
      />

      <PricingModal
        isOpen={isPricingOpen}
        onClose={() => setIsPricingOpen(false)}
        plans={appState.pricingPlans}
        telegramUrl={appState.settings.telegramAdminUrl}
      />

      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        prompts={appState.prompts}
        categories={appState.categories}
        pricingPlans={appState.pricingPlans}
        settings={appState.settings}
        onAddPrompt={(p) => store.addPrompt(p)}
        onUpdatePrompt={(id, u) => store.updatePrompt(id, u)}
        onDeletePrompt={(id) => store.deletePrompt(id)}
        onAddCategory={(c) => store.addCategory(c)}
        onUpdateCategory={(id, u) => store.updateCategory(id, u)}
        onDeleteCategory={(id) => store.deleteCategory(id)}
        onUpdateSettings={(s) => store.updateSettings(s)}
        onUpdatePricingPlan={(id, p) => store.updatePricingPlan(id, p)}
      />

      <AIPromptStudio
        isOpen={isAIStudioOpen}
        onClose={() => setIsAIStudioOpen(false)}
        onCopy={(txt) => handleCopyPrompt(txt)}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
