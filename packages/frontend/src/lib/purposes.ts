// The reasons someone can pick on check-in-purpose and check-out-purpose.
// Visitors see all of them, like check-out; members see MEMBER_PURPOSE_IDS.
export const PURPOSE_IDS = [
  "volunteering",
  "event",
  "guest-of-member",
  "seed-library",
  "tour",
] as const;
export type PurposeId = (typeof PURPOSE_IDS)[number];

export const MEMBER_PURPOSE_IDS: readonly PurposeId[] = [
  "volunteering",
  "event",
  "seed-library",
];
