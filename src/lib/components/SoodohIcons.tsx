import React from 'react';
import { cn } from '../utils';

/**
 * Geometric Soodoh "S" vector emblem derived directly from the uploaded Soodoh SVG asset.
 */
export function SoodohMark({ className = 'w-11 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="280 162 680 843"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <rect x="480" y="162" width="360" height="158" rx="15" />
      <path d="M630 860C630 851.716 636.716 845 645 845H775C783.284 845 790 851.716 790 860V990C790 998.284 783.284 1005 775 1005H645C636.716 1005 630 998.284 630 990V860Z" />
      <path d="M423 775C423 766.716 429.716 760 438 760H563V915C563 923.284 556.284 930 548 930H438C429.716 930 423 923.284 423 915V775Z" />
      <path d="M560 640H645C653.284 640 660 646.716 660 655V745C660 753.284 653.284 760 645 760H560V640Z" />
      <path d="M280 575C280 566.716 286.716 560 295 560H543C554.046 560 563 568.954 563 580V640H295C286.716 640 280 633.284 280 625V575Z" />
      <rect x="280" y="320" width="200" height="320" rx="15" />
      <rect x="790" y="487" width="170" height="358" rx="15" />
      <path d="M681 495C681 486.716 687.716 480 696 480H945C953.284 480 960 486.716 960 495V625C960 633.284 953.284 640 945 640H696C687.716 640 681 633.284 681 625V495Z" />
    </svg>
  );
}

export interface SoodohLogoProps {
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Soodoh badge + wordmark lockup matching DESIGN.md section 10.
 */
export function SoodohLogo({ showText = true, size = 'md', className }: SoodohLogoProps) {
  const tileSize =
    size === 'sm' ? 'size-5' : size === 'lg' ? 'size-8' : 'size-6';
  const markSize =
    size === 'sm' ? 'w-[12px] h-[15px]' : size === 'lg' ? 'w-[19px] h-[23px]' : 'w-[14px] h-[17px]';
  const textClass =
    size === 'sm' ? 'text-[14px]' : size === 'lg' ? 'text-[18px]' : 'text-[15px]';

  return (
    <span className={cn('inline-flex items-center gap-2 select-none', className)}>
      <span
        className={cn(
          'flex shrink-0 items-center justify-center rounded-[4px] bg-[#FA500F] text-white',
          tileSize
        )}
      >
        <SoodohMark className={markSize} />
      </span>
      {showText && (
        <span className={cn('font-medium tracking-[-0.015em] text-[var(--text-default)]', textClass)}>
          soodoh
        </span>
      )}
    </span>
  );
}

/**
 * Signature 5-band warm spectrum accent strip.
 */
export function SoodohColorBars({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="flex items-stretch h-3 w-6 rounded-[1.5px] overflow-hidden shrink-0" aria-hidden="true">
        <div className="grow" style={{ backgroundColor: 'rgb(255, 215, 0)' }} />
        <div className="grow" style={{ backgroundColor: 'rgb(255, 175, 0)' }} />
        <div className="grow" style={{ backgroundColor: 'rgb(255, 130, 5)' }} />
        <div className="grow" style={{ backgroundColor: 'rgb(250, 80, 15)' }} />
      </div>
    );
  }
  return (
    <div className="flex rounded-[2px] w-min overflow-hidden shrink-0" aria-hidden="true">
      <div className="h-4 w-1.5" style={{ backgroundColor: 'rgb(255, 175, 1)' }} />
      <div className="h-4 w-1.5" style={{ backgroundColor: 'rgb(255, 130, 4)' }} />
      <div className="h-4 w-1.5" style={{ backgroundColor: 'rgb(250, 80, 15)' }} />
      <div className="h-4 w-1.5" style={{ backgroundColor: 'rgb(229, 19, 0)' }} />
      <div className="h-4 w-1.5" style={{ backgroundColor: 'rgb(196, 0, 29)' }} />
    </div>
  );
}

/**
 * 4-block Apps icon (3 aligned squares + top-right slightly rotated tile)
 */
