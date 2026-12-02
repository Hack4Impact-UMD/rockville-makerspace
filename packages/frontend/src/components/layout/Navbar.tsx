import { BackArrow } from "@frontend/components/ui/BackArrow.tsx";
import { Clock } from "@frontend/components/layout/Clock.tsx";
import { useBackLink } from "@frontend/lib/useBackLink.ts";

/** Top bar for tablet and desktop. Phones get `MobileBackHeader` instead. */
export function Navbar() {
  const back = useBackLink();

  return (
    <header className="hidden items-center bg-white py-[23px] px-4 w-full gap-3 h-[79px] justify-between border-b border-[#565656] sm:flex sm:py-[28px] sm:px-[48px] sm:h-[96px]">
      <nav className="flex min-w-0 items-center gap-[13px] text-black sm:gap-[16px]">
        {back && <BackArrow to={back.to} search={back.search} />}
        <div className="flex size-[33px] shrink-0 items-center justify-center rounded-md bg-white sm:size-10 sm:rounded-lg">
          <p className="text-[9px] leading-none font-semibold sm:text-[11px]">
            RMS
          </p>
        </div>
        <p className="truncate text-[11.5px] leading-none font-medium sm:text-[20px] sm:font-normal">
          Rockville Makerspace
        </p>
      </nav>
      <Clock />
    </header>
  );
}
