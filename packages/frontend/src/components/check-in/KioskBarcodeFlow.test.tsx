import type { ComponentType } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Route as PurposeRoute } from "@frontend/routes/_member-check-in/check-in-purpose.tsx";
import { Route as InfoRoute } from "@frontend/routes/_member-check-in/additional-info.tsx";

const { lookup, navigate, state } = vi.hoisted(() => ({
  lookup:
    vi.fn<
      (input: {
        personId: string;
      }) => Promise<{ id: string; fullName: string } | null>
    >(),
  navigate: vi.fn<(options: object) => void>(),
  state: { search: { personId: "myturn_1042", purposes: ["seed-library"] } },
}));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: object) => ({
    options,
    useSearch: () => state.search,
  }),
  useNavigate: () => navigate,
}));
vi.mock("@frontend/lib/trpc.ts", () => ({
  trpc: {
    lookup: {
      member: {
        queryOptions: (input: { personId: string }, options: object) => ({
          queryKey: ["member", input.personId],
          queryFn: () => lookup(input),
          ...options,
        }),
      },
    },
  },
}));

function show(Component: ComponentType) {
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <Component />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  lookup.mockResolvedValue({ id: "myturn_1042", fullName: "Jane Doe" });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("barcode member handoff", () => {
  it("loads the selected member on the purpose screen and preserves their ID on Continue", async () => {
    show(PurposeRoute.options.component as ComponentType);
    expect(await screen.findByText("Checking in Jane Doe")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Seed library" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(navigate).toHaveBeenCalledWith({
      to: "/additional-info",
      search: { purposes: ["seed-library"], personId: "myturn_1042" },
    });
  });

  it("fills in the name on the additional-info screen", async () => {
    show(InfoRoute.options.component as ComponentType);
    await waitFor(() =>
      expect(screen.getByLabelText(/Your full name/)).toHaveValue("Jane Doe"),
    );
    expect(lookup).toHaveBeenCalledWith({ personId: "myturn_1042" });
  });

  it("blocks Continue when the member no longer exists", async () => {
    lookup.mockResolvedValue(null);
    show(PurposeRoute.options.component as ComponentType);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "couldn't find your membership",
    );
    fireEvent.click(screen.getByRole("button", { name: "Seed library" }));
    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
    expect(navigate).not.toHaveBeenCalled();
  });
});
