import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { trpc } from "@frontend/lib/trpc.ts";

/** Supports USB scanners that type a code followed by Enter, plus manual entry. */
export function KioskBarcodeScanner() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const mounted = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function scan(barcode: string) {
    const normalized = barcode.trim();
    if (!normalized || busy.current) return;
    busy.current = true;
    setPending(true);
    setMessage("");
    try {
      const member = await queryClient.fetchQuery(
        trpc.lookup.byBarcode.queryOptions(
          { barcode: normalized },
          { staleTime: 0, retry: false },
        ),
      );
      if (!mounted.current) return;
      if (member) {
        await navigate({
          to: "/check-in-purpose",
          search: { personId: member.id },
        });
      } else {
        setMessage(
          "We couldn't find that barcode. Scan again, search by name, or ask a staff member for help.",
        );
      }
    } catch {
      if (mounted.current) {
        setMessage(
          "We couldn't look up your barcode. Please try again or ask a staff member for help.",
        );
      }
    } finally {
      busy.current = false;
      if (mounted.current) {
        setPending(false);
        setCode("");
        inputRef.current?.focus();
      }
    }
  }

  // Keep the listener current without reinstalling it on every keystroke.
  const scanRef = useRef(scan);
  useEffect(() => {
    scanRef.current = scan;
  });

  useEffect(() => {
    mounted.current = true;
    let buffer = "";
    let lastKeyAt = 0;
    function onKeyDown(event: KeyboardEvent) {
      // Editable fields own their input. The dedicated barcode form handles Enter.
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest("input, textarea, select, [contenteditable]")
      )
        return;
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.repeat ||
        event.isComposing
      )
        return;
      const now = Date.now();
      if (now - lastKeyAt > 100) buffer = "";
      lastKeyAt = now;
      if (event.key === "Enter") {
        if (buffer) {
          event.preventDefault();
          void scanRef.current(buffer);
        }
        buffer = "";
      } else if (event.key.length === 1) {
        buffer = (buffer + event.key).slice(-64);
      } else if (event.key !== "Shift") {
        buffer = "";
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      mounted.current = false;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <form
      aria-label="Member barcode lookup"
      onSubmit={(event) => {
        event.preventDefault();
        void scan(code);
      }}
      className="w-full max-w-xl rounded-xl bg-white p-5 text-slate-900 shadow-md"
    >
      <label htmlFor="kiosk-barcode" className="block text-lg font-medium">
        Scan your membership barcode
      </label>
      <div className="mt-3 flex gap-3">
        <input
          ref={inputRef}
          id="kiosk-barcode"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={64}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          aria-describedby="barcode-status"
          className="min-w-0 flex-1 rounded-lg border border-slate-400 px-3 py-2"
          placeholder="Scan or enter your barcode"
        />
        <button
          type="submit"
          disabled={pending || !code.trim()}
          className="rounded-lg bg-teal px-4 py-2 text-white disabled:opacity-60"
        >
          Continue
        </button>
      </div>
      <p
        id="barcode-status"
        role={message ? "alert" : "status"}
        className="mt-3 text-sm"
      >
        {pending ? "Looking up your membership…" : message}
      </p>
    </form>
  );
}
