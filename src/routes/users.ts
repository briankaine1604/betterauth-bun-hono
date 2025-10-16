import { Hono } from "hono";
import { db } from "../db";
import { user } from "../db/schema/auth";
import { eq } from "drizzle-orm";
import { auth } from "../../auth";

const users = new Hono();

users.patch("/:id", async (c) => {
  const session = await auth.api.getSession(c.req.raw);
  // console.log(session);
  if (!session?.user.id) {
    return c.json({ success: false, message: "Unauthorized" }, 401);
  }
  try {
    const id = c.req.param("id");
    const body = await c.req.json<{ role?: string }>();

    const updatedUser = await db
      .update(user)
      .set({ role: body.role })
      .where(eq(user.id, id))
      .returning();

    return c.json({ success: true, data: updatedUser[0] }, 200);
  } catch (error) {
    console.error(error);
    return c.json({ success: false, message: "Failed to update user" }, 500);
  }
});

users.patch;

export default users;
