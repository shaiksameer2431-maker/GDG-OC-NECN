import React from 'react';

interface ProgressRingProps {
  progress: number; // 0 to 100
  size?: number;
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
  showLabel?: boolean;
  label?: string;
  subLabel?: string;
  labelClassName?: string;
  subLabelClassName?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress,
  size = 64,
  strokeWidth = 6,
  color = '#C89B1D',
  backgroundColor = '#EFE4CA',
  showLabel = true,
  label,
  subLabel,
  labelClassName = 'text-xs font-black text-[#C89B1D] tracking-tight leading-none',
  subLabelClassName = 'text-[9px] font-bold text-amber-900 leading-tight mt-0.5'
}) => {
  const normalizedProgress = Math.min(Math.max(progress, 0), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (normalizedProgress / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={backgroundColor}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-1">
          <span className={labelClassName}>
            {label ?? `${Math.round(normalizedProgress)}%`}
          </span>
          {subLabel && (
            <span className={subLabelClassName}>
              {subLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

