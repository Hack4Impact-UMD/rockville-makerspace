import { createFileRoute } from "@tanstack/react-router";
import { PersonSearch } from "@frontend/components/ui/PersonSearch.tsx";

export const Route = createFileRoute("/_check-out/check-out-search")({
  staticData: { backTo: "/" },
  component: CheckOutSearch,
});

function CheckOutSearch() {
  return (
    <div className="relative flex-1 font-ubuntu">
      <div className="px-5 pb-10 sm:pr-12 sm:pl-30">
        <h1 className="pt-6 text-[28px] font-bold leading-tight text-white sm:pt-10 sm:text-[40px]">
          Find your check-in
        </h1>
        <div className="mt-4 flex flex-col gap-4 sm:mt-7">
          <p className="text-white text-[20px]">
            Start typing your name or phone number.
          </p>
          <PersonSearch
            filter={{ checkedIn: true }}
            notFoundMessage="We couldn't find anyone checked in with that name or phone number. Our staff will be happy to help if you need a hand!"
            linkFor={(person) => ({
              to: "/check-out-purpose",
              search: { personId: person.id, name: person.fullName },
            })}
          />
        </div>
      </div>
    </div>
  );
}
