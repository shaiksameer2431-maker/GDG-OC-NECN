import React from 'react';

interface GoldMilestoneMedalProps {
  size?: number | string;
  className?: string;
  animate?: boolean;
  showRibbon?: boolean;
}

export const GoldMilestoneMedal: React.FC<GoldMilestoneMedalProps> = ({
  size = 240,
  className = '',
  animate = true,
  showRibbon = true,
}) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{
        width: typeof size === 'number' ? `${size}px` : size,
        height: typeof size === 'number' ? `${size * 1.18}px` : size,
      }}
    >
      <svg
        viewBox="0 0 320 380"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full drop-shadow-[0_16px_36px_rgba(0,0,0,0.85)] ${
          animate ? 'transition-transform duration-500 hover:scale-105' : ''
        }`}
      >
        <defs>
          {/* 3D Specular Gold Gradient (Bevels & Rim) */}
          <linearGradient id="gmmGoldRim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF2A3" />
            <stop offset="15%" stopColor="#FFD700" />
            <stop offset="30%" stopColor="#FFA000" />
            <stop offset="45%" stopColor="#FFF8DC" />
            <stop offset="60%" stopColor="#FFC107" />
            <stop offset="75%" stopColor="#B27B00" />
            <stop offset="90%" stopColor="#FFE57F" />
            <stop offset="100%" stopColor="#D49A00" />
          </linearGradient>

          {/* Deep Sunburst Core Gradient */}
          <radialGradient id="gmmGoldSunburst" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFEE6" />
            <stop offset="25%" stopColor="#FFE066" />
            <stop offset="60%" stopColor="#FFB300" />
            <stop offset="90%" stopColor="#E65100" />
            <stop offset="100%" stopColor="#7F2D00" />
          </radialGradient>

          {/* Inner Coin Surface Gradient */}
          <radialGradient id="gmmGoldFace" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFF9D2" />
            <stop offset="35%" stopColor="#FFD54F" />
            <stop offset="70%" stopColor="#FF9800" />
            <stop offset="100%" stopColor="#B76200" />
          </radialGradient>

          {/* Raised Plaque Banner Gradient */}
          <linearGradient id="gmmPlaque" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4A1800" />
            <stop offset="12%" stopColor="#8C3503" />
            <stop offset="50%" stopColor="#300F00" />
            <stop offset="88%" stopColor="#8C3503" />
            <stop offset="100%" stopColor="#1E0A00" />
          </linearGradient>

          {/* Ribbon Shadow */}
          <linearGradient id="gmmRibbonShadow" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(0,0,0,0.3)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </linearGradient>

          {/* Specular Light Sweep Shimmer Gradient */}
          <linearGradient id="gmmShimmerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="42%" stopColor="rgba(255,255,255,0)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.7)" />
            <stop offset="58%" stopColor="rgba(255,255,255,0)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>

          {/* Arch Paths for Lettering */}
          <path
            id="gmmTopArch"
            d="M 68,238 A 92,92 0 0,1 252,238"
            fill="none"
          />
          <path
            id="gmmBottomArch"
            d="M 78,244 A 82,82 0 0,0 242,244"
            fill="none"
          />

          {/* Filter for Heavy Metallic Relief Shadow */}
          <filter id="gmmDropShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000000" floodOpacity="0.75" />
          </filter>
        </defs>

        {/* -----------------------------------------------------------------
            1. SUSPENSION LANYARD / RIBBON (Google Cloud Signature Stripes)
            ----------------------------------------------------------------- */}
        {showRibbon && (
          <g id="medal-ribbon" className={animate ? 'gmm-ribbon-reveal' : ''}>
            {/* Left Ribbon Leg */}
            <path
              d="M 125,0 L 160,118 L 110,118 L 82,0 Z"
              fill="#0F172A"
            />
            <path
              d="M 94,0 L 122,118 L 132,118 L 105,0 Z"
              fill="#4285F4"
            />
            <path
              d="M 105,0 L 132,118 L 142,118 L 115,0 Z"
              fill="#EA4335"
            />

            {/* Right Ribbon Leg */}
            <path
              d="M 195,0 L 160,118 L 210,118 L 238,0 Z"
              fill="#0F172A"
            />
            <path
              d="M 215,0 L 178,118 L 188,118 L 226,0 Z"
              fill="#FBBC04"
            />
            <path
              d="M 205,0 L 168,118 L 178,118 L 216,0 Z"
              fill="#34A853"
            />

            {/* Center Gold Accent Stripes */}
            <path
              d="M 154,0 L 157,118 L 163,118 L 166,0 Z"
              fill="#FFD700"
            />

            {/* Ribbon Edge Gold Borders */}
            <line x1="82" y1="0" x2="110" y2="118" stroke="#FFE066" strokeWidth="2.5" />
            <line x1="238" y1="0" x2="210" y2="118" stroke="#FFE066" strokeWidth="2.5" />

            {/* Fold Shadows */}
            <path
              d="M 160,118 L 125,0 L 160,0 Z"
              fill="black"
              opacity="0.18"
            />
            <path
              d="M 160,118 L 195,0 L 160,0 Z"
              fill="black"
              opacity="0.28"
            />
          </g>
        )}

        {/* -----------------------------------------------------------------
            2. SUSPENSION RING & METALLIC CLASP
            ----------------------------------------------------------------- */}
        <g id="medal-clasp" className={animate ? 'gmm-clasp-reveal' : ''}>
          {/* Heavy Top Ring */}
          <ellipse
            cx="160"
            cy="134"
            rx="24"
            ry="18"
            fill="none"
            stroke="url(#gmmGoldRim)"
            strokeWidth="7"
          />
          <ellipse
            cx="160"
            cy="134"
            rx="22"
            ry="16"
            fill="none"
            stroke="#FFF2A3"
            strokeWidth="1.5"
            opacity="0.8"
          />

          {/* Heavy Beveled Mounting Clasp */}
          <rect
            x="138"
            y="130"
            width="44"
            height="14"
            rx="4"
            fill="url(#gmmGoldRim)"
            filter="url(#gmmDropShadow)"
          />
          <rect
            x="140"
            y="132"
            width="40"
            height="10"
            rx="2"
            fill="none"
            stroke="#FFFEE6"
            strokeWidth="1"
            opacity="0.9"
          />
        </g>

        {/* -----------------------------------------------------------------
            3. MAIN 24K GOLD MEDALLION (Center at 160, 240, R=104)
            ----------------------------------------------------------------- */}
        <g id="medal-disc" className={animate ? 'gmm-disc-reveal' : ''} filter="url(#gmmDropShadow)">
          {/* Base Rim Disc */}
          <circle cx="160" cy="240" r="104" fill="url(#gmmGoldRim)" />

          {/* Knurled Outer Edge Notches (36 Radiating Precision Teeth) */}
          {Array.from({ length: 36 }).map((_, i) => {
            const angle = (i * 360) / 36;
            return (
              <line
                key={i}
                x1="160"
                y1="138"
                x2="160"
                y2="144"
                stroke="#6B4700"
                strokeWidth="2.5"
                transform={`rotate(${angle} 160 240)`}
              />
            );
          })}

          {/* First Beveled Channel */}
          <circle cx="160" cy="240" r="98" fill="none" stroke="#684200" strokeWidth="2.5" />
          <circle cx="160" cy="240" r="96" fill="url(#gmmGoldFace)" />

          {/* Raised Relief Outer Ring */}
          <circle cx="160" cy="240" r="95" fill="none" stroke="#FFF7B2" strokeWidth="2" opacity="0.95" />
          <circle cx="160" cy="240" r="88" fill="none" stroke="#8A5500" strokeWidth="1.5" />

          {/* -------------------------------------------------------------
              LAUREL WREATH OF EXCELLENCE (Left & Right Handcrafted Branches)
              ------------------------------------------------------------- */}
          <g id="laurel-wreath" fill="url(#gmmGoldRim)" stroke="#523300" strokeWidth="0.8">
            {/* Left Laurel Leaves */}
            {[-60, -42, -24, -6, 12, 30, 48, 66].map((deg, idx) => (
              <g key={`l-${idx}`} transform={`rotate(${deg} 160 240)`}>
                <path
                  d="M 75,232 C 70,224 76,214 84,216 C 88,222 83,230 75,232 Z"
                  fill="url(#gmmGoldRim)"
                />
                <path
                  d="M 74,236 C 68,230 70,220 78,222 C 81,228 78,235 74,236 Z"
                  fill="#FFF2A3"
                  opacity="0.85"
                />
              </g>
            ))}

            {/* Right Laurel Leaves */}
            {[60, 42, 24, 6, -12, -30, -48, -66].map((deg, idx) => (
              <g key={`r-${idx}`} transform={`rotate(${deg} 160 240)`}>
                <path
                  d="M 245,232 C 250,224 244,214 236,216 C 232,222 237,230 245,232 Z"
                  fill="url(#gmmGoldRim)"
                />
                <path
                  d="M 246,236 C 252,230 250,220 242,222 C 239,228 242,235 246,236 Z"
                  fill="#FFF2A3"
                  opacity="0.85"
                />
              </g>
            ))}

            {/* Laurel Tie Ribbon at bottom */}
            <path
              d="M 152,324 C 156,321 164,321 168,324 C 164,327 156,327 152,324 Z"
              fill="#FFF8DC"
            />
            <circle cx="160" cy="324" r="3.5" fill="#523300" />
            <circle cx="160" cy="324" r="2.2" fill="#FFE57F" />
          </g>

          {/* Inner Recessed Beaded Ring */}
          <circle cx="160" cy="240" r="76" fill="url(#gmmGoldSunburst)" stroke="#5E3800" strokeWidth="2.5" />

          {/* Radiant Sunburst Optical Ray Spokes (24 Radiating Blades) */}
          {Array.from({ length: 24 }).map((_, i) => {
            const angle = (i * 360) / 24;
            return (
              <polygon
                key={`ray-${i}`}
                points="160,172 163,240 157,240"
                fill="#FFF4B8"
                opacity={i % 2 === 0 ? '0.35' : '0.15'}
                transform={`rotate(${angle} 160 240)`}
              />
            );
          })}

          {/* Inner Core Border Ring */}
          <circle cx="160" cy="240" r="74" fill="none" stroke="#FFF7A0" strokeWidth="1.2" opacity="0.9" />
          <circle cx="160" cy="240" r="54" fill="none" stroke="#7A4500" strokeWidth="1" strokeDasharray="3 2" />

          {/* -------------------------------------------------------------
              ARCHED EMBOSSED LETTERING — HIGH CONTRAST & RAZOR SHARP
              ------------------------------------------------------------- */}
          <text
            fontSize="11.5"
            fontWeight="900"
            letterSpacing="2.5"
            fill="#FFFDE8"
            stroke="#2B0E00"
            strokeWidth="1.2"
            style={{ textTransform: 'uppercase', fontVariantNumeric: 'tabular-nums', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.9))' }}
          >
            <textPath href="#gmmTopArch" startOffset="50%" textAnchor="middle">
              ★ GDG ON CAMPUS NECN ★
            </textPath>
          </text>

          <text
            fontSize="9"
            fontWeight="900"
            letterSpacing="2.6"
            fill="#FFEAA0"
            stroke="#2B0E00"
            strokeWidth="0.9"
            style={{ textTransform: 'uppercase', filter: 'drop-shadow(0 1.5px 2px rgba(0,0,0,0.85))' }}
          >
            <textPath href="#gmmBottomArch" startOffset="50%" textAnchor="middle">
              ★ CHAPTER EXCELLENCE ★
            </textPath>
          </text>

          {/* -------------------------------------------------------------
              CENTERPIECE: 3D GOLDEN PLAQUE WITH "GOLD MILESTONE REACHED"
              ------------------------------------------------------------- */}
          {/* Official Google Cloud Brackets Emblem & Color Dots */}
          <g transform="translate(160, 194)">
            {/* 3D Google Cloud Brackets */}
            <text
              x="0"
              y="-10"
              textAnchor="middle"
              fontSize="14"
              fontWeight="900"
              fill="#FFF2A3"
              stroke="#381500"
              strokeWidth="0.9"
              letterSpacing="3.5"
              style={{ filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.8))' }}
            >
              &lt; / &gt;
            </text>
            {/* Google 4-Color Accent Dots */}
            <circle cx="-15" cy="5" r="2.4" fill="#4285F4" stroke="#FFF" strokeWidth="0.6" />
            <circle cx="-5" cy="5" r="2.4" fill="#EA4335" stroke="#FFF" strokeWidth="0.6" />
            <circle cx="5" cy="5" r="2.4" fill="#FBBC04" stroke="#FFF" strokeWidth="0.6" />
            <circle cx="15" cy="5" r="2.4" fill="#34A853" stroke="#FFF" strokeWidth="0.6" />
          </g>

          {/* Luxury 3D Plaque / Cartouche */}
          <g id="plaque-banner" transform="translate(160, 244)">
            {/* Deep Plaque Shadow */}
            <rect
              x="-73"
              y="-25"
              width="146"
              height="50"
              rx="7"
              fill="#1F0800"
              opacity="0.92"
            />
            {/* Plaque Gold Bevel */}
            <rect
              x="-71"
              y="-27"
              width="142"
              height="48"
              rx="6"
              fill="url(#gmmPlaque)"
              stroke="url(#gmmGoldRim)"
              strokeWidth="2.5"
            />
            {/* Inner Gold Wire Inlay */}
            <rect
              x="-67"
              y="-23"
              width="134"
              height="40"
              rx="4"
              fill="none"
              stroke="#FFE885"
              strokeWidth="1.0"
              opacity="0.85"
            />

            {/* Corner Decorative Screws/Rivets */}
            <circle cx="-62" cy="-18" r="1.6" fill="#FFE57F" />
            <circle cx="62" cy="-18" r="1.6" fill="#FFE57F" />
            <circle cx="-62" cy="12" r="1.6" fill="#FFE57F" />
            <circle cx="62" cy="12" r="1.6" fill="#FFE57F" />

            {/* PRIMARY INSCRIPTION: "GOLD MILESTONE REACHED" */}
            <text
              x="0"
              y="-6"
              textAnchor="middle"
              fontSize="21"
              fontWeight="900"
              fontFamily="system-ui, -apple-system, sans-serif"
              letterSpacing="3.5"
              fill="#FFFDE8"
              stroke="#2B0E00"
              strokeWidth="1.5"
              style={{ filter: 'drop-shadow(0 3px 3px rgba(0,0,0,0.9))' }}
            >
              GOLD
            </text>

            <text
              x="0"
              y="7"
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="900"
              fontFamily="system-ui, -apple-system, sans-serif"
              letterSpacing="3"
              fill="#FFD54F"
              stroke="#3B1500"
              strokeWidth="0.8"
            >
              MILESTONE
            </text>

            <text
              x="0"
              y="18"
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="900"
              fontFamily="system-ui, -apple-system, sans-serif"
              letterSpacing="4"
              fill="#FFF099"
              stroke="#3B1500"
              strokeWidth="0.7"
            >
              REACHED
            </text>
          </g>

          {/* Sub-Banner Stats: "280 ACHIEVERS · 2,661 BADGES" */}
          <g transform="translate(160, 282)">
            <rect
              x="-63"
              y="-9"
              width="126"
              height="18"
              rx="9"
              fill="#260C00"
              stroke="#D49A00"
              strokeWidth="1.4"
            />
            <text
              x="0"
              y="3.5"
              textAnchor="middle"
              fontSize="7.8"
              fontWeight="900"
              letterSpacing="1.4"
              fill="#FFF4B8"
            >
              ★ 280 ACHIEVERS · 2,661 BADGES ★
            </text>
          </g>

          {/* -------------------------------------------------------------
              SPECULAR SHEEN & GLINT SPARKLES
              ------------------------------------------------------------- */}
          {/* Specular Diagonal Sheen Sweep */}
          <circle
            cx="160"
            cy="240"
            r="104"
            fill="url(#gmmShimmerGrad)"
            style={{
              mixBlendMode: 'overlay',
              animation: animate ? 'gmmSweep 4s ease-in-out infinite' : 'none',
            }}
          />

          {/* Top-Right Star Sparkle Glint */}
          <g transform="translate(225, 175)">
            <path
              d="M 0,-10 Q 0,0 10,0 Q 0,0 0,10 Q 0,0 -10,0 Q 0,0 0,-10 Z"
              fill="#FFFFFF"
              className={animate ? 'animate-pulse' : ''}
              style={{ animationDuration: '2s' }}
            />
            <circle cx="0" cy="0" r="2.5" fill="#FFE57F" />
          </g>

          {/* Bottom-Left Star Sparkle Glint */}
          <g transform="translate(98, 298)">
            <path
              d="M 0,-8 Q 0,0 8,0 Q 0,0 0,8 Q 0,0 -8,0 Q 0,0 0,-8 Z"
              fill="#FFFFFF"
              className={animate ? 'animate-pulse' : ''}
              style={{ animationDuration: '2.4s', animationDelay: '1s' }}
            />
            <circle cx="0" cy="0" r="2" fill="#FFE57F" />
          </g>
        </g>
      </svg>
    </div>
  );
};

export default GoldMilestoneMedal;
