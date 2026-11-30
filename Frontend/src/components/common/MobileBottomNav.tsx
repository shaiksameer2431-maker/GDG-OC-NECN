import React from 'react';
import { Sparkles, Trophy, Compass, Award, Info, BarChart3 } from 'lucide-react';

interface MobileBottomNavProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentTab,
  onTabChange
}) => {
  const tabs = [
    { id: 'overview', label: 'Overview', icon: Sparkles },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'report', label: 'Report', icon: BarChart3 },
    { id: 'journey', label: 'Journey', icon: Compass },
    { id: 'achievements', label: 'Awards', icon: Award },
    { id: 'about', label: 'About', icon: Info },
  ];

  return (
    <nav 
      aria-label="Mobile Navigation Dock"
      className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-[#FAF6EC]/95 backdrop-blur-2xl border-t border-amber-300/40 shadow-[0_-10px_32px_rgba(253,211,91,0.18),inset_0_1px_2px_rgba(255,255,255,0.9)] px-2 py-1.5 select-none"
      style={{ 
        paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))',
        WebkitTapHighlightColor: 'transparent',
        outline: 'none'
      }}
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              style={{
                WebkitTapHighlightColor: 'transparent',
                outline: 'none',
                boxShadow: 'none'
              }}
              className="group relative flex flex-col items-center justify-center flex-1 py-1 px-1 transition-all duration-300 active:scale-95 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none select-none border-0"
            >
              {/* Tactile Neomorphic + Glassy Fluid Container */}
              <div
                style={{
                  WebkitTapHighlightColor: 'transparent',
                  outline: 'none'
                }}
                className={`relative flex items-center justify-center w-11 h-9 rounded-2xl transition-all duration-300 outline-none ${
                  isActive
                    ? 'bg-gradient-to-tr from-[#FDD35B]/35 via-white to-[#FED45C]/20 shadow-[inset_2px_2px_5px_#E8DEC7,inset_-2px_-2px_5px_#FFFFFF,0_4px_14px_rgba(253,211,91,0.45)] border border-[#FDD35B] text-amber-950'
                    : 'text-slate-500 group-hover:text-amber-900'
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-transform duration-300 ${
                    isActive
                      ? 'stroke-[2.5] scale-110 drop-shadow-[0_2px_6px_rgba(200,155,29,0.4)] text-amber-950'
                      : 'stroke-[1.9] group-hover:scale-105'
                  }`}
                />

                {/* Liquid Fluid Glass Dot Indicator */}
                {isActive && (
                  <span className="absolute -top-1 w-1.5 h-1.5 rounded-full bg-[#FDD35B] shadow-[0_0_8px_#FDD35B]" />
                )}
              </div>

              {/* Tab Label */}
              <span
                className={`text-[9.5px] tracking-tight mt-1 transition-colors duration-200 leading-none select-none ${
                  isActive
                    ? 'text-amber-950 font-black'
                    : 'text-slate-500 font-semibold'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
