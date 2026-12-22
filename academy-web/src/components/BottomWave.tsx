'use client'

export default function BottomWave({ className = '' }: { className?: string }) {
  return (
    <div className={`w-full overflow-hidden leading-none ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        className="block h-11 w-full sm:h-14 md:h-16"
      >
        <defs>
          <linearGradient id="tmaGoldWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d79415" />
            <stop offset="30%" stopColor="#f8d458" />
            <stop offset="65%" stopColor="#e8ae26" />
            <stop offset="100%" stopColor="#f5ca45" />
          </linearGradient>
          <linearGradient id="tmaNavyWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#082044" />
            <stop offset="50%" stopColor="#0d2f63" />
            <stop offset="100%" stopColor="#071b3a" />
          </linearGradient>
        </defs>
        {/* Gleaming gold upper S-wave ribbon */}
        <path
          d="M0,44 C260,10 560,64 900,40 C1140,22 1320,10 1440,24 L1440,80 L0,80 Z"
          fill="url(#tmaGoldWaveGrad)"
        />
        {/* Deep navy lower S-wave */}
        <path
          d="M0,54 C260,20 560,72 900,48 C1140,30 1320,18 1440,32 L1440,80 L0,80 Z"
          fill="url(#tmaNavyWaveGrad)"
        />
      </svg>
    </div>
  )
}
