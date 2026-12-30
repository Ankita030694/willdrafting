import { auth } from "@/auth";

/** Lets signed-in admins through. Returns the answer to send when the visitor is not one. */
export async function requireAdmin(): Promise<Response | null> {
  const session = await auth().catch(() => null);
  if (session?.user?.role === "superadmin") return null;
  return Response.json({ error: "Please sign in as an admin and try again." }, { status: 401 });
}
