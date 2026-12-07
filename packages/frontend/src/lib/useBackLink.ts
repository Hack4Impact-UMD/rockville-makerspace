import { useMatches } from "@tanstack/react-router";

export function useBackLink() {
  const to = useMatches({
    select: (matches) => {
      const match = matches.at(-1);
      const backTo = match?.staticData.backTo;
      return typeof backTo === "function"
        ? backTo(match?.search as Record<string, unknown>)
        : backTo;
    },
  });
  const keepsSearch = useMatches({
    select: (matches) => matches.at(-1)?.staticData.backKeepsSearch === true,
  });

  return to ? { to, search: keepsSearch ? (true as const) : undefined } : null;
}
