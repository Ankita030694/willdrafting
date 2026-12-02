import { cache } from "react";
import { auth } from "@/auth";
import { findAccountById, type Account } from "@/lib/accounts";

/**
 * Who may open the Will questionnaire and dashboard (/start and everything under it).
 *
 *  - Paying customers (`users`) always.
 *  - Accounts created before FREE_DRAFTING_CUTOFF keep the old "draft first, pay at the end" flow,
 *    so nobody who was already drafting loses their Will.
 *  - Everyone else (guests and new unpaid leads) is shown the checkout instead.
 *
 * These rules apply only while PAY_FIRST_ENABLED is true.
 */

/**
 * Pay-first switch. Off since 2 Dec 2026: new leads stopped once the questionnaire sat behind the
 * checkout, so /start is open to everyone again and payment is asked for at download, as before.
 * Before turning it back on, move FREE_DRAFTING_CUTOFF to that moment, or everyone who started
 * drafting while it was off gets locked out of their Will.
 */
export const PAY_FIRST_ENABLED = false;

export const FREE_DRAFTING_CUTOFF = new Date("2026-11-27T07:30:00Z");

export type StartAccess =
  | { allowed: true; reason: "paid" | "existing" | "admin" | "open" }
  | { allowed: false; reason: "guest" | "unpaid" };

/** True when this account may draft a Will (see the rules above). */
export function hasStartAccess(account: Account): boolean {
  if (!PAY_FIRST_ENABLED) return true;
  if (account.kind === "user") return true;
  const created = account.doc.createdAt instanceof Date ? account.doc.createdAt : new Date(account.doc.createdAt);
  return created.getTime() < FREE_DRAFTING_CUTOFF.getTime();
}

/** Access for the signed-in visitor of this request (memoised for one render pass). */
export const getStartAccess = cache(async (): Promise<StartAccess> => {
  if (!PAY_FIRST_ENABLED) return { allowed: true, reason: "open" };
  try {
    const session = await auth();
    if (!session?.user?.id) return { allowed: false, reason: "guest" };
    if (session.user.role === "superadmin") return { allowed: true, reason: "admin" };
    const account = await findAccountById(session.user.id);
    if (!account) return { allowed: false, reason: "guest" };
    if (account.kind === "user") return { allowed: true, reason: "paid" };
    return hasStartAccess(account) ? { allowed: true, reason: "existing" } : { allowed: false, reason: "unpaid" };
  } catch (error) {
    console.error("[start-access] could not resolve access:", error);
    return { allowed: false, reason: "guest" };
  }
});
