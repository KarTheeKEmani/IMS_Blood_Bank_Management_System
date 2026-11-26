import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'dark' | 'light';
  onClick?: () => void;
}

export const Logo: React.FC<LogoProps> = ({ 
  className = '', 
  size = 'md', 
  variant = 'dark',
  onClick 
}) => {
  const sizeClasses = {
    sm: { icon: 'w-4 h-4', text: 'text-base font-semibold tracking-tight' },
    md: { icon: 'w-5 h-5', text: 'text-lg font-semibold tracking-tight' },
    lg: { icon: 'w-6 h-6', text: 'text-2xl font-bold tracking-tight' }
  };

  const textColor = variant === 'light' ? 'text-white' : 'text-[#111318]';
  const subColor = variant === 'light' ? 'text-neutral-400' : 'text-neutral-500';

  return (
    <div 
      className={`inline-flex items-center gap-2.5 select-none cursor-pointer group ${className}`}
      onClick={onClick}
    >
      <div className="relative flex items-center justify-center">
        {/* Abstract Minimal Pulse / Flow Symbol */}
        <div className="w-7 h-7 rounded-lg bg-neutral-900 flex items-center justify-center relative overflow-hidden border border-neutral-800 shadow-sm transition-all duration-300 group-hover:border-rose-500/50">
          {/* Subtle red core glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-rose-600/30 to-transparent opacity-60"></div>
          
          <svg 
            className="w-4 h-4 text-rose-500 relative z-10" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2.2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            {/* Flow wave with central pulse node */}
            <path d="M3 12h3.5l2.5-5 4 10 2.5-5H21" className="transition-all duration-300 group-hover:stroke-rose-400" />
            <circle cx="13" cy="17" r="1.5" fill="#E11D48" stroke="none" />
          </svg>
        </div>
      </div>

      <div className="flex items-baseline">
        <span className={`font-display font-bold ${sizeClasses[size].text} ${textColor}`}>
          Vital<span className="text-rose-600">Flow</span>
        </span>
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 ml-1.5 opacity-80 group-hover:animate-ping"></span>
      </div>
    </div>
  );
};
