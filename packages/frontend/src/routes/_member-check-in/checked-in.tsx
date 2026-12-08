import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useCountdown } from "@frontend/lib/useCountdown.ts";
import { TimeEditSheet } from "@frontend/components/check-in/TimeEditSheet.tsx";

const AUTO_RETURN_SECONDS = 30;

const timeFormat = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});

export const Route = createFileRoute("/_member-check-in/checked-in")({
  // TODO: the name comes from the URL until check-ins are saved.
  validateSearch: (search: Record<string, unknown>): { name?: string } => ({
    name: typeof search.name === "string" ? search.name : undefined,
  }),
  component: CheckedIn,
});

function CheckedIn() {
  const { name } = Route.useSearch();
  const firstName = name?.trim().split(/\s+/)[0];
  const navigate = useNavigate();
  const goHome = () => void navigate({ to: "/" });

  const [checkedInAt, setCheckedInAt] = useState(() => new Date());
  const [editing, setEditing] = useState(false);

  const secondsLeft = useCountdown(AUTO_RETURN_SECONDS, goHome, editing);
  // TODO: use the recorded check-in time once check-ins are saved

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-10 px-5 py-8 text-white sm:gap-16 sm:px-28 sm:py-10">
      <div className="flex flex-col items-center gap-3 py-4 text-center sm:gap-4">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-20 sm:size-28"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="m7.5 12 3 3 6-6.5" />
        </svg>

        <h1 className="text-[40px] leading-tight font-bold sm:text-6xl">
          {firstName
            ? `You’re all checked in, ${firstName}!`
            : "You’re all checked in!"}
        </h1>

        <div className="flex items-center gap-3 sm:gap-4">
          <p className="text-xl font-medium sm:text-3xl">
            Checked in at{" "}
            <time dateTime={checkedInAt.toISOString()}>
              {timeFormat.format(checkedInAt)}
            </time>
          </p>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="flex cursor-pointer flex-col items-center rounded-lg bg-white/20 px-2.5 py-1.5 text-base hover:bg-white/30 sm:text-xl"
          >
            <span aria-hidden="true" className="flex items-end">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-6"
              >
                <circle cx="12" cy="13" r="8" />
                <path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mb-3 size-3.5"
              >
                <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
              </svg>
            </span>
            Edit
          </button>
        </div>

        {/* TODO: replace with standardized status pill from task 10 */}
        <span className="rounded-full bg-dark-green px-4 py-2 text-lg outline-1 -outline-offset-1 outline-neon-green sm:text-xl">
          Active Membership
        </span>
      </div>

      <div className="flex w-full max-w-sm flex-col gap-4 sm:w-auto sm:max-w-none sm:flex-row sm:gap-7">
        {/* TODO: replace with standardized buttons from task 10 */}
        <button
          type="button"
          onClick={() => void navigate({ to: "/additional-info" })}
          className="w-full cursor-pointer rounded-[10px] bg-white px-4 py-3 text-center text-xl font-medium text-dark-cyan shadow-[0_4px_4px_rgba(0,0,0,0.25),0_4px_14px_rgba(0,0,0,0.25)] outline-[1.5px] -outline-offset-[1.5px] outline-dark-cyan hover:bg-cyan-50 sm:w-auto sm:px-8 sm:py-4 sm:text-3xl"
        >
          Go back and fix check in
        </button>
        <button
          type="button"
          onClick={goHome}
          className="w-full cursor-pointer rounded-[10px] bg-dark-green px-4 py-3 text-center text-lg font-medium shadow-[0_4px_4px_rgba(0,0,0,0.25),0_4px_14px_rgba(0,0,0,0.25)] outline-1 -outline-offset-1 outline-neon-green hover:brightness-110 sm:w-auto sm:px-8 sm:py-4 sm:text-3xl"
        >
          Done! Let someone else check in ({secondsLeft})
        </button>
      </div>

      {editing ? (
        <TimeEditSheet
          initial={checkedInAt}
          onSave={(date) => {
            setCheckedInAt(date);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      ) : null}
    </div>
  );
}
