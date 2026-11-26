import React from 'react';

/**
 * SculpturalBackground
 * Inspired by the "Cast & Render" architectural plaster/ceramic depression reference.
 * Renders a soft, organic, warm ivory surface with subtle directional shading,
 * tactile plaster micro-texture, and elegant organic amphitheater contours.
 */
export const SculpturalBackground: React.FC = () => {
  return (
    <div 
      className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden" 
      aria-hidden="true"
    >
      {/* Base warm ivory background */}
      <div className="absolute inset-0 bg-[#F5F3EF]" />

      {/* Primary sculpted organic amphitheater / bowl visual */}
      <svg
        className="absolute inset-0 w-full h-full object-cover"
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Subtle plaster noise filter for tactile realism */}
          <filter id="plaster-grain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.65"
              numOctaves="3"
              stitchTiles="stitch"
              result="noise"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.1   0 0 0 0 0.1   0 0 0 0 0.1   0 0 0 0.025 0"
              result="coloredNoise"
            />
            <feComposite in="SourceGraphic" in2="coloredNoise" operator="over" />
          </filter>

          {/* Gradients for organic surface contours */}
          <radialGradient id="bowl-depth" cx="50%" cy="46%" r="58%" fx="48%" fy="40%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="35%" stopColor="#FAF7F2" stopOpacity="0.7" />
            <stop offset="65%" stopColor="#EDE7DC" stopOpacity="0.55" />
            <stop offset="85%" stopColor="#E2DAD0" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#F5F3EF" stopOpacity="1" />
          </radialGradient>

          <linearGradient id="rim-light" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="40%" stopColor="#F5F2EC" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#DDD6CB" stopOpacity="0.5" />
          </linearGradient>

          <linearGradient id="shadow-gradient-left" x1="0%" y1="20%" x2="50%" y2="60%">
            <stop offset="0%" stopColor="#DDD5C8" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#F5F3EF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="shadow-gradient-right" x1="100%" y1="30%" x2="60%" y2="70%">
            <stop offset="0%" stopColor="#D9D0C3" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#F5F3EF" stopOpacity="0" />
          </linearGradient>

          {/* Restrained subtle crimson vital capillary accent */}
          <linearGradient id="vital-accent-flow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E11D48" stopOpacity="0.08" />
            <stop offset="50%" stopColor="#BE123C" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#881337" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ambient base layer */}
        <rect width="1600" height="1000" fill="#F5F3EF" />

        {/* Outer subtle contoured ridges (forming the top and outer rim) */}
        <path
          d="M -100 -50 
             Q 300 220 800 190 
             T 1700 -20 
             L 1700 1100 
             L -100 1100 Z"
          fill="url(#rim-light)"
          opacity="0.35"
        />

        {/* Soft sculptural left shoulder */}
        <path
          d="M -50 150 
             C 180 180, 320 380, 240 680 
             C 180 920, -50 980, -100 980 Z"
          fill="url(#shadow-gradient-left)"
        />

        {/* Soft sculptural right shoulder */}
        <path
          d="M 1650 160 
             C 1420 200, 1280 400, 1360 700 
             C 1420 920, 1680 980, 1700 980 Z"
          fill="url(#shadow-gradient-right)"
        />

        {/* The Main Sculpted Amphitheater Bowl / Crater */}
        <path
          d="M 120 280 
             C 240 140, 500 110, 800 120 
             C 1120 130, 1380 160, 1480 310 
             C 1560 430, 1540 620, 1420 760 
             C 1280 920, 980 940, 800 930 
             C 580 920, 310 900, 180 750 
             C 80 640, 40 400, 120 280 Z"
          fill="url(#bowl-depth)"
        />

        {/* Inner concentric organic rim contours (creating tactile relief) */}
        <path
          d="M 220 320 
             C 380 200, 600 180, 800 185 
             C 1040 190, 1260 210, 1380 340 
             C 1460 450, 1440 620, 1340 730 
             C 1220 860, 980 880, 800 870 
             C 600 860, 380 840, 260 720 
             C 170 620, 140 420, 220 320 Z"
          fill="#FAF8F5"
          opacity="0.6"
        />

        <path
          d="M 320 360 
             C 460 270, 640 250, 800 255 
             C 980 260, 1160 280, 1280 380 
             C 1360 470, 1340 610, 1250 700 
             C 1150 800, 960 820, 800 810 
             C 640 800, 460 780, 360 680 
             C 280 600, 250 440, 320 360 Z"
          fill="#FFFFFF"
          opacity="0.8"
        />

        {/* Soft organic contour hairlines for editorial architectural elegance */}
        <path
          d="M 190 310 
             C 360 180, 580 160, 800 165 
             C 1050 170, 1280 190, 1410 330 
             C 1490 440, 1470 630, 1360 750 
             C 1240 880, 990 900, 800 890 
             C 590 880, 360 860, 230 740 
             C 140 630, 110 410, 190 310 Z"
          fill="none"
          stroke="#E0D8CB"
          strokeWidth="1.2"
          opacity="0.45"
        />

        <path
          d="M 360 380 
             C 490 300, 650 280, 800 285 
             C 960 290, 1120 310, 1240 400 
             C 1310 480, 1290 600, 1210 680 
             C 1120 770, 950 790, 800 780 
             C 650 770, 490 750, 400 660 
             C 330 590, 300 450, 360 380 Z"
          fill="none"
          stroke="#EAE4D9"
          strokeWidth="1"
          opacity="0.5"
        />

        {/* Very subtle life-flow capillary curve in the background */}
        <path
          d="M 280 400 
             C 450 340, 700 330, 820 340 
             C 980 350, 1180 390, 1260 520 
             C 1330 630, 1240 740, 1100 770"
          fill="none"
          stroke="url(#vital-accent-flow)"
          strokeWidth="1.5"
          opacity="0.6"
        />

        {/* Plaster texture grain overlay */}
        <rect
          width="1600"
          height="1000"
          filter="url(#plaster-grain)"
          fill="#000000"
          opacity="0.04"
          style={{ mixBlendMode: 'multiply' }}
        />
      </svg>

      {/* Soft directional studio glow from top-left */}
      <div 
        className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-white/70 via-white/20 to-transparent blur-3xl pointer-events-none" 
      />

      {/* Gentle center focal highlight ensuring text contrast is crisp */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[550px] rounded-full bg-radial from-white/75 via-white/35 to-transparent blur-2xl pointer-events-none" 
      />

      {/* Restrained subtle warmth bottom edge fade */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#F5F3EF] via-[#F5F3EF]/70 to-transparent pointer-events-none" 
      />
    </div>
  );
};
