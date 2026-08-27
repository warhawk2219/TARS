/**
 * TARS Mini - Spacecraft Terminal Speech & Dialogue HUD
 */

import React, { useEffect, useRef, useState } from 'react';
import { Terminal, Volume2 } from 'lucide-react';

interface SpeechBubbleProps {
  text: string | null;
  x: number;
  y: number;
  scale: number;
  onDismiss: () => void;
}

export const SpeechBubble: React.FC<SpeechBubbleProps> = ({
  text,
  x,
  y,
  scale,
  onDismiss,
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (!text) {
      setDisplayedText('');
      return;
    }

    let isCancelled = false;
    let currentIndex = 0;
    const targetText = text;
    setDisplayedText('');

    // Typing speed: 20ms per character
    const typingInterval = setInterval(() => {
      if (isCancelled) return;
      currentIndex += 1;
      setDisplayedText(targetText.slice(0, currentIndex));
      if (currentIndex >= targetText.length) {
        clearInterval(typingInterval);
      }
    }, 20);

    // Dynamic timer: wait until typing finishes + generous reading time
    const readingDelay = Math.max(4500, targetText.length * 90);
    const dismissTimer = setTimeout(() => {
      if (!isCancelled) {
        onDismissRef.current();
      }
    }, readingDelay);

    return () => {
      isCancelled = true;
      clearInterval(typingInterval);
      clearTimeout(dismissTimer);
    };
  }, [text]);

  if (!text) return null;

  const bubbleWidth = 240;
  // Position above TARS head
  const posX = Math.max(12, Math.min(window.innerWidth - bubbleWidth - 16, x - bubbleWidth / 2));
  const posY = Math.max(20, y - (145 * scale));

  return (
    <div
      id="tars-speech-bubble"
      className="fixed z-50 pointer-events-auto select-none font-mono text-xs animate-in fade-in slide-in-from-bottom-2 duration-150 cursor-pointer"
      style={{
        left: `${posX}px`,
        top: `${posY}px`,
        width: `${bubbleWidth}px`,
      }}
      onClick={() => {
        // If still typing, complete it immediately; if already completed, dismiss
        if (displayedText.length < text.length) {
          setDisplayedText(text);
        } else {
          onDismissRef.current();
        }
      }}
    >
      <div
        className="relative rounded-sm border border-white/10 bg-[#0C0C0C]/95 backdrop-blur-md p-2.5 shadow-2xl text-white/90"
        style={{
          boxShadow: '0 16px 36px rgba(0, 0, 0, 0.9), inset 0 1px 1px rgba(255, 255, 255, 0.05)',
        }}
      >
        {/* Terminal Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-1 mb-1.5 opacity-80">
          <div className="flex items-center gap-1.5">
            <Terminal className="w-3 h-3 text-[#F27D26]" />
            <span className="text-[9px] text-[#F27D26] font-bold uppercase tracking-wider">TARS</span>
          </div>
          <span className="text-[8px] text-white/40 font-mono">COOP // CHANNEL</span>
        </div>

        {/* Typed message */}
        <div className="text-[11px] leading-relaxed text-white/90 font-mono min-h-[24px] break-words whitespace-pre-wrap">
          {displayedText}
          {displayedText.length < text.length && (
            <span className="inline-block w-1.5 h-3 bg-[#F27D26] ml-0.5 animate-pulse align-middle" />
          )}
        </div>

        {/* Speech indicator downward tail */}
        <div
          className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 border-r border-b border-white/10 bg-[#0C0C0C]"
        />
      </div>
    </div>
  );
};
