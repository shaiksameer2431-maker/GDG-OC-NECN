import React from 'react';

export interface GoldMilestoneMedalProps {
  size?: number | string;
  className?: string;
  animate?: boolean;
  showRibbon?: boolean;
  tier?: 'gold' | 'silver' | 'bronze';
}

export const GoldMilestoneMedal: React.FC<GoldMilestoneMedalProps> = ({
  size = 240,
  className = '',
  animate = true,
  showRibbon = true,
  tier = 'gold',
}) => {
  const isBronze = tier === 'bronze';
  const isSilver = tier === 'silver';
  const isGold = tier === 'gold';

  const idPrefix = `gmm_${tier}`;
  const rimId = `${idPrefix}_Rim`;
  const sunburstId = `${idPrefix}_Sunburst`;
  const faceId = `${idPrefix}_Face`;
  const plaqueId = `${idPrefix}_Plaque`;
  const shimmerGradId = `${idPrefix}_Shimmer`;
  const topArchId = `${idPrefix}_TopArch`;
  const bottomArchId = `${idPrefix}_BottomArch`;
  const dropShadowId = `${idPrefix}_DropShadow`;

  // Color theme variables based on tier
  const colors = isBronze
    ? {
        rimTeeth: '#5A2508',
        bevelChannel: '#4A1E08',
        outerRingHighlight: '#FCE4D2',
        innerRingDark: '#5A2508',
        laurelStroke: '#3B1704',
        laurelHighlight: '#FCE4D2',
        laurelTie: '#FCE4D2',
        laurelBeadDark: '#3B1704',
        laurelBeadLight: '#E59E6B',
        sunburstSpokes: '#FFDECA',
        spokeStroke: '#5A2508',
        coreBorderHighlight: '#FCE4D2',
        coreDashedRing: '#6B3310',
        topArchFill: '#FFF0E6',
        topArchStroke: '#2A0C02',
        bottomArchFill: '#F8CFAC',
        bottomArchStroke: '#2A0C02',
        bracketsFill: '#FCE4D2',
        bracketsStroke: '#2A0C02',
        plaqueShadow: '#1F0A02',
        plaqueWire: '#F8CFAC',
        plaqueRivet: '#E59E6B',
        plaqueWordFill: '#FFF5EE',
        plaqueWordStroke: '#240801',
        plaqueMilestoneFill: '#F8CFAC',
        plaqueMilestoneStroke: '#2A0C02',
        plaqueReachedFill: '#FFDECA',
        plaqueReachedStroke: '#2A0C02',
        subBannerBg: '#1F0A02',
        subBannerBorder: '#B87333',
        subBannerText: '#FCE4D2',
        subBannerLabel: '★ 280 ACHIEVERS · BRONZE TIER ★',
        sparkleAccent: '#E59E6B',
        ribbonCenterStripe: '#CD7F32',
        ribbonBorder: '#E59E6B',
        titleWord: 'BRONZE',
      }
    : isSilver
    ? {
        rimTeeth: '#334155',
        bevelChannel: '#475569',
        outerRingHighlight: '#FFFFFF',
        innerRingDark: '#334155',
        laurelStroke: '#1E293B',
        laurelHighlight: '#FFFFFF',
        laurelTie: '#FFFFFF',
        laurelBeadDark: '#1E293B',
        laurelBeadLight: '#CBD5E1',
        sunburstSpokes: '#FFFFFF',
        spokeStroke: '#334155',
        coreBorderHighlight: '#FFFFFF',
        coreDashedRing: '#475569',
        topArchFill: '#FFFFFF',
        topArchStroke: '#0F172A',
        bottomArchFill: '#E2E8F0',
        bottomArchStroke: '#0F172A',
        bracketsFill: '#FFFFFF',
        bracketsStroke: '#0F172A',
        plaqueShadow: '#0B1120',
        plaqueWire: '#E2E8F0',
        plaqueRivet: '#CBD5E1',
        plaqueWordFill: '#FFFFFF',
        plaqueWordStroke: '#0F172A',
        plaqueMilestoneFill: '#CBD5E1',
        plaqueMilestoneStroke: '#0F172A',
        plaqueReachedFill: '#E2E8F0',
        plaqueReachedStroke: '#0F172A',
        subBannerBg: '#0F172A',
        subBannerBorder: '#94A3B8',
        subBannerText: '#F1F5F9',
        subBannerLabel: '★ 280 ACHIEVERS · SILVER TIER ★',
        sparkleAccent: '#CBD5E1',
        ribbonCenterStripe: '#CBD5E1',
        ribbonBorder: '#F1F5F9',
        titleWord: 'SILVER',
      }
    : {
        rimTeeth: '#6B4700',
        bevelChannel: '#684200',
        outerRingHighlight: '#FFF7B2',
        innerRingDark: '#8A5500',
        laurelStroke: '#523300',
        laurelHighlight: '#FFF2A3',
        laurelTie: '#FFF8DC',
        laurelBeadDark: '#523300',
        laurelBeadLight: '#FFE57F',
        sunburstSpokes: '#FFF4B8',
        spokeStroke: '#5E3800',
        coreBorderHighlight: '#FFF7A0',
        coreDashedRing: '#7A4500',
        topArchFill: '#FFFDE8',
        topArchStroke: '#2B0E00',
        bottomArchFill: '#FFEAA0',
        bottomArchStroke: '#2B0E00',
        bracketsFill: '#FFF2A3',
        bracketsStroke: '#381500',
        plaqueShadow: '#1F0800',
        plaqueWire: '#FFE885',
        plaqueRivet: '#FFE57F',
        plaqueWordFill: '#FFFDE8',
        plaqueWordStroke: '#2B0E00',
        plaqueMilestoneFill: '#FFD54F',
        plaqueMilestoneStroke: '#3B1500',
        plaqueReachedFill: '#FFF099',
        plaqueReachedStroke: '#3B1500',
        subBannerBg: '#260C00',
        subBannerBorder: '#D49A00',
        subBannerText: '#FFF4B8',
        subBannerLabel: '★ 280 ACHIEVERS · 2,661 BADGES ★',
        sparkleAccent: '#FFE57F',
        ribbonCenterStripe: '#FFD700',
        ribbonBorder: '#FFE066',
        titleWord: 'GOLD',
      };

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{
        width: typeof size === 'number' ? `${size}px` : size,
        height: typeof size === 'number' ? `${Number(size) * 1.18}px` : size,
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
          {/* Specular Rim Gradient */}
          {isBronze ? (
            <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5BA88" />
              <stop offset="15%" stopColor="#CD7F32" />
              <stop offset="30%" stopColor="#A0522D" />
              <stop offset="45%" stopColor="#F8CFAC" />
              <stop offset="60%" stopColor="#B87333" />
              <stop offset="75%" stopColor="#6B3310" />
              <stop offset="90%" stopColor="#E59E6B" />
              <stop offset="100%" stopColor="#8C481A" />
            </linearGradient>
          ) : isSilver ? (
            <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="15%" stopColor="#E2E8F0" />
              <stop offset="30%" stopColor="#CBD5E1" />
              <stop offset="45%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#94A3B8" />
              <stop offset="75%" stopColor="#64748B" />
              <stop offset="90%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          ) : (
            <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF2A3" />
              <stop offset="15%" stopColor="#FFD700" />
              <stop offset="30%" stopColor="#FFA000" />
              <stop offset="45%" stopColor="#FFF8DC" />
              <stop offset="60%" stopColor="#FFC107" />
              <stop offset="75%" stopColor="#B27B00" />
              <stop offset="90%" stopColor="#FFE57F" />
              <stop offset="100%" stopColor="#D49A00" />
            </linearGradient>
          )}

          {/* Deep Sunburst Core Gradient */}
          {isBronze ? (
            <radialGradient id={sunburstId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFDECA" />
              <stop offset="25%" stopColor="#E59E6B" />
              <stop offset="60%" stopColor="#B87333" />
              <stop offset="90%" stopColor="#8C481A" />
              <stop offset="100%" stopColor="#4A1E08" />
            </radialGradient>
          ) : isSilver ? (
            <radialGradient id={sunburstId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="25%" stopColor="#F1F5F9" />
              <stop offset="60%" stopColor="#CBD5E1" />
              <stop offset="90%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#475569" />
            </radialGradient>
          ) : (
            <radialGradient id={sunburstId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFEE6" />
              <stop offset="25%" stopColor="#FFE066" />
              <stop offset="60%" stopColor="#FFB300" />
              <stop offset="90%" stopColor="#E65100" />
              <stop offset="100%" stopColor="#7F2D00" />
            </radialGradient>
          )}

          {/* Inner Coin Surface Gradient */}
          {isBronze ? (
            <radialGradient id={faceId} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FCE4D2" />
              <stop offset="35%" stopColor="#D98A53" />
              <stop offset="70%" stopColor="#A85824" />
              <stop offset="100%" stopColor="#6E300B" />
            </radialGradient>
          ) : isSilver ? (
            <radialGradient id={faceId} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#F8FAFC" />
              <stop offset="70%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </radialGradient>
          ) : (
            <radialGradient id={faceId} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFF9D2" />
              <stop offset="35%" stopColor="#FFD54F" />
              <stop offset="70%" stopColor="#FF9800" />
              <stop offset="100%" stopColor="#B76200" />
            </radialGradient>
          )}

          {/* Raised Plaque Banner Gradient */}
          {isBronze ? (
            <linearGradient id={plaqueId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#361405" />
              <stop offset="12%" stopColor="#6B2D0E" />
              <stop offset="50%" stopColor="#240B02" />
              <stop offset="88%" stopColor="#6B2D0E" />
              <stop offset="100%" stopColor="#1A0701" />
            </linearGradient>
          ) : isSilver ? (
            <linearGradient id={plaqueId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="12%" stopColor="#334155" />
              <stop offset="50%" stopColor="#0B1120" />
              <stop offset="88%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          ) : (
            <linearGradient id={plaqueId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4A1800" />
              <stop offset="12%" stopColor="#8C3503" />
              <stop offset="50%" stopColor="#300F00" />
              <stop offset="88%" stopColor="#8C3503" />
              <stop offset="100%" stopColor="#1E0A00" />
            </linearGradient>
          )}

          {/* Specular Light Sweep Shimmer Gradient */}
          <linearGradient id={shimmerGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="42%" stopColor="rgba(255,255,255,0)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.7)" />
            <stop offset="58%" stopColor="rgba(255,255,255,0)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>

          {/* Arch Paths for Lettering */}
          <path id={topArchId} d="M 68,238 A 92,92 0 0,1 252,238" fill="none" />
          <path id={bottomArchId} d="M 78,244 A 82,82 0 0,0 242,244" fill="none" />

          {/* Filter for Heavy Metallic Relief Shadow */}
          <filter id={dropShadowId} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000000" floodOpacity="0.75" />
          </filter>
        </defs>

        {/* -----------------------------------------------------------------
            1. SUSPENSION LANYARD / RIBBON (Google Cloud Signature Stripes)
            ----------------------------------------------------------------- */}
        {showRibbon && (
          <g id="medal-ribbon" className={animate ? 'gmm-ribbon-reveal' : ''}>
            {/* Left Ribbon Leg */}
            <path d="M 125,0 L 160,118 L 110,118 L 82,0 Z" fill="#0F172A" />
            <path d="M 94,0 L 122,118 L 132,118 L 105,0 Z" fill="#4285F4" />
            <path d="M 105,0 L 132,118 L 142,118 L 115,0 Z" fill="#EA4335" />

            {/* Right Ribbon Leg */}
            <path d="M 195,0 L 160,118 L 210,118 L 238,0 Z" fill="#0F172A" />
            <path d="M 215,0 L 178,118 L 188,118 L 226,0 Z" fill="#FBBC04" />
            <path d="M 205,0 L 168,118 L 178,118 L 216,0 Z" fill="#34A853" />

            {/* Center Accent Stripes */}
            <path d="M 154,0 L 157,118 L 163,118 L 166,0 Z" fill={colors.ribbonCenterStripe} />

            {/* Ribbon Edge Borders */}
            <line x1="82" y1="0" x2="110" y2="118" stroke={colors.ribbonBorder} strokeWidth="2.5" />
            <line x1="238" y1="0" x2="210" y2="118" stroke={colors.ribbonBorder} strokeWidth="2.5" />

            {/* Fold Shadows */}
            <path d="M 160,118 L 125,0 L 160,0 Z" fill="black" opacity="0.18" />
            <path d="M 160,118 L 195,0 L 160,0 Z" fill="black" opacity="0.28" />
          </g>
        )}

        {/* -----------------------------------------------------------------
            2. SUSPENSION RING & METALLIC CLASP
            ----------------------------------------------------------------- */}
        <g id="medal-clasp" className={animate ? 'gmm-clasp-reveal' : ''}>
          <ellipse
            cx="160"
            cy="134"
            rx="24"
            ry="18"
            fill="none"
            stroke={`url(#${rimId})`}
            strokeWidth="7"
          />
          <ellipse
            cx="160"
            cy="134"
            rx="22"
            ry="16"
            fill="none"
            stroke={colors.outerRingHighlight}
            strokeWidth="1.5"
            opacity="0.8"
          />

          <rect
            x="138"
            y="130"
            width="44"
            height="14"
            rx="4"
            fill={`url(#${rimId})`}
            filter={`url(#${dropShadowId})`}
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
            3. MAIN 3D METALLION
            ----------------------------------------------------------------- */}
        <g id="medal-disc" className={animate ? 'gmm-disc-reveal' : ''} filter={`url(#${dropShadowId})`}>
          {/* Base Rim Disc */}
          <circle cx="160" cy="240" r="104" fill={`url(#${rimId})`} />

          {/* Knurled Outer Edge Notches */}
          {Array.from({ length: 36 }).map((_, i) => {
            const angle = (i * 360) / 36;
            return (
              <line
                key={i}
                x1="160"
                y1="138"
                x2="160"
                y2="144"
                stroke={colors.rimTeeth}
                strokeWidth="2.5"
                transform={`rotate(${angle} 160 240)`}
              />
            );
          })}

          {/* First Beveled Channel */}
          <circle cx="160" cy="240" r="98" fill="none" stroke={colors.bevelChannel} strokeWidth="2.5" />
          <circle cx="160" cy="240" r="96" fill={`url(#${faceId})`} />

          {/* Raised Relief Outer Ring */}
          <circle cx="160" cy="240" r="95" fill="none" stroke={colors.outerRingHighlight} strokeWidth="2" opacity="0.95" />
          <circle cx="160" cy="240" r="88" fill="none" stroke={colors.innerRingDark} strokeWidth="1.5" />

          {/* Laurel Leaves */}
          <g id="laurel-wreath" fill={`url(#${rimId})`} stroke={colors.laurelStroke} strokeWidth="0.8">
            {[-60, -42, -24, -6, 12, 30, 48, 66].map((deg, idx) => (
              <g key={`l-${idx}`} transform={`rotate(${deg} 160 240)`}>
                <path
                  d="M 75,232 C 70,224 76,214 84,216 C 88,222 83,230 75,232 Z"
                  fill={`url(#${rimId})`}
                />
                <path
                  d="M 74,236 C 68,230 70,220 78,222 C 81,228 78,235 74,236 Z"
                  fill={colors.laurelHighlight}
                  opacity="0.85"
                />
              </g>
            ))}

            {[60, 42, 24, 6, -12, -30, -48, -66].map((deg, idx) => (
              <g key={`r-${idx}`} transform={`rotate(${deg} 160 240)`}>
                <path
                  d="M 245,232 C 250,224 244,214 236,216 C 232,222 237,230 245,232 Z"
                  fill={`url(#${rimId})`}
                />
                <path
                  d="M 246,236 C 252,230 250,220 242,222 C 239,228 242,235 246,236 Z"
                  fill={colors.laurelHighlight}
                  opacity="0.85"
                />
              </g>
            ))}

            <path
              d="M 152,324 C 156,321 164,321 168,324 C 164,327 156,327 152,324 Z"
              fill={colors.laurelTie}
            />
            <circle cx="160" cy="324" r="3.5" fill={colors.laurelBeadDark} />
            <circle cx="160" cy="324" r="2.2" fill={colors.laurelBeadLight} />
          </g>

          {/* Inner Recessed Beaded Ring */}
          <circle cx="160" cy="240" r="76" fill={`url(#${sunburstId})`} stroke={colors.spokeStroke} strokeWidth="2.5" />

          {/* Radiant Sunburst Optical Ray Spokes */}
          {Array.from({ length: 24 }).map((_, i) => {
            const angle = (i * 360) / 24;
            return (
              <polygon
                key={`ray-${i}`}
                points="160,172 163,240 157,240"
                fill={colors.sunburstSpokes}
                opacity={i % 2 === 0 ? '0.35' : '0.15'}
                transform={`rotate(${angle} 160 240)`}
              />
            );
          })}

          <circle cx="160" cy="240" r="74" fill="none" stroke={colors.coreBorderHighlight} strokeWidth="1.2" opacity="0.9" />
          <circle cx="160" cy="240" r="54" fill="none" stroke={colors.coreDashedRing} strokeWidth="1" strokeDasharray="3 2" />

          {/* ARCHED EMBOSSED LETTERING */}
          <text
            fontSize="11.5"
            fontWeight="900"
            letterSpacing="2.5"
            fill={colors.topArchFill}
            stroke={colors.topArchStroke}
            strokeWidth="1.2"
            style={{ textTransform: 'uppercase', fontVariantNumeric: 'tabular-nums', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.9))' }}
          >
            <textPath href={`#${topArchId}`} startOffset="50%" textAnchor="middle">
              ★ GDG ON CAMPUS NECN ★
            </textPath>
          </text>

          <text
            fontSize="9"
            fontWeight="900"
            letterSpacing="2.6"
            fill={colors.bottomArchFill}
            stroke={colors.bottomArchStroke}
            strokeWidth="0.9"
            style={{ textTransform: 'uppercase', filter: 'drop-shadow(0 1.5px 2px rgba(0,0,0,0.85))' }}
          >
            <textPath href={`#${bottomArchId}`} startOffset="50%" textAnchor="middle">
              ★ CHAPTER EXCELLENCE ★
            </textPath>
          </text>

          {/* CENTERPIECE: 3D PLAQUE */}
          <g transform="translate(160, 194)">
            <text
              x="0"
              y="-10"
              textAnchor="middle"
              fontSize="14"
              fontWeight="900"
              fill={colors.bracketsFill}
              stroke={colors.bracketsStroke}
              strokeWidth="0.9"
              letterSpacing="3.5"
              style={{ filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.8))' }}
            >
              &lt; / &gt;
            </text>
            <circle cx="-15" cy="5" r="2.4" fill="#4285F4" stroke="#FFF" strokeWidth="0.6" />
            <circle cx="-5" cy="5" r="2.4" fill="#EA4335" stroke="#FFF" strokeWidth="0.6" />
            <circle cx="5" cy="5" r="2.4" fill="#FBBC04" stroke="#FFF" strokeWidth="0.6" />
            <circle cx="15" cy="5" r="2.4" fill="#34A853" stroke="#FFF" strokeWidth="0.6" />
          </g>

          <g id="plaque-banner" transform="translate(160, 244)">
            <rect
              x="-73"
              y="-25"
              width="146"
              height="50"
              rx="7"
              fill={colors.plaqueShadow}
              opacity="0.92"
            />
            <rect
              x="-71"
              y="-27"
              width="142"
              height="48"
              rx="6"
              fill={`url(#${plaqueId})`}
              stroke={`url(#${rimId})`}
              strokeWidth="2.5"
            />
            <rect
              x="-67"
              y="-23"
              width="134"
              height="40"
              rx="4"
              fill="none"
              stroke={colors.plaqueWire}
              strokeWidth="1.0"
              opacity="0.85"
            />

            <circle cx="-62" cy="-18" r="1.6" fill={colors.plaqueRivet} />
            <circle cx="62" cy="-18" r="1.6" fill={colors.plaqueRivet} />
            <circle cx="-62" cy="12" r="1.6" fill={colors.plaqueRivet} />
            <circle cx="62" cy="12" r="1.6" fill={colors.plaqueRivet} />

            <text
              x="0"
              y="-6"
              textAnchor="middle"
              fontSize={isBronze ? "18" : isSilver ? "19" : "21"}
              fontWeight="900"
              fontFamily="system-ui, -apple-system, sans-serif"
              letterSpacing={isBronze ? "2.5" : "3.5"}
              fill={colors.plaqueWordFill}
              stroke={colors.plaqueWordStroke}
              strokeWidth="1.5"
              style={{ filter: 'drop-shadow(0 3px 3px rgba(0,0,0,0.9))' }}
            >
              {colors.titleWord}
            </text>

            <text
              x="0"
              y="7"
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="900"
              fontFamily="system-ui, -apple-system, sans-serif"
              letterSpacing="3"
              fill={colors.plaqueMilestoneFill}
              stroke={colors.plaqueMilestoneStroke}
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
              fill={colors.plaqueReachedFill}
              stroke={colors.plaqueReachedStroke}
              strokeWidth="0.7"
            >
              REACHED
            </text>
          </g>

          {/* Sub-Banner Stats */}
          <g transform="translate(160, 282)">
            <rect
              x="-63"
              y="-9"
              width="126"
              height="18"
              rx="9"
              fill={colors.subBannerBg}
              stroke={colors.subBannerBorder}
              strokeWidth="1.4"
            />
            <text
              x="0"
              y="3.5"
              textAnchor="middle"
              fontSize="7.8"
              fontWeight="900"
              letterSpacing="1.4"
              fill={colors.subBannerText}
            >
              {colors.subBannerLabel}
            </text>
          </g>

          {/* Specular Sheen */}
          <circle
            cx="160"
            cy="240"
            r="104"
            fill={`url(#${shimmerGradId})`}
            style={{
              mixBlendMode: 'overlay',
              animation: animate ? 'gmmSweep 4s ease-in-out infinite' : 'none',
            }}
          />

          {/* Sparkles */}
          <g transform="translate(225, 175)">
            <path
              d="M 0,-10 Q 0,0 10,0 Q 0,0 0,10 Q 0,0 -10,0 Q 0,0 0,-10 Z"
              fill="#FFFFFF"
              className={animate ? 'animate-pulse' : ''}
              style={{ animationDuration: '2s' }}
            />
            <circle cx="0" cy="0" r="2.5" fill={colors.sparkleAccent} />
          </g>

          <g transform="translate(98, 298)">
            <path
              d="M 0,-8 Q 0,0 8,0 Q 0,0 0,8 Q 0,0 -8,0 Q 0,0 0,-8 Z"
              fill="#FFFFFF"
              className={animate ? 'animate-pulse' : ''}
              style={{ animationDuration: '2.4s', animationDelay: '1s' }}
            />
            <circle cx="0" cy="0" r="2" fill={colors.sparkleAccent} />
          </g>
        </g>
      </svg>
    </div>
  );
};

export default GoldMilestoneMedal;
