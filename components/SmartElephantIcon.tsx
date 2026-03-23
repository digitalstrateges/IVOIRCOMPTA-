
import React from 'react';

interface SmartElephantIconProps {
  className?: string;
}

const SmartElephantIcon: React.FC<SmartElephantIconProps> = ({ className = "w-12 h-12" }) => {
  return (
    <svg 
      viewBox="0 0 100 100" 
      className={className}
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="elephantGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>
        <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Ears */}
      <path 
        d="M25 35C10 30 5 45 5 60C5 75 20 80 30 70" 
        fill="url(#elephantGrad)" 
        opacity="0.9"
      />
      <path 
        d="M75 35C90 30 95 45 95 60C95 75 80 80 70 70" 
        fill="url(#elephantGrad)" 
        opacity="0.9"
      />

      {/* Head */}
      <path 
        d="M25 45C25 25 40 15 50 15C60 15 75 25 75 45C75 60 65 70 50 70C35 70 25 60 25 45Z" 
        fill="url(#elephantGrad)" 
      />

      {/* Trunk */}
      <path 
        d="M45 65C45 85 40 95 30 95C25 95 25 90 30 85C35 80 35 70 35 65" 
        stroke="url(#elephantGrad)" 
        strokeWidth="10" 
        strokeLinecap="round"
      />

      {/* Cybernetic Eyes */}
      <rect x="32" y="35" width="14" height="6" rx="3" fill="#0f172a" />
      <rect x="54" y="35" width="14" height="6" rx="3" fill="#0f172a" />
      <path d="M46 38H54" stroke="#0f172a" strokeWidth="2" />
      
      {/* Glowing Iris */}
      <circle cx="39" cy="38" r="2" fill="url(#accentGrad)" filter="url(#glow)" className="animate-pulse" />
      <circle cx="61" cy="38" r="2" fill="url(#accentGrad)" filter="url(#glow)" className="animate-pulse" />

      {/* Neural Network Nodes */}
      <circle cx="50" cy="22" r="2" fill="url(#accentGrad)" filter="url(#glow)" className="animate-pulse" />
      <circle cx="42" cy="26" r="1.5" fill="url(#accentGrad)" />
      <circle cx="58" cy="26" r="1.5" fill="url(#accentGrad)" />
      <path d="M50 22L42 26M50 22L58 26" stroke="url(#accentGrad)" strokeWidth="1" opacity="0.5" />
      
      {/* Tusk */}
      <path d="M35 65C30 75 20 80 15 75" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      <path d="M65 65C70 75 80 80 85 75" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};

export default SmartElephantIcon;
