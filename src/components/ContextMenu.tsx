/**
 * TARS Mini - Minimal Futuristic Context Menu
 */

import React, { useEffect, useRef } from 'react';
import {
  MessageSquare,
  Compass,
  Footprints,
  Home,
  Gamepad2,
  Moon,
  Sun,
  Settings,
  EyeOff,
  Power,
  Hand,
  PictureInPicture2,
  ExternalLink,
} from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';

interface ContextMenuProps {
  x: number;
  y: number;
  isOpen: boolean;
  onClose: () => void;
  onSelectAction: (action: string) => void;
  isSleeping: boolean;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  isOpen,
  onClose,
  onSelectAction,
  isSleeping,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      audioEngine.playJointClick(0.5);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Ensure menu stays within window boundaries
  const menuWidth = 190;
  const menuHeight = 360;
  const posX = Math.min(x, window.innerWidth - menuWidth - 10);
  const posY = Math.min(y, window.innerHeight - menuHeight - 10);

  const menuItems = [
    { id: 'talk', label: 'Talk', icon: MessageSquare, shortcut: 'T' },
    { id: 'follow_cursor', label: 'Follow Cursor', icon: Compass, shortcut: 'F' },
    { id: 'stay_here', label: 'Stay Here', icon: Hand, shortcut: 'Space' },
    { id: 'explore', label: 'Explore', icon: Footprints, shortcut: 'E' },
    { id: 'go_home', label: 'Go Home', icon: Home, shortcut: 'H' },
    { id: 'play', label: 'Play', icon: Gamepad2, shortcut: 'P' },
    ...(isSleeping
      ? [{ id: 'wake', label: 'Wake', icon: Sun, shortcut: 'W' }]
      : [{ id: 'sleep', label: 'Sleep', icon: Moon, shortcut: 'S' }]),
    { id: 'pop_out', label: 'Pop Out (PiP)', icon: PictureInPicture2, shortcut: 'P' },
    { id: 'divider-1', type: 'divider' },
    { id: 'settings', label: 'Settings', icon: Settings, shortcut: ',' },
    { id: 'hide', label: 'Hide', icon: EyeOff, shortcut: 'Esc' },
    { id: 'exit', label: 'Exit', icon: Power, shortcut: 'Q', danger: true },
  ];

  const handleItemClick = (id: string) => {
    audioEngine.playChirp();
    onSelectAction(id);
    onClose();
  };

  return (
    <div
      ref={menuRef}
      id="tars-context-menu"
      className="fixed z-50 rounded-sm border border-white/10 backdrop-blur-xl shadow-2xl p-1.5 font-mono text-xs select-none animate-in fade-in zoom-in-95 duration-100 text-[#A0A0A0]"
      style={{
        left: `${posX}px`,
        top: `${posY}px`,
        width: `${menuWidth}px`,
        background: 'rgba(12, 12, 12, 0.96)',
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.9), inset 0 1px 1px rgba(255, 255, 255, 0.05)',
      }}
    >
      {/* Header */}
      <div className="px-2.5 py-1.5 border-b border-white/5 flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-[#F27D26] animate-pulse shadow-[0_0_6px_#F27D26]" />
          <span className="font-semibold tracking-wider text-white/90 text-[11px]">TARS MINI</span>
        </div>
        <span className="text-[9px] text-white/40 font-mono">MK-I</span>
      </div>

      {/* List items */}
      <div className="space-y-0.5">
        {menuItems.map(item => {
          if (item.type === 'divider') {
            return <div key={item.id} className="my-1 border-t border-white/5" />;
          }

          const IconComponent = item.icon!;
          return (
            <button
              key={item.id}
              id={`context-menu-${item.id}`}
              onClick={() => handleItemClick(item.id)}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-sm transition-colors text-left group ${
                item.danger
                  ? 'hover:bg-red-950/50 text-white/60 hover:text-red-300'
                  : 'hover:bg-white/10 text-white/70 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <IconComponent
                  className={`w-3.5 h-3.5 transition-colors ${
                    item.danger ? 'text-red-400/80 group-hover:text-red-400' : 'text-white/40 group-hover:text-[#F27D26]'
                  }`}
                />
                <span className="text-[11px]">{item.label}</span>
              </div>
              {item.shortcut && (
                <span className="text-[9px] text-white/40 group-hover:text-white/80 font-mono bg-[#141414] px-1 py-0.5 rounded-sm border border-white/5">
                  {item.shortcut}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
