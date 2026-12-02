import { useEffect, useRef, useState } from "react";

const ITEM_H = 46; // px per row; the wheel shows 5 rows (230px)
const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);
const PERIODS = ["AM", "PM"] as const;

interface WheelProps<T extends string | number> {
  items: readonly T[];
  value: T;
  onChange: (value: T) => void;
  format?: (value: T) => string;
}

function Wheel<T extends string | number>({
  items,
  value,
  onChange,
  format = String,
}: WheelProps<T>) {
  const ref = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<number | null>(null);

  // Keep the scroll position in sync with `value`.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const target = items.indexOf(value) * ITEM_H;
    if (Math.abs(el.scrollTop - target) > 1) el.scrollTop = target;
  }, [items, value]);

  useEffect(
    () => () => {
      if (settleTimer.current !== null) {
        window.clearTimeout(settleTimer.current);
      }
    },
    [],
  );

  // Wait for the scroll to settle, then read which row is centered.
  const handleScroll = () => {
    if (settleTimer.current !== null) {
      window.clearTimeout(settleTimer.current);
    }
    settleTimer.current = window.setTimeout(() => {
      const el = ref.current;
      if (!el) return;
      const index = Math.min(
        items.length - 1,
        Math.max(0, Math.round(el.scrollTop / ITEM_H)),
      );
      const next = items[index];
      if (next !== undefined && next !== value) onChange(next);
    }, 100);
  };

  return (
    <div
      ref={ref}
      onScroll={handleScroll}
      className="h-[230px] flex-1 snap-y snap-mandatory overflow-y-scroll py-[92px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {items.map((item) => (
        <div
          key={item}
          className={`flex h-[46px] snap-center items-center justify-center ${
            item === value
              ? "text-3xl font-bold text-teal"
              : "text-xl text-neutral-500"
          }`}
        >
          {format(item)}
        </div>
      ))}
    </div>
  );
}

interface TimeEditSheetProps {
  title?: string;
  initial: Date;
  onSave: (date: Date) => void;
  onCancel: () => void;
}

/** Bottom sheet on phones, centered dialog from `sm` up. */
export function TimeEditSheet({
  title = "When did you arrive?",
  initial,
  onSave,
  onCancel,
}: TimeEditSheetProps) {
  const [hour, setHour] = useState(initial.getHours() % 12 || 12);
  const [minute, setMinute] = useState(initial.getMinutes());
  const [period, setPeriod] = useState<"AM" | "PM">(
    initial.getHours() >= 12 ? "PM" : "AM",
  );

  const selected = new Date(initial);
  selected.setHours((hour % 12) + (period === "PM" ? 12 : 0), minute, 0, 0);
  const inFuture = selected.getTime() > Date.now();

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        aria-hidden="true"
        onClick={onCancel}
        className="absolute inset-0 bg-black/40"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-time-title"
        className="relative w-full max-w-md rounded-t-3xl bg-[#f8feff] px-6 pt-3 pb-8 shadow-2xl sm:rounded-3xl"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-neutral-300 sm:hidden"
        />
        <h2
          id="edit-time-title"
          className="text-center text-2xl font-medium text-black"
        >
          {title}
        </h2>
        <p className="mt-2 text-center text-sm text-neutral-600">
          Scroll to change the time. It can’t be later than now.
        </p>

        <div className="relative mt-4 flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[92px] h-[46px] rounded-xl bg-teal/15"
          />
          <Wheel items={HOURS} value={hour} onChange={setHour} />
          <Wheel
            items={MINUTES}
            value={minute}
            onChange={setMinute}
            format={(m) => String(m).padStart(2, "0")}
          />
          <Wheel items={PERIODS} value={period} onChange={setPeriod} />
        </div>

        {inFuture ? (
          <p className="mt-2 text-center text-sm text-warning">
            That time hasn’t happened yet.
          </p>
        ) : null}

        <div className="mt-5 flex gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 cursor-pointer rounded-[10px] bg-white py-3 text-xl font-medium text-teal shadow-raised outline-[1.5px] -outline-offset-[1.5px] outline-teal hover:bg-cyan-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={inFuture}
            onClick={() => onSave(selected)}
            className="flex-1 cursor-pointer rounded-[10px] bg-teal py-3 text-xl font-medium text-white shadow-raised hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Save time
          </button>
        </div>
      </div>
    </div>
  );
}
