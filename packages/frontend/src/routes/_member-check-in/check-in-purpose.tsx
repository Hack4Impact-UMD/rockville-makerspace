import { useQuery } from "@tanstack/react-query";
import { trpc } from "@frontend/lib/trpc.ts";
import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChoiceCard } from "@frontend/components/check-in/ChoiceCard.tsx";
import { ChoiceCardGroup } from "@frontend/components/check-in/ChoiceCardGroup.tsx";
import { PURPOSE_OPTIONS } from "@frontend/lib/purposeOptions.tsx";
import { MEMBER_PURPOSE_IDS, PURPOSE_IDS } from "@frontend/lib/purposes.ts";
import type { PurposeId } from "@frontend/lib/purposes.ts";

export const Route = createFileRoute("/_member-check-in/check-in-purpose")({
  staticData: {
    backTo: (search) => (search.visitor ? "/" : "/member-search"),
  },
  validateSearch: (
    search: Record<string, unknown>,
  ): { personId?: string; visitor?: boolean; purposes?: PurposeId[] } => ({
    visitor:
      search.visitor === true || search.visitor === "true" ? true : undefined,
    personId:
      typeof search.personId === "string" &&
      search.personId.length > 0 &&
      search.personId.length <= 200 &&
      !search.personId.includes("/")
        ? search.personId
        : undefined,
    purposes: Array.isArray(search.purposes)
      ? search.purposes.filter((p): p is PurposeId =>
          PURPOSE_IDS.includes(p as PurposeId),
        )
      : undefined,
  }),
  component: CheckInPurpose,
});

// Members see their usual three; visitors see every option, like check-out.
const MEMBER_PURPOSES = PURPOSE_OPTIONS.filter(({ id }) =>
  MEMBER_PURPOSE_IDS.includes(id),
);

function CheckInPurpose() {
  const navigate = useNavigate();
  const { personId, visitor, purposes = [] } = Route.useSearch();
  const member = useQuery(
    trpc.lookup.member.queryOptions(
      { personId: personId ?? "" },
      { enabled: !!personId },
    ),
  );
  const options = visitor ? PURPOSE_OPTIONS : MEMBER_PURPOSES;
  // Drop any purpose from the URL that this screen doesn't show.
  const [selected, setSelected] = useState<PurposeId[]>(() =>
    purposes.filter((id) => options.some((option) => option.id === id)),
  );

  const toggle = (id: PurposeId) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );

  return (
    <main className="relative flex w-full flex-1 flex-col overflow-y-auto font-ubuntu text-white [scrollbar-width:thin] [scrollbar-color:#D9D9D9_transparent] [&::-webkit-scrollbar]:w-3 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#D9D9D9] sm:overflow-visible sm:px-[120px] sm:pt-10 sm:pb-[8%]">
      {/* Page heading */}
      <section className="flex flex-col items-center px-7 pt-6 text-center sm:items-start sm:px-0 sm:pt-0 sm:text-left">
        <h1 className="text-[28px] leading-normal font-bold sm:text-[40px]">
          <span className="sm:hidden">Why are you visiting?</span>
          <span className="hidden sm:inline">Why are you visiting today?</span>
        </h1>

        <p className="mt-4 w-full max-w-[332px] text-[14px] leading-normal font-medium sm:mt-6 sm:max-w-none sm:text-[20px] sm:font-normal">
          Tap to select one or more reasons why you&apos;re visiting. You can
          update this later.
        </p>

        {personId && (
          <p
            role={member.isError || member.data === null ? "alert" : "status"}
            className="mt-4 w-full max-w-[332px] text-[14px] font-medium sm:max-w-none sm:text-xl sm:font-normal"
          >
            {member.isPending
              ? "Loading your membership…"
              : member.isError || !member.data
                ? "We couldn't find your membership. Go back and scan again or search by name."
                : `Checking in ${member.data.fullName}`}
          </p>
        )}
      </section>

      {/* Purpose cards */}
      <ChoiceCardGroup className="mt-4 sm:mt-6">
        {options.map(({ id, title, icon }) => (
          <ChoiceCard
            key={id}
            title={title}
            icon={icon}
            showCheckbox
            selected={selected.includes(id)}
            onClick={() => toggle(id)}
            className="aspect-[198/89] sm:aspect-[340/153]"
          />
        ))}
      </ChoiceCardGroup>

      {/* Continue button */}
      {/* Plain button: Button's default text-white hides the teal mobile text. */}
      <div className="mt-auto flex justify-center px-7 pt-6 pb-6 sm:justify-end sm:px-0 sm:pt-10 sm:pb-0">
        <button
          type="button"
          disabled={selected.length === 0 || (!!personId && !member.data)}
          onClick={() =>
            navigate({
              to: "/additional-info",
              search: {
                purposes: selected,
                personId,
                visitor,
                allFields: visitor,
              },
            })
          }
          className="inline-flex w-full max-w-[332px] cursor-pointer items-center justify-center rounded-md bg-white px-8 py-[18px] text-[22px] font-medium text-[#0B7285] shadow-[0_4px_4px_rgba(0,0,0,0.25)] disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-white disabled:text-[#0B7285] sm:w-auto sm:max-w-none sm:bg-dark-green sm:px-12 sm:py-4 sm:text-[28px] sm:text-white sm:disabled:bg-[#efefef] sm:disabled:text-neutral-500"
        >
          Continue
        </button>
      </div>
    </main>
  );
}
