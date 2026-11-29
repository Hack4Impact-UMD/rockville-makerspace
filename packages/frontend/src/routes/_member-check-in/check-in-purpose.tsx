import { useQuery } from "@tanstack/react-query";
import { trpc } from "@frontend/lib/trpc.ts";
import { useState } from "react";
import type { ReactNode } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@frontend/components/ui/Button.tsx";
import { ChoiceCard } from "@frontend/components/check-in/ChoiceCard.tsx";
import { ChoiceCardGroup } from "@frontend/components/check-in/ChoiceCardGroup.tsx";
import handHeartIcon from "@frontend/assets/icons/hand-heart.svg";
import eventIcon from "@frontend/assets/icons/event.svg";
import treeIcon from "@frontend/assets/icons/tree.svg";
import type { PurposeId } from "@frontend/lib/purposes.ts";

export const Route = createFileRoute("/_member-check-in/check-in-purpose")({
  staticData: { backTo: "/member-search" },
  validateSearch: (search: Record<string, unknown>): { personId?: string } => ({
    personId:
      typeof search.personId === "string" &&
      search.personId.length > 0 &&
      search.personId.length <= 200 &&
      !search.personId.includes("/")
        ? search.personId
        : undefined,
  }),
  component: CheckInPurpose,
});

const PURPOSES: { id: PurposeId; title: string; icon: ReactNode }[] = [
  {
    id: "volunteering",
    title: "Volunteering",
    icon: <img src={handHeartIcon} alt="" />,
  },
  {
    id: "event",
    title: "Event",
    icon: <img src={eventIcon} alt="" />,
  },
  {
    id: "seed-library",
    title: "Seed library",
    icon: <img src={treeIcon} alt="" />,
  },
];

function CheckInPurpose() {
  const navigate = useNavigate();
  const { personId } = Route.useSearch();
  const member = useQuery(
    trpc.lookup.member.queryOptions(
      { personId: personId ?? "" },
      { enabled: !!personId },
    ),
  );
  const [selected, setSelected] = useState<PurposeId[]>([]);

  const toggle = (id: PurposeId) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );

  return (
    <div className="flex flex-1 flex-col px-[10%] pt-10 pb-[8%] font-ubuntu text-white">
      <h1 className="text-[44px] leading-tight font-bold">
        Why are you visiting today?
      </h1>
      <p className="mt-6 text-[22px]">
        Tap to select one or more reasons why you&apos;re visiting. You can
        update this later.
      </p>
      {personId && (
        <p
          role={member.isError || member.data === null ? "alert" : "status"}
          className="mt-4 text-xl"
        >
          {member.isPending
            ? "Loading your membership…"
            : member.isError || !member.data
              ? "We couldn't find your membership. Go back and scan again or search by name."
              : `Checking in ${member.data.fullName}`}
        </p>
      )}
      <ChoiceCardGroup className="mt-6">
        {PURPOSES.map(({ id, title, icon }) => (
          <ChoiceCard
            key={id}
            title={title}
            icon={icon}
            showCheckbox
            selected={selected.includes(id)}
            onClick={() => toggle(id)}
            className="aspect-[249/112]"
          />
        ))}
      </ChoiceCardGroup>
      <div className="mt-auto flex justify-end pt-10">
        {/* TODO: remove the className overrides once Button's variant/size styles are filled in. */}
        <Button
          size="lg"
          disabled={selected.length === 0 || (!!personId && !member.data)}
          // TODO: pass `allFields: true` in the non-member flow so it shows the address field.
          onClick={() =>
            navigate({
              to: "/additional-info",
              search: { purposes: selected, personId },
            })
          }
          className="cursor-pointer rounded-md bg-dark-green px-12 py-4 text-[28px] font-medium text-white shadow-[0_4px_4px_rgba(0,0,0,0.25)] disabled:cursor-not-allowed disabled:bg-[#efefef] disabled:text-neutral-500"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
