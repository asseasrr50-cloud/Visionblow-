import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = '', showText = true }) => {
  return (
    <div className={`inline-flex items-center gap-3 select-none cursor-pointer group ${className}`}>
      {/* Brand Icon SVG matching Vision Blow's "VO" connected mark */}
      <div className="relative w-10 h-10 flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#E7E1D3]/20 to-[#6F5A50]/40 border border-[#E7E1D3]/30 backdrop-blur-md group-hover:scale-105 transition-transform duration-300 shadow-md">
        <svg
          viewBox="0 0 100 100"
          className="w-7 h-7 fill-[#E7E1D3]"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* V mark connected to O circle */}
          <path d="M 15 25 L 35 25 L 50 65 L 65 25 L 85 25 L 58 80 L 42 80 Z" />
          <path
            d="M 60 52 C 60 38, 72 26, 86 26 C 100 26, 110 38, 110 52 C 110 66, 100 78, 86 78 C 72 78, 60 66, 60 52 Z M 74 52 C 74 60, 79 66, 86 66 C 93 66, 98 60, 98 52 C 98 44, 93 38, 86 38 C 79 38, 74 44, 74 52 Z"
            transform="scale(0.7) translate(25, 20)"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span className="font-extrabold tracking-wider text-lg text-[#E7E1D3] group-hover:text-white transition-colors">
            VISION
          </span>
          <span className="font-black tracking-widest text-xs text-[#E7E1D3]/70 group-hover:text-[#E7E1D3]">
            BLOW
          </span>
        </div>
      )}
    </div>
  );
};
