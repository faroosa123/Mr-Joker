import React from 'react';

export const USFlag: React.FC<{ className?: string }> = ({ className = 'w-6 h-4' }) => (
  <svg viewBox="0 0 7410 3900" className={`inline-block rounded-xs shadow-xs object-cover ${className}`} aria-label="US Flag">
    <rect width="7410" height="3900" fill="#b22234" />
    <path d="M0,450H7410M0,1050H7410M0,1650H7410M0,2250H7410M0,2850H7410M0,3450H7410" stroke="#fff" strokeWidth="300" />
    <rect width="2964" height="2100" fill="#3c3b6e" />
    <g fill="#fff">
      {Array.from({ length: 9 }).map((_, row) => {
        const count = row % 2 === 0 ? 6 : 5;
        const offsetX = row % 2 === 0 ? 247 : 494;
        const y = 210 + row * 210;
        return Array.from({ length: count }).map((_, col) => (
          <circle key={`${row}-${col}`} cx={offsetX + col * 494} cy={y} r="85" />
        ));
      })}
    </g>
  </svg>
);

export const SaudiFlag: React.FC<{ className?: string }> = ({ className = 'w-6 h-4' }) => (
  <svg viewBox="0 0 900 600" className={`inline-block rounded-xs shadow-xs object-cover ${className}`} aria-label="Saudi Flag">
    <rect width="900" height="600" fill="#006C35" />
    <g fill="#FFFFFF">
      <path d="M260,250 C320,220 380,220 440,250 C500,220 560,220 640,250 C620,270 560,270 500,260 C440,270 380,270 320,260 Z" />
      <rect x="300" y="275" width="300" height="14" rx="4" />
      <path d="M260,340 L600,340 L640,345 L600,350 L260,350 Z" />
      <path d="M280,330 L280,360 L265,345 Z" />
    </g>
  </svg>
);