export function AppsGridIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2.2" y="2.2" width="4.4" height="4.4" rx="1" />
      <rect x="2.2" y="9.4" width="4.4" height="4.4" rx="1" />
      <rect x="9.4" y="9.4" width="4.4" height="4.4" rx="1" />
      <rect x="9.4" y="2.2" width="4.4" height="4.4" rx="1" transform="rotate(15 11.6 4.4)" />
    </svg>
  );
}

/**
 * Crisp 8-dot circular ring icon for Context in sidebar
 */
export function ContextNodesIcon({ className = 'size-4' }: { className?: string }) {
  const dots = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
      {dots.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const cx = +(8 + 5.1 * Math.cos(rad)).toFixed(2);
        const cy = +(8 + 5.1 * Math.sin(rad)).toFixed(2);
        return <circle key={deg} cx={cx} cy={cy} r="1.05" />;
      })}
    </svg>
  );
}

/**
 * Top-right dashed speech bubble icon for Temporary Chat
 */
export function TemporaryChatIcon({ className = 'size-[18px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M10 2.75C5.996 2.75 2.75 5.996 2.75 10c0 1.38.386 2.67 1.055 3.768L2.95 17.05l3.282-.855A7.213 7.213 0 0 0 10 17.25c4.004 0 7.25-3.246 7.25-7.25S14.004 2.75 10 2.75Z"
        strokeDasharray="3.2 2.3"
      />
    </svg>
  );
}

/**
 * Inline crisp Google Calendar '31' icon (zero external network dependency)
 */
export function GoogleCalendarIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <rect x="2" y="2" width="16" height="16" rx="3" fill="#FFFFFF" />
      <path d="M5 2h10a3 3 0 0 1 3 3v1H2V5a3 3 0 0 1 3-3Z" fill="#4285F4" />
      <path d="M2 5v10a3 3 0 0 0 3 3h1V5H2Z" fill="#4285F4" />
      <path d="M14 5h4v9h-4V5Z" fill="#FBBC04" />
      <path d="M5 14h9v4H5a3 3 0 0 1-3-3v-1h3Z" fill="#34A853" />
      <path d="M14 14h4l-4 4v-4Z" fill="#EA4335" />
      <rect x="5.2" y="5.2" width="9.6" height="9.6" rx="1" fill="#FFFFFF" />
      <text
        x="10"
        y="12.6"
        textAnchor="middle"
        fontSize="7.2"
        fontWeight="700"
        fontFamily="Inter, sans-serif"
        fill="#1A73E8"
      >
        31
      </text>
    </svg>
  );
}

/**
 * Crisp upward arrow matching composer send button
 */
export function SendArrowIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 12.75V3.75" />
      <path d="M4.25 7.25 8 3.5l3.75 3.75" />
    </svg>
  );
}

/**
 * Multi-color isometric grid cube icon for Soodoh Code models
 */
export function CodeModelCubeIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
      <polygon points="9,1.8 15.6,5.4 9,9 2.4,5.4" fill="#38bdf8" />
      <polygon points="9,1.8 12.3,3.6 9,5.4 5.7,3.6" fill="#f97316" />
      <polygon points="9,5.4 12.3,7.2 9,9 5.7,7.2" fill="#2563eb" />
      <polygon points="2.4,5.4 9,9 9,16.2 2.4,12.6" fill="#2563eb" />
      <polygon points="2.4,5.4 5.7,7.2 5.7,10.8 2.4,9" fill="#0ea5e9" />
      <polygon points="5.7,10.8 9,12.6 9,16.2 5.7,14.4" fill="#ef4444" />
      <polygon points="15.6,5.4 9,9 9,16.2 15.6,12.6" fill="#1d4ed8" />
      <polygon points="12.3,7.2 15.6,5.4 15.6,9 12.3,10.8" fill="#f59e0b" />
      <polygon points="9,12.6 12.3,10.8 12.3,14.4 9,16.2" fill="#38bdf8" />
      <path
        d="M9 1.8L15.6 5.4V12.6L9 16.2L2.4 12.6V5.4L9 1.8ZM9 9V16.2M9 9L2.4 5.4M9 9L15.6 5.4"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}
