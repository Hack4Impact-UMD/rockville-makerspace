import { describe, expect, it } from "vitest";
import { validateCheckInSearch } from "@frontend/lib/checkInSearch.ts";

describe("validateCheckInSearch", () => {
  it("keeps valid answers and drops the rest", () => {
    expect(
      validateCheckInSearch({
        personId: "a/b",
        visitor: "true",
        purposes: ["event", "nonsense"],
        groupSize: 2,
        name: "",
        address: "x".repeat(201),
      }),
    ).toEqual({
      personId: undefined,
      visitor: true,
      allFields: undefined,
      purposes: ["event"],
      groupSize: "2",
      event: undefined,
      isInstructor: undefined,
      volunteerFor: undefined,
      name: undefined,
      address: undefined,
    });
  });
});
