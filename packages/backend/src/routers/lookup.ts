import {
  COLLECTIONS,
  barcodeLookupInput,
  memberLookupInput,
  normalizeBarcode,
  nameKey,
  personSearchInput,
  personSearchResult,
  phoneLast4,
} from "@repo/common";
import type { PersonSearchResult } from "@repo/common";
import { publicProcedure, router } from "@backend/trpc/init.ts";
import type { Query } from "firebase-admin/firestore";

export const lookupRouter = router({
  byBarcode: publicProcedure
    .input(barcodeLookupInput)
    .output(personSearchResult.or("null"))
    .query(async ({ ctx, input }) => {
      const barcode = normalizeBarcode(input.barcode);
      if (!barcode) return null;
      const snapshot = await ctx.db
        .collection(COLLECTIONS.people)
        .where("membership.barcode", "==", barcode)
        .limit(1)
        .get();
      const doc = snapshot.docs[0];
      if (!doc) return null;
      const data = doc.data();
      if (data.personType !== "member") return null;
      return {
        id: doc.id,
        personType: "member" as const,
        fullName: `${data.firstName ?? ""} ${data.lastName ?? ""}`.trim(),
        phoneLast4: phoneLast4(data.phone ?? null),
      };
    }),

  member: publicProcedure
    .input(memberLookupInput)
    .output(personSearchResult.or("null"))
    .query(async ({ ctx, input }) => {
      if (input.personId.includes("/")) return null;
      const doc = await ctx.db
        .collection(COLLECTIONS.people)
        .doc(input.personId)
        .get();
      const data = doc.data();
      if (!data || data.personType !== "member") return null;
      return {
        id: doc.id,
        personType: "member" as const,
        fullName: `${data.firstName ?? ""} ${data.lastName ?? ""}`.trim(),
        phoneLast4: phoneLast4(data.phone ?? null),
      };
    }),
  search: publicProcedure
    .input(personSearchInput)
    .output(personSearchResult.array())
    .query(async ({ ctx, input }): Promise<PersonSearchResult[]> => {
      const digits = input.query.replace(/\D/g, "");

      const isPhoneSearch =
        digits.length === 10 ||
        (digits.length === 11 && digits.startsWith("1"));

      if (/^[\d\s()+-]+$/.test(input.query) && !isPhoneSearch) {
        return [];
      }

      let query: Query;

      if (isPhoneSearch) {
        const normalizedPhone =
          digits.length === 10 ? `+1${digits}` : `+${digits}`;
        query = ctx.db
          .collection(COLLECTIONS.people)
          .where("phone", "==", normalizedPhone);
      } else {
        const key = nameKey(input.query);
        if (key.length < 2) {
          return [];
        }
        query = ctx.db
          .collection(COLLECTIONS.people)
          .where("nameKey", ">=", key)
          .where("nameKey", "<", key + String.fromCharCode(0xf8ff));
      }

      if (input.personType) {
        query = query.where("personType", "==", input.personType);
      }

      if (input.checkedIn) {
        query = query.where("checkedIn", "==", true);
      }

      const snapshot = await query.limit(10).get();

      return snapshot.docs.map((doc): PersonSearchResult => {
        const data = doc.data();
        return {
          id: doc.id,
          personType: data.personType,
          fullName: `${data.firstName ?? ""} ${data.lastName ?? ""}`.trim(),
          phoneLast4: phoneLast4(data.phone ?? null),
        };
      });
    }),
});
