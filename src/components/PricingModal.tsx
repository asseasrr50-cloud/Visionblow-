import React from 'react';
import { X, Check, Crown, ExternalLink, Sparkles } from 'lucide-react';
import { PricingPlan } from '../types';
import { Button } from './ui/button';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  plans: PricingPlan[];
  telegramUrl: string;
}

export const PricingModal: React.FC<PricingModalProps> = ({
  isOpen,
  onClose,
  plans,
  telegramUrl,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-[#443832]/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-[#5A473F] text-[#E7E1D3] rounded-[28px] border border-[#8A7468]/50 shadow-2xl overflow-hidden p-6 sm:p-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-[#E7E1D3]/15 text-[#E7E1D3] transition-colors cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Modal Header */}
        <div className="text-center max-w-xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#C9A24B]/20 text-[#C9A24B] border border-[#C9A24B]/40 text-xs font-bold uppercase tracking-wider mb-3 gold-glow">
            <Crown className="w-4 h-4 fill-[#C9A24B]" />
            <span>Vision Blow VIP Access</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#E7E1D3] tracking-tight">
            Tariflar va Obuna (Pricing Plans)
          </h2>
          <p className="mt-2 text-sm text-[#E7E1D3]/80">
            Cheksiz AI promptlar, Runway Gen-3 video promtlar va eksklyuziv generator imkoniyatlariga ega bo'ling.
          </p>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isPopular = plan.isPopular;
            const planTelegram = plan.telegramUrl || telegramUrl;

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between p-6 rounded-[24px] transition-all duration-300 ${
                  isPopular
                    ? 'bg-[#443832] border-2 border-[#C9A24B] shadow-2xl gold-glow -translate-y-1'
                    : 'bg-[#443832]/60 border border-[#8A7468]/40 hover:border-[#E7E1D3]/30'
                }`}
              >
                {isPopular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#C9A24B] text-[#443832] font-black text-xs uppercase tracking-wider shadow-md flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Eng Ommabop (Popular)</span>
                  </div>
                )}

                <div>
                  <h3 className="font-extrabold text-lg text-[#E7E1D3]">{plan.name}</h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-black text-[#E7E1D3]">{plan.price}</span>
                    <span className="text-xs text-[#E7E1D3]/60">/ {plan.period}</span>
                  </div>

                  {/* Feature list */}
                  <ul className="mt-6 flex flex-col gap-3">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs text-[#E7E1D3]/90">
                        <Check className="w-4 h-4 text-[#8FA383] shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Buy Now Button -> Links to Telegram Admin Handle */}
                <a
                  href={planTelegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 block"
                >
                  <Button
                    variant={isPopular ? 'gold' : 'default'}
                    size="lg"
                    className="w-full font-bold text-sm flex items-center justify-center gap-2"
                  >
                    <span>Sotib Olish (Buy Now)</span>
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </a>
              </div>
            );
          })}
        </div>

        {/* Footnote */}
        <p className="mt-8 text-center text-xs text-[#E7E1D3]/60">
          Sotib olish bosilganda to'g'ridan-to'g me'mor Admin Telegram akkauntiga ({telegramUrl}) ulanasiz.
        </p>
      </div>
    </div>
  );
};
