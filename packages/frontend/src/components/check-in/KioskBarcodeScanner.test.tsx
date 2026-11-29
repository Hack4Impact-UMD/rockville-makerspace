import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KioskBarcodeScanner } from "@frontend/components/check-in/KioskBarcodeScanner.tsx";

const { lookup, navigate } = vi.hoisted(() => ({
  lookup:
    vi.fn<
      (input: {
        barcode: string;
      }) => Promise<{ id: string; fullName?: string } | null>
    >(),
  navigate:
    vi.fn<
      (options: { to: string; search: { personId: string } }) => Promise<void>
    >(),
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => navigate }));
vi.mock("@frontend/lib/trpc.ts", () => ({
  trpc: {
    lookup: {
      byBarcode: {
        queryOptions: (input: { barcode: string }, options: object) => ({
          queryKey: ["barcode", input.barcode],
          queryFn: () => lookup(input),
          ...options,
        }),
      },
    },
  },
}));

function showScanner() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <KioskBarcodeScanner />
    </QueryClientProvider>,
  );
}

beforeEach(() => vi.resetAllMocks());
afterEach(cleanup);

describe("kiosk barcode scanning", () => {
  it("looks up a focused scanner entry and navigates with the member ID", async () => {
    lookup.mockResolvedValue({ id: "myturn_1042", fullName: "Jane Doe" });
    showScanner();
    fireEvent.change(screen.getByLabelText("Scan your membership barcode"), {
      target: { value: "ABC123" },
    });
    fireEvent.submit(
      screen.getByRole("form", { name: "Member barcode lookup" }),
    );
    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith({
        to: "/check-in-purpose",
        search: { personId: "myturn_1042" },
      }),
    );
    expect(lookup).toHaveBeenCalledExactlyOnceWith({ barcode: "ABC123" });
  });

  it("accepts scanner keystrokes when no field is focused", async () => {
    lookup.mockResolvedValue({ id: "myturn_1042" });
    showScanner();
    for (const key of "ABC123") fireEvent.keyDown(document.body, { key });
    fireEvent.keyDown(document.body, { key: "Enter" });
    await waitFor(() => expect(navigate).toHaveBeenCalledTimes(1));
    expect(lookup).toHaveBeenCalledWith({ barcode: "ABC123" });
  });

  it("shows an unknown-barcode error and allows another scan", async () => {
    lookup
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: "myturn_1042" });
    showScanner();
    const input = screen.getByLabelText("Scan your membership barcode");
    fireEvent.change(input, { target: { value: "UNKNOWN" } });
    fireEvent.submit(screen.getByRole("form"));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "couldn't find that barcode",
    );
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "ABC123" } });
    fireEvent.submit(screen.getByRole("form"));
    await waitFor(() => expect(navigate).toHaveBeenCalledTimes(1));
  });

  it("shows a recoverable error when the lookup fails", async () => {
    lookup.mockRejectedValue(new Error("offline"));
    showScanner();
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "ABC123" },
    });
    fireEvent.submit(screen.getByRole("form"));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "couldn't look up your barcode",
    );
    expect(navigate).not.toHaveBeenCalled();
  });

  it("ignores typing in other fields and prevents overlapping requests", async () => {
    lookup.mockImplementation(() => new Promise(() => {}));
    showScanner();
    const other = document.createElement("input");
    document.body.append(other);
    for (const key of "ABC123") fireEvent.keyDown(other, { key });
    fireEvent.keyDown(other, { key: "Enter" });
    expect(lookup).not.toHaveBeenCalled();
    other.remove();
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "ABC123" },
    });
    fireEvent.submit(screen.getByRole("form"));
    fireEvent.submit(screen.getByRole("form"));
    await waitFor(() => expect(lookup).toHaveBeenCalledTimes(1));
  });
});
