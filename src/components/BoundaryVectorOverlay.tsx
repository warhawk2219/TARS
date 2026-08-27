/**
 * TARS Mini - Boundary & Vector Visualizer Overlay
 */

import React from 'react';
import { RobotPhysics, Vector2D } from '../types/tars';

interface BoundaryVectorOverlayProps {
  physics: RobotPhysics;
  dockPosition: Vector2D;
  cursorX: number;
  cursorY: number;
  containerWidth: number;
  containerHeight: number;
}

export const BoundaryVectorOverlay: React.FC<BoundaryVectorOverlayProps> = ({
  physics,
  dockPosition,
  cursorX,
  cursorY,
  containerWidth,
  containerHeight,
}) => {
  const margin = 40 * physics.scale;
  const taskbarHeight = 44;

  return (
    <svg
      id="tars-boundary-vectors"
      className="absolute inset-0 w-full h-full pointer-events-none z-30"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <pattern id="boundary-grid" width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(242, 125, 38, 0.05)" strokeWidth="1" />
        </pattern>
      </defs>

      {/* Safe screen boundaries border */}
      <rect
        x={margin}
        y={margin + 30}
        width={containerWidth - margin * 2}
        height={containerHeight - margin * 2 - taskbarHeight}
        fill="url(#boundary-grid)"
        stroke="rgba(242, 125, 38, 0.3)"
        strokeWidth="1.5"
        strokeDasharray="6 4"
      />

      {/* Navigation vector line from TARS to target */}
      <line
        x1={physics.x}
        y1={physics.y - 40 * physics.scale}
        x2={physics.targetX}
        y2={physics.targetY}
        stroke="rgba(242, 125, 38, 0.6)"
        strokeWidth="1.5"
        strokeDasharray="4 2"
      />

      {/* Target Marker */}
      <circle
        cx={physics.targetX}
        cy={physics.targetY}
        r="5"
        fill="none"
        stroke="rgba(242, 125, 38, 0.9)"
        strokeWidth="2"
      />

      {/* Cursor Proximity Radius */}
      <circle
        cx={physics.x}
        cy={physics.y - 50 * physics.scale}
        r={180 * physics.scale}
        fill="none"
        stroke="rgba(255, 255, 255, 0.15)"
        strokeWidth="1"
        strokeDasharray="4 4"
      />

      {/* Cursor vector */}
      <line
        x1={physics.x}
        y1={physics.y - 50 * physics.scale}
        x2={cursorX}
        y2={cursorY}
        stroke="rgba(242, 125, 38, 0.4)"
        strokeWidth="1"
      />

      {/* Docking connection line */}
      <line
        x1={physics.x}
        y1={physics.y}
        x2={dockPosition.x}
        y2={dockPosition.y}
        stroke="rgba(255, 255, 255, 0.2)"
        strokeWidth="1"
      />
    </svg>
  );
};
