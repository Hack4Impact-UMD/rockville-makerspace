import { useQuery } from "@tanstack/react-query";
import { trpc } from "@frontend/lib/trpc.ts";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { Dropdown } from "@frontend/components/ui/Dropdown.tsx";
import { Button } from "@frontend/components/ui/Button.tsx";
import { PURPOSE_IDS } from "@frontend/lib/purposes.ts";
import type { PurposeId } from "@frontend/lib/purposes.ts";

interface AdditionalInfoSearch {
  allFields?: boolean;
  personId?: string;
  visitor?: boolean;
  purposes?: PurposeId[];
}

// TODO: this is hardcoded for now, but in the future
//       it should come from the admin side
const EVENTS = ["Woodshop Workshop"];
const VOLUNTEER_OPTIONS = ["Member hours"];
const YES_NO = ["Yes", "No"];

export const Route = createFileRoute("/_member-check-in/additional-info")({
  staticData: { backTo: "/check-in-purpose", backKeepsSearch: true },
  validateSearch: (search: Record<string, unknown>): AdditionalInfoSearch => ({
    visitor:
      search.visitor === true || search.visitor === "true" ? true : undefined,
    personId:
      typeof search.personId === "string" &&
      search.personId.length > 0 &&
      search.personId.length <= 200 &&
      !search.personId.includes("/")
        ? search.personId
        : undefined,
    allFields:
      search.allFields === true || search.allFields === "true"
        ? true
        : undefined,
    purposes: Array.isArray(search.purposes)
      ? search.purposes.filter((p): p is PurposeId =>
          PURPOSE_IDS.includes(p as PurposeId),
        )
      : undefined,
  }),
  component: AdditionalInfo,
});

