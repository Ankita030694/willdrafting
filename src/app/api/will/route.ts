import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getClientIp, jsonError } from "@/lib/http";
import { checkRateLimit } from "@/lib/rateLimit";
import {
  MAX_WILL_BYTES,
  claimGuestWill,
  deleteWill,
  getGuestWill,
  getWill,
  publicWill,
  resolveSessionAccount,
  sanitizeIncomingState,
  saveGuestWill,
  saveWill,
} from "@/lib/wills";
import { clearGuestSessionCookie, readGuestSessionFromRequest } from "@/lib/guestSession";
import { PAY_FIRST_ENABLED, hasStartAccess } from "@/lib/startAccess";

export const dynamic = "force-dynamic";

async function requireAccount() {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role === "superadmin") return null;
    return await resolveSessionAccount(session.user.id);
  } catch {
    return null;
  }
}

function unauthorized() {
  return jsonError("Please log in to continue.", 401, { loginRequired: true });
}

const NO_STORE = { "Cache-Control": "no-store" };

/** New guest drafts one address may start per day. Existing drafts keep saving past this. */
const MAX_NEW_GUEST_DRAFTS_PER_IP = 15;

/**
 * Loads the saved Will:
 * - Signed in: returns the account's Will. A guest draft from this browser session is handed to
 *   the account first (see claimGuestWill), after which the guest session is ended.
 * - Guest: returns the draft tied to the anonymous guest session cookie, if there is one.
 */
export async function GET(request: NextRequest) {
  try {
    const me = await requireAccount();
    const guestSession = readGuestSessionFromRequest(request);

    if (me) {
      const claimed = guestSession ? await claimGuestWill(me.userId, me.email, guestSession) : null;
      const will = claimed ?? (await getWill(me.userId));

      const body = will
        ? { ...publicWill(will, me.paid), claimedGuest: Boolean(claimed) }
        : { exists: false, paid: me.paid, isGuest: false, claimedGuest: false };
      const res = NextResponse.json(body, { headers: NO_STORE });
      // The draft now belongs to this account only: the guest session that held it is over.
      if (claimed) clearGuestSessionCookie(res);
      return res;
    }

    // Guests may draft only while the questionnaire is open to everyone.
    if (PAY_FIRST_ENABLED) return unauthorized();

    const guestWill = guestSession ? await getGuestWill(guestSession) : null;
    if (!guestWill) return NextResponse.json({ exists: false, paid: false, isGuest: true }, { headers: NO_STORE });
    return NextResponse.json({ ...publicWill(guestWill, false), isGuest: true }, { headers: NO_STORE });
  } catch (error) {
    console.error("GET /api/will error:", error);
    return jsonError("Could not load your Will.", 500);
  }
}

/**
 * Saves the questionnaire:
 * - Signed-in accounts save by userId to their permanent record.
 * - Guests save by guest session id, kept for 30 days and handed to their account at sign-in.
 *
 * The browser says which of the two it believes it is (`asGuest`). When that disagrees with the
 * session the server sees, nothing is saved: a guest's draft must never land in whichever account
 * happens to be signed in, and an account's Will must never be stored as an anonymous draft.
 */
export async function PUT(request: NextRequest) {
  try {
    const me = await requireAccount();

    const raw = await request.text();
    if (raw.length > MAX_WILL_BYTES) return jsonError("Will data is too large.", 413);

    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return jsonError("Invalid JSON.", 400);
    }
    const asGuest = (body as { asGuest?: unknown })?.asGuest === true;

    // 1. Authenticated User Flow
    if (me) {
      if (asGuest) {
        return jsonError("You are signed in. Reloading your Will.", 409, { signedIn: true });
      }
      // Pay-first: only paying customers and accounts that were drafting before it may save.
      if (!hasStartAccess(me.account)) {
        return jsonError("Please choose a plan to start your Will.", 402, { paymentRequired: true });
      }
      const limit = await checkRateLimit(`will_save_${me.userId.toString()}`, 120, 60 * 1000);
      if (!limit.allowed) {
        return jsonError("Saving too frequently. Please slow down.", 429, { retryAfterSeconds: limit.retryAfterSeconds });
      }

      const state = sanitizeIncomingState((body as { state?: unknown })?.state, me.paid);
      if (!state) return jsonError("Invalid Will data.", 400);

      const result = await saveWill(me, state);
      if (!result.ok) {
        return jsonError("Your Will is verified and locked. Unlock it to make changes.", 423, { locked: true });
      }

      return NextResponse.json({
        success: true,
        version: result.will.version,
        updatedAt: result.will.updatedAt,
        paid: me.paid,
        isGuest: false,
      });
    }

    // 2. Guest Flow
    const guestSession = readGuestSessionFromRequest(request);
    if (PAY_FIRST_ENABLED || !asGuest || !guestSession) return unauthorized();

    const limit = await checkRateLimit(`will_guest_save_${guestSession}`, 120, 60 * 1000);
    if (!limit.allowed) {
      return jsonError("Saving too frequently. Please slow down.", 429, { retryAfterSeconds: limit.retryAfterSeconds });
    }

    const state = sanitizeIncomingState((body as { state?: unknown })?.state, false);
    if (!state) return jsonError("Invalid Will data.", 400);

    // Anonymous writes: cap how many NEW drafts one address can create, so the endpoint cannot be
    // used to fill the database. Saving an existing draft is not affected.
    if (!(await getGuestWill(guestSession))) {
      const perIp = await checkRateLimit(`will_guest_new_${getClientIp(request)}`, MAX_NEW_GUEST_DRAFTS_PER_IP, 24 * 60 * 60 * 1000);
      if (!perIp.allowed) {
        return jsonError("Please sign in to save your Will.", 429, { loginRequired: true });
      }
    }

    const result = await saveGuestWill(guestSession, state);
    return NextResponse.json({
      success: true,
      version: result.will.version,
      updatedAt: result.will.updatedAt,
      paid: false,
      isGuest: true,
    });
  } catch (error) {
    console.error("PUT /api/will error:", error);
    return jsonError("Could not save your Will.", 500);
  }
}

/**
 * Clears/Deletes the saved Will from database:
 * - Authenticated users delete by userId.
 * - Anonymous guests delete by sessionId.
 */
export async function DELETE(request: NextRequest) {
  try {
    const me = await requireAccount();

    if (me) {
      await deleteWill(me.userId);
      return NextResponse.json({ success: true, message: "Will cleared from database." });
    }

    return unauthorized();
  } catch (error) {
    console.error("DELETE /api/will error:", error);
    return jsonError("Could not clear your Will.", 500);
  }
}
