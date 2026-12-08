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
import { Route as CheckedInRoute } from "@frontend/routes/_member-check-in/checked-in.tsx";

const { lookup, navigate, state } = vi.hoisted(() => ({
  lookup:
    vi.fn<
      (input: {
        personId: string;
      }) => Promise<{ id: string; fullName: string } | null>
    >(),
  navigate: vi.fn<(options: object) => void>(),
  state: {
    search: { personId: "myturn_1042", purposes: ["seed-library"] } as object,
  },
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
  it("loads the selected member and their earlier purposes, and preserves both on Continue", async () => {
    show(PurposeRoute.options.component as ComponentType);
    expect(await screen.findByText("Checking in Jane Doe")).toBeInTheDocument();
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

describe("purpose options", () => {
  const memberSearch = state.search;
  afterEach(() => {
    state.search = memberSearch;
  });

  it("shows visitors every option, like check-out", () => {
    state.search = { visitor: true };
    show(PurposeRoute.options.component as ComponentType);
    for (const name of [
      "Volunteering",
      "Event",
      "Guest of Member",
      "Seed library",
      "Tour",
    ]) {
      expect(screen.getByRole("button", { name })).toBeInTheDocument();
    }
  });

  it("keeps members to their three options", () => {
    show(PurposeRoute.options.component as ComponentType);
    expect(
      screen.getByRole("button", { name: "Seed library" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Guest of Member" }),
    ).toBeNull();
    expect(screen.queryByRole("button", { name: "Tour" })).toBeNull();
  });
});

describe("going back from the confirmation", () => {
  const memberSearch = state.search;
  const answers = {
    visitor: true,
    allFields: true,
    purposes: ["event", "volunteering"],
    groupSize: "3",
    event: "Woodshop Workshop",
    isInstructor: "No",
    volunteerFor: "Member hours",
    name: "Aarav Verma",
    address: "1 Main St, Rockville, MD",
  };
  afterEach(() => {
    state.search = memberSearch;
  });

  it("sends everything entered back to additional info", () => {
    state.search = answers;
    show(CheckedInRoute.options.component as ComponentType);
    expect(
      screen.getByText("You’re all checked in, Aarav!"),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Go back and fix check in" }),
    );
    expect(navigate).toHaveBeenCalledWith({
      to: "/additional-info",
      search: answers,
    });
  });

  it("fills the form back in, and Continue keeps the answers", () => {
    state.search = answers;
    show(InfoRoute.options.component as ComponentType);
    expect(screen.getByLabelText(/How many people/)).toHaveValue(3);
    expect(screen.getByLabelText(/What event/)).toHaveValue(
      "Woodshop Workshop",
    );
    expect(screen.getByLabelText(/event instructor/)).toHaveValue("No");
    expect(screen.getByLabelText(/volunteering for/)).toHaveValue(
      "Member hours",
    );
    expect(screen.getByLabelText(/Your full name/)).toHaveValue("Aarav Verma");
    expect(screen.getByLabelText(/Your full address/)).toHaveValue(
      "1 Main St, Rockville, MD",
    );
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(navigate).toHaveBeenCalledWith({
      to: "/checked-in",
      search: { ...answers, personId: undefined },
    });
  });
});