export const CountryFlag: React.FC<{ code: string; className?: string }> = ({ code, className = 'w-16 h-11' }) => {
  const c = code.toUpperCase();
  const baseClass = `rounded-md shadow-xs object-cover border border-slate-200/80 ${className}`;

  if (c === 'SA') {
    return <SaudiFlag className={baseClass} />;
  }

  if (c === 'OM') {
    return (
      <svg viewBox="0 0 600 300" className={baseClass} aria-label="Oman">
        <rect width="600" height="100" fill="#ffffff" />
        <rect y="100" width="600" height="100" fill="#b91c1c" />
        <rect y="200" width="600" height="100" fill="#15803d" />
        <rect width="180" height="300" fill="#b91c1c" />
        {/* Khanjar dagger emblem */}
        <g fill="#ffffff" transform="translate(40, 25) scale(0.6)">
          <path d="M40,15 L50,15 L50,60 L40,60 Z" />
          <path d="M30,30 L60,30 L45,45 Z" />
          <path d="M45,60 C30,75 35,100 50,105 C65,100 70,75 55,60 Z" />
        </g>
      </svg>
    );
  }

  if (c === 'KW') {
    return (
      <svg viewBox="0 0 600 300" className={baseClass} aria-label="Kuwait">
        <rect width="600" height="100" fill="#15803d" />
        <rect y="100" width="600" height="100" fill="#ffffff" />
        <rect y="200" width="600" height="100" fill="#b91c1c" />
        <polygon points="0,0 200,100 200,200 0,300" fill="#0f172a" />
      </svg>
    );
  }

  if (c === 'QA') {
    return (
      <svg viewBox="0 0 600 250" className={baseClass} aria-label="Qatar">
        <rect width="600" height="250" fill="#8d1b3d" />
        <polygon
          points="0,0 160,0 220,13.8 160,27.7 220,41.6 160,55.5 220,69.4 160,83.3 220,97.2 160,111.1 220,125 160,138.8 220,152.7 160,166.6 220,180.5 160,194.4 220,208.3 160,222.2 220,236.1 160,250 0,250"
          fill="#ffffff"
        />
      </svg>
    );
  }

  if (c === 'AE') {
    return (
      <svg viewBox="0 0 600 300" className={baseClass} aria-label="United Arab Emirates">
        <rect width="600" height="100" fill="#15803d" />
        <rect y="100" width="600" height="100" fill="#ffffff" />
        <rect y="200" width="600" height="100" fill="#0f172a" />
        <rect width="150" height="300" fill="#b91c1c" />
      </svg>
    );
  }

  if (c === 'CN') {
    return (
      <svg viewBox="0 0 600 400" className={baseClass} aria-label="China">
        <rect width="600" height="400" fill="#de2910" />
        <polygon points="100,50 115,95 155,95 125,120 135,160 100,135 65,160 75,120 45,95 85,95" fill="#ffde00" />
        <polygon points="200,40 205,55 220,55 210,65 215,80 200,70 185,80 190,65 180,55 195,55" fill="#ffde00" transform="scale(0.8) translate(50, 0)" />
        <polygon points="240,80 245,95 260,95 250,105 255,120 240,110 225,120 230,105 220,95 235,95" fill="#ffde00" transform="scale(0.8) translate(60, 10)" />
      </svg>
    );
  }

  if (c === 'IS') {
    return (
      <svg viewBox="0 0 500 360" className={baseClass} aria-label="Iceland">
        <rect width="500" height="360" fill="#02529C" />
        <path d="M0,180H500M160,0V360" stroke="#fff" strokeWidth="80" />
        <path d="M0,180H500M160,0V360" stroke="#DC1E35" strokeWidth="40" />
      </svg>
    );
  }

  if (c === 'GB') {
    return (
      <svg viewBox="0 0 600 300" className={baseClass} aria-label="United Kingdom">
        <rect width="600" height="300" fill="#012169" />
        <path d="M0,0 L600,300 M600,0 L0,300" stroke="#fff" strokeWidth="60" />
        <path d="M0,0 L600,300 M600,0 L0,300" stroke="#C8102E" strokeWidth="20" />
        <path d="M300,0 V300 M0,150 H600" stroke="#fff" strokeWidth="100" />
        <path d="M300,0 V300 M0,150 H600" stroke="#C8102E" strokeWidth="60" />
      </svg>
    );
  }

  if (c === 'GR') {
    return (
      <svg viewBox="0 0 600 400" className={baseClass} aria-label="Greece">
        <rect width="600" height="400" fill="#0D5EAF" />
        <path d="M0,44H600 M0,133H600 M0,222H600 M0,311H600" stroke="#fff" strokeWidth="44.4" />
        <rect width="200" height="200" fill="#0D5EAF" />
        <path d="M100,0 V200 M0,100 H200" stroke="#fff" strokeWidth="44.4" />
      </svg>
    );
  }

  if (c === 'FR') {
    return (
      <svg viewBox="0 0 600 400" className={baseClass} aria-label="France">
        <rect width="200" height="400" fill="#002654" />
        <rect x="200" width="200" height="400" fill="#ffffff" />
        <rect x="400" width="200" height="400" fill="#ED2939" />
      </svg>
    );
  }

  if (c === 'IT') {
    return (
      <svg viewBox="0 0 600 400" className={baseClass} aria-label="Italy">
        <rect width="200" height="400" fill="#009246" />
        <rect x="200" width="200" height="400" fill="#ffffff" />
        <rect x="400" width="200" height="400" fill="#CE2B37" />
      </svg>
    );
  }

  if (c === 'ES') {
    return (
      <svg viewBox="0 0 600 400" className={baseClass} aria-label="Spain">
        <rect width="600" height="100" fill="#AA151B" />
        <rect y="100" width="600" height="200" fill="#F1BF00" />
        <rect y="300" width="600" height="100" fill="#AA151B" />
        <circle cx="160" cy="200" r="30" fill="#AA151B" />
      </svg>
    );
  }

  if (c === 'TR') {
    return (
      <svg viewBox="0 0 600 400" className={baseClass} aria-label="Turkey">
        <rect width="600" height="400" fill="#E30A17" />
        <circle cx="270" cy="200" r="100" fill="#fff" />
        <circle cx="295" cy="200" r="80" fill="#E30A17" />
        <polygon points="380,200 400,215 390,190 410,180 385,185" fill="#fff" transform="scale(1.2) translate(-65, -30)" />
      </svg>
    );
  }

  if (c === 'US') {
    return <USFlag className={baseClass} />;
  }

  if (c === 'MY') {
    return (
      <svg viewBox="0 0 600 300" className={baseClass} aria-label="Malaysia">
        <rect width="600" height="300" fill="#CC0000" />
        <path d="M0,21H600 M0,64H600 M0,107H600 M0,150H600 M0,193H600 M0,236H600 M0,279H600" stroke="#fff" strokeWidth="21.4" />
        <rect width="300" height="171" fill="#000066" />
        <circle cx="150" cy="85" r="55" fill="#FFCC00" />
        <circle cx="165" cy="85" r="48" fill="#000066" />
      </svg>
    );
  }

  if (c === 'BH') {
    return (
      <svg viewBox="0 0 600 360" className={baseClass} aria-label="Bahrain">
        <rect width="600" height="360" fill="#CE1126" />
        <polygon
          points="0,0 150,0 210,36 150,72 210,108 150,144 210,180 150,216 210,252 150,288 210,324 150,360 0,360"
          fill="#ffffff"
        />
      </svg>
    );
  }

  if (c === 'EG') {
    return (
      <svg viewBox="0 0 600 400" className={baseClass} aria-label="Egypt">
        <rect width="600" height="133" fill="#CE1126" />
        <rect y="133" width="600" height="134" fill="#ffffff" />
        <rect y="267" width="600" height="133" fill="#000000" />
        <circle cx="300" cy="200" r="22" fill="#C59B27" />
      </svg>
    );
  }

  if (c === 'JO') {
    return (
      <svg viewBox="0 0 600 300" className={baseClass} aria-label="Jordan">
        <rect width="600" height="100" fill="#000000" />
        <rect y="100" width="600" height="100" fill="#ffffff" />
        <rect y="200" width="600" height="100" fill="#007A3D" />
        <polygon points="0,0 300,150 0,300" fill="#CE1126" />
        <polygon points="90,150 94,142 102,146 100,155 92,154" fill="#fff" />
      </svg>
    );
  }

  // Fallback
  return (
    <div className={`bg-slate-100 flex items-center justify-center font-bold text-slate-700 text-xs ${baseClass}`}>
      {c}
    </div>
  );
};
