import React, { useState } from 'react';
import {
  GlassCard,
  GlassCardHeader,
  GlassCardTitle,
  GlassCardContent,
  GlassCardDescription,
  GlassCardAction,
  GlassCardFooter,
} from './ui/glass-card';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { X, KeyRound, Sparkles, User as UserIcon } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (email: string, pass: string) => void;
  onRegisterSuccess: (name: string, email: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  onRegisterSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email) {
      setErrorMsg('Iltimos, email manzilini kiriting (Please enter email)');
      return;
    }

    if (mode === 'login') {
      onLoginSuccess(email, password);
      onClose();
    } else {
      if (!name) {
        setErrorMsg('Iltimos, ismingizni kiriting');
        return;
      }
      onRegisterSuccess(name, email);
      onClose();
    }
  };

  const handleFillAdmin = () => {
    setEmail('abdunazarabdunazarov04@gmail.com');
    setPassword('blue#Blink84');
    setMode('login');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#443832]/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 z-20 p-2 rounded-full bg-[#5A473F] text-[#E7E1D3] hover:bg-[#6F5A50] border border-[#8A7468]/40 shadow-xl transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* GlassCard strictly following Section 7.1 specification */}
        <GlassCard className="w-full">
          <GlassCardHeader>
            <GlassCardTitle>
              {mode === 'login' ? 'Vision Blow akkauntiga kirish' : 'Ro\'yxatdan o\'tish'}
            </GlassCardTitle>
            <GlassCardDescription>
              {mode === 'login'
                ? 'Email va parolingiz orqali tizimga kiring.'
                : 'Yangi hisob yarating va promptlarni tekin ko\'chiring.'}
            </GlassCardDescription>
            <GlassCardAction>
              <Button
                variant="link"
                onClick={() => {
                  setMode(mode === 'login' ? 'signup' : 'login');
                  setErrorMsg('');
                }}
                className="text-xs text-[#E7E1D3] hover:text-white"
              >
                {mode === 'login' ? 'Sign Up' : 'Login'}
              </Button>
            </GlassCardAction>
          </GlassCardHeader>

          <GlassCardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {errorMsg && (
                <div className="p-3 rounded-2xl bg-[#B36B4A]/20 border border-[#B36B4A]/50 text-[#B36B4A] text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              {mode === 'signup' && (
                <div className="grid gap-2">
                  <Label htmlFor="auth-name">Ismingiz (Full Name)</Label>
                  <Input
                    id="auth-name"
                    type="text"
                    placeholder="Masalan: Sardor Ro'ziyev"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}

              <div className="grid gap-2">
                <Label htmlFor="auth-email">Email manzil</Label>
                <Input
                  id="auth-email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="auth-password">Parol (Password)</Label>
                <Input
                  id="auth-password"
                  type="password"
                  placeholder="••••••••"
                  required={mode === 'login'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {/* Seed Admin Auto Fill Shortcut for testing/demo */}
              <div className="mt-1 flex items-center justify-between text-xs text-[#E7E1D3]/70">
                <button
                  type="button"
                  onClick={handleFillAdmin}
                  className="inline-flex items-center gap-1 hover:text-[#C9A24B] underline transition-colors cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5 text-[#C9A24B]" />
                  <span>Fill Admin Credentials</span>
                </button>
              </div>

              <Button type="submit" variant="default" size="lg" className="w-full mt-2 font-bold shadow-lg">
                {mode === 'login' ? 'Kirish (Login)' : 'Ro\'yxatdan O\'tish'}
              </Button>
            </form>
          </GlassCardContent>

          <GlassCardFooter className="flex-col gap-2 border-t border-[#8A7468]/30 pt-4">
            <Button
              type="button"
              variant="ghost"
              className="w-full text-xs hover:bg-[#E7E1D3]/10"
              onClick={() => {
                onRegisterSuccess('Guest User', 'guest@visionblow.com');
                onClose();
              }}
            >
              <UserIcon className="w-4 h-4 mr-1.5" />
              <span>Mehmon sifatida davom etish (Continue as Guest)</span>
            </Button>
          </GlassCardFooter>
        </GlassCard>
      </div>
    </div>
  );
};
