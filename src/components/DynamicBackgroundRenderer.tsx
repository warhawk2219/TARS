/**
 * TARS Mini - Dynamic Background & Animation Renderer
 * Handles rendering of custom uploaded videos/GIFs, procedural cosmic canvas engines,
 * and aesthetic wallpapers with customizable playback speed, opacity, blur, and dim overlay.
 */

import React, { useRef, useEffect } from 'react';
import { TarsConfig } from '../types/tars';
import { BlackHoleCanvas } from './BlackHoleCanvas';
import { HyperspaceCanvas, WormholeCanvas, SpaceMatrixCanvas } from './CosmicBackgrounds';

interface DynamicBackgroundRendererProps {
  config: TarsConfig;
  className?: string;
}

export const DynamicBackgroundRenderer: React.FC<DynamicBackgroundRendererProps> = ({
  config,
  className = '',
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Sync video playback speed when config changes
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = config.customAnimationSpeed ?? 1.0;
    }
  }, [config.customAnimationSpeed, config.customAnimationUrl]);

  const {
    desktopTheme,
    customAnimationUrl,
    customAnimationFormat,
    customAnimationOpacity = 0.85,
    customAnimationBlur = 0,
    customAnimationDim = 0.35,
    blackHoleSpeed = 1.0,
    blackHoleIntensity = 1.0,
  } = config;

  // Check if custom video or GIF animation is active
  const isCustomAnimation =
    desktopTheme === 'custom-animation' ||
    (customAnimationUrl && customAnimationUrl.trim().length > 0 && desktopTheme === 'custom');

  const isVideoFormat =
    customAnimationFormat === 'video' ||
    (customAnimationUrl &&
      (customAnimationUrl.startsWith('data:video') ||
        customAnimationUrl.match(/\.(mp4|webm|ogg|mov)(\?.*)?$/i)));

  return (
    <div className={`absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none ${className}`} style={{ zIndex: 0 }}>
      {/* 1. Custom Uploaded / Linked Video Animation */}
      {isCustomAnimation && customAnimationUrl && isVideoFormat && (
        <div className="absolute inset-0 w-full h-full">
          <video
            ref={videoRef}
            src={customAnimationUrl}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
            style={{
              opacity: customAnimationOpacity,
              filter: customAnimationBlur > 0 ? `blur(${customAnimationBlur}px)` : undefined,
            }}
          />
        </div>
      )}

      {/* 2. Custom Uploaded / Linked Animated GIF / WebP Image */}
      {isCustomAnimation && customAnimationUrl && !isVideoFormat && (
        <div className="absolute inset-0 w-full h-full">
          <img
            src={customAnimationUrl}
            alt="Custom Background Animation"
            className="w-full h-full object-cover"
            style={{
              opacity: customAnimationOpacity,
              filter: customAnimationBlur > 0 ? `blur(${customAnimationBlur}px)` : undefined,
            }}
          />
        </div>
      )}

      {/* 3. Procedural Gargantua Black Hole Animation */}
      {desktopTheme === 'gargantua-blackhole' && (
        <BlackHoleCanvas
          speedMultiplier={blackHoleSpeed}
          intensity={blackHoleIntensity}
          interactive={true}
        />
      )}

      {/* 4. Procedural Hyperspace Warp Jump */}
      {desktopTheme === 'hyperspace-warp' && (
        <HyperspaceCanvas
          speed={blackHoleSpeed}
          intensity={blackHoleIntensity}
        />
      )}

      {/* 5. Procedural 5D Wormhole / Tesseract Grid */}
      {desktopTheme === 'wormhole-tesseract' && (
        <WormholeCanvas
          speed={blackHoleSpeed}
          intensity={blackHoleIntensity}
        />
      )}

      {/* 6. Procedural Space Matrix Stream */}
      {desktopTheme === 'space-matrix' && (
        <SpaceMatrixCanvas
          speed={blackHoleSpeed}
          intensity={blackHoleIntensity}
        />
      )}

      {/* 7. Static themes background starfield grid */}
      {!isCustomAnimation &&
        desktopTheme !== 'gargantua-blackhole' &&
        desktopTheme !== 'hyperspace-warp' &&
        desktopTheme !== 'wormhole-tesseract' &&
        desktopTheme !== 'space-matrix' && (
          <div className="absolute inset-0 pointer-events-none opacity-20">
            <div
              className="w-full h-full"
              style={{
                backgroundImage: 'radial-gradient(#444 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
            />
          </div>
        )}

      {/* Customizable Contrast / Dimming Tint Overlay (Ensures TARS and UI remains 100% visible) */}
      {customAnimationDim > 0 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundColor: `rgba(4, 4, 6, ${customAnimationDim})`,
          }}
        />
      )}

      {/* Subtle Aerospace Scanline Texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px)',
          backgroundSize: '100% 4px',
        }}
      />
    </div>
  );
};
