import { KioskBarcodeScanner } from "@frontend/components/check-in/KioskBarcodeScanner.tsx";
import { createFileRoute } from "@tanstack/react-router";
import { PersonSearch } from "@frontend/components/ui/PersonSearch.tsx";

export const Route = createFileRoute("/_member-check-in/member-search")({
  staticData: { backTo: "/" },
  component: MemberSearch,
});

function MemberSearch() {
  return (
    <div className="relative flex-1 font-ubuntu">
      <div>
        <div className="px-5 pb-10 sm:pr-12 sm:pl-30">
          <h1 className="pt-6 text-[28px] font-bold leading-tight text-white sm:pt-10 sm:text-[40px]">
            Find your membership
          </h1>
          <div className="mt-4 sm:mt-6">
            <KioskBarcodeScanner />
          </div>
          <div className="mt-4 flex flex-col gap-4 sm:mt-7">
            <p className="text-white text-[20px]">
              Start typing your name or phone number. This is for members only.
            </p>
            <PersonSearch
              filter={{ personType: "member" }}
              notFoundMessage="We couldn't find your membership. Please try another name or phone number. Our staff will be happy to help if you need a hand!"
              linkFor={(person) => ({
                to: "/check-in-purpose",
                search: { personId: person.id },
              })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
