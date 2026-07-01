import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Renders `items` in chunks of `pageSize` and reveals more when the sentinel
 * scrolls into view. Designed to live inside a scrollable container with a
 * native scrollbar.
 */
export function InfiniteList<T>({
  items,
  pageSize = 25,
  scrollRef,
  renderRow,
  empty,
}: {
  items: T[];
  pageSize?: number;
  scrollRef: React.RefObject<HTMLElement | null>;
  renderRow: (item: T, index: number) => ReactNode;
  empty?: ReactNode;
}) {
  const [count, setCount] = useState(pageSize);
  const sentinel = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCount(pageSize);
  }, [items.length, pageSize]);

  useEffect(() => {
    if (!sentinel.current) return;
    const root = scrollRef.current ?? null;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setCount((c) => Math.min(c + pageSize, items.length));
        }
      },
      { root, rootMargin: "200px" },
    );
    obs.observe(sentinel.current);
    return () => obs.disconnect();
  }, [items.length, pageSize, scrollRef]);

  if (!items.length) return <>{empty}</>;

  return (
    <>
      {items.slice(0, count).map((it, i) => renderRow(it, i))}
      {count < items.length && (
        <tr ref={(el) => {
          // attach a hidden row containing the sentinel for IO
          sentinel.current = el as unknown as HTMLDivElement;
        }}>
          <td colSpan={999} className="text-center py-4 text-xs text-muted-foreground">
            Loading more…
          </td>
        </tr>
      )}
    </>
  );
}
