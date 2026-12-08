import { PURPOSE_IDS } from "@frontend/lib/purposes.ts";
import type { PurposeId } from "@frontend/lib/purposes.ts";

/**
 * What additional-info and checked-in pass along in the URL, so "Go back and
 * fix check in" returns to a filled-in form instead of an empty one.
 *
 * TODO: read these from the saved visit once check-ins are stored.
 */
export interface CheckInSearch {
  personId?: string;
  visitor?: boolean;
  /** Shows the address field (visitors). */
  allFields?: boolean;
  purposes?: PurposeId[];
  groupSize?: string;
  event?: string;
  isInstructor?: string;
  volunteerFor?: string;
  name?: string;
  address?: string;
}

const flag = (value: unknown) =>
  value === true || value === "true" ? true : undefined;

/** A short string; numbers are accepted in case the URL parsed "2" as 2. */
const text = (value: unknown) => {
  const s = typeof value === "number" ? String(value) : value;
  return typeof s === "string" && s.length > 0 && s.length <= 200
    ? s
    : undefined;
};

export function validateCheckInSearch(
  search: Record<string, unknown>,
): CheckInSearch {
  return {
    personId:
      typeof search.personId === "string" &&
      search.personId.length > 0 &&
      search.personId.length <= 200 &&
      !search.personId.includes("/")
        ? search.personId
        : undefined,
    visitor: flag(search.visitor),
    allFields: flag(search.allFields),
    purposes: Array.isArray(search.purposes)
      ? search.purposes.filter((p): p is PurposeId =>
          PURPOSE_IDS.includes(p as PurposeId),
        )
      : undefined,
    groupSize: text(search.groupSize),
    event: text(search.event),
    isInstructor: text(search.isInstructor),
    volunteerFor: text(search.volunteerFor),
    name: text(search.name),
    address: text(search.address),
  };
}
