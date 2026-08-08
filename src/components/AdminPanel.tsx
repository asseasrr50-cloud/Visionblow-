import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Edit2,
  Save,
  ShieldCheck,
  Crown,
  FolderPlus,
  Sparkles,
  Search,
  Upload,
  Link as LinkIcon,
  BarChart3,
  Check,
} from 'lucide-react';
import { Category, PricingPlan, PromptItem, SiteSettings } from '../types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  prompts: PromptItem[];
  categories: Category[];
  pricingPlans: PricingPlan[];
  settings: SiteSettings;
  onAddPrompt: (promptData: Omit<PromptItem, 'id' | 'createdAt' | 'copiesCount'>) => void;
  onUpdatePrompt: (id: string, updates: Partial<PromptItem>) => void;
  onDeletePrompt: (id: string) => void;
  onAddCategory: (catData: Omit<Category, 'id'>) => void;
  onUpdateCategory: (id: string, updates: Partial<Category>) => void;
  onDeleteCategory: (id: string) => void;
  onUpdateSettings: (updates: Partial<SiteSettings>) => void;
  onUpdatePricingPlan: (id: string, updates: Partial<PricingPlan>) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  onClose,
  prompts,
  categories,
  pricingPlans,
  settings,
  onAddPrompt,
  onUpdatePrompt,
  onDeletePrompt,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onUpdateSettings,
  onUpdatePricingPlan,
}) => {
  const [activeTab, setActiveTab] = useState<'prompts' | 'categories' | 'settings' | 'stats'>('prompts');

  // Search & Filter state for prompt table
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState<string>('all');

  // New Prompt Form Modal State
  const [isAddingPrompt, setIsAddingPrompt] = useState(false);
  const [editingPromptId, setEditingPromptId] = useState<string | null>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [promptText, setPromptText] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [categoryId, setCategoryId] = useState('');
  const [isPremium, setIsPremium] = useState(false);
  const [tagsInput, setTagsInput] = useState('');

  // Category Form State
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');

  // Telegram Link Form State
  const [telegramUrl, setTelegramUrl] = useState(settings.telegramAdminUrl);

  if (!isOpen) return null;

  const resetPromptForm = () => {
    setTitle('');
    setPromptText('');
    setMediaUrl('');
    setMediaType('image');
    setCategoryId(categories[0]?.id || '');
    setIsPremium(false);
    setTagsInput('');
    setEditingPromptId(null);
  };

  const handleOpenEditPrompt = (prompt: PromptItem) => {
    setEditingPromptId(prompt.id);
    setTitle(prompt.title);
    setPromptText(prompt.prompt);
    setMediaUrl(prompt.mediaUrl);
    setMediaType(prompt.mediaType);
    setCategoryId(prompt.categoryId);
    setIsPremium(prompt.isPremium);
    setTagsInput(prompt.tags.join(', '));
    setIsAddingPrompt(true);
  };

  const handleSavePrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !promptText || !mediaUrl || !categoryId) {
      alert('Iltimos, barcha majburiy maydonlarni to\'ldiring!');
      return;
    }

    const tagsArr = tagsInput
      ? tagsInput.split(',').map((t) => t.trim()).filter(Boolean)
      : ['AI', 'VisionBlow'];

    if (editingPromptId) {
      onUpdatePrompt(editingPromptId, {
        title,
        prompt: promptText,
        mediaUrl,
        mediaType,
        categoryId,
        isPremium,
        tags: tagsArr,
      });
    } else {
      onAddPrompt({
        title,
        prompt: promptText,
        mediaUrl,
        mediaType,
        categoryId,
        isPremium,
        tags: tagsArr,
      });
    }

    setIsAddingPrompt(false);
    resetPromptForm();
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName) return;
    const slug = newCatSlug || newCatName.toLowerCase().replace(/\s+/g, '-');
    onAddCategory({
      name: newCatName,
      slug,
      icon: 'Folder',
      order: categories.length + 1,
    });
    setNewCatName('');
    setNewCatSlug('');
    setIsAddingCategory(false);
  };

  const handleSaveSettings = () => {
    onUpdateSettings({ telegramAdminUrl: telegramUrl });
    alert('Telegram havola muvaffaqiyatli saqlandi va barcha tugmalarda yangilandi!');
  };

  const filteredPrompts = prompts.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.prompt.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCatFilter === 'all' || p.categoryId === selectedCatFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#443832]/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-[#5A473F] text-[#E7E1D3] rounded-[28px] border border-[#8A7468]/50 shadow-2xl overflow-hidden flex flex-col h-[85vh]">
        {/* Admin Header */}
        <div className="p-6 border-b border-[#8A7468]/30 flex items-center justify-between bg-[#443832]/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#C9A24B] text-[#443832] font-black shadow-lg gold-glow">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-black text-xl text-[#E7E1D3]">Vision Blow Admin Panel</h2>
              <p className="text-xs text-[#E7E1D3]/70">
                Real-time promptlar, kategoriyalar va obuna havolalarini boshqarish
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#E7E1D3]/15 text-[#E7E1D3] transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-[#8A7468]/30 bg-[#443832]/30 overflow-x-auto">
          <button
            onClick={() => setActiveTab('prompts')}
            className={`px-5 py-2.5 rounded-t-2xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'prompts'
                ? 'bg-[#E7E1D3] text-[#443832] shadow-md'
                : 'text-[#E7E1D3]/70 hover:text-white'
            }`}
          >
            Promptlar ({prompts.length})
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`px-5 py-2.5 rounded-t-2xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'categories'
                ? 'bg-[#E7E1D3] text-[#443832] shadow-md'
                : 'text-[#E7E1D3]/70 hover:text-white'
            }`}
          >
            Kategoriyalar ({categories.length})
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-5 py-2.5 rounded-t-2xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-[#E7E1D3] text-[#443832] shadow-md'
                : 'text-[#E7E1D3]/70 hover:text-white'
            }`}
          >
            Telegram & Tariflar
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`px-5 py-2.5 rounded-t-2xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'stats'
                ? 'bg-[#E7E1D3] text-[#443832] shadow-md'
                : 'text-[#E7E1D3]/70 hover:text-white'
            }`}
          >
            Statistika
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* TAB 1: PROMPTS MANAGEMENT */}
          {activeTab === 'prompts' && (
            <div className="flex flex-col gap-6">
              {/* Action & Filter Bar */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <Button
                  onClick={() => {
                    resetPromptForm();
                    setIsAddingPrompt(true);
                  }}
                  variant="gold"
                  size="default"
                  className="font-bold flex items-center gap-2 shadow-lg"
                >
                  <Plus className="w-5 h-5" />
                  <span>+ Yangi Prompt Qo'shish</span>
                </Button>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#E7E1D3]/50" />
                    <input
                      type="text"
                      placeholder="Qidiruv..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#443832]/80 border border-[#8A7468]/40 text-xs text-[#E7E1D3] focus:outline-none"
                    />
                  </div>

                  <select
                    value={selectedCatFilter}
                    onChange={(e) => setSelectedCatFilter(e.target.value)}
                    className="h-9 px-3 rounded-xl bg-[#443832]/80 border border-[#8A7468]/40 text-xs text-[#E7E1D3] focus:outline-none"
                  >
                    <option value="all">Barchasi (All)</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Prompt Modal Form */}
              {isAddingPrompt && (
                <div className="p-6 rounded-2xl bg-[#443832] border-2 border-[#C9A24B] shadow-2xl animate-in fade-in duration-200">
                  <div className="flex items-center justify-between mb-4 border-b border-[#8A7468]/30 pb-3">
                    <h3 className="font-extrabold text-base text-[#C9A24B] flex items-center gap-2">
                      <Sparkles className="w-5 h-5" />
                      <span>{editingPromptId ? 'Promptni Tahrirlash' : 'Yangi Prompt Qo\'shish'}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsAddingPrompt(false)}
                      className="p-1 rounded-full hover:bg-white/10 text-[#E7E1D3]"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleSavePrompt} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label>Sarlavha / Mavzu (Title)</Label>
                      <Input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Masalan: Car Generation"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label>Kategoriya (Category)</Label>
                      <select
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className="h-11 px-4 rounded-2xl bg-[#443832]/80 border border-[#8A7468]/50 text-sm text-[#E7E1D3] focus:outline-none"
                        required
                      >
                        <option value="">Kategoriyani tanlang...</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-2 md:col-span-2">
                      <div className="flex items-center justify-between">
                        <Label>To'liq Prompt Matni (MUST BE IN ENGLISH ONLY)</Label>
                        <span className="text-[11px] font-bold text-[#C9A24B]">
                          ⚠️ Write the prompt in English only
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={promptText}
                        onChange={(e) => setPromptText(e.target.value)}
                        placeholder="Hyperrealistic cinematic shot of..."
                        className="w-full p-3 rounded-2xl bg-[#443832]/80 border border-[#8A7468]/50 font-mono text-xs text-[#E7E1D3] focus:outline-none"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label>Media Rasm/Video URL</Label>
                      <Input
                        value={mediaUrl}
                        onChange={(e) => setMediaUrl(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label>Media Turi (Type)</Label>
                      <div className="flex rounded-2xl bg-[#443832]/80 p-1 border border-[#8A7468]/50">
                        <button
                          type="button"
                          onClick={() => setMediaType('image')}
                          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                            mediaType === 'image'
                              ? 'bg-[#E7E1D3] text-[#443832]'
                              : 'text-[#E7E1D3]/70'
                          }`}
                        >
                          Rasm (Image)
                        </button>
                        <button
                          type="button"
                          onClick={() => setMediaType('video')}
                          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                            mediaType === 'video'
                              ? 'bg-[#E7E1D3] text-[#443832]'
                              : 'text-[#E7E1D3]/70'
                          }`}
                        >
                          Video
                        </button>
                      </div>
                    </div>

                    {/* Free vs Premium Switch Required by Spec */}
                    <div className="flex flex-col gap-2 md:col-span-2 p-4 rounded-2xl bg-[#5A473F] border border-[#8A7468]/40">
                      <Label className="text-sm font-bold text-[#C9A24B]">
                        Ushbu prompt PREMIUM bo'lsinmi yoki TEKIN (Free)?
                      </Label>
                      <div className="flex items-center gap-6 mt-1">
                        <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[#E7E1D3]">
                          <input
                            type="radio"
                            name="premiumSelect"
                            checked={!isPremium}
                            onChange={() => setIsPremium(false)}
                            className="w-4 h-4 accent-[#E7E1D3]"
                          />
                          <span>TEKIN (Free) — Barcha foydalanuvchilarga ochiq</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[#C9A24B]">
                          <input
                            type="radio"
                            name="premiumSelect"
                            checked={isPremium}
                            onChange={() => setIsPremium(true)}
                            className="w-4 h-4 accent-[#C9A24B]"
                          />
                          <span className="flex items-center gap-1">
                            <Crown className="w-4 h-4 fill-[#C9A24B]" />
                            PREMIUM — Faqat obunachilarga ochiq
                          </span>
                        </label>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 md:col-span-2">
                      <Label>Teglar (Tags, vergul bilan ajrating)</Label>
                      <Input
                        value={tagsInput}
                        onChange={(e) => setTagsInput(e.target.value)}
                        placeholder="Cyberpunk, Cars, Midjourney"
                      />
                    </div>

                    <div className="flex items-center gap-3 md:col-span-2 pt-2">
                      <Button type="submit" variant="gold" size="lg" className="w-full font-bold">
                        <Save className="w-4 h-4 mr-2" />
                        <span>{editingPromptId ? 'O\'zgarishlarni Saqlash' : 'Promptni Saqlash'}</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        onClick={() => setIsAddingPrompt(false)}
                      >
                        Bekor qilish
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {/* Prompts Table */}
              <div className="rounded-2xl border border-[#8A7468]/40 overflow-hidden bg-[#443832]/60">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#443832] text-[#E7E1D3]/60 uppercase tracking-wider border-b border-[#8A7468]/30">
                      <tr>
                        <th className="p-3">Media</th>
                        <th className="p-3">Sarlavha</th>
                        <th className="p-3">Kategoriya</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Nusxalandi</th>
                        <th className="p-3 text-right">Amallar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#8A7468]/20">
                      {filteredPrompts.map((p) => {
                        const cat = categories.find((c) => c.id === p.categoryId);
                        return (
                          <tr key={p.id} className="hover:bg-[#E7E1D3]/5 transition-colors">
                            <td className="p-3">
                              <img
                                src={p.mediaUrl}
                                alt=""
                                className="w-10 h-10 rounded-xl object-cover border border-[#8A7468]/30"
                              />
                            </td>
                            <td className="p-3 font-semibold text-[#E7E1D3] max-w-[200px] truncate">
                              {p.title}
                            </td>
                            <td className="p-3 text-[#E7E1D3]/70">{cat?.name || 'Noma\'lum'}</td>
                            <td className="p-3">
                              {p.isPremium ? (
                                <span className="px-2.5 py-0.5 rounded-full bg-[#C9A24B]/20 text-[#C9A24B] border border-[#C9A24B]/40 font-bold flex items-center gap-1 w-max">
                                  <Crown className="w-3 h-3 fill-[#C9A24B]" />
                                  <span>Premium</span>
                                </span>
                              ) : (
                                <span className="px-2.5 py-0.5 rounded-full bg-[#8FA383]/20 text-[#8FA383] border border-[#8FA383]/40 font-bold w-max block">
                                  Tekin (Free)
                                </span>
                              )}
                            </td>
                            <td className="p-3 text-[#E7E1D3]/60 font-mono">{p.copiesCount}</td>
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleOpenEditPrompt(p)}
                                  className="p-1.5 rounded-lg bg-[#E7E1D3]/10 text-[#E7E1D3] hover:bg-[#E7E1D3] hover:text-[#443832] transition-colors"
                                  title="Edit"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => onDeletePrompt(p.id)}
                                  className="p-1.5 rounded-lg bg-[#B36B4A]/20 text-[#B36B4A] hover:bg-[#B36B4A] hover:text-white transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CATEGORIES MANAGEMENT */}
          {activeTab === 'categories' && (
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-[#E7E1D3]">Kategoriyalarni Boshqarish</h3>
                <Button
                  onClick={() => setIsAddingCategory(true)}
                  variant="default"
                  size="sm"
                  className="font-bold"
                >
                  <FolderPlus className="w-4 h-4 mr-1.5" />
                  <span>Yangi Kategoriya</span>
                </Button>
              </div>

              {isAddingCategory && (
                <form onSubmit={handleSaveCategory} className="p-4 rounded-2xl bg-[#443832] border border-[#8A7468]/40 flex items-end gap-3">
                  <div className="flex-1 flex flex-col gap-1">
                    <Label>Nomi (Category Name)</Label>
                    <Input
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="Masalan: Audio → Prompt"
                      required
                    />
                  </div>
                  <Button type="submit" variant="gold" size="default">
                    Saqlash
                  </Button>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="p-4 rounded-2xl bg-[#443832]/60 border border-[#8A7468]/40 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-sm text-[#E7E1D3]">{cat.name}</p>
                      <p className="text-xs text-[#E7E1D3]/50 font-mono">{cat.slug}</p>
                    </div>
                    <button
                      onClick={() => onDeleteCategory(cat.id)}
                      className="p-2 rounded-xl bg-[#B36B4A]/20 text-[#B36B4A] hover:bg-[#B36B4A] hover:text-white transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: TELEGRAM & SETTINGS */}
          {activeTab === 'settings' && (
            <div className="flex flex-col gap-6 max-w-xl">
              <div className="p-6 rounded-2xl bg-[#443832]/80 border border-[#8A7468]/40 flex flex-col gap-4">
                <h3 className="font-extrabold text-base text-[#C9A24B] flex items-center gap-2">
                  <LinkIcon className="w-5 h-5" />
                  <span>Telegram Sotib Olish Havolasi (Purchase Link)</span>
                </h3>
                <p className="text-xs text-[#E7E1D3]/80">
                  Foydalanuvchilar "Sotib olish" tugmasini bosganda ushbu Telegram manziliga yo'naltiriladi.
                </p>

                <div className="flex flex-col gap-2">
                  <Label>Telegram Admin URL</Label>
                  <Input
                    value={telegramUrl}
                    onChange={(e) => setTelegramUrl(e.target.value)}
                    placeholder="https://t.me/visionblow_admin"
                  />
                </div>

                <Button onClick={handleSaveSettings} variant="gold" size="lg" className="w-full font-bold">
                  <Check className="w-4 h-4 mr-2" />
                  <span>Havolani Saqlash</span>
                </Button>
              </div>
            </div>
          )}

          {/* TAB 4: STATS */}
          {activeTab === 'stats' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-[#443832] border border-[#8A7468]/40 flex flex-col gap-2">
                <span className="text-xs font-bold text-[#E7E1D3]/60 uppercase">Jami Promptlar</span>
                <span className="text-3xl font-black text-[#E7E1D3]">{prompts.length}</span>
              </div>
              <div className="p-6 rounded-2xl bg-[#443832] border border-[#C9A24B]/40 flex flex-col gap-2 gold-glow">
                <span className="text-xs font-bold text-[#C9A24B] uppercase">Jami Nusxalanishlar</span>
                <span className="text-3xl font-black text-[#C9A24B]">
                  {prompts.reduce((acc, curr) => acc + curr.copiesCount, 0)}
                </span>
              </div>
              <div className="p-6 rounded-2xl bg-[#443832] border border-[#8FA383]/40 flex flex-col gap-2">
                <span className="text-xs font-bold text-[#8FA383] uppercase">Kategoriyalar</span>
                <span className="text-3xl font-black text-[#E7E1D3]">{categories.length}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
