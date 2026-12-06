import { describe, expect, it, vi } from "vitest";
import { createCaller } from "@backend/routers/index.ts";
import type { Context } from "@backend/trpc/context.ts";
import type { Firestore } from "firebase-admin/firestore";

function caller(session: Context["session"], db: Firestore) {
  return createCaller({ session, db });
}

describe("lookupRouter", () => {
  it("returns an empty array when the normalized search query is too short", async () => {
    let collectionCalled = false;
    const mockCtx = {
      collection: () => {
        collectionCalled = true;
        throw new Error(
          "FAIL: Database collection was called for a short query!",
        );
      },
    };

    const testCaller = caller(null, mockCtx as unknown as Firestore);
    const result = await testCaller.lookup.search({ query: " a " });

    expect(result).toEqual([]);
    expect(collectionCalled).toBe(false);
  });

  it("queries Firestore without personType filter when personType is omitted", async () => {
    const recordedCalls: { name: string; args: unknown[] }[] = [];

    const mockQuery = {
      where(...args: unknown[]) {
        recordedCalls.push({ name: "where", args });
        return this;
      },
      limit(...args: unknown[]) {
        recordedCalls.push({ name: "limit", args });
        return this;
      },
      get() {
        recordedCalls.push({ name: "get", args: [] });
        return { docs: [] };
      },
    };

    const mockCtx = {
      collection(name: string) {
        recordedCalls.push({ name: "collection", args: [name] });
        return mockQuery;
      },
    };

    const testCaller = caller(null, mockCtx as unknown as Firestore);
    const result = await testCaller.lookup.search({ query: "Jane" });

    expect(recordedCalls).toEqual([
      { name: "collection", args: ["people"] },
      { name: "where", args: ["nameKey", ">=", "jane"] },
      { name: "where", args: ["nameKey", "<", "jane\uf8ff"] },
      { name: "limit", args: [10] },
      { name: "get", args: [] },
    ]);

    expect(result).toEqual([]);
  });

  it("queries Firestore and maps results correctly when personType is provided", async () => {
    const recordedCalls: { name: string; args: unknown[] }[] = [];

    const mockQuery = {
      where(...args: unknown[]) {
        recordedCalls.push({ name: "where", args });
        return this;
      },
      limit(...args: unknown[]) {
        recordedCalls.push({ name: "limit", args });
        return this;
      },
      get() {
        recordedCalls.push({ name: "get", args: [] });
        return {
          docs: [
            {
              id: "myturn_1042",
              data: () => ({
                personType: "member",
                firstName: "José",
                lastName: "Muñoz",
                phone: "+13015551234",
              }),
            },
          ],
        };
      },
    };

    const mockCtx = {
      collection(name: string) {
        recordedCalls.push({ name: "collection", args: [name] });
        return mockQuery;
      },
    };

    const testCaller = caller(null, mockCtx as unknown as Firestore);
    const result = await testCaller.lookup.search({
      query: "José",
      personType: "member",
    });

    expect(recordedCalls).toEqual([
      { name: "collection", args: ["people"] },
      { name: "where", args: ["nameKey", ">=", "jose"] },
      { name: "where", args: ["nameKey", "<", "jose\uf8ff"] },
      { name: "where", args: ["personType", "==", "member"] },
      { name: "limit", args: [10] },
      { name: "get", args: [] },
    ]);

    expect(result).toEqual([
      {
        id: "myturn_1042",
        personType: "member",
        fullName: "José Muñoz",
        phoneLast4: "1234",
      },
    ]);
  });

  it("filters to checked-in people of any type when checkedIn is set", async () => {
    const wheres: unknown[][] = [];
    const mockQuery = {
      where(...args: unknown[]) {
        wheres.push(args);
        return this;
      },
      limit() {
        return this;
      },
      get() {
        return { docs: [] };
      },
    };
    const mockCtx = { collection: () => mockQuery };

    const testCaller = caller(null, mockCtx as unknown as Firestore);
    await testCaller.lookup.search({ query: "Jane", checkedIn: true });

    expect(wheres).toEqual([
      ["nameKey", ">=", "jane"],
      ["nameKey", "<", "jane\uf8ff"],
      ["checkedIn", "==", true],
    ]);
  });
});

it("searches by normalized phone number", async () => {
  const recordedCalls: { name: string; args: unknown[] }[] = [];

  const mockQuery = {
    where(...args: unknown[]) {
      recordedCalls.push({ name: "where", args });
      return this;
    },
    limit(...args: unknown[]) {
      recordedCalls.push({ name: "limit", args });
      return this;
    },
    get() {
      recordedCalls.push({ name: "get", args: [] });
      return {
        docs: [
          {
            id: "myturn_1042",
            data: () => ({
              personType: "member",
              firstName: "Jane",
              lastName: "Doe",
              phone: "+13015551234",
            }),
          },
        ],
      };
    },
  };

  const mockCtx = {
    collection(name: string) {
      recordedCalls.push({ name: "collection", args: [name] });
      return mockQuery;
    },
  };

  const testCaller = caller(null, mockCtx as unknown as Firestore);

  const result = await testCaller.lookup.search({
    query: "301-555-1234",
    personType: "member",
  });

  expect(recordedCalls).toEqual([
    { name: "collection", args: ["people"] },
    { name: "where", args: ["phone", "==", "+13015551234"] },
    { name: "where", args: ["personType", "==", "member"] },
    { name: "limit", args: [10] },
    { name: "get", args: [] },
  ]);

  expect(result).toEqual([
    {
      id: "myturn_1042",
      personType: "member",
      fullName: "Jane Doe",
      phoneLast4: "1234",
    },
  ]);
});

