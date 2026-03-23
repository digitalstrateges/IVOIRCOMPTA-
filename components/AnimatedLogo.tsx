import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Building2 } from 'lucide-react';

interface AnimatedLogoProps {
  src: string;
  alt: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const AnimatedLogo: React.FC<AnimatedLogoProps> = ({ src, alt, className = "", size = 'md' }) => {
  const [hasError, setHasError] = useState(false);
  const sizeClasses = {
    sm: "w-12 h-12",
    md: "w-24 h-24",
    lg: "w-48 h-48"
  };

  return (
    <motion.div
      className={`${sizeClasses[size]} ${className} overflow-hidden rounded-full flex items-center justify-center bg-slate-800`}
      initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
      animate={{
        opacity: 1,
        scale: 1,
        rotate: 0,
        y: [0, -10, 0], // Subtle floating effect
      }}
      transition={{
        duration: 0.8,
        ease: "easeOut",
        y: { duration: 3, repeat: Infinity, ease: "easeInOut" }
      }}
    >
      {hasError ? (
        <Building2 className="w-1/2 h-1/2 text-slate-500" />
      ) : (
        <img 
          src={src} 
          alt={alt} 
          className="w-full h-full object-cover" 
          onError={() => setHasError(true)}
          referrerPolicy="no-referrer"
        />
      )}
    </motion.div>
  );
};
