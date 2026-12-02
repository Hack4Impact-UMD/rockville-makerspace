import { BackArrow } from "@frontend/components/ui/BackArrow.tsx";
import { useMatches } from "@tanstack/react-router";

/** Phone-only header: just a back arrow, shown when the screen sets `backTo`. */
export function MobileBackHeader() {
  const backTo = useMatches({
    select: (matches) => matches.at(-1)?.staticData.backTo,
  });

  if (!backTo) return null;

  return (
    <header className="flex h-[55px] w-full shrink-0 items-center px-4 sm:hidden">
      {/* `!` beats BackAnchor's built-in `text-black`. */}
      <BackArrow to={backTo} className="size-7 justify-center text-white!" />
    </header>
  );
}