it("returns an empty array when no matching phone number is found", async () => {
  const mockQuery = {
    where() {
      return this;
    },
    limit() {
      return this;
    },
    get() {
      return { docs: [] };
    },
  };

  const mockCtx = {
    collection() {
      return mockQuery;
    },
  };

  const testCaller = caller(null, mockCtx as unknown as Firestore);

  const result = await testCaller.lookup.search({
    query: "301-555-9999",
  });

  expect(result).toEqual([]);
});

it("returns an empty array without querying Firestore for an incomplete phone number", async () => {
  let collectionCalled = false;

  const mockCtx = {
    collection() {
      collectionCalled = true;
      throw new Error("Firestore should not be queried!");
    },
  };

  const testCaller = caller(null, mockCtx as unknown as Firestore);

  const result = await testCaller.lookup.search({
    query: "301-555",
  });

  expect(result).toEqual([]);
  expect(collectionCalled).toBe(false);
});

describe("read-only member lookup", () => {
  function database(data?: Record<string, unknown>) {
    const where = vi.fn<(...args: unknown[]) => object>().mockReturnThis();
    const doc = { id: "myturn_1042", data: () => data };
    const get = vi
      .fn<() => Promise<unknown>>()
      .mockResolvedValue({ docs: data ? [doc] : [] });
    const query = {
      where,
      limit: vi.fn<(...args: unknown[]) => object>().mockReturnThis(),
      get,
    };
    const db = {
      collection: vi.fn<() => typeof query>(() => query),
      runTransaction: vi.fn<() => void>(),
      batch: vi.fn<() => void>(),
    };
    return { db, where, get };
  }

  it("normalizes a barcode for a public lookup and returns only the search summary", async () => {
    const { db, where } = database({
      personType: "member",
      firstName: "Jane",
      lastName: "Doe",
      phone: "+13015551234",
      email: "private@example.com",
      checkedIn: true,
      currentVisitId: "existing-visit",
    });
    const result = await caller(
      null,
      db as unknown as Firestore,
    ).lookup.byBarcode({ barcode: " abc123 " });
    expect(where).toHaveBeenCalledExactlyOnceWith(
      "membership.barcode",
      "==",
      "ABC123",
    );
    expect(result).toEqual({
      id: "myturn_1042",
      personType: "member",
      fullName: "Jane Doe",
      phoneLast4: "1234",
    });
    expect(db.runTransaction).not.toHaveBeenCalled();
    expect(db.batch).not.toHaveBeenCalled();
    expect(db.collection).toHaveBeenCalledExactlyOnceWith("people");
  });

  it("returns null for an unknown barcode", async () => {
    const { db } = database();
    await expect(
      caller(null, db as unknown as Firestore).lookup.byBarcode({
        barcode: "UNKNOWN",
      }),
    ).resolves.toBeNull();
  });

  it("does not return non-members", async () => {
    const { db } = database({
      personType: "non-member",
      firstName: "Guest",
      lastName: "Person",
    });
    await expect(
      caller(null, db as unknown as Firestore).lookup.byBarcode({
        barcode: "OLD",
      }),
    ).resolves.toBeNull();
  });

  it("rejects an empty barcode before reading Firestore", async () => {
    const { db } = database();
    await expect(
      caller(null, db as unknown as Firestore).lookup.byBarcode({
        barcode: "",
      }),
    ).rejects.toThrow("barcode");
    expect(db.collection).not.toHaveBeenCalled();
  });

  it("returns a member by document ID for direct navigation and refresh", async () => {
    const get = vi.fn<() => Promise<unknown>>().mockResolvedValue({
      id: "myturn_1042",
      data: () => ({
        personType: "member",
        firstName: "Jane",
        lastName: "Doe",
        phone: null,
      }),
    });
    const doc = vi.fn<() => { get: typeof get }>(() => ({ get }));
    const db = {
      collection: vi.fn<() => { doc: typeof doc }>(() => ({ doc })),
    };
    await expect(
      caller(null, db as unknown as Firestore).lookup.member({
        personId: "myturn_1042",
      }),
    ).resolves.toEqual({
      id: "myturn_1042",
      personType: "member",
      fullName: "Jane Doe",
      phoneLast4: null,
    });
    expect(doc).toHaveBeenCalledExactlyOnceWith("myturn_1042");
  });

  it("returns null for a missing member ID", async () => {
    const db = {
      collection: () => ({
        doc: () => ({ get: () => Promise.resolve({ data: () => null }) }),
      }),
    };
    await expect(
      caller(null, db as unknown as Firestore).lookup.member({
        personId: "missing",
      }),
    ).resolves.toBeNull();
  });
});