/** One screen, two modes: base fields, or all fields. */
function AdditionalInfo() {
  const navigate = useNavigate();

  const { allFields, purposes = [], personId } = Route.useSearch();

  const member = useQuery(
    trpc.lookup.member.queryOptions(
      { personId: personId ?? "" },
      { enabled: !!personId },
    ),
  );

  const isEvent = purposes.includes("event");
  const isVolunteering = purposes.includes("volunteering");

  const [groupSize, setGroupSize] = useState("");
  const [event, setEvent] = useState("");
  const [isInstructor, setIsInstructor] = useState("");
  const [volunteerFor, setVolunteerFor] = useState("");
  const [enteredName, setEnteredName] = useState<string | null>(null);
  const fullName = enteredName ?? member.data?.fullName ?? "";
  // Any letter in any language (José, Zoë, Nguyễn), plus spaces, apostrophes,
  // periods and hyphens (O'Brien, St. John, Mary-Jane).
  const hasInvalidName = /[^\p{L}\p{M}\s'’.-]/u.test(fullName);
  const [address, setAddress] = useState("");
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);

  const addressRef = useRef<HTMLInputElement>(null);

  const groupSizeNum = Number(groupSize);
  const groupSizeValid = Number.isInteger(groupSizeNum) && groupSizeNum >= 1;

  const canContinue =
    (!personId || !!member.data) &&
    groupSizeValid &&
    fullName.trim() !== "" &&
    !hasInvalidName &&
    (!isEvent || (event !== "" && isInstructor !== "")) &&
    (!isVolunteering || volunteerFor !== "");

  // TODO: the name comes from the URL until check-ins are saved.
  const goToCheckedIn = () =>
    void navigate({ to: "/checked-in", search: { name: fullName.trim() } });

  const handleContinue = () => {
    if (allFields && address.trim() === "") {
      setShowSkipConfirm(true);
      return;
    }

    goToCheckedIn();
  };

  return (
    <div className="flex flex-1 flex-col gap-5 px-6 py-6 font-ubuntu text-white sm:gap-6 sm:px-8 sm:py-8 lg:gap-[28px] lg:px-[120px] lg:py-[40px]">
      <div className="flex flex-col gap-2 text-center lg:gap-4 lg:text-left">
        <h1 className="text-2xl leading-tight font-bold lg:text-[40px]">
          <span className="lg:hidden">Last step!</span>

          <span className="hidden lg:inline">
            Last step! We just need a little bit more information.
          </span>
        </h1>

        <p className="text-xs font-normal sm:text-sm lg:text-[20px]">
          <span className="lg:hidden">
            We just need a little bit more information. Your answers help us
            secure grants for the makerspace!
          </span>

          <span className="hidden lg:inline">
            Your answers help us secure grants for the makerspace!
          </span>
        </p>
      </div>

      {/* Membership error */}
      {personId && (member.isError || member.data === null) && (
        <p role="alert" className="text-sm lg:text-base">
          We couldn&apos;t load your membership. Please go back and scan again.
        </p>
      )}

      {/* Form fields */}
      <div className="flex w-full flex-col gap-4 sm:gap-7 lg:gap-8">
        <div className="flex w-full max-w-[720px] flex-col gap-1">
          <label
            htmlFor="group-size"
            className="text-base font-medium sm:text-lg lg:text-[32px]"
          >
            How many people total are in your group?
            <span className="text-warning">*</span>
          </label>

          <input
            id="group-size"
            type="number"
            inputMode="numeric"
            min={1}
            required
            placeholder="ex. 2"
            value={groupSize}
            onChange={(e) => setGroupSize(e.target.value)}
            className="h-[46px] w-full rounded-md bg-[#F0F0F0] px-4 py-2 text-base font-medium text-[#0B7285] placeholder:text-[#565656] sm:text-lg lg:h-[64px] lg:text-[28px]"
          />

          <span className="text-xs font-normal lg:text-[20px]">Required</span>
        </div>

        {/* Event fields */}
        {isEvent && (
          <>
            <Dropdown
              id="event"
              label="What event are you attending?"
              options={EVENTS}
              value={event}
              onChange={setEvent}
              required
            />

            <Dropdown
              id="is-instructor"
              label="Are you the event instructor?"
              options={YES_NO}
              value={isInstructor}
              onChange={setIsInstructor}
              required
            />
          </>
        )}

        {/* Volunteering field */}
        {isVolunteering && (
          <Dropdown
            id="volunteer-for"
            label="What are you volunteering for?"
            options={VOLUNTEER_OPTIONS}
            value={volunteerFor}
            onChange={setVolunteerFor}
            required
          />
        )}

        {/* Full name */}
        <div className="flex w-full max-w-[720px] flex-col gap-1">
          <label
            htmlFor="full-name"
            className="text-base font-medium sm:text-lg lg:text-[32px]"
          >
            Your full name
            <span className="text-warning">*</span>
          </label>

          <input
            id="full-name"
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            required
            placeholder='ex. "Bruce Wayne"'
            value={fullName}
            onChange={(e) => setEnteredName(e.target.value)}
            aria-invalid={hasInvalidName}
            aria-describedby="full-name-hint"
            className={`h-[46px] w-full rounded-md bg-[#F0F0F0] px-4 py-2 text-base font-medium placeholder:text-[#565656] sm:text-lg lg:h-[64px] lg:text-[28px] ${
              hasInvalidName ? "text-red-600" : "text-[#0B7285]"
            }`}
          />

          <span
            id="full-name-hint"
            className="text-xs text-white font-normal lg:text-[20px]"
          >
            {hasInvalidName ? "Please only enter letters" : "Required"}
          </span>
        </div>

        {/* Address field - visitors / allFields mode */}
        <div className="flex w-full max-w-[720px] flex-col gap-1">
          {allFields && (
            <>
              <label
                htmlFor="address"
                className="text-base font-medium sm:text-lg lg:text-[32px]"
              >
                Your full address
              </label>

              <input
                ref={addressRef}
                id="address"
                type="text"
                autoComplete="street-address"
                placeholder='ex. "1111 Main St, Rockville, MD, 20850"'
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="h-[46px] w-full max-w-[720px] rounded-md bg-[#F0F0F0] px-4 py-2 text-base font-medium text-[#0B7285] placeholder:text-[#565656] sm:text-lg lg:h-[64px] lg:px-[20px] lg:py-3 lg:text-[28px]"
              />

              <span className="text-xs font-normal lg:text-[20px]">
                Helps us secure funding, we will never send you mail.
              </span>
            </>
          )}
        </div>
      </div>

      {/* Continue button */}
      <div className="mt-auto flex w-full justify-end pt-6 lg:pt-10">
        <Button
          size="lg"
          disabled={!canContinue}
          onClick={handleContinue}
          className="w-full cursor-pointer rounded-md !bg-white px-8 py-3 text-lg font-medium !text-[#0B7285] shadow-[0_4px_4px_rgba(0,0,0,0.25)] disabled:cursor-not-allowed disabled:!bg-[#F0F0F0] disabled:!text-[#565656] sm:w-auto sm:px-12 sm:py-4 sm:text-2xl lg:text-[28px]"
        >
          Continue
        </Button>
      </div>

      {/* Address skip confirmation popup */}
      {showSkipConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <dialog
            open
            aria-modal="true"
            aria-labelledby="skip-title"
            className="fixed inset-0 m-auto flex h-fit max-h-[85vh] w-[calc(100%-32px)] max-w-[852px] flex-col items-center justify-center gap-5 overflow-y-auto rounded-[11px] border-0 bg-[#F8FEF8] px-5 py-6 font-ubuntu sm:gap-[30px] sm:px-8 sm:py-8 lg:h-[320px]"
          >
            <div className="flex flex-col items-center gap-3 text-center">
              <h2
                id="skip-title"
                className="text-2xl leading-tight font-medium text-dark-green sm:text-[32px]"
              >
                Are you sure?
              </h2>

              <p className="max-w-[604px] text-base leading-snug font-medium text-[#565656] sm:text-xl lg:text-[28px]">
                Your address is only used for funding purposes. We&apos;ll never
                send you mail.
              </p>
            </div>

            {/* Add address appears first on mobile */}
            <div className="flex w-auto flex-col items-center gap-3 sm:flex-row sm:gap-[28px]">
              <button
                type="button"
                onClick={() => {
                  setShowSkipConfirm(false);
                  addressRef.current?.focus();
                }}
                className="cursor-pointer rounded-[10px] border border-bright-green bg-dark-green px-6 py-3 text-base leading-none font-medium text-white shadow-sm transition-all duration-150 hover:scale-105 hover:px-8 hover:py-4 hover:shadow-md active:scale-95 active:shadow-sm sm:text-xl lg:px-[32px] lg:py-[18px] lg:text-2xl"
              >
                Add my address
              </button>

              <button
                type="button"
                onClick={goToCheckedIn}
                className="cursor-pointer rounded-[10px] border-[1.5px] border-warning bg-white px-6 py-3 text-base leading-none font-medium text-warning shadow-sm transition-all duration-150 hover:scale-105 hover:px-8 hover:py-4 hover:shadow-md active:scale-95 active:shadow-sm sm:text-xl lg:px-[32px] lg:py-[18px] lg:text-2xl"
              >
                Skip anyway
              </button>
            </div>
          </dialog>
        </div>
      )}
    </div>
  );
}
