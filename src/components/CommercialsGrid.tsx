"use client";

import type { ReactNode } from "react";
import { useMaxColumns, splitIntoColumns } from "@/lib/useResponsiveColumns";

/** One commercial: its (server-rendered) X post. */
export type CommercialItem = {
  id: string;
  content: ReactNode;
};

/**
 * Lays the posts out in 1–3 centered columns: one column per post up to the
 * screen's limit (3 desktop, 2 tablet, 1 phone), filled left to right.
 */
export default function CommercialsGrid({ items }: { items: CommercialItem[] }) {
  const maxColumns = useMaxColumns(640, 1024);
  // One column per post until the screen's limit, so a single post sits centered.
  const columnCount = Math.max(1, Math.min(items.length, maxColumns));
  // Deal posts out left to right, so the 4th lands under the 1st, the 5th under the 2nd…
  const columns = splitIntoColumns(items, columnCount);

  return (
    <div
      className="commercials-grid"
      style={{
        ["--commercial-cols" as string]: columnCount,
        // Fewer posts get wider cards (posts read well up to 550px).
        ["--commercial-col-width" as string]: `${[550, 450, 340][columnCount - 1]}px`,
      }}
    >
      {columns.map((column, i) => (
        <div key={i} className="commercials-column">
          {column.map((item) => (
            <div key={item.id} className="commercial-item">
              {item.content}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
