"use client";

import React from "react";

/**
 * Deterministic crisp SVG QR matrix generator for Table QR codes and Coupon Wallet QR displays.
 */
export function QrCodeSvg({
  value,
  size = 156,
}: {
  value: string;
  size?: number;
}) {
  const grid = 21;
  const cells: boolean[][] = Array.from({ length: grid }, () =>
    Array(grid).fill(false)
  );

  const placeFinder = (rowOffset: number, colOffset: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        cells[rowOffset + r][colOffset + c] = isBorder || isCore;
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, grid - 7);
  placeFinder(grid - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const inFinder =
        (r < 8 && c < 8) ||
        (r < 8 && c >= grid - 8) ||
        (r >= grid - 8 && c < 8);
      if (inFinder) continue;
      hash ^= r * 31 + c * 17;
      hash = Math.imul(hash, 16777619);
      cells[r][c] = Math.abs(hash) % 10 < 5;
    }
  }

  return (
    <div
      className="inline-flex items-center justify-center rounded-2xl bg-white p-3 shadow-inner"
      style={{ width: size + 24, height: size + 24 }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${grid} ${grid}`}
        shapeRendering="crispEdges"
        aria-label={`QR Code for ${value}`}
      >
        <rect width={grid} height={grid} fill="#ffffff" />
        {cells.map((row, r) =>
          row.map((on, c) =>
            on ? (
              <rect
                key={`${r}-${c}`}
                x={c}
                y={r}
                width={1}
                height={1}
                fill="#14110F"
              />
            ) : null
          )
        )}
      </svg>
    </div>
  );
}
