import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

/** Responsive purpose card group: vertical on phones, horizontal grid on wider screens. */
export function ChoiceCardGroup({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState({ widthPct: 100, leftPct: 0 });
  const [overflowing, setOverflowing] = useState(false);

  const items = Children.toArray(children);

  // The two-row tablet/desktop grid fills column by column, so render the
  // cards in that order. On phones each wrapper's `order` restores reading order.
  const cols = Math.ceil(items.length / 2);
  const gridOrder: number[] = [];

  for (let c = 0; c < cols; c++) {
    gridOrder.push(c);
    if (c + cols < items.length) gridOrder.push(c + cols);
  }

  const update = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;

    setThumb({
      widthPct: Math.min(100, (clientWidth / scrollWidth) * 100),
      leftPct: scrollWidth > 0 ? (scrollLeft / scrollWidth) * 100 : 0,
    });

    setOverflowing(scrollWidth > clientWidth + 1);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);

    if (el.firstElementChild) {
      observer.observe(el.firstElementChild);
    }

    return () => observer.disconnect();
  }, [update, items.length]);

  return (
    <div className={`@container w-full ${className}`}>
      {/* Each card renders once: a centered column on phones, a horizontally
          scrolling two-row grid from `md` up (`md:contents` makes the card
          itself the grid item). */}
      <div
        ref={scrollRef}
        onScroll={update}
        className="md:-m-4 md:overflow-x-auto md:p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="flex w-full flex-col items-center gap-4 md:grid md:w-max md:auto-cols-[minmax(260px,min(34vw,340px))] md:grid-flow-col md:grid-rows-2 md:gap-6">
          {gridOrder.map((i) => (
            <div
              key={isValidElement(items[i]) ? items[i].key : i}
              style={{ order: i }}
              className="w-[clamp(180px,51vw,220px)] max-w-full md:contents"
            >
              {items[i]}
            </div>
          ))}
        </div>
      </div>

      {/* Horizontal scroll indicator for tablet and desktop */}
      <div
        aria-hidden="true"
        className={`relative mt-6 hidden h-3 rounded-full md:block ${
          overflowing ? "" : "invisible"
        }`}
      >
        <div
          className="absolute top-0 h-full rounded-full bg-[#d9d9d9]"
          style={{
            width: `${thumb.widthPct}%`,
            left: `${thumb.leftPct}%`,
          }}
        />
      </div>
    </div>
  );
}
