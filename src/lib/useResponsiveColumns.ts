"use client";

import { useSyncExternalStore } from "react";

/**
 * How many columns the screen fits: 1 up to `phoneMax` px wide, 2 up to
 * `tabletMax`, otherwise 3. Server render assumes 3.
 */
export function useMaxColumns(phoneMax: number, tabletMax: number): number {
  const phone = `(max-width: ${phoneMax}px)`;
  const tablet = `(max-width: ${tabletMax}px)`;
  return useSyncExternalStore(
    (onChange) => {
      const queries = [window.matchMedia(phone), window.matchMedia(tablet)];
      queries.forEach((q) => q.addEventListener("change", onChange));
      window.addEventListener("resize", onChange);
      return () => {
        queries.forEach((q) => q.removeEventListener("change", onChange));
        window.removeEventListener("resize", onChange);
      };
    },
    () => (window.matchMedia(phone).matches ? 1 : window.matchMedia(tablet).matches ? 2 : 3),
    () => 3
  );
}

/**
 * Deals items into columns left to right (item 1 → col 1, item 2 → col 2, …,
 * item 4 → under item 1), so reading across the top row follows the list order
 * while each column still stacks like a masonry grid.
 */
export function splitIntoColumns<T>(items: T[], columnCount: number): T[][] {
  const columns: T[][] = Array.from({ length: Math.max(1, columnCount) }, () => []);
  items.forEach((item, i) => columns[i % columns.length].push(item));
  return columns;
}

/**
 * Masonry placement: each item, in list order, goes into whichever column is
 * currently shortest. `heightOf` gives an item's height relative to the column
 * width (e.g. an image's height / width). Keeps column lengths even while the
 * top of the grid still follows the list order.
 */
export function splitIntoBalancedColumns<T>(
  items: T[],
  columnCount: number,
  heightOf: (item: T) => number
): T[][] {
  const count = Math.max(1, columnCount);
  const columns: T[][] = Array.from({ length: count }, () => []);
  const heights = new Array<number>(count).fill(0);
  for (const item of items) {
    let shortest = 0;
    for (let c = 1; c < count; c++) if (heights[c] < heights[shortest] - 0.001) shortest = c;
    columns[shortest].push(item);
    heights[shortest] += heightOf(item);
  }
  return columns;
}
