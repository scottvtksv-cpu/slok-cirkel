import React from 'react';
import { PropKind } from '../game/types';

interface Props {
  kind: PropKind;
  color: string;
  size?: number;
}

export const PropBadgeIcon: React.FC<Props> = ({ kind, color, size = 28 }) => {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      {(() => {
        switch (kind) {
          case 'croissant':
            return (
              <>
                <path d="M5 20C5 13 10 9 16 9C22 9 27 13 27 20C24 22 21 20 19 18C17 16 15 16 13 18C11 20 8 22 5 20Z" fill="#f59e0b" stroke="#92400e" strokeWidth="1.8" />
                <path d="M12 10.5L13.5 17M20 10.5L18.5 17" stroke="#92400e" strokeWidth="1.5" strokeLinecap="round" />
              </>
            );
          case 'donut':
            return (
              <>
                <circle cx="16" cy="16" r="11" fill="#e0a054" stroke="#92400e" strokeWidth="1.6" />
                <circle cx="16" cy="16" r="9" fill="#f472b6" />
                <circle cx="16" cy="16" r="4" fill="#fff8ef" stroke="#92400e" strokeWidth="1.4" />
                <circle cx="12" cy="11" r="1.1" fill="#fef08a" />
                <circle cx="21" cy="12" r="1.1" fill="#38bdf8" />
                <circle cx="20" cy="21" r="1.1" fill="#ffffff" />
              </>
            );
          case 'teapot':
            return (
              <>
                <ellipse cx="15" cy="18" rx="8.5" ry="7" fill="#14b8a6" stroke="#0f766e" strokeWidth="1.6" />
                <path d="M22.5 16L28 12" stroke="#14b8a6" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M7 15C4 15 4 21 7 21" stroke="#0f766e" strokeWidth="2.2" fill="none" />
                <rect x="11" y="9.5" width="8" height="2.6" rx="1.3" fill="#0f766e" />
                <circle cx="15" cy="8" r="1.8" fill="#fbbf24" />
              </>
            );
          case 'wedding_cake':
            return (
              <>
                <rect x="5" y="21" width="22" height="6" rx="2" fill="#fff1f2" stroke="#fb7185" strokeWidth="1.5" />
                <rect x="8" y="14.5" width="16" height="6.5" rx="2" fill="#fff1f2" stroke="#fb7185" strokeWidth="1.5" />
                <rect x="11" y="9" width="10" height="5.5" rx="1.5" fill="#fff1f2" stroke="#fb7185" strokeWidth="1.5" />
                <polygon points="16,3.5 18.5,7 16,9 13.5,7" fill="#fbbf24" />
              </>
            );
          case 'star_block':
            return (
              <>
                <rect x="5" y="5" width="22" height="22" rx="4" fill="#eab308" stroke="#a16207" strokeWidth="1.8" />
                <polygon points="16,9 18,13.5 23,14 19.2,17.2 20.4,22 16,19.4 11.6,22 12.8,17.2 9,14 14,13.5" fill="#fef08a" />
              </>
            );
          case 'gift_box':
            return (
              <>
                <rect x="6" y="10" width="20" height="17" rx="2.5" fill="#a855f7" stroke="#6b21a8" strokeWidth="1.6" />
                <rect x="5" y="8" width="22" height="4.5" rx="1.5" fill="#c084fc" stroke="#6b21a8" strokeWidth="1.5" />
                <rect x="14.2" y="8" width="3.6" height="19" fill="#fbbf24" />
                <path d="M16 8C13 4 9.5 6 12 8M16 8C19 4 22.5 6 20 8" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" />
              </>
            );
          case 'toy_rocket':
            return (
              <>
                <path d="M16 3C12 8 11 14 11 22H21C21 14 20 8 16 3Z" fill="#f8fafc" stroke="#334155" strokeWidth="1.6" />
                <path d="M16 3C13.8 6 12.8 8.5 12.3 11H19.7C19.2 8.5 18.2 6 16 3Z" fill="#f43f5e" />
                <path d="M11 17L6 23H11V17ZM21 17L26 23H21V17Z" fill="#f43f5e" />
                <circle cx="16" cy="15.5" r="2.6" fill="#38bdf8" stroke="#334155" strokeWidth="1.2" />
              </>
            );
          case 'giant_robot':
            return (
              <>
                <rect x="9" y="6" width="14" height="8" rx="2" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5" />
                <rect x="11.5" y="8.5" width="9" height="3" rx="1" fill="#fde047" />
                <rect x="7" y="15" width="18" height="11" rx="2.5" fill="#06b6d4" stroke="#0e7490" strokeWidth="1.5" />
                <line x1="16" y1="6" x2="16" y2="3" stroke="#334155" strokeWidth="1.6" />
                <circle cx="16" cy="2.5" r="1.5" fill="#ef4444" />
              </>
            );
          case 'apple':
            return (
              <>
                <circle cx="16" cy="18" r="9" fill="#dc2626" stroke="#991b1b" strokeWidth="1.6" />
                <line x1="16" y1="9" x2="16" y2="5" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
                <ellipse cx="20" cy="7.5" rx="3.2" ry="1.8" transform="rotate(-20 20 7.5)" fill="#22c55e" />
              </>
            );
          case 'cheese_wheel':
            return (
              <>
                <ellipse cx="16" cy="19" rx="11" ry="6.5" fill="#eab308" stroke="#a16207" strokeWidth="1.6" />
                <ellipse cx="16" cy="14" rx="11" ry="6.5" fill="#facc15" stroke="#a16207" strokeWidth="1.6" />
                <rect x="13" y="12" width="6" height="4" rx="1" fill="#dc2626" />
              </>
            );
          case 'milk_can':
            return (
              <>
                <path d="M11 8H21L23 13V26H9V13L11 8Z" fill="#cbd5e1" stroke="#475569" strokeWidth="1.6" />
                <rect x="10" y="5" width="12" height="3" rx="1.2" fill="#94a3b8" stroke="#475569" strokeWidth="1.4" />
                <rect x="9.5" y="16" width="13" height="4" fill="#0284c7" />
              </>
            );
          case 'giant_pumpkin':
            return (
              <>
                <ellipse cx="11" cy="18" rx="6.5" ry="8.5" fill="#ea580c" stroke="#9a3412" strokeWidth="1.4" />
                <ellipse cx="21" cy="18" rx="6.5" ry="8.5" fill="#ea580c" stroke="#9a3412" strokeWidth="1.4" />
                <ellipse cx="16" cy="18" rx="6.5" ry="9" fill="#f97316" stroke="#9a3412" strokeWidth="1.4" />
                <path d="M16 9C16 6 18 5 20 5" stroke="#3f6212" strokeWidth="2.6" strokeLinecap="round" />
              </>
            );
          case 'mini_tractor':
            return (
              <>
                <rect x="6" y="14" width="18" height="7" rx="2" fill="#15803d" stroke="#14532d" strokeWidth="1.4" />
                <rect x="7" y="8" width="9" height="7" rx="1.5" fill="#15803d" stroke="#14532d" strokeWidth="1.4" />
                <rect x="9" y="9.5" width="5" height="4" fill="#bae6fd" />
                <circle cx="10.5" cy="22.5" r="5" fill="#1e293b" />
                <circle cx="10.5" cy="22.5" r="2.2" fill="#facc15" />
                <circle cx="22.5" cy="24" r="3.4" fill="#1e293b" />
                <circle cx="22.5" cy="24" r="1.4" fill="#facc15" />
              </>
            );
          case 'cone':
            return (
              <>
                <polygon points="16,4 24,25 8,25" fill="#f97316" stroke="#9a3412" strokeWidth="1.5" />
                <polygon points="13.2,12 18.8,12 20.5,16.5 11.5,16.5" fill="#f8fafc" />
                <rect x="5" y="24" width="22" height="3.5" rx="1.5" fill="#ea580c" />
              </>
            );
          case 'oil_drum':
            return (
              <>
                <rect x="8" y="5" width="16" height="22" rx="3" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.6" />
                <line x1="8" y1="12" x2="24" y2="12" stroke="#e2e8f0" strokeWidth="2.2" />
                <line x1="8" y1="20" x2="24" y2="20" stroke="#e2e8f0" strokeWidth="2.2" />
              </>
            );
          case 'toolbox':
            return (
              <>
                <rect x="5" y="11" width="22" height="15" rx="2.5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.6" />
                <path d="M11 11V8C11 7 12 6.5 13 6.5H19C20 6.5 21 7 21 8V11" stroke="#cbd5e1" strokeWidth="2.2" fill="none" />
                <line x1="5" y1="16" x2="27" y2="16" stroke="#7f1d1d" strokeWidth="1.6" />
                <rect x="14" y="14.5" width="4" height="3.5" rx="0.8" fill="#cbd5e1" />
              </>
            );
          case 'concrete_mixer':
            return (
              <>
                <ellipse cx="16" cy="14" rx="9" ry="7" transform="rotate(-24 16 14)" fill="#f59e0b" stroke="#92400e" strokeWidth="1.6" />
                <rect x="7" y="21" width="18" height="3" rx="1" fill="#334155" />
                <circle cx="10" cy="25" r="3" fill="#1e293b" />
                <circle cx="22" cy="25" r="3" fill="#1e293b" />
              </>
            );
          case 'excavator':
            return (
              <>
                <rect x="6" y="11" width="12" height="9" rx="2" fill="#eab308" stroke="#854d0e" strokeWidth="1.5" />
                <rect x="10" y="12.5" width="6" height="4.5" fill="#bae6fd" />
                <path d="M18 14L24 8L27 16" stroke="#eab308" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="24" y="16" width="5" height="4" rx="1" fill="#64748b" />
                <rect x="5" y="21" width="16" height="5" rx="2.5" fill="#1e293b" />
              </>
            );
          case 'goblet':
            return (
              <>
                <path d="M9 6H23L20 16H12L9 6Z" fill="#fbbf24" stroke="#b45309" strokeWidth="1.5" />
                <rect x="14.5" y="16" width="3" height="7" fill="#f59e0b" />
                <rect x="10" y="23" width="12" height="3" rx="1.5" fill="#fbbf24" stroke="#b45309" strokeWidth="1.4" />
              </>
            );
          case 'treasure_chest':
            return (
              <>
                <path d="M5 13C5 8.5 9 7 16 7C23 7 27 8.5 27 13V25H5V13Z" fill="#92400e" stroke="#451a03" strokeWidth="1.6" />
                <line x1="5" y1="15" x2="27" y2="15" stroke="#fbbf24" strokeWidth="2.4" />
                <rect x="13.5" y="13" width="5" height="5" rx="1" fill="#fde047" stroke="#92400e" strokeWidth="1" />
              </>
            );
          case 'marble_column':
            return (
              <>
                <rect x="7" y="5" width="18" height="4" rx="1" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.4" />
                <rect x="10" y="9" width="12" height="14" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.4" />
                <rect x="7" y="23" width="18" height="4" rx="1" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.4" />
              </>
            );
          case 'golden_statue':
            return (
              <>
                <polygon points="7,19 9,9 13,14 16,7 19,14 23,9 25,19" fill="#fbbf24" stroke="#b45309" strokeWidth="1.5" strokeLinejoin="round" />
                <rect x="7" y="19" width="18" height="7" rx="1.5" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.4" />
              </>
            );
          case 'palace_fountain':
            return (
              <>
                <rect x="5" y="19" width="22" height="7" rx="3" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
                <ellipse cx="16" cy="19.5" rx="9" ry="2.2" fill="#38bdf8" />
                <rect x="10" y="12.5" width="12" height="4" rx="2" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.3" />
                <path d="M16 12V6M16 6C13 6 12 8.5 12 10M16 6C19 6 20 8.5 20 10" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
              </>
            );
          default:
            return <circle cx="16" cy="16" r="10" fill={color} />;
        }
      })()}
    </svg>
  );
};
