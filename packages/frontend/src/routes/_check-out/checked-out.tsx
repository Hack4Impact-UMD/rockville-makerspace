import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { CheckedOut } from "@frontend/components/check-out/CheckedOut.tsx";
import { TimeEditSheet } from "@frontend/components/check-in/TimeEditSheet.tsx";

export const Route = createFileRoute("/_check-out/checked-out")({
  // TODO: the member's name will come from the check-out flow once the backend
  // is wired up. Until then it is passed as ?name=... for previewing
  validateSearch: (search: Record<string, unknown>): { name?: string } => ({
    name: typeof search.name === "string" ? search.name : undefined,
  }),
  component: CheckedOutPage,
});

function CheckedOutPage() {
  const { name } = Route.useSearch();
  const navigate = useNavigate();
  // TODO: use the recorded check-out time once check-outs are saved
  const [checkedOutAt, setCheckedOutAt] = useState(() => new Date());
  const [editing, setEditing] = useState(false);

  return (
    <>
      <CheckedOut
        firstName={name}
        checkedOutAt={checkedOutAt}
        onGoBack={() => void navigate({ to: "/check-out-purpose" })}
        onDone={() => void navigate({ to: "/" })}
        onEditTime={() => setEditing(true)}
        paused={editing}
      />

      {editing ? (
        <TimeEditSheet
          title="When did you leave?"
          initial={checkedOutAt}
          onSave={(date) => {
            // TODO: save the edited check-out time once check-outs are stored
            setCheckedOutAt(date);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      ) : null}
    </>
  );
}
