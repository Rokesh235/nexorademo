import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { LoginUserBody } from "@workspace/api-zod";

const router = Router();

router.get("/session", (req, res): void => {
  const session = (req as any).session as Record<string, unknown>;
  const userId = session?.userId as number | undefined;
  if (!userId) {
    res.json({ user: null });
    return;
  }
  db.select()
    .from(usersTable)
    .where(eq(usersTable.id, userId))
    .then(([user]) => {
      if (!user) {
        res.json({ user: null });
        return;
      }
      res.json({ user: { ...user, createdAt: user.createdAt.toISOString() } });
    });
});

router.post("/session", async (req, res): Promise<void> => {
  const parsed = LoginUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.username, parsed.data.username));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  (req as any).session = { ...((req as any).session ?? {}), userId: user.id };
  res.json({ ...user, createdAt: user.createdAt.toISOString() });
});

router.delete("/session", (req, res): void => {
  (req as any).session = {};
  res.sendStatus(204);
});

export default router;
