import { Hono } from "hono";
import { auth } from "../../auth";
import { account } from "../db/schema/auth";
import { eq } from "drizzle-orm";
import { db } from "../db";

const accounts = new Hono();

// Get current user's accounts
accounts.get("/", async (c) => {
  const session = await auth.api.getSession(c.req.raw);

  if (!session?.user.id) {
    return c.json({ success: false, message: "Unauthorized" }, 401);
  }

  try {
    const accounts = await db
      .select()
      .from(account)
      .where(eq(account.userId, session.user.id));

    return c.json({ success: true, data: accounts }, 200);
  } catch (error) {
    console.error(error);
    return c.json({ success: false, message: "Failed to get accounts" }, 500);
  }
});

// Check if user has credential (email/password) auth
accounts.get("/has-credential", async (c) => {
  const session = await auth.api.getSession(c.req.raw);

  if (!session?.user.id) {
    return c.json({ success: false, message: "Unauthorized" }, 401);
  }

  try {
    const accounts = await db
      .select()
      .from(account)
      .where(eq(account.userId, session.user.id));

    // Check if ANY account uses credential provider
    const hasCredential = accounts.some(
      (acc) => acc.providerId === "credential"
    );

    return c.json(
      {
        success: true,
        hasCredential,
        canEnable2FA: hasCredential,
      },
      200
    );
  } catch (error) {
    console.error(error);
    return c.json(
      { success: false, message: "Failed to check auth method" },
      500
    );
  }
});

export default accounts;
