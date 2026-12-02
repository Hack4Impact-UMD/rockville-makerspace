import { BackArrow } from "@frontend/components/ui/BackArrow.tsx";
import { useBackLink } from "@frontend/lib/useBackLink.ts";

/** Phone-only header: just a back arrow, shown when the screen sets `backTo`. */
export function MobileBackHeader() {
  const back = useBackLink();

  if (!back) return null;

  return (
    <header className="flex h-[55px] w-full shrink-0 items-center px-4 sm:hidden">
      {/* `!` beats BackAnchor's built-in `text-black`. */}
      <BackArrow
        to={back.to}
        search={back.search}
        className="size-7 justify-center text-white!"
      />
    </header>
  );
}
