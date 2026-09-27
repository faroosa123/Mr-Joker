import React from 'react';

/**
 * Official Mr. Joker QA Company Logo
 * Clean, background-free vector logo strictly containing the geometric petals.
 * No surrounding black squircle box, no borders or outlines.
 * Coordinates are tightly mapped to the bounds of the 4 petals so it scales
 * and centers cleanly in any header or container.
 */
export const MrJokerLogo: React.FC<{ className?: string }> = ({
  className = 'w-10 h-10',
}) => {
  return (
    <svg
      viewBox="10 12 78 82"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 overflow-visible ${className}`}
      aria-label="Mr Joker Logo"
      role="img"
    >
      {/* Top-Left Orange Petal (Organic curved leaf top-left) */}
      <path
        d="M11 48 L11 28 C11 18 19 14 30 14 L43 14 L43 48 Z"
        fill="#f17320"
      />

      {/* Top-Right Silver-Grey Petal (Curved leaf contours) */}
      <path
        d="M50 48 L50 28 C50 18 58 14 68 14 L71 14 C80 14 86 19 86 28 L86 34 C86 43 80 48 71 48 Z"
        fill="#9fa3a8"
      />

      {/* Bottom-Left Cyan-Blue Petal */}
      <path
        d="M43 60 L29 60 C19 60 11 67 11 77 L11 92 L29 92 C38 92 43 85 43 76 Z"
        fill="#239cd6"
      />

      {/* Center Overlapping Crimson-Red Petal */}
      <path
        d="M27 74 L27 54 C27 44 35 39 44 39 L47 39 C56 39 63 44 63 53 L63 57 C63 67 56 74 46 74 Z"
        fill="#e2232b"
      />
    </svg>
  );
};
